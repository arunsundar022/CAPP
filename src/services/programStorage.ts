import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ProgramProgress } from '../models/program';

const PROGRAM_PROGRESS_KEY = 'capp/program/progress/v1';

export async function saveProgramProgress(progress: ProgramProgress): Promise<void> {
  try {
    await AsyncStorage.setItem(PROGRAM_PROGRESS_KEY, JSON.stringify(progress));
  } catch (e) {
    console.error('Failed to save program progress', e);
  }
}

export async function loadProgramProgress(): Promise<ProgramProgress | null> {
  try {
    const raw = await AsyncStorage.getItem(PROGRAM_PROGRESS_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function clearProgramProgress(): Promise<void> {
  await AsyncStorage.removeItem(PROGRAM_PROGRESS_KEY);
}

export async function advanceProgramDay(current: ProgramProgress): Promise<ProgramProgress> {
  const updated: ProgramProgress = {
    ...current,
    completedDays: [...current.completedDays, `w${current.currentWeek}d${current.currentDay}`],
    currentDay: current.currentDay + 1,
    lastActivityAt: new Date().toISOString(),
  };
  await saveProgramProgress(updated);
  return updated;
}
