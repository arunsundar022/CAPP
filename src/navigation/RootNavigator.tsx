import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { RootStackParamList } from './types';
import { useAuth } from '../context/AuthContext';
import AuthStack from './AuthStack';
import OnboardingStack from './OnboardingStack';
import MainAppNavigator from './MainAppNavigator';
import { navTheme } from './AppTabs';
import { CappColors } from '../theme';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: CappColors.background, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={CappColors.accent} size="large" />
      </View>
    );
  }

  // Conditional screen rendering — React Navigation automatically transitions
  // when the available screens change. This is the recommended auth-flow pattern:
  // https://reactnavigation.org/docs/auth-flow
  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator screenOptions={{ headerShown: false, animation: 'fade' }}>
        {!user ? (
          <Stack.Screen name="Auth" component={AuthStack} />
        ) : !user.onboardingComplete ? (
          <Stack.Screen name="Onboarding" component={OnboardingStack} />
        ) : (
          <Stack.Screen name="MainApp" component={MainAppNavigator} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
