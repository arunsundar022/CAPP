import type { UserProfile, Equipment } from '../models/user';
import type { WorkoutProgram } from '../models/program';
import { ALL_PROGRAMS, getProgramById } from '../data/programs';

function mapLevel(level: UserProfile['fitnessLevel']): WorkoutProgram['level'] {
  switch (level) {
    case 'never_trained': return 'never_trained';
    case 'beginner':      return 'beginner';
    case 'intermediate':  return 'intermediate';
    case 'advanced':      return 'advanced';
    default:              return 'beginner';
  }
}

function hasRequiredEquipment(
  programRequired: Equipment[],
  userEquipment: Equipment[]
): boolean {
  if (programRequired.length === 0) return true;
  return programRequired.every(
    (req) => req === 'none' || userEquipment.includes(req)
  );
}

export function selectProgram(profile: UserProfile): WorkoutProgram {
  const userEquipment = profile.equipment ?? ['none'];
  const userLevel = mapLevel(profile.fitnessLevel);
  const userGoal = profile.fitnessGoal ?? 'general_fitness';
  const userDays = profile.sessionsPerWeek ?? 3;
  const userDuration = profile.sessionDuration ?? 30;

  const scored = ALL_PROGRAMS.map((program) => {
    let score = 0;

    // Hard disqualify if user lacks required equipment
    if (!hasRequiredEquipment(program.requiredEquipment, userEquipment)) {
      return { programId: program.id, score: -1000 };
    }

    // Goal match — highest weight
    if (program.goalFocus === userGoal) score += 40;

    // Level match
    if (program.level === userLevel) score += 30;
    else if (
      (userLevel === 'never_trained' && program.level === 'beginner') ||
      (userLevel === 'beginner' && program.level === 'never_trained')
    ) {
      score += 15; // adjacent levels acceptable
    }

    // Sessions per week proximity
    const dayDelta = Math.abs(program.sessionsPerWeek - userDays);
    score -= dayDelta * 5;

    // Session duration proximity
    const durDelta = Math.abs(program.sessionDurationMin - userDuration);
    score -= Math.floor(durDelta / 10) * 3;

    // Slight preference for programs that use more of user's available equipment
    const equipmentUtilisation = program.requiredEquipment.filter(
      (eq) => userEquipment.includes(eq)
    ).length;
    score += equipmentUtilisation * 2;

    return { programId: program.id, score };
  });

  const best = scored
    .filter((s) => s.score > -1000)
    .sort((a, b) => b.score - a.score)[0];

  return getProgramById(best?.programId ?? 'bw_beginner_fitness')!;
}
