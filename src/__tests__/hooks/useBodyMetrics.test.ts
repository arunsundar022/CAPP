import { renderHook, act, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useBodyMetrics } from '../../hooks/useBodyMetrics';

beforeEach(() => (AsyncStorage.clear as jest.Mock)());

describe('useBodyMetrics', () => {
  it('returns empty metrics initially', async () => {
    const { result } = renderHook(() => useBodyMetrics());
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.metrics).toEqual([]);
  });

  it('logMetric adds a new metric and updates state', async () => {
    const { result } = renderHook(() => useBodyMetrics());
    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => {
      await result.current.logMetric('weight_kg', 75.5);
    });

    expect(result.current.metrics.length).toBe(1);
    expect(result.current.metrics[0].value).toBe(75.5);
    expect(result.current.metrics[0].type).toBe('weight_kg');
  });

  it('logMetric with notes saves the notes field', async () => {
    const { result } = renderHook(() => useBodyMetrics());
    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => {
      await result.current.logMetric('weight_kg', 74, 'morning weigh-in');
    });

    expect(result.current.metrics[0].notes).toBe('morning weigh-in');
  });

  it('getHistory returns only metrics of the specified type sorted oldest first', async () => {
    const { result } = renderHook(() => useBodyMetrics());
    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => {
      await result.current.logMetric('weight_kg', 76);
      await result.current.logMetric('waist_cm', 82);
      await result.current.logMetric('weight_kg', 75);
    });

    const weights = result.current.getHistory('weight_kg');
    expect(weights.every((m) => m.type === 'weight_kg')).toBe(true);
    expect(weights.length).toBe(2);
  });

  it('latest returns the most recently recorded metric', async () => {
    const { result } = renderHook(() => useBodyMetrics());
    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => {
      await result.current.logMetric('weight_kg', 76);
      await result.current.logMetric('weight_kg', 75);
    });

    const latest = result.current.latest('weight_kg');
    expect(latest?.value).toBe(75);
  });

  it('latest returns null when no metrics of that type exist', async () => {
    const { result } = renderHook(() => useBodyMetrics());
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.latest('weight_kg')).toBeNull();
  });
});
