export type ExerciseCategory = 'pull' | 'push' | 'core' | 'legs';
export type TrackingType = 'reps' | 'time' | 'hold';

export interface Exercise {
  id: string;
  name: string;
  category: ExerciseCategory;
  trackingType: TrackingType;
  notes?: string;
}

export interface WorkoutTemplateExercise {
  exerciseId: string;
  order: number;
  sets: number;
  reps?: number;
  durationSec?: number;
}

export interface WorkoutTemplate {
  id: string;
  name: string;
  focus: string;
  exercises: WorkoutTemplateExercise[];
}

export interface SetLog {
  id: string;
  exerciseId: string;
  setNumber: number;
  reps?: number;
  durationSec?: number;
  completedAt: string;
  weightKg?: number;
  rpe?: number;
  isPR?: boolean;
  notes?: string;
}

export interface WorkoutSession {
  id: string;
  templateId: string;
  startedAt: string;
  completedAt?: string;
  status: 'in_progress' | 'completed' | 'abandoned';
  logs: SetLog[];
  programId?: string;
  programWeek?: number;
  programDay?: number;
  totalVolumeKg?: number;
}
