// mobile/src/config/react-query.ts
declare var module: { hot?: { dispose(callback: () => void): void } };

import { AppState, AppStateStatus } from 'react-native';
import { focusManager, onlineManager, QueryClient } from '@tanstack/react-query';

// Optional NetInfo integration for React Native / Expo
// If @react-native-community/netinfo is not installed, we guard the dynamic import.
type NetInfoModule = typeof import('@react-native-community/netinfo');

let lifecycleConfigured = false;

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Sensible defaults for mobile latency
      staleTime: 30_000,
      gcTime: 5 * 60_000,
      refetchOnWindowFocus: true,
      refetchOnReconnect: true,
      refetchOnMount: false,
      retry: 2,
    },
    mutations: {
      retry: 1,
    },
  },
});

/**
 * Wire TanStack Query focus/online managers to Expo lifecycle.
 * Call once at app startup, before rendering QueryClientProvider.
 */
export const configureReactQueryLifecycle = async () => {
  if (lifecycleConfigured) return;
  lifecycleConfigured = true;

  // Focus (foreground/background) via AppState
  const onAppStateChange = (state: AppStateStatus) => {
    const isFocused = state === 'active';
    focusManager.setFocused(isFocused);
  };

  // Initialize with current state
  onAppStateChange(AppState.currentState);

  const appStateSubscription = AppState.addEventListener('change', onAppStateChange);

  // Online manager via NetInfo, if present
  try {
    const NetInfo: NetInfoModule = await import('@react-native-community/netinfo');
    const netUnsub = NetInfo.addEventListener((state) => {
      // Consider connected only if we have network and internet reachability
      const online = Boolean(state.isConnected && (state.isInternetReachable ?? true));
      onlineManager.setOnline(online);
    });

    // Clean up on dev HMR reloads
    if ((module as any).hot) {
      (module as any).hot.dispose(() => {
        appStateSubscription.remove();
        netUnsub();
      });
    }
  } catch (_e) {
    // NetInfo not available; fall back to assuming online
    onlineManager.setOnline(true);
    if ((module as any).hot) {
      (module as any).hot.dispose(() => {
        appStateSubscription.remove();
      });
    }
  }
};

