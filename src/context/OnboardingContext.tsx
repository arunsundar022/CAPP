import { createContext, useCallback, useContext, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type {
  AgeRange, Equipment, FitnessGoal, FitnessLevel,
  InjuryFlag, SessionDuration, SessionsPerWeek, UserProfile,
} from '../models/user';
import { selectProgram } from '../services/programmingService';
import { saveProgramProgress } from '../services/programStorage';
import type { ProgramProgress } from '../models/program';

const PROFILE_KEY = '@capp_profile';

export interface OnboardingData {
  name: string;
  ageRange: AgeRange | null;
  fitnessGoal: FitnessGoal | null;
  fitnessLevel: FitnessLevel | null;
  equipment: Equipment[];
  sessionsPerWeek: SessionsPerWeek | null;
  sessionDuration: SessionDuration | null;
  injuryFlags: InjuryFlag[];
  pushUpMax: number;
  pullUpMax: number;
}

interface OnboardingContextValue {
  data: OnboardingData;
  set: <K extends keyof OnboardingData>(key: K, value: OnboardingData[K]) => void;
  complete: () => Promise<void>;
}

const DEFAULTS: OnboardingData = {
  name: '',
  ageRange: null,
  fitnessGoal: null,
  fitnessLevel: null,
  equipment: [],
  sessionsPerWeek: null,
  sessionDuration: null,
  injuryFlags: [],
  pushUpMax: 0,
  pullUpMax: 0,
};

const OnboardingContext = createContext<OnboardingContextValue | null>(null);

export function OnboardingProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<OnboardingData>(DEFAULTS);
  const dataRef = useRef(data);
  dataRef.current = data;

  const set = useCallback(<K extends keyof OnboardingData>(
    key: K,
    value: OnboardingData[K],
  ) => {
    setData((prev) => ({ ...prev, [key]: value }));
  }, []);

  const complete = useCallback(async () => {
    const d = dataRef.current;

    const profile: UserProfile = {
      name: d.name || 'Athlete',
      weeklyGoalSessions: d.sessionsPerWeek ?? 3,
      ageRange: d.ageRange ?? undefined,
      fitnessGoal: d.fitnessGoal ?? 'general_fitness',
      fitnessLevel: d.fitnessLevel ?? 'beginner',
      equipment: d.equipment.length > 0 ? d.equipment : ['none'],
      sessionsPerWeek: d.sessionsPerWeek ?? 3,
      sessionDuration: d.sessionDuration ?? 30,
      injuryFlags: d.injuryFlags,
      benchmarks: {
        pushUpMax: d.pushUpMax,
        pullUpMax: d.pullUpMax,
        testedAt: new Date().toISOString(),
      },
      onboardingComplete: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Save profile
    await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(profile));

    // Select and save a program
    const program = selectProgram(profile);
    const progress: ProgramProgress = {
      programId: program.id,
      startedAt: new Date().toISOString(),
      currentWeek: 1,
      currentDay: 1,
      completedDays: [],
      lastActivityAt: new Date().toISOString(),
    };
    await saveProgramProgress(progress);
  }, []);

  return (
    <OnboardingContext.Provider value={{ data, set, complete }}>
      {children}
    </OnboardingContext.Provider>
  );
}

export function useOnboarding(): OnboardingContextValue {
  const ctx = useContext(OnboardingContext);
  if (!ctx) throw new Error('useOnboarding must be used inside OnboardingProvider');
  return ctx;
}
