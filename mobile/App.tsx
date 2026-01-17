import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import { QueryClientProvider } from '@tanstack/react-query';
import { Hello } from './src/components/Hello';
import { queryClient, configureReactQueryLifecycle } from './src/config/react-query';

// Wire lifecycle managers for focus/online. Fire and forget.
configureReactQueryLifecycle();

export default function App() {
    return (
        <QueryClientProvider client={queryClient}>
            <View style={styles.container} testID="app-root">
                <Hello />
                <StatusBar style="auto" />
            </View>
        </QueryClientProvider>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
    },
});
