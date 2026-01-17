import React from 'react';
import { render, screen } from '@testing-library/react-native';
import '@testing-library/jest-native/extend-expect';

const mockUseCanister = jest.fn();
const mockUseCanisterQuery = jest.fn();

jest.mock('../../hooks/useCanister', () => ({
  useCanister: (...args: any[]) => mockUseCanister(...args),
  useCanisterQuery: (...args: any[]) => mockUseCanisterQuery(...args),
}));

jest.mock('../../services/user-service', () => ({
  userService: {
    greet: jest.fn(),
  },
}));

import { Hello } from '../../components/Hello';
import { userService } from '../../services/user-service';

describe('Hello component', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('renders loading state', () => {
    mockUseCanister.mockReturnValue({ isInitialized: false, isLoading: false, error: null });
    mockUseCanisterQuery.mockReturnValue({ data: undefined, isFetching: true, error: null });

    render(<Hello />);
    expect(screen.getByTestId('greet-loading')).toHaveTextContent('Loading...');
  });

  it('renders error state', () => {
    mockUseCanister.mockReturnValue({ isInitialized: true, isLoading: false, error: null });
    mockUseCanisterQuery.mockReturnValue({ data: undefined, isFetching: false, error: new Error('Boom') });

    render(<Hello />);
    expect(screen.getByTestId('greet-error')).toHaveTextContent('Error: Boom');
  });

  it('renders greeting text', () => {
    mockUseCanister.mockReturnValue({ isInitialized: true, isLoading: false, error: null });
    mockUseCanisterQuery.mockReturnValue({ data: 'Hello from canister', isFetching: false, error: null });

    render(<Hello />);
    expect(screen.getByTestId('greet-text')).toHaveTextContent(
      'Open up App.tsx to start working on your app! Hello from canister'
    );
  });

  it('uses userService.greet as the query fetcher', async () => {
    const greetMock = userService.greet as jest.Mock;
    greetMock.mockResolvedValue('Hello');

    mockUseCanister.mockReturnValue({ isInitialized: true, isLoading: false, error: null });

    let fetcher: (() => Promise<unknown>) | null = null;
    mockUseCanisterQuery.mockImplementation((_name, _method, queryFn) => {
      fetcher = queryFn;
      return { data: undefined, isFetching: false, error: null };
    });

    render(<Hello />);

    expect(fetcher).not.toBeNull();
    await fetcher!();
    expect(greetMock).toHaveBeenCalled();
  });
});
