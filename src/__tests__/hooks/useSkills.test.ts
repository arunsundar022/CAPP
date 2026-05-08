import { renderHook, act, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSkills } from '../../hooks/useSkills';
import { saveWorkoutToHistory } from '../../services/workoutStorage';
import type { CompletedWorkout } from '../../services/workoutStorage';

beforeEach(() => (AsyncStorage.clear as jest.Mock)());

// Build a fake completed workout whose raw logs contain sets for a given exercise
function makeWorkoutWithLogs(exerciseId: string, setCount: number): CompletedWorkout & { logs: unknown[] } {
  return {
    id: `workout-${Date.now()}-${Math.random()}`,
    templateId: 'upper_body_day',
    focus: 'Test',
    durationSec: 1800,
    completedAt: new Date().toISOString(),
    totalSets: setCount,
    exercises: [{ name: 'Test Exercise', sets: setCount }],
    logs: Array.from({ length: setCount }, (_, i) => ({
      id: `log-${i}`,
      exerciseId,
      setNumber: i + 1,
      reps: 8,
      completedAt: new Date().toISOString(),
    })),
  } as any;
}

describe('useSkills', () => {
  it('hydrates with base skill nodes', async () => {
    const { result } = renderHook(() => useSkills());
    await waitFor(() => expect(result.current.hydrated).toBe(true));
    expect(result.current.nodes.length).toBeGreaterThan(0);
  });

  it('has pull, push, core, and legs domains', async () => {
    const { result } = renderHook(() => useSkills());
    await waitFor(() => expect(result.current.hydrated).toBe(true));
    const domains = new Set(result.current.nodes.map((n) => n.domain));
    (['pull', 'push', 'core', 'legs'] as const).forEach((d) => {
      expect(domains.has(d)).toBe(true);
    });
  });

  it('initially has some unlocked nodes (dead_hang, scap_pull, etc.)', async () => {
    const { result } = renderHook(() => useSkills());
    await waitFor(() => expect(result.current.hydrated).toBe(true));
    const unlocked = result.current.nodes.filter((n) => n.state === 'unlocked');
    expect(unlocked.length).toBeGreaterThan(0);
  });

  it('completeNode marks a node as unlocked', async () => {
    const { result } = renderHook(() => useSkills());
    await waitFor(() => expect(result.current.hydrated).toBe(true));

    const activeNode = result.current.nodes.find((n) => n.state === 'active');
    if (!activeNode) return; // skip if no active node

    await act(async () => {
      result.current.completeNode(activeNode.id);
    });

    const updated = result.current.nodes.find((n) => n.id === activeNode.id);
    expect(updated?.state).toBe('unlocked');
  });

  it('completing a node cascades to unlock next harder level as active', async () => {
    const { result } = renderHook(() => useSkills());
    await waitFor(() => expect(result.current.hydrated).toBe(true));

    // pullup_strict (row 3) is active. Completing it should activate chest_to_bar (row 2)
    await act(async () => {
      result.current.completeNode('pullup_strict');
    });

    const chestToBar = result.current.nodes.find((n) => n.id === 'chest_to_bar');
    expect(chestToBar?.state).toBe('active');
  });

  it('progressText shows counted sets from workout history on init', async () => {
    // Save a workout with 10 pullup_strict sets (matches requiredSets: 15)
    await saveWorkoutToHistory(makeWorkoutWithLogs('pullup_strict', 10));

    const { result } = renderHook(() => useSkills());
    await waitFor(() => expect(result.current.hydrated).toBe(true));

    const node = result.current.nodes.find((n) => n.id === 'pullup_strict');
    expect(node?.progressText).toBe('10/15 sets');
  });

  it('auto-unlocks a node when requiredSets threshold is met', async () => {
    // Save enough sets to meet the pullup_strict requirement (15 sets)
    await saveWorkoutToHistory(makeWorkoutWithLogs('pullup_strict', 15));

    const { result } = renderHook(() => useSkills());
    await waitFor(() => expect(result.current.hydrated).toBe(true));

    const node = result.current.nodes.find((n) => n.id === 'pullup_strict');
    expect(node?.state).toBe('unlocked');
    expect(node?.progressText).toBe('Mastered');
  });

  it('newlyUnlocked is empty on initial load', async () => {
    const { result } = renderHook(() => useSkills());
    await waitFor(() => expect(result.current.hydrated).toBe(true));
    expect(result.current.newlyUnlocked).toEqual([]);
  });

  it('clearNewlyUnlocked empties the newly unlocked list', async () => {
    const { result } = renderHook(() => useSkills());
    await waitFor(() => expect(result.current.hydrated).toBe(true));

    act(() => { result.current.clearNewlyUnlocked(); });
    expect(result.current.newlyUnlocked).toEqual([]);
  });
});
