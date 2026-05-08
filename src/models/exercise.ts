import type { Equipment } from './user';
import type { ExerciseCategory, TrackingType } from './workout';

export type { ExerciseCategory, TrackingType };

export type DifficultyLevel = 1 | 2 | 3 | 4 | 5;

export type MuscleGroup =
  | 'biceps'
  | 'triceps'
  | 'forearms'
  | 'chest'
  | 'shoulders'
  | 'upper_back'
  | 'lats'
  | 'traps'
  | 'rhomboids'
  | 'abs'
  | 'obliques'
  | 'hip_flexors'
  | 'glutes'
  | 'quads'
  | 'hamstrings'
  | 'calves';

export interface RichExercise {
  id: string;
  name: string;
  category: ExerciseCategory;
  trackingType: TrackingType;
  notes?: string;

  difficulty: DifficultyLevel;
  equipment: Equipment[];
  musclesPrimary: MuscleGroup[];
  musclesSecondary: MuscleGroup[];
  instructions: string[];
  commonMistakes?: string[];

  progressionTo?: string[];
  regressionFrom?: string[];

  imageAsset?: string;
  animationAsset?: string;
  thumbnailAsset?: string;

  linkedSkillId?: string;
}
