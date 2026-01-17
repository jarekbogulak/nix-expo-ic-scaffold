// mobile/src/services/ic-service.ts
import { AuthClient, type AuthClientStorage } from '@dfinity/auth-client';
import { Identity } from '@dfinity/agent';
import * as SecureStore from 'expo-secure-store';
import {
    createAuthenticatedActor,
    createAnonymousActor,
    NETWORK
} from '../config/canisters';
import type { BackendService } from '../config/canisters';
import { setBackendProvider } from './service-providers';

type StoredKey = NonNullable<Awaited<ReturnType<AuthClientStorage['get']>>>;
const SECURE_STORE_PREFIX = 'ic_auth_';

class MemoryStorage implements AuthClientStorage {
    private store = new Map<string, StoredKey>();

    async get(key: string): Promise<StoredKey | null> {
        return this.store.get(key) ?? null;
    }

    async set(key: string, value: StoredKey): Promise<void> {
        this.store.set(key, value);
    }

    async remove(key: string): Promise<void> {
        this.store.delete(key);
    }
}

class SecureStoreAuthStorage implements AuthClientStorage {
    async get(key: string): Promise<StoredKey | null> {
        const value = await SecureStore.getItemAsync(`${SECURE_STORE_PREFIX}${key}`);
        return value ?? null;
    }

    async set(key: string, value: StoredKey): Promise<void> {
        if (typeof value !== 'string') {
            throw new Error('SecureStoreAuthStorage only supports string values. Use keyType: Ed25519.');
        }
        await SecureStore.setItemAsync(`${SECURE_STORE_PREFIX}${key}`, value);
    }

    async remove(key: string): Promise<void> {
        await SecureStore.deleteItemAsync(`${SECURE_STORE_PREFIX}${key}`);
    }
}

const createDefaultAuthClient = async (): Promise<AuthClient> => {
    let secureStoreAvailable = false;
    try {
        secureStoreAvailable = await SecureStore.isAvailableAsync();
    } catch {
        secureStoreAvailable = false;
    }

    if (secureStoreAvailable) {
        return AuthClient.create({
            storage: new SecureStoreAuthStorage(),
            keyType: 'Ed25519',
            idleOptions: {
                disableIdle: true,
                disableDefaultIdleCallback: true,
            },
        });
    }

    if (typeof globalThis.indexedDB === 'undefined') {
        return AuthClient.create({
            storage: new MemoryStorage(),
            keyType: 'Ed25519',
            idleOptions: {
                disableIdle: true,
                disableDefaultIdleCallback: true,
            },
        });
    }

    return AuthClient.create();
};

export type ICService = {
    initialize: () => Promise<void>;
    login: () => Promise<boolean>;
    logout: () => Promise<void>;
    readonly isAuthenticated: boolean;
    readonly backend: BackendService | null;
    readonly currentIdentity: Identity | null;
};

type ICServiceDeps = {
    createAuthClient?: () => Promise<AuthClient>;
    createAuthenticatedActor?: typeof createAuthenticatedActor;
    createAnonymousActor?: typeof createAnonymousActor;
    logger?: Pick<Console, 'error'>;
};

export const createICService = (deps: ICServiceDeps = {}): ICService => {
    const resolvedDeps = {
        createAuthClient: deps.createAuthClient ?? createDefaultAuthClient,
        createAuthenticatedActor: deps.createAuthenticatedActor ?? createAuthenticatedActor,
        createAnonymousActor: deps.createAnonymousActor ?? createAnonymousActor,
        logger: deps.logger ?? console,
    };

    let authClient: AuthClient | null = null;
    let identity: Identity | null = null;
    let backendActor: BackendService | null = null;

    const initializeActors = async (): Promise<void> => {
        if (!authClient) return;

        try {
            backendActor = await resolvedDeps.createAuthenticatedActor<BackendService>(
                'backend',
                authClient
            );
        } catch (error) {
            resolvedDeps.logger.error('Failed to initialize authenticated actors:', error);
            throw error;
        }
    };

    const initializeAnonymousActors = async (): Promise<void> => {
        backendActor = await resolvedDeps.createAnonymousActor<BackendService>('backend');
    };

    const initialize = async (): Promise<void> => {
        try {
            authClient = await resolvedDeps.createAuthClient();
            const isAuthenticated = await authClient.isAuthenticated();

            if (isAuthenticated) {
                identity = authClient.getIdentity();
                await initializeActors();
            } else {
                await initializeAnonymousActors();
            }
        } catch (error) {
            resolvedDeps.logger.error('Failed to initialize IC service:', error);
            throw new Error('IC service initialization failed');
        }
    };

    const login = async (): Promise<boolean> => {
        if (!authClient) {
            throw new Error('AuthClient not initialized');
        }

        const currentAuthClient = authClient;

        return new Promise((resolve) => {
            currentAuthClient.login({
                identityProvider: NETWORK === 'local'
                    ? `http://localhost:4943/?canisterId=${process.env.INTERNET_IDENTITY_CANISTER_ID}`
                    : 'https://identity.ic0.app',
                onSuccess: async () => {
                    identity = currentAuthClient.getIdentity();
                    await initializeActors();
                    resolve(true);
                },
                onError: (error) => {
                    resolvedDeps.logger.error('Login failed:', error);
                    resolve(false);
                },
            });
        });
    };

    const logout = async (): Promise<void> => {
        if (authClient) {
            await authClient.logout();
            identity = null;
            backendActor = null;
            await initializeAnonymousActors();
        }
    };

    return {
        get isAuthenticated() {
            return identity !== null;
        },
        get backend() {
            return backendActor;
        },
        get currentIdentity() {
            return identity;
        },
        initialize,
        login,
        logout,
    };
};

// Singleton instance
export const icService = createICService();
setBackendProvider(() => icService.backend);
