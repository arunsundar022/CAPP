import type { RichExercise } from '../../models/exercise';
import type { ExerciseCategory } from '../../models/workout';
import type { Equipment } from '../../models/user';

import pullExercises from './pull.json';
import pushExercises from './push.json';
import coreExercises from './core.json';
import legsExercises from './legs.json';

export const RICH_EXERCISES: RichExercise[] = [
  ...(pullExercises as RichExercise[]),
  ...(pushExercises as RichExercise[]),
  ...(coreExercises as RichExercise[]),
  ...(legsExercises as RichExercise[]),
];

export function getRichExerciseById(id: string): RichExercise | undefined {
  return RICH_EXERCISES.find((e) => e.id === id);
}

export function getExercisesByCategory(category: ExerciseCategory): RichExercise[] {
  return RICH_EXERCISES.filter((e) => e.category === category);
}

export function getExercisesByEquipment(availableEquipment: Equipment[]): RichExercise[] {
  return RICH_EXERCISES.filter((e) =>
    e.equipment.some(
      (req) => req === 'none' || availableEquipment.includes(req)
    )
  );
}

export function getExercisesByDifficulty(min: number, max: number): RichExercise[] {
  return RICH_EXERCISES.filter((e) => e.difficulty >= min && e.difficulty <= max);
}

export function searchExercises(query: string): RichExercise[] {
  const q = query.toLowerCase();
  return RICH_EXERCISES.filter(
    (e) =>
      e.name.toLowerCase().includes(q) ||
      e.category.toLowerCase().includes(q) ||
      e.musclesPrimary.some((m) => m.includes(q))
  );
}

export function getProgressions(exerciseId: string): RichExercise[] {
  const ex = getRichExerciseById(exerciseId);
  if (!ex?.progressionTo) return [];
  return ex.progressionTo.flatMap((id) => {
    const found = getRichExerciseById(id);
    return found ? [found] : [];
  });
}

export function getRegressions(exerciseId: string): RichExercise[] {
  const ex = getRichExerciseById(exerciseId);
  if (!ex?.regressionFrom) return [];
  return ex.regressionFrom.flatMap((id) => {
    const found = getRichExerciseById(id);
    return found ? [found] : [];
  });
}
