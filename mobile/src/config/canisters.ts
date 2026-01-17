// mobile/src/config/canisters.ts
import { HttpAgent } from '@dfinity/agent';
import { AuthClient } from '@dfinity/auth-client';

// Import declarations from dfx-generated files
import { createActor as createBackendActor } from '@declarations/backend';
import { _SERVICE as BackendService } from '@declarations/backend/backend.did';

// Network configuration
export const NETWORK = process.env.EXPO_PUBLIC_DFX_NETWORK;
export const HOST = NETWORK === 'local' ? 'http://localhost:4943' : 'https://ic0.app';

// Canister IDs - imported from dfx declarations
export const CANISTER_IDS = {
    backend: process.env.EXPO_PUBLIC_BACKEND_CANISTER_ID,
    // Add other canister IDs here as needed
} as const;

// Type-safe canister configuration
export interface CanisterConfig {
    canisterId: string;
    host: string;
    createActor: (canisterId: string, options?: any) => any;
}

export const CANISTERS: Record<string, CanisterConfig> = {
    backend: {
        canisterId: CANISTER_IDS.backend,
        host: HOST,
        createActor: createBackendActor,
    },
};

// Helper to create authenticated actors
export const createAuthenticatedActor = async <T>(
    canisterName: keyof typeof CANISTERS,
    authClient: AuthClient
): Promise<T> => {
    const canisterConfig = CANISTERS[canisterName];
    const identity = await authClient.getIdentity();

    const agent = new HttpAgent({
        host: canisterConfig.host,
        identity,
    });

    // Fetch root key for local development
    if (NETWORK === 'local') {
        await agent.fetchRootKey();
    }

    return canisterConfig.createActor(canisterConfig.canisterId, {
        agent,
    }) as T;
};

// Helper to create anonymous actors (for public queries)
export const createAnonymousActor = async <T>(
    canisterName: keyof typeof CANISTERS
): Promise<T> => {
    const canisterConfig = CANISTERS[canisterName];

    const agent = new HttpAgent({
        host: canisterConfig.host,
    });

    // Fetch root key for local development
    if (NETWORK === 'local') {
        await agent.fetchRootKey();
    }

    return canisterConfig.createActor(canisterConfig.canisterId, {
        agent,
    }) as T;
};

// Export types for better TypeScript support
export type { BackendService };
