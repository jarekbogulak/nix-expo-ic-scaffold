// mobile/src/hooks/useCanister.ts
import { useMemo } from 'react';
import {
  useMutation,
  useQuery,
  useQueryClient,
  QueryKey,
  UseQueryOptions,
  UseMutationOptions,
} from '@tanstack/react-query';
import { icService } from '../services/ic-service';
import type { ICService } from '../services/ic-service';

export const canisterKey = (
  name: string,
  method: string,
  ...params: unknown[]
) => ['canister', name, method, ...params] as const;

type UseCanisterState = {
  isInitialized: boolean;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
};

type UseCanisterReturn = UseCanisterState & {
  login: () => Promise<boolean>;
  logout: () => Promise<void>;
  service: ICService;
  retry: () => Promise<void>;
};

export const useCanister = (): UseCanisterReturn => {
  const queryClient = useQueryClient();

  const initQuery = useQuery({
    queryKey: ['canister', 'auth', 'initialize'],
    queryFn: async () => {
      await icService.initialize();
      return { isAuthenticated: icService.isAuthenticated };
    },
    staleTime: Infinity,
    gcTime: Infinity,
    retry: 1,
  });

  const loginMutation = useMutation({
    mutationFn: () => icService.login(),
    onSuccess: async () => {
      // Invalidate everything under 'canister' since identity can change access
      await queryClient.invalidateQueries({ queryKey: ['canister'] });
    },
  });

  const logoutMutation = useMutation({
    mutationFn: () => icService.logout(),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['canister'] });
    },
  });

  const state: UseCanisterState = useMemo(
    () => ({
      isInitialized: initQuery.status !== 'pending',
      isAuthenticated:
        (initQuery.data?.isAuthenticated ?? false) || icService.isAuthenticated,
      isLoading:
        initQuery.status === 'pending' ||
        loginMutation.status === 'pending' ||
        logoutMutation.status === 'pending',
      error:
        (initQuery.error instanceof Error && initQuery.error.message) ||
        (loginMutation.error instanceof Error && loginMutation.error.message) ||
        (logoutMutation.error instanceof Error && logoutMutation.error.message) ||
        null,
    }),
    [initQuery, loginMutation.status, loginMutation.error, logoutMutation.status, logoutMutation.error]
  );

  return {
    ...state,
    login: async () => {
      const ok = await loginMutation.mutateAsync();
      return Boolean(ok);
    },
    logout: async () => {
      await logoutMutation.mutateAsync();
    },
    service: icService,
    retry: async () => {
      await initQuery.refetch();
    },
  };
};

// Generic TanStack Query wrapper for canister reads
export function useCanisterQuery<TData, TError = unknown, TParams extends unknown[] = []>(
  name: string,
  method: string,
  fetcher: (...params: TParams) => Promise<TData>,
  params: TParams,
  options?: Omit<UseQueryOptions<TData, TError, TData, QueryKey>, 'queryKey' | 'queryFn'> & {
    refetchInterval?: number | false;
  }
) {
  return useQuery<TData, TError, TData, QueryKey>({
    queryKey: canisterKey(name, method, ...params),
    queryFn: () => fetcher(...params),
    staleTime: options?.staleTime ?? 30_000,
    refetchInterval: options?.refetchInterval,
    ...options,
  });
}

// Generic TanStack Mutation wrapper for canister writes
export function useCanisterMutation<TVariables, TData = unknown, TError = unknown, TContext = unknown>(
  name: string,
  method: string,
  mutator: (variables: TVariables) => Promise<TData>,
  options?: Omit<UseMutationOptions<TData, TError, TVariables, TContext>, 'mutationFn'> & {
    // Provide either static keys or a factory based on result/variables
    invalidate?: QueryKey[] | ((data: TData, variables: TVariables) => QueryKey[]);
  }
) {
  const queryClient = useQueryClient();

  return useMutation<TData, TError, TVariables, TContext>({
    mutationFn: mutator,
    onSuccess: async (data, variables, ctx) => {
      // User-specified minimal invalidation
      const keys = typeof options?.invalidate === 'function'
        ? options.invalidate(data, variables)
        : options?.invalidate;

      if (Array.isArray(keys) && keys.length) {
        await Promise.all(keys.map((key) => queryClient.invalidateQueries({ queryKey: key })));
      } else {
        // Fallback: invalidate same canister scope minimally
        await queryClient.invalidateQueries({ queryKey: ['canister', name] });
      }

      if (options?.onSuccess) {
        await options.onSuccess(data, variables, ctx);
      }
    },
    ...options,
  });
}

// Backwards-friendly operation helper with manual execute using Query
// Note: legacy useCanisterOperation has been removed in favor of useCanisterQuery/useCanisterMutation
