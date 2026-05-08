export type SkillDomain = 'pull' | 'push' | 'core' | 'legs';
export type SkillState = 'locked' | 'unlocked' | 'active';

export interface SkillNode {
  id: string;
  domain: SkillDomain;
  name: string;
  row: number;
  state: SkillState;
  progressText: string;
  // Auto-unlock criteria
  requiredExerciseId?: string;   // exercise that must be logged
  requiredSets?: number;         // cumulative sets logged across sessions
  requiredBenchmarkReps?: number; // optional: benchmark push-up/pull-up count
}

export const SKILL_NODES: SkillNode[] = [
  // ─── Pull ──────────────────────────────────────────────────────────────
  {
    id: 'muscle_up', domain: 'pull', name: 'Muscle-up', row: 1,
    state: 'locked', progressText: 'Locked',
    requiredExerciseId: 'chest_to_bar', requiredSets: 20,
  },
  {
    id: 'chest_to_bar', domain: 'pull', name: 'Chest-to-bar', row: 2,
    state: 'locked', progressText: 'Locked',
    requiredExerciseId: 'pullup_strict', requiredSets: 30,
  },
  {
    id: 'pullup_strict', domain: 'pull', name: 'Strict pull-up', row: 3,
    state: 'active', progressText: '0/15 sets',
    requiredExerciseId: 'pullup_strict', requiredSets: 15,
  },
  {
    id: 'scap_pull', domain: 'pull', name: 'Scap pulls', row: 4,
    state: 'unlocked', progressText: 'complete',
  },
  {
    id: 'dead_hang', domain: 'pull', name: 'Dead hang', row: 4,
    state: 'unlocked', progressText: 'complete',
  },

  // ─── Push ──────────────────────────────────────────────────────────────
  {
    id: 'handstand_pushup', domain: 'push', name: 'Handstand push-up', row: 1,
    state: 'locked', progressText: 'Locked',
    requiredExerciseId: 'pike_pushup', requiredSets: 30,
  },
  {
    id: 'pike_pushup', domain: 'push', name: 'Pike push-up', row: 2,
    state: 'active', progressText: '0/10 sets',
    requiredExerciseId: 'pike_pushup', requiredSets: 10,
  },
  {
    id: 'pushup_strict', domain: 'push', name: 'Strict push-up', row: 3,
    state: 'unlocked', progressText: 'complete',
  },

  // ─── Core ──────────────────────────────────────────────────────────────
  {
    id: 'dragon_flag', domain: 'core', name: 'Dragon flag', row: 1,
    state: 'locked', progressText: 'Locked',
    requiredExerciseId: 'lsit', requiredSets: 20,
  },
  {
    id: 'hollow_hold', domain: 'core', name: 'Hollow hold', row: 2,
    state: 'active', progressText: '0/10 sets',
    requiredExerciseId: 'hollow_body_hold', requiredSets: 10,
  },
  {
    id: 'plank', domain: 'core', name: 'Plank', row: 3,
    state: 'unlocked', progressText: 'complete',
  },

  // ─── Legs ──────────────────────────────────────────────────────────────
  {
    id: 'pistol_squat', domain: 'legs', name: 'Pistol squat', row: 1,
    state: 'locked', progressText: 'Locked',
    requiredExerciseId: 'pistol_squat_assisted', requiredSets: 20,
  },
  {
    id: 'shrimp_squat', domain: 'legs', name: 'Shrimp squat', row: 2,
    state: 'active', progressText: '0/10 sets',
    requiredExerciseId: 'shrimp_squat_assisted', requiredSets: 10,
  },
  {
    id: 'bodyweight_squat', domain: 'legs', name: 'Bodyweight squat', row: 3,
    state: 'unlocked', progressText: 'complete',
  },
];
