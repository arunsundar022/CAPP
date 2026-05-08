import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  saveSkillProgress, loadSkillProgress, clearSkillProgress,
} from '../../services/skillStorage';

beforeEach(() => (AsyncStorage.clear as jest.Mock)());

describe('skillStorage', () => {
  it('returns null when nothing saved', async () => {
    expect(await loadSkillProgress()).toBeNull();
  });

  it('saves and loads skill progress', async () => {
    const progress = {
      pullup_strict: { state: 'active' as const },
      dead_hang: { state: 'unlocked' as const, completedAt: '2026-01-01T00:00:00Z' },
    };
    await saveSkillProgress(progress);
    const loaded = await loadSkillProgress();
    expect(loaded?.pullup_strict?.state).toBe('active');
    expect(loaded?.dead_hang?.state).toBe('unlocked');
  });

  it('overwrites existing progress on save', async () => {
    await saveSkillProgress({ pullup_strict: { state: 'active' } });
    await saveSkillProgress({ pullup_strict: { state: 'unlocked' } });
    const loaded = await loadSkillProgress();
    expect(loaded?.pullup_strict?.state).toBe('unlocked');
  });

  it('clears skill progress', async () => {
    await saveSkillProgress({ plank: { state: 'unlocked' } });
    await clearSkillProgress();
    expect(await loadSkillProgress()).toBeNull();
  });
});
