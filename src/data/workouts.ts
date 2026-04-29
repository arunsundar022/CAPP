import type { Exercise, WorkoutTemplate } from '../models';

export const EXERCISES: Exercise[] = [
  { id: 'pullups', name: 'Pull-ups', category: 'pull', trackingType: 'reps' },
  { id: 'dips', name: 'Dips', category: 'push', trackingType: 'reps' },
  { id: 'hollow_hold', name: 'Hollow body hold', category: 'core', trackingType: 'hold' },
  { id: 'lsit', name: 'L-sit progression', category: 'core', trackingType: 'hold' },
];

export const WORKOUT_TEMPLATES: WorkoutTemplate[] = [
  {
    id: 'upper_body_day',
    name: "Today's Workout",
    focus: 'Upper body',
    exercises: [
      { exerciseId: 'pullups', order: 1, sets: 4, reps: 8 },
      { exerciseId: 'dips', order: 2, sets: 4, reps: 12 },
      { exerciseId: 'hollow_hold', order: 3, sets: 3, durationSec: 30 },
      { exerciseId: 'lsit', order: 4, sets: 2, durationSec: 20 },
    ],
  },
];

export function getTemplateById(templateId: string): WorkoutTemplate | undefined {
  return WORKOUT_TEMPLATES.find((template) => template.id === templateId);
}

export function getExerciseById(exerciseId: string): Exercise | undefined {
  return EXERCISES.find((exercise) => exercise.id === exerciseId);
}
