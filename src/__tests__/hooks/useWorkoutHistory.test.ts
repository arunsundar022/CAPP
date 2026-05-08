import { renderHook, act, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useWorkoutHistory } from '../../hooks/useWorkoutHistory';
import { saveWorkoutToHistory } from '../../services/workoutStorage';
import type { CompletedWorkout } from '../../services/workoutStorage';

const makeSession = (id: string, daysAgo = 0): CompletedWorkout => ({
  id,
  templateId: 'upper_body_day',
  focus: 'Upper body',
  durationSec: 1800,
  completedAt: new Date(Date.now() - daysAgo * 86400000).toISOString(),
  totalSets: 10,
  exercises: [{ name: 'Pull-ups', sets: 3 }],
});

beforeEach(() => (AsyncStorage.clear as jest.Mock)());

describe('useWorkoutHistory', () => {
  it('returns empty history initially', async () => {
    const { result } = renderHook(() => useWorkoutHistory());
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.history).toEqual([]);
  });

  it('loads existing history from storage', async () => {
    await saveWorkoutToHistory(makeSession('w1'));
    await saveWorkoutToHistory(makeSession('w2'));
    const { result } = renderHook(() => useWorkoutHistory());
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.history.length).toBe(2);
  });

  it('refresh picks up newly saved sessions', async () => {
    const { result } = renderHook(() => useWorkoutHistory());
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.history.length).toBe(0);

    await saveWorkoutToHistory(makeSession('w3'));

    await act(async () => {
      await result.current.refresh();
    });

    expect(result.current.history.length).toBe(1);
  });

  it('history is ordered newest first', async () => {
    await saveWorkoutToHistory(makeSession('old', 5));
    await saveWorkoutToHistory(makeSession('new', 0));
    const { result } = renderHook(() => useWorkoutHistory());
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.history[0].id).toBe('new');
    expect(result.current.history[1].id).toBe('old');
  });
});
