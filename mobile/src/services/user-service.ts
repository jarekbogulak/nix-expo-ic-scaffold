import type { BackendService } from '../config/canisters';
import { getBackend } from './service-providers';

export type UserService = {
  greet: () => Promise<string>;
};

type UserServiceDeps = {
  getBackend?: () => BackendService | null;
  logger?: Pick<Console, 'error'>;
};

export const createUserService = (deps: UserServiceDeps = {}): UserService => {
  const resolvedDeps = {
    getBackend: deps.getBackend ?? getBackend,
    logger: deps.logger ?? console,
  };

  const ensureBackendActor = (): BackendService => {
    const backend = resolvedDeps.getBackend();
    if (!backend) {
      throw new Error('Backend actor not initialized. Call initialize() first.');
    }
    return backend;
  };

  const greet = async (): Promise<string> => {
    const backend = ensureBackendActor();

    try {
      return await backend.greet('World');
    } catch (error) {
      resolvedDeps.logger.error('Failed to get greeting:', error);
      throw error;
    }
  };

  return {
    greet,
  };
};

export const userService = createUserService();
