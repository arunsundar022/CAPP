import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from './src/context/AuthContext';
import RootNavigator from './src/navigation/RootNavigator';
import { ErrorBoundary } from './src/components/ErrorBoundary';

export default function App() {
  return (
    <ErrorBoundary fallbackLabel="The app encountered an unexpected error. Please restart.">
      <SafeAreaProvider>
        <View style={{ flex: 1, backgroundColor: '#0A0A0A' }}>
          <AuthProvider>
            <RootNavigator />
          </AuthProvider>
        </View>
        <StatusBar style="light" />
      </SafeAreaProvider>
    </ErrorBoundary>
  );
}
