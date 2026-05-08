import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  loadWorkoutDraft, saveWorkoutDraft, clearWorkoutDraft,
  saveWorkoutToHistory, loadWorkoutHistory,
  type WorkoutDraft, type CompletedWorkout,
} from '../../services/workoutStorage';

const mockDraft: WorkoutDraft = {
  templateId: 'upper_body_day',
  isRunning: false,
  startedAt: null,
  elapsedSec: 0,
  activeIndex: 0,
  completedExerciseIds: [],
  logs: [],
};

const mockSession: CompletedWorkout = {
  id: 'workout-1',
  templateId: 'upper_body_day',
  focus: 'Upper body',
  durationSec: 1800,
  completedAt: new Date().toISOString(),
  totalSets: 12,
  exercises: [{ name: 'Pull-ups', sets: 4 }],
};

beforeEach(() => {
  (AsyncStorage.clear as jest.Mock)();
});

describe('workoutStorage — draft', () => {
  it('returns null when no draft is saved', async () => {
    const draft = await loadWorkoutDraft();
    expect(draft).toBeNull();
  });

  it('saves and loads a draft correctly', async () => {
    await saveWorkoutDraft(mockDraft);
    const loaded = await loadWorkoutDraft();
    expect(loaded).toEqual(mockDraft);
  });

  it('saves draft with updated elapsed time', async () => {
    const updated = { ...mockDraft, elapsedSec: 300, isRunning: true };
    await saveWorkoutDraft(updated);
    const loaded = await loadWorkoutDraft();
    expect(loaded?.elapsedSec).toBe(300);
    expect(loaded?.isRunning).toBe(true);
  });

  it('clears draft correctly', async () => {
    await saveWorkoutDraft(mockDraft);
    await clearWorkoutDraft();
    const loaded = await loadWorkoutDraft();
    expect(loaded).toBeNull();
  });

  it('returns null if stored value is corrupt JSON', async () => {
    await AsyncStorage.setItem('capp/workout/draft/v1', 'not-json{{{');
    const loaded = await loadWorkoutDraft();
    expect(loaded).toBeNull();
  });
});

describe('workoutStorage — history', () => {
  it('returns empty array when no history exists', async () => {
    const history = await loadWorkoutHistory();
    expect(history).toEqual([]);
  });

  it('saves a session and loads it back', async () => {
    await saveWorkoutToHistory(mockSession);
    const history = await loadWorkoutHistory();
    expect(history).toHaveLength(1);
    expect(history[0].id).toBe('workout-1');
  });

  it('prepends new sessions to history (most recent first)', async () => {
    const older: CompletedWorkout = { ...mockSession, id: 'workout-old', completedAt: '2025-01-01T00:00:00Z' };
    const newer: CompletedWorkout = { ...mockSession, id: 'workout-new', completedAt: '2025-06-01T00:00:00Z' };
    await saveWorkoutToHistory(older);
    await saveWorkoutToHistory(newer);
    const history = await loadWorkoutHistory();
    expect(history[0].id).toBe('workout-new');
    expect(history[1].id).toBe('workout-old');
  });

  it('preserves a maximum of 50 sessions', async () => {
    const sessions = Array.from({ length: 55 }, (_, i) => ({
      ...mockSession,
      id: `workout-${i}`,
    }));
    for (const s of sessions) {
      await saveWorkoutToHistory(s);
    }
    const history = await loadWorkoutHistory();
    expect(history.length).toBeLessThanOrEqual(50);
  });

  it('saves totalVolumeKg when provided', async () => {
    await saveWorkoutToHistory({ ...mockSession, totalVolumeKg: 240.5 });
    const history = await loadWorkoutHistory();
    expect(history[0].totalVolumeKg).toBe(240.5);
  });
});
