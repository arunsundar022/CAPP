import type { WorkoutProgram } from '../../models/program';

const now = '2026-01-01T00:00:00.000Z';

export const ALL_PROGRAMS: WorkoutProgram[] = [
  // ─── Bodyweight only ──────────────────────────────────────────────────────
  {
    id: 'bw_beginner_fitness',
    name: 'Bodyweight Foundations',
    description: 'Build a solid base with full-body sessions. Perfect if you have no equipment.',
    goalFocus: 'general_fitness',
    level: 'never_trained',
    requiredEquipment: ['none'],
    durationWeeks: 8,
    sessionsPerWeek: 3,
    sessionDurationMin: 30,
    createdAt: now,
    weeks: buildSimpleWeeks(8, 3, [
      'bw_full_body_a', 'bw_full_body_b', 'bw_full_body_a',
    ]),
  },
  {
    id: 'bw_beginner_strength',
    name: 'Bodyweight Strength',
    description: 'Progressive overload using only your bodyweight. Focused on push, core, and legs.',
    goalFocus: 'strength',
    level: 'beginner',
    requiredEquipment: ['none'],
    durationWeeks: 8,
    sessionsPerWeek: 3,
    sessionDurationMin: 30,
    createdAt: now,
    weeks: buildSimpleWeeks(8, 3, [
      'bw_push_core', 'bw_legs_core', 'bw_full_body_b',
    ]),
  },
  {
    id: 'weightloss_beginner',
    name: 'Fat Burn Foundations',
    description: 'High-rep, short-rest circuits to maximise calorie burn without any equipment.',
    goalFocus: 'weight_loss',
    level: 'beginner',
    requiredEquipment: ['none'],
    durationWeeks: 8,
    sessionsPerWeek: 4,
    sessionDurationMin: 30,
    createdAt: now,
    weeks: buildSimpleWeeks(8, 4, [
      'bw_full_body_a', 'bw_legs_core', 'bw_full_body_b', 'bw_full_body_a',
    ]),
  },

  // ─── Pull-up bar ─────────────────────────────────────────────────────────
  {
    id: 'bar_beginner_skill',
    name: 'Bar Skill Builder',
    description: 'Start your journey toward strict pull-ups and core strength with a pull-up bar.',
    goalFocus: 'skill',
    level: 'beginner',
    requiredEquipment: ['pull_up_bar'],
    durationWeeks: 10,
    sessionsPerWeek: 3,
    sessionDurationMin: 30,
    createdAt: now,
    weeks: buildSimpleWeeks(10, 3, [
      'bar_pull_skill', 'bw_push_core', 'bar_pull_skill',
    ]),
  },
  {
    id: 'bar_intermediate_skill',
    name: 'Pull Progression',
    description: 'Progress from strict pull-ups toward chest-to-bar and muscle-up foundations.',
    goalFocus: 'skill',
    level: 'intermediate',
    requiredEquipment: ['pull_up_bar'],
    durationWeeks: 12,
    sessionsPerWeek: 4,
    sessionDurationMin: 45,
    createdAt: now,
    weeks: buildSimpleWeeks(12, 4, [
      'bar_pull_strength', 'bw_push_core', 'bar_pull_skill', 'bw_legs_core',
    ]),
  },
  {
    id: 'bar_intermediate_strength',
    name: 'Upper Body Strength',
    description: 'Build serious pulling and pushing strength with a bar and bodyweight.',
    goalFocus: 'strength',
    level: 'intermediate',
    requiredEquipment: ['pull_up_bar'],
    durationWeeks: 10,
    sessionsPerWeek: 4,
    sessionDurationMin: 45,
    createdAt: now,
    weeks: buildSimpleWeeks(10, 4, [
      'bar_pull_strength', 'bw_push_core', 'bar_upper_volume', 'bw_legs_core',
    ]),
  },
  {
    id: 'weightloss_intermediate',
    name: 'Athletic Fat Loss',
    description: 'High-intensity circuits combining pulling, pushing, and legs for maximum burn.',
    goalFocus: 'weight_loss',
    level: 'intermediate',
    requiredEquipment: ['pull_up_bar'],
    durationWeeks: 10,
    sessionsPerWeek: 4,
    sessionDurationMin: 45,
    createdAt: now,
    weeks: buildSimpleWeeks(10, 4, [
      'bar_pull_strength', 'bw_legs_core', 'bw_full_body_b', 'bar_pull_skill',
    ]),
  },

  // ─── Rings ───────────────────────────────────────────────────────────────
  {
    id: 'rings_intermediate_skill',
    name: 'Ring Skill Development',
    description: 'Master ring stability, dips, and rows to build toward ring muscle-ups.',
    goalFocus: 'skill',
    level: 'intermediate',
    requiredEquipment: ['gymnastic_rings'],
    durationWeeks: 12,
    sessionsPerWeek: 4,
    sessionDurationMin: 45,
    createdAt: now,
    weeks: buildSimpleWeeks(12, 4, [
      'rings_pull', 'rings_push', 'bar_pull_skill', 'bw_legs_core',
    ]),
  },
  {
    id: 'rings_advanced_skill',
    name: 'Advanced Ring Work',
    description: 'Front lever, ring muscle-up, and advanced pushing for serious athletes.',
    goalFocus: 'skill',
    level: 'advanced',
    requiredEquipment: ['gymnastic_rings'],
    durationWeeks: 16,
    sessionsPerWeek: 5,
    sessionDurationMin: 60,
    createdAt: now,
    weeks: buildSimpleWeeks(16, 5, [
      'rings_pull', 'rings_push', 'rings_pull', 'bw_legs_core', 'rings_push',
    ]),
  },

  // ─── Full setup ──────────────────────────────────────────────────────────
  {
    id: 'full_beginner_muscle',
    name: 'Muscle Building Foundation',
    description: 'Hypertrophy-focused program with pull-up bar and dip bars.',
    goalFocus: 'muscle',
    level: 'beginner',
    requiredEquipment: ['pull_up_bar', 'parallel_bars'],
    durationWeeks: 10,
    sessionsPerWeek: 3,
    sessionDurationMin: 45,
    createdAt: now,
    weeks: buildSimpleWeeks(10, 3, [
      'bar_pull_strength', 'bw_push_core', 'bar_upper_volume',
    ]),
  },
  {
    id: 'full_intermediate_muscle',
    name: 'Calisthenics Hypertrophy',
    description: 'Full push/pull/legs split for maximum muscle building.',
    goalFocus: 'muscle',
    level: 'intermediate',
    requiredEquipment: ['pull_up_bar', 'parallel_bars'],
    durationWeeks: 12,
    sessionsPerWeek: 4,
    sessionDurationMin: 45,
    createdAt: now,
    weeks: buildSimpleWeeks(12, 4, [
      'bar_pull_strength', 'bw_push_core', 'bw_legs_core', 'bar_upper_volume',
    ]),
  },
];

function buildSimpleWeeks(
  durationWeeks: number,
  sessionsPerWeek: number,
  templateIds: string[]
): WorkoutProgram['weeks'] {
  const weeks = [];
  const daysOfWeek = [1, 2, 3, 4, 5, 6, 7];

  for (let w = 1; w <= durationWeeks; w++) {
    const days = [];
    let sessionIndex = 0;
    for (const dayNum of daysOfWeek) {
      if (sessionIndex < sessionsPerWeek && dayNum <= 5) {
        days.push({
          dayNumber: dayNum,
          label: `Session ${sessionIndex + 1}`,
          isRest: false,
          templateId: templateIds[sessionIndex % templateIds.length],
        });
        sessionIndex++;
      } else if (dayNum > 5 || sessionIndex >= sessionsPerWeek) {
        days.push({ dayNumber: dayNum, label: 'Rest & Recovery', isRest: true });
      }
    }
    weeks.push({ weekNumber: w, days });
  }
  return weeks;
}

export function getProgramById(id: string): WorkoutProgram | undefined {
  return ALL_PROGRAMS.find((p) => p.id === id);
}
