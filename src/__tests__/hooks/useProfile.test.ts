import { renderHook, act, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useProfile } from '../../hooks/useProfile';

beforeEach(() => (AsyncStorage.clear as jest.Mock)());

describe('useProfile', () => {
  it('returns default profile on first load', async () => {
    const { result } = renderHook(() => useProfile());
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.profile.name).toBe('Athlete');
    expect(result.current.profile.weeklyGoalSessions).toBe(4);
  });

  it('loads a saved profile from AsyncStorage', async () => {
    await AsyncStorage.setItem('@capp_profile', JSON.stringify({ name: 'Alex', weeklyGoalSessions: 5 }));
    const { result } = renderHook(() => useProfile());
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.profile.name).toBe('Alex');
    expect(result.current.profile.weeklyGoalSessions).toBe(5);
  });

  it('updateProfile saves and updates state', async () => {
    const { result } = renderHook(() => useProfile());
    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => {
      await result.current.updateProfile({ name: 'Jordan' });
    });

    expect(result.current.profile.name).toBe('Jordan');
    const stored = JSON.parse((await AsyncStorage.getItem('@capp_profile'))!);
    expect(stored.name).toBe('Jordan');
  });

  it('updateProfile merges partial updates without overwriting other fields', async () => {
    const { result } = renderHook(() => useProfile());
    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => {
      await result.current.updateProfile({ name: 'Alex', weeklyGoalSessions: 5 });
    });
    await act(async () => {
      await result.current.updateProfile({ weeklyGoalSessions: 3 });
    });

    expect(result.current.profile.name).toBe('Alex');
    expect(result.current.profile.weeklyGoalSessions).toBe(3);
  });

  it('updateProfile adds fitnessGoal to extended profile', async () => {
    const { result } = renderHook(() => useProfile());
    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => {
      await result.current.updateProfile({ fitnessGoal: 'skill' });
    });

    expect(result.current.profile.fitnessGoal).toBe('skill');
  });

  it('updateProfile sets updatedAt timestamp', async () => {
    const before = Date.now();
    const { result } = renderHook(() => useProfile());
    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => {
      await result.current.updateProfile({ name: 'Test' });
    });

    const updatedAt = new Date(result.current.profile.updatedAt!).getTime();
    expect(updatedAt).toBeGreaterThanOrEqual(before);
  });
});
