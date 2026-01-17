import type { BackendService } from '../../config/canisters';
import { createUserService } from '../user-service';

describe('user-service', () => {
  it('throws when backend is not initialized', async () => {
    const service = createUserService({ getBackend: () => null });

    await expect(service.greet()).rejects.toThrow('Backend actor not initialized');
  });

  it('calls greet on the backend actor', async () => {
    const backend = {
      greet: jest.fn().mockResolvedValue('Hello'),
    } as unknown as BackendService;

    const service = createUserService({ getBackend: () => backend });

    await expect(service.greet()).resolves.toBe('Hello');
    expect(backend.greet).toHaveBeenCalledWith('World');
  });

  it('logs and rethrows backend errors', async () => {
    const error = new Error('Boom');
    const backend = {
      greet: jest.fn().mockRejectedValue(error),
    } as unknown as BackendService;
    const logger = { error: jest.fn() };

    const service = createUserService({ getBackend: () => backend, logger });

    await expect(service.greet()).rejects.toBe(error);
    expect(logger.error).toHaveBeenCalledWith('Failed to get greeting:', error);
  });
});
