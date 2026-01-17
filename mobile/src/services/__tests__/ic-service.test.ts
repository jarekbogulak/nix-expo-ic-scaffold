import type { AuthClient } from '@dfinity/auth-client';
import type { Identity } from '@dfinity/agent';
import type { BackendService } from '../../config/canisters';
import { createICService } from '../ic-service';

jest.mock('../../config/canisters', () => ({
  createAuthenticatedActor: jest.fn(),
  createAnonymousActor: jest.fn(),
  NETWORK: 'local',
}));

type CreateAuthenticatedActor = <T>(canisterName: string, authClient: AuthClient) => Promise<T>;
type CreateAnonymousActor = <T>(canisterName: string) => Promise<T>;

const createMockAuthClient = () => {
  const authClient = {
    isAuthenticated: jest.fn(),
    getIdentity: jest.fn(),
    login: jest.fn(),
    logout: jest.fn(),
  };

  return authClient as typeof authClient & AuthClient;
};

describe('ic-service', () => {
  it('initializes anonymous actor when unauthenticated', async () => {
    const authClient = createMockAuthClient();
    authClient.isAuthenticated.mockResolvedValue(false);

    const backendActor = { greet: jest.fn() } as unknown as BackendService;
    const createAnonymousActor = jest.fn().mockResolvedValue(backendActor) as unknown as CreateAnonymousActor;
    const createAuthenticatedActor = jest.fn() as unknown as CreateAuthenticatedActor;

    const service = createICService({
      createAuthClient: async () => authClient,
      createAnonymousActor,
      createAuthenticatedActor,
      logger: { error: jest.fn() },
    });

    await service.initialize();

    expect(createAnonymousActor).toHaveBeenCalledWith('backend');
    expect(createAuthenticatedActor).not.toHaveBeenCalled();
    expect(service.backend).toBe(backendActor);
    expect(service.isAuthenticated).toBe(false);
  });

  it('initializes authenticated actor when already signed in', async () => {
    const authClient = createMockAuthClient();
    const identity = { getPrincipal: jest.fn() } as unknown as Identity;
    authClient.isAuthenticated.mockResolvedValue(true);
    authClient.getIdentity.mockReturnValue(identity);

    const backendActor = { greet: jest.fn() } as unknown as BackendService;
    const createAuthenticatedActor = jest.fn().mockResolvedValue(backendActor) as unknown as CreateAuthenticatedActor;
    const createAnonymousActor = jest.fn() as unknown as CreateAnonymousActor;

    const service = createICService({
      createAuthClient: async () => authClient,
      createAnonymousActor,
      createAuthenticatedActor,
      logger: { error: jest.fn() },
    });

    await service.initialize();

    expect(createAuthenticatedActor).toHaveBeenCalledWith('backend', authClient);
    expect(service.backend).toBe(backendActor);
    expect(service.isAuthenticated).toBe(true);
    expect(service.currentIdentity).toBe(identity);
  });

  it('logs in and refreshes authenticated actors', async () => {
    const authClient = createMockAuthClient();
    const identity = { getPrincipal: jest.fn() } as unknown as Identity;
    authClient.isAuthenticated.mockResolvedValue(false);
    authClient.getIdentity.mockReturnValue(identity);

    const backendActor = { greet: jest.fn() } as unknown as BackendService;
    const createAuthenticatedActor = jest.fn().mockResolvedValue(backendActor) as unknown as CreateAuthenticatedActor;
    const createAnonymousActor = jest.fn().mockResolvedValue(backendActor) as unknown as CreateAnonymousActor;

    authClient.login.mockImplementation(({ onSuccess }: { onSuccess: () => void }) => {
      onSuccess();
    });

    const service = createICService({
      createAuthClient: async () => authClient,
      createAnonymousActor,
      createAuthenticatedActor,
      logger: { error: jest.fn() },
    });

    await service.initialize();
    const ok = await service.login();

    expect(ok).toBe(true);
    expect(authClient.login).toHaveBeenCalled();
    expect(createAuthenticatedActor).toHaveBeenCalledWith('backend', authClient);
    expect(service.isAuthenticated).toBe(true);
  });

  it('logs out and resets to anonymous actor', async () => {
    const authClient = createMockAuthClient();
    const identity = { getPrincipal: jest.fn() } as unknown as Identity;
    authClient.isAuthenticated.mockResolvedValue(true);
    authClient.getIdentity.mockReturnValue(identity);

    const backendActor = { greet: jest.fn() } as unknown as BackendService;
    const createAuthenticatedActor = jest.fn().mockResolvedValue(backendActor) as unknown as CreateAuthenticatedActor;
    const createAnonymousActor = jest.fn().mockResolvedValue(backendActor) as unknown as CreateAnonymousActor;

    const service = createICService({
      createAuthClient: async () => authClient,
      createAnonymousActor,
      createAuthenticatedActor,
      logger: { error: jest.fn() },
    });

    await service.initialize();
    await service.logout();

    expect(authClient.logout).toHaveBeenCalled();
    expect(createAnonymousActor).toHaveBeenCalled();
    expect(service.isAuthenticated).toBe(false);
  });

  it('logs initialization errors and throws a user-friendly message', async () => {
    const authClient = createMockAuthClient();
    const identity = { getPrincipal: jest.fn() } as unknown as Identity;
    authClient.isAuthenticated.mockResolvedValue(true);
    authClient.getIdentity.mockReturnValue(identity);

    const error = new Error('Actor init failed');
    const logger = { error: jest.fn() };
    const createAuthenticatedActor = jest.fn().mockRejectedValue(error) as unknown as CreateAuthenticatedActor;
    const createAnonymousActor = jest.fn() as unknown as CreateAnonymousActor;

    const service = createICService({
      createAuthClient: async () => authClient,
      createAnonymousActor,
      createAuthenticatedActor,
      logger,
    });

    await expect(service.initialize()).rejects.toThrow('IC service initialization failed');
    expect(logger.error).toHaveBeenCalledWith('Failed to initialize authenticated actors:', error);
    expect(logger.error).toHaveBeenCalledWith('Failed to initialize IC service:', error);
  });
});
