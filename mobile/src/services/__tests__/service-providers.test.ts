import { getBackend, setBackendProvider } from '../service-providers';

describe('service-providers', () => {
  afterEach(() => {
    setBackendProvider(() => null);
  });

  it('returns null by default', () => {
    expect(getBackend()).toBeNull();
  });

  it('returns the provided backend', () => {
    const backend = { greet: jest.fn() };

    setBackendProvider(() => backend as any);

    expect(getBackend()).toBe(backend);
  });
});
