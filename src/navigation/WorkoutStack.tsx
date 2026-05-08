import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { WorkoutStackParamList } from './types';
import WorkoutHomeScreen from '../screens/workout/WorkoutHomeScreen';
import ActiveWorkoutScreen from '../screens/WorkoutScreen';
import ExerciseDetailScreen from '../screens/workout/ExerciseDetailScreen';
import WorkoutSummaryScreen from '../screens/workout/WorkoutSummaryScreen';
import LibraryScreen from '../screens/LibraryScreen';

const Stack = createNativeStackNavigator<WorkoutStackParamList>();

export default function WorkoutStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="WorkoutHome" component={WorkoutHomeScreen} />
      <Stack.Screen name="ActiveWorkout" component={ActiveWorkoutScreen} />
      <Stack.Screen name="ExerciseDetail" component={ExerciseDetailScreen} />
      <Stack.Screen name="WorkoutSummary" component={WorkoutSummaryScreen} />
      <Stack.Screen name="Library" component={LibraryScreen} />
    </Stack.Navigator>
  );
}
