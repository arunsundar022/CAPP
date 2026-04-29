import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import type { RootTabParamList } from './types';
import HomeScreen from '../screens/HomeScreen';
import SkillsScreen from '../screens/SkillsScreen';
import WorkoutScreen from '../screens/WorkoutScreen';
import HealthScreen from '../screens/HealthScreen';
import { CappColors } from '../theme';

const Tab = createBottomTabNavigator<RootTabParamList>();

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: CappColors.background,
    card: '#0F0F0F',
    text: CappColors.textPrimary,
    border: CappColors.border,
    primary: CappColors.accent,
    notification: CappColors.accent,
  },
};

export default function AppTabs() {
  return (
    <NavigationContainer theme={navTheme}>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: CappColors.accent,
          tabBarInactiveTintColor: CappColors.textSecondary,
          tabBarStyle: {
            backgroundColor: '#0F0F0F',
            borderTopColor: CappColors.border,
          },
          tabBarLabelStyle: {
            fontSize: 11,
            fontWeight: '600',
          },
        }}
      >
        <Tab.Screen name="Home" component={HomeScreen} />
        <Tab.Screen name="Skills" component={SkillsScreen} />
        <Tab.Screen name="Workout" component={WorkoutScreen} />
        <Tab.Screen name="Health" component={HealthScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
