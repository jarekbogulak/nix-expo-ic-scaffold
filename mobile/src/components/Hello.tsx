import { StyleSheet, Text, View } from 'react-native';
import { useCanister, useCanisterQuery } from '../hooks/useCanister';
import { userService } from '../services/user-service';

export function Hello() {
  const { isInitialized, isLoading, error: initError } = useCanister();

  const {
    data: greet,
    isFetching: isGreetingLoading,
    error,
  } = useCanisterQuery('backend', 'greet', () => userService.greet(), [], {
    enabled: isInitialized,
    staleTime: 30_000,
  });

  const greetingError = error ? (error instanceof Error ? error.message : String(error)) : null;

  return (
    <View style={styles.container}>
      {!isInitialized && isLoading && (
        <Text testID="canister-init-loading" style={styles.statusText}>
          Initializing canister...
        </Text>
      )}
      {initError && (
        <Text testID="canister-init-error" style={styles.statusText}>
          Init error: {initError}
        </Text>
      )}
      {isGreetingLoading && (
        <Text testID="greet-loading" style={styles.statusText}>
          Loading...
        </Text>
      )}
      {greetingError && (
        <Text testID="greet-error" style={styles.statusText}>
          Error: {greetingError}
        </Text>
      )}
      {greet && (
        <View style={styles.greetingContainer}>
          <Text testID="greet-text" style={styles.greetingText}>
            {greet}
          </Text>
          <Text testID="greet-tip" style={styles.tipText}>
            Open up App.tsx to start working on your app!
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    padding: 16,
  },
  greetingContainer: {
    alignItems: 'center',
  },
  greetingText: {
    fontSize: 22,
    fontWeight: '600',
    marginBottom: 6,
    textAlign: 'center',
  },
  tipText: {
    color: '#6b7280',
    textAlign: 'center',
  },
  statusText: {
    marginBottom: 6,
    textAlign: 'center',
  },
});
