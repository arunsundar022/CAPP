import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  saveProgramProgress, loadProgramProgress,
  clearProgramProgress, advanceProgramDay,
} from '../../services/programStorage';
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

describe('programStorage', () => {
  it('returns null when no progress saved', async () => {
    const p = await loadProgramProgress();
    expect(p).toBeNull();
  });

  it('saves and loads progress correctly', async () => {
    await saveProgramProgress(baseProgress);
    const loaded = await loadProgramProgress();
    expect(loaded).toEqual(baseProgress);
  });

  it('clears progress', async () => {
    await saveProgramProgress(baseProgress);
    await clearProgramProgress();
    const loaded = await loadProgramProgress();
    expect(loaded).toBeNull();
  });

  it('advanceProgramDay increments currentDay', async () => {
    await saveProgramProgress(baseProgress);
    const updated = await advanceProgramDay(baseProgress);
    expect(updated.currentDay).toBe(2);
    expect(updated.currentWeek).toBe(1);
  });

  it('advanceProgramDay adds completed day marker', async () => {
    const updated = await advanceProgramDay(baseProgress);
    expect(updated.completedDays).toContain('w1d1');
  });

  it('advanceProgramDay persists the updated progress', async () => {
    await advanceProgramDay(baseProgress);
    const loaded = await loadProgramProgress();
    expect(loaded?.currentDay).toBe(2);
  });

  it('advanceProgramDay updates lastActivityAt', async () => {
    const before = new Date().toISOString();
    const updated = await advanceProgramDay(baseProgress);
    expect(new Date(updated.lastActivityAt).getTime()).toBeGreaterThanOrEqual(new Date(before).getTime());
  });
});
