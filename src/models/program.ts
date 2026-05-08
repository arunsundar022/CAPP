import type { Equipment, FitnessGoal, FitnessLevel, SessionDuration, SessionsPerWeek } from './user';

export interface ProgramDay {
  dayNumber: number;
  label: string;
  isRest: boolean;
  templateId?: string;
}

export interface ProgramWeek {
  weekNumber: number;
  days: ProgramDay[];
}

export interface WorkoutProgram {
  id: string;
  name: string;
  description: string;
  goalFocus: FitnessGoal;
  level: FitnessLevel;
  requiredEquipment: Equipment[];
  durationWeeks: number;
  sessionsPerWeek: SessionsPerWeek;
  sessionDurationMin: SessionDuration;
  weeks: ProgramWeek[];
  createdAt: string;
}

export interface ProgramProgress {
  programId: string;
  startedAt: string;
  currentWeek: number;
  currentDay: number;
  completedDays: string[];
  lastActivityAt: string;
}
