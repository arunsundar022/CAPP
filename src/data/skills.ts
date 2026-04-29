export type SkillDomain = 'pull' | 'push' | 'core' | 'legs';
export type SkillState = 'locked' | 'unlocked' | 'active';

export interface SkillNode {
  id: string;
  domain: SkillDomain;
  name: string;
  row: number;
  state: SkillState;
  progressText: string;
}

export const SKILL_NODES: SkillNode[] = [
  { id: 'muscle_up', domain: 'pull', name: 'Muscle-up', row: 1, state: 'locked', progressText: 'locked' },
  { id: 'chest_to_bar', domain: 'pull', name: 'Chest-to-bar', row: 2, state: 'locked', progressText: 'locked' },
  { id: 'pullup_strict', domain: 'pull', name: 'Strict pull-up', row: 3, state: 'active', progressText: '7/10 sets' },
  { id: 'scap_pull', domain: 'pull', name: 'Scap pulls', row: 4, state: 'unlocked', progressText: 'complete' },
  { id: 'dead_hang', domain: 'pull', name: 'Dead hang', row: 4, state: 'unlocked', progressText: 'complete' },

  { id: 'handstand_pushup', domain: 'push', name: 'Handstand push-up', row: 1, state: 'locked', progressText: 'locked' },
  { id: 'pike_pushup', domain: 'push', name: 'Pike push-up', row: 2, state: 'active', progressText: '4/6 sets' },
  { id: 'pushup_strict', domain: 'push', name: 'Strict push-up', row: 3, state: 'unlocked', progressText: 'complete' },

  { id: 'dragon_flag', domain: 'core', name: 'Dragon flag', row: 1, state: 'locked', progressText: 'locked' },
  { id: 'hollow_hold', domain: 'core', name: 'Hollow hold', row: 2, state: 'active', progressText: '3/5 rounds' },
  { id: 'plank', domain: 'core', name: 'Plank', row: 3, state: 'unlocked', progressText: 'complete' },

  { id: 'pistol_squat', domain: 'legs', name: 'Pistol squat', row: 1, state: 'locked', progressText: 'locked' },
  { id: 'shrimp_squat', domain: 'legs', name: 'Shrimp squat', row: 2, state: 'active', progressText: '2/5 sets' },
  { id: 'bodyweight_squat', domain: 'legs', name: 'Bodyweight squat', row: 3, state: 'unlocked', progressText: 'complete' },
];
