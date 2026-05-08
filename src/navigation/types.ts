import type { NavigatorScreenParams } from '@react-navigation/native';

export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  Onboarding: NavigatorScreenParams<OnboardingStackParamList>;
  MainApp: NavigatorScreenParams<RootTabParamList>;
};

export type AuthStackParamList = {
  Welcome: undefined;
  SignIn: undefined;
  SignUp: undefined;
  ForgotPassword: undefined;
};

export type OnboardingStackParamList = {
  OnboardingName: undefined;
  OnboardingGoal: undefined;
  OnboardingLevel: undefined;
  OnboardingEquipment: undefined;
  OnboardingSchedule: undefined;
  OnboardingHealth: undefined;
  OnboardingBenchmarks: undefined;
};

export type RootTabParamList = {
  Home: undefined;
  Skills: undefined;
  Workout: NavigatorScreenParams<WorkoutStackParamList>;
  Progress: undefined;
  Health: undefined;
};

export type MainAppParamList = {
  Tabs: NavigatorScreenParams<RootTabParamList>;
  Profile: undefined;
};

export type WorkoutStackParamList = {
  WorkoutHome: undefined;
  ActiveWorkout: { templateId: string; programDayId?: string };
  ExerciseDetail: { exerciseId: string };
  WorkoutSummary: { sessionId: string };
  Library: undefined;
};
