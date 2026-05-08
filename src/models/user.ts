export type FitnessGoal =
  | 'weight_loss'
  | 'muscle'
  | 'strength'
  | 'skill'
  | 'general_fitness';

export type FitnessLevel =
  | 'never_trained'
  | 'beginner'
  | 'intermediate'
  | 'advanced';

export type AgeRange =
  | 'under_18'
  | '18_25'
  | '26_35'
  | '36_45'
  | '46_plus';

export type Equipment =
  | 'none'
  | 'pull_up_bar'
  | 'parallel_bars'
  | 'dip_bars'
  | 'gymnastic_rings'
  | 'resistance_bands'
  | 'jump_rope';

export type SessionsPerWeek = 2 | 3 | 4 | 5;
export type SessionDuration = 20 | 30 | 45 | 60;

export type InjuryFlag = 'back' | 'shoulder' | 'wrist' | 'knee';

export interface Benchmarks {
  pushUpMax?: number;
  pullUpMax?: number;
  testedAt?: string;
}

export interface UserProfile {
  // Existing fields — preserved at @capp_profile key
  name: string;
  weeklyGoalSessions: number;

  // Auth
  email?: string;
  authProvider?: 'local' | 'google' | 'apple' | 'guest';
  onboardingComplete?: boolean;

  // Onboarding answers
  ageRange?: AgeRange;
  fitnessGoal?: FitnessGoal;
  fitnessLevel?: FitnessLevel;
  equipment?: Equipment[];
  sessionsPerWeek?: SessionsPerWeek;
  sessionDuration?: SessionDuration;
  injuryFlags?: InjuryFlag[];
  benchmarks?: Benchmarks;

  // Program tracking
  activeProgramId?: string;

  // Timestamps
  createdAt?: string;
  updatedAt?: string;
}
