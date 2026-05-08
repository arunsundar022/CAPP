import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { OnboardingStackParamList } from './types';
import { OnboardingProvider } from '../context/OnboardingContext';
import OnboardingNameScreen from '../screens/onboarding/OnboardingNameScreen';
import OnboardingGoalScreen from '../screens/onboarding/OnboardingGoalScreen';
import OnboardingLevelScreen from '../screens/onboarding/OnboardingLevelScreen';
import OnboardingEquipmentScreen from '../screens/onboarding/OnboardingEquipmentScreen';
import OnboardingScheduleScreen from '../screens/onboarding/OnboardingScheduleScreen';
import OnboardingHealthScreen from '../screens/onboarding/OnboardingHealthScreen';
import OnboardingBenchmarksScreen from '../screens/onboarding/OnboardingBenchmarksScreen';

const Stack = createNativeStackNavigator<OnboardingStackParamList>();

export default function OnboardingStack() {
  return (
    <OnboardingProvider>
      <Stack.Navigator screenOptions={{ headerShown: false, gestureEnabled: false }}>
        <Stack.Screen name="OnboardingName" component={OnboardingNameScreen} />
        <Stack.Screen name="OnboardingGoal" component={OnboardingGoalScreen} />
        <Stack.Screen name="OnboardingLevel" component={OnboardingLevelScreen} />
        <Stack.Screen name="OnboardingEquipment" component={OnboardingEquipmentScreen} />
        <Stack.Screen name="OnboardingSchedule" component={OnboardingScheduleScreen} />
        <Stack.Screen name="OnboardingHealth" component={OnboardingHealthScreen} />
        <Stack.Screen name="OnboardingBenchmarks" component={OnboardingBenchmarksScreen} />
      </Stack.Navigator>
    </OnboardingProvider>
  );
}
