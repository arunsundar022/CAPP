import AsyncStorage from '@react-native-async-storage/async-storage';
import type { SetLog } from '../models';

const WORKOUT_DRAFT_KEY = 'capp/workout/draft/v1';
const WORKOUT_HISTORY_KEY = 'capp/workout/history/v1';

export type WorkoutDraft = {
  templateId: string;
  isRunning: boolean;
  startedAt: string | null;
  elapsedSec: number;
  activeIndex: number;
  completedExerciseIds: string[];
  logs: SetLog[];
};

export interface CompletedWorkout {
  id: string;
  templateId: string;
  focus: string;
  durationSec: number;
  completedAt: string;
  totalSets: number;
  totalVolumeKg?: number;
  exercises: {
    name: string;
    sets: number;
  }[];
}

export async function loadWorkoutDraft(): Promise<WorkoutDraft | null> {
  const raw = await AsyncStorage.getItem(WORKOUT_DRAFT_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as WorkoutDraft;
    return parsed;
  } catch {
    return null;
  }
}

export async function saveWorkoutDraft(draft: WorkoutDraft): Promise<void> {
  await AsyncStorage.setItem(WORKOUT_DRAFT_KEY, JSON.stringify(draft));
}

export async function clearWorkoutDraft(): Promise<void> {
  await AsyncStorage.removeItem(WORKOUT_DRAFT_KEY);
}

export async function saveWorkoutToHistory(workout: CompletedWorkout): Promise<void> {
  try {
    const existingRaw = await AsyncStorage.getItem(WORKOUT_HISTORY_KEY);
    const history: CompletedWorkout[] = existingRaw ? JSON.parse(existingRaw) : [];
    history.unshift(workout); // Add to beginning
    await AsyncStorage.setItem(WORKOUT_HISTORY_KEY, JSON.stringify(history.slice(0, 50))); // Keep last 50
  } catch (e) {
    console.error('Failed to save workout history', e);
  }
}

export async function loadWorkoutHistory(): Promise<CompletedWorkout[]> {
  try {
    const raw = await AsyncStorage.getItem(WORKOUT_HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

