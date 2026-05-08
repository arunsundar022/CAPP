import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'capp/rep_calibration/v1';

export interface RepCalibration {
  exerciseId: string;
  threshold: number;
  minIntervalMs: number;
  calibratedAt: string;
}

// Research-backed defaults per exercise category
const DEFAULTS: Record<string, { threshold: number; minIntervalMs: number }> = {
  // Pull exercises
  pullup_strict:   { threshold: 1.5, minIntervalMs: 700 },
  pullup_negative: { threshold: 1.5, minIntervalMs: 700 },
  chinup:          { threshold: 1.5, minIntervalMs: 700 },
  chest_to_bar:    { threshold: 1.6, minIntervalMs: 700 },
  archer_pullup:   { threshold: 1.5, minIntervalMs: 800 },
  // Push exercises
  pushup_strict:   { threshold: 1.4, minIntervalMs: 600 },
  pushup_diamond:  { threshold: 1.4, minIntervalMs: 600 },
  pushup_wide:     { threshold: 1.4, minIntervalMs: 600 },
  archer_pushup:   { threshold: 1.4, minIntervalMs: 700 },
  pike_pushup:     { threshold: 1.35, minIntervalMs: 700 },
  dip_strict:      { threshold: 1.4, minIntervalMs: 700 },
  dip_bench:       { threshold: 1.35, minIntervalMs: 650 },
  // Legs
  bodyweight_squat:   { threshold: 1.3, minIntervalMs: 800 },
  jump_squat:         { threshold: 1.8, minIntervalMs: 900 },
  bulgarian_split_squat: { threshold: 1.3, minIntervalMs: 900 },
  burpee:             { threshold: 1.7, minIntervalMs: 1100 },
};

const FALLBACK = { threshold: 1.4, minIntervalMs: 700 };

export function getDefaultCalibration(exerciseId: string) {
  return DEFAULTS[exerciseId] ?? FALLBACK;
}

export async function loadAllCalibrations(): Promise<Record<string, RepCalibration>> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export async function saveCalibration(cal: RepCalibration): Promise<void> {
  try {
    const all = await loadAllCalibrations();
    all[cal.exerciseId] = cal;
    await AsyncStorage.setItem(KEY, JSON.stringify(all));
  } catch (e) {
    console.error('Failed to save rep calibration', e);
  }
}

export async function getCalibration(exerciseId: string): Promise<RepCalibration> {
  const all = await loadAllCalibrations();
  if (all[exerciseId]) return all[exerciseId];
  const def = getDefaultCalibration(exerciseId);
  return { exerciseId, ...def, calibratedAt: '' };
}
