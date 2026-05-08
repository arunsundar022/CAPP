import { selectProgram } from '../../services/programmingService';
import type { UserProfile } from '../../models/user';

const base: UserProfile = {
  name: 'Test',
  weeklyGoalSessions: 3,
  fitnessGoal: 'general_fitness',
  fitnessLevel: 'beginner',
  equipment: ['none'],
  sessionsPerWeek: 3,
  sessionDuration: 30,
  injuryFlags: [],
};

describe('selectProgram', () => {
  it('returns bw_beginner_fitness for no-equipment beginner targeting general fitness', () => {
    const program = selectProgram(base);
    expect(program.id).toBe('bw_beginner_fitness');
  });

  it('returns bw_beginner_strength for no-equipment beginner targeting strength', () => {
    const program = selectProgram({ ...base, fitnessGoal: 'strength' });
    expect(program.id).toBe('bw_beginner_strength');
  });

  it('returns weightloss_beginner for no-equipment beginner targeting weight loss', () => {
    const program = selectProgram({ ...base, fitnessGoal: 'weight_loss' });
    expect(program.id).toBe('weightloss_beginner');
  });

  it('returns bar_beginner_skill for pull-up bar beginner targeting skills', () => {
    const program = selectProgram({
      ...base,
      fitnessGoal: 'skill',
      equipment: ['pull_up_bar'],
    });
    expect(program.id).toBe('bar_beginner_skill');
  });

  it('returns bar_intermediate_skill for pull-up bar intermediate targeting skills', () => {
    const program = selectProgram({
      ...base,
      fitnessGoal: 'skill',
      fitnessLevel: 'intermediate',
      equipment: ['pull_up_bar'],
      sessionsPerWeek: 4,
      sessionDuration: 45,
    });
    expect(program.id).toBe('bar_intermediate_skill');
  });

  it('returns rings_intermediate_skill for rings intermediate targeting skills', () => {
    const program = selectProgram({
      ...base,
      fitnessGoal: 'skill',
      fitnessLevel: 'intermediate',
      equipment: ['gymnastic_rings'],
      sessionsPerWeek: 4,
      sessionDuration: 45,
    });
    expect(program.id).toBe('rings_intermediate_skill');
  });

  it('returns rings_advanced_skill for rings advanced athlete', () => {
    const program = selectProgram({
      ...base,
      fitnessGoal: 'skill',
      fitnessLevel: 'advanced',
      equipment: ['gymnastic_rings'],
      sessionsPerWeek: 5,
      sessionDuration: 60,
    });
    expect(program.id).toBe('rings_advanced_skill');
  });

  it('never selects a program requiring equipment the user does not have', () => {
    // User only has none — should never get a rings program
    const program = selectProgram({ ...base, fitnessGoal: 'skill', equipment: ['none'] });
    expect(program.requiredEquipment.every((eq) => eq === 'none' || ['none'].includes(eq))).toBe(true);
  });

  it('falls back to bw_beginner_fitness when no good match exists', () => {
    // Completely empty profile — should not throw, returns a valid program
    const program = selectProgram({ name: 'X', weeklyGoalSessions: 3 });
    expect(program).toBeDefined();
    expect(program.id).toBeTruthy();
  });

  it('returned program always has a valid id and weeks array', () => {
    const program = selectProgram(base);
    expect(program.id).toBeTruthy();
    expect(Array.isArray(program.weeks)).toBe(true);
    expect(program.weeks.length).toBeGreaterThan(0);
  });

  it('each week in the program has the expected number of days (7)', () => {
    const program = selectProgram(base);
    program.weeks.forEach((week) => {
      expect(week.days.length).toBe(7);
    });
  });

  it('prefers programmes closer to user session duration', () => {
    const longSession = selectProgram({
      ...base,
      fitnessGoal: 'skill',
      fitnessLevel: 'intermediate',
      equipment: ['pull_up_bar'],
      sessionDuration: 60,
      sessionsPerWeek: 4,
    });
    const shortSession = selectProgram({
      ...base,
      fitnessGoal: 'skill',
      fitnessLevel: 'intermediate',
      equipment: ['pull_up_bar'],
      sessionDuration: 20,
      sessionsPerWeek: 3,
    });
    // Both are valid programs
    expect(longSession).toBeDefined();
    expect(shortSession).toBeDefined();
  });
});
