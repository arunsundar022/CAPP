import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  loadBodyMetrics, saveBodyMetric, getMetricHistory, clearBodyMetrics,
} from '../../services/bodyMetricStorage';
import type { BodyMetric } from '../../models/health';

const makeMetric = (type: BodyMetric['type'], value: number, daysAgo = 0): BodyMetric => ({
  id: `metric-${Date.now()}-${Math.random()}`,
  type,
  value,
  recordedAt: new Date(Date.now() - daysAgo * 86400000).toISOString(),
});

beforeEach(() => (AsyncStorage.clear as jest.Mock)());

describe('bodyMetricStorage', () => {
  it('returns empty array when no metrics are saved', async () => {
    const metrics = await loadBodyMetrics();
    expect(metrics).toEqual([]);
  });

  it('saves and loads a metric', async () => {
    const metric = makeMetric('weight_kg', 75.5);
    await saveBodyMetric(metric);
    const loaded = await loadBodyMetrics();
    expect(loaded).toHaveLength(1);
    expect(loaded[0].value).toBe(75.5);
    expect(loaded[0].type).toBe('weight_kg');
  });

  it('prepends new metrics (newest first)', async () => {
    await saveBodyMetric(makeMetric('weight_kg', 76, 2));
    await saveBodyMetric(makeMetric('weight_kg', 75, 1));
    await saveBodyMetric(makeMetric('weight_kg', 74, 0));
    const loaded = await loadBodyMetrics();
    expect(loaded[0].value).toBe(74);
    expect(loaded[2].value).toBe(76);
  });

  it('filters by type with getMetricHistory', async () => {
    await saveBodyMetric(makeMetric('weight_kg', 75));
    await saveBodyMetric(makeMetric('waist_cm', 80));
    await saveBodyMetric(makeMetric('weight_kg', 74));
    const weights = await getMetricHistory('weight_kg');
    expect(weights.every((m) => m.type === 'weight_kg')).toBe(true);
    expect(weights).toHaveLength(2);
  });

  it('returns history sorted oldest-first from getMetricHistory', async () => {
    await saveBodyMetric(makeMetric('weight_kg', 74, 0));
    await saveBodyMetric(makeMetric('weight_kg', 75, 3));
    await saveBodyMetric(makeMetric('weight_kg', 76, 7));
    const history = await getMetricHistory('weight_kg');
    expect(history[0].value).toBe(76);  // oldest
    expect(history[2].value).toBe(74);  // newest
  });

  it('clears all metrics', async () => {
    await saveBodyMetric(makeMetric('weight_kg', 75));
    await clearBodyMetrics();
    const metrics = await loadBodyMetrics();
    expect(metrics).toEqual([]);
  });

  it('caps stored metrics at 200 entries', async () => {
    for (let i = 0; i < 205; i++) {
      await saveBodyMetric(makeMetric('weight_kg', 70 + i));
    }
    const metrics = await loadBodyMetrics();
    expect(metrics.length).toBeLessThanOrEqual(200);
  });
});
