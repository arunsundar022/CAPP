import AsyncStorage from '@react-native-async-storage/async-storage';
import type { BodyMetric, MetricType } from '../models/health';

const BODY_METRICS_KEY = 'capp/body_metrics/v1';

export async function loadBodyMetrics(): Promise<BodyMetric[]> {
  try {
    const raw = await AsyncStorage.getItem(BODY_METRICS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function saveBodyMetric(metric: BodyMetric): Promise<void> {
  try {
    const existing = await loadBodyMetrics();
    existing.unshift(metric);
    await AsyncStorage.setItem(BODY_METRICS_KEY, JSON.stringify(existing.slice(0, 200)));
  } catch (e) {
    console.error('Failed to save body metric', e);
  }
}

export async function getMetricHistory(type: MetricType): Promise<BodyMetric[]> {
  const all = await loadBodyMetrics();
  return all.filter((m) => m.type === type).sort(
    (a, b) => new Date(a.recordedAt).getTime() - new Date(b.recordedAt).getTime()
  );
}

export async function clearBodyMetrics(): Promise<void> {
  await AsyncStorage.removeItem(BODY_METRICS_KEY);
}
