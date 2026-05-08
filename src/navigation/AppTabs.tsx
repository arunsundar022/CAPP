import { View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { DefaultTheme } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import type { RootTabParamList } from './types';
import HomeScreen from '../screens/HomeScreen';
import SkillsScreen from '../screens/SkillsScreen';
import WorkoutStack from './WorkoutStack';
import ProgressScreen from '../screens/ProgressScreen';
import HealthScreen from '../screens/HealthScreen';
import { CappColors } from '../theme';

const Tab = createBottomTabNavigator<RootTabParamList>();

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: CappColors.background,
    card: CappColors.background,
    text: CappColors.textPrimary,
    border: CappColors.border,
    primary: CappColors.accent,
    notification: CappColors.accent,
  },
};

export { navTheme };

export default function AppTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: CappColors.accent,
        tabBarInactiveTintColor: CappColors.textSecondary,
        tabBarStyle: {
          backgroundColor: CappColors.background,
          borderTopColor: CappColors.border,
          borderTopWidth: 1,
          // Remove iOS default tab bar shadow
          elevation: 0,
          shadowOpacity: 0,
          shadowRadius: 0,
          shadowOffset: { width: 0, height: 0 },
        },
        tabBarBackground: () => (
          <View style={{ flex: 1, backgroundColor: CappColors.background }} />
        ),
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ tabBarIcon: ({ color, size }) => <Ionicons name="home" size={size} color={color} /> }}
      />
      <Tab.Screen
        name="Skills"
        component={SkillsScreen}
        options={{ tabBarIcon: ({ color, size }) => <Ionicons name="trophy" size={size} color={color} /> }}
      />
      <Tab.Screen
        name="Workout"
        component={WorkoutStack}
        options={{ tabBarIcon: ({ color, size }) => <Ionicons name="barbell" size={size} color={color} /> }}
      />
      <Tab.Screen
        name="Progress"
        component={ProgressScreen}
        options={{ tabBarIcon: ({ color, size }) => <Ionicons name="stats-chart" size={size} color={color} /> }}
      />
      <Tab.Screen
        name="Health"
        component={HealthScreen}
        options={{ tabBarIcon: ({ color, size }) => <Ionicons name="heart" size={size} color={color} /> }}
      />
    </Tab.Navigator>
  );
}
