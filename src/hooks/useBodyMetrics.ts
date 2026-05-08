import { useCallback, useEffect, useState } from 'react';
import { loadBodyMetrics, saveBodyMetric } from '../services/bodyMetricStorage';
import type { BodyMetric, MetricType } from '../models/health';

export function useBodyMetrics() {
  const [metrics, setMetrics] = useState<BodyMetric[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const data = await loadBodyMetrics();
    setMetrics(data);
    setLoading(false);
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const logMetric = useCallback(async (type: MetricType, value: number, notes?: string) => {
    const metric: BodyMetric = {
      id: `metric_${Date.now()}`,
      type,
      value,
      recordedAt: new Date().toISOString(),
      notes,
    };
    await saveBodyMetric(metric);
    await refresh();
  }, [refresh]);

  const getHistory = useCallback((type: MetricType) =>
    metrics
      .filter((m) => m.type === type)
      .sort((a, b) => new Date(a.recordedAt).getTime() - new Date(b.recordedAt).getTime()),
    [metrics]
  );

  const latest = useCallback((type: MetricType): BodyMetric | null => {
    const history = metrics.filter((m) => m.type === type);
    if (history.length === 0) return null;
    return history.reduce((prev, curr) =>
      new Date(curr.recordedAt) > new Date(prev.recordedAt) ? curr : prev
    );
  }, [metrics]);

  return { metrics, loading, logMetric, getHistory, latest, refresh };
}
