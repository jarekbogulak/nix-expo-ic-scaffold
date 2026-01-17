import type { BackendService } from '../config/canisters';

type BackendProvider = () => BackendService | null;

let backendProvider: BackendProvider = () => null;

export const setBackendProvider = (provider: BackendProvider): void => {
  backendProvider = provider;
};

export const getBackend = (): BackendService | null => backendProvider();
