import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { MainAppParamList } from './types';
import AppTabs from './AppTabs';
import ProfileScreen from '../screens/ProfileScreen';

const Stack = createNativeStackNavigator<MainAppParamList>();

export default function MainAppNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Tabs" component={AppTabs} />
      <Stack.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ animation: 'slide_from_right' }}
      />
    </Stack.Navigator>
  );
}
