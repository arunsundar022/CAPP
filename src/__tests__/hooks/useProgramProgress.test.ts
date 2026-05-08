import { renderHook, act, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { saveProgramProgress } from '../../services/programStorage';
import { useProgramProgress } from '../../hooks/useProgramProgress';
import type { ProgramProgress } from '../../models/program';

const baseProgress: ProgramProgress = {
  programId: 'bw_beginner_fitness',
  startedAt: '2026-01-01T00:00:00Z',
  currentWeek: 1,
  currentDay: 1,
  completedDays: [],
  lastActivityAt: '2026-01-01T00:00:00Z',
};

beforeEach(() => (AsyncStorage.clear as jest.Mock)());

describe('useProgramProgress', () => {
  it('hydrates to null when no progress is saved', async () => {
    const { result } = renderHook(() => useProgramProgress());
    await waitFor(() => expect(result.current.hydrated).toBe(true));
    expect(result.current.progress).toBeNull();
    expect(result.current.program).toBeNull();
  });

  it('loads saved program progress and resolves the program', async () => {
    await saveProgramProgress(baseProgress);
    const { result } = renderHook(() => useProgramProgress());
    await waitFor(() => expect(result.current.hydrated).toBe(true));
    expect(result.current.progress?.programId).toBe('bw_beginner_fitness');
    expect(result.current.program?.id).toBe('bw_beginner_fitness');
  });

  it('todayDay resolves to the correct day from the program', async () => {
    await saveProgramProgress(baseProgress);
    const { result } = renderHook(() => useProgramProgress());
    await waitFor(() => expect(result.current.hydrated).toBe(true));
    expect(result.current.todayDay).toBeDefined();
    expect(typeof result.current.todayDay?.dayNumber).toBe('number');
  });

  it('advance increments currentDay', async () => {
    await saveProgramProgress(baseProgress);
    const { result } = renderHook(() => useProgramProgress());
    await waitFor(() => expect(result.current.hydrated).toBe(true));

    await act(async () => {
      await result.current.advance();
    });

    expect(result.current.progress?.currentDay).toBe(2);
  });

  it('advance records the completed day', async () => {
    await saveProgramProgress(baseProgress);
    const { result } = renderHook(() => useProgramProgress());
    await waitFor(() => expect(result.current.hydrated).toBe(true));

    await act(async () => { await result.current.advance(); });

    expect(result.current.progress?.completedDays).toContain('w1d1');
  });

  it('completionPercent is 0 initially', async () => {
    await saveProgramProgress(baseProgress);
    const { result } = renderHook(() => useProgramProgress());
    await waitFor(() => expect(result.current.hydrated).toBe(true));
    expect(result.current.completionPercent).toBe(0);
  });

  it('completionPercent increases after advancing days', async () => {
    await saveProgramProgress(baseProgress);
    const { result } = renderHook(() => useProgramProgress());
    await waitFor(() => expect(result.current.hydrated).toBe(true));

    await act(async () => { await result.current.advance(); });
    await act(async () => { await result.current.advance(); });

    expect(result.current.completionPercent).toBeGreaterThan(0);
  });
});
