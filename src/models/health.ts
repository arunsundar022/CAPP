export type MetricType =
  | 'weight_kg'
  | 'body_fat_pct'
  | 'chest_cm'
  | 'waist_cm'
  | 'hips_cm'
  | 'arm_cm'
  | 'thigh_cm';

export interface BodyMetric {
  id: string;
  type: MetricType;
  value: number;
  recordedAt: string;
  notes?: string;
}
