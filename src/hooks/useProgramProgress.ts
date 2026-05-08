import { useCallback, useEffect, useState } from 'react';
import { loadProgramProgress, saveProgramProgress, advanceProgramDay } from '../services/programStorage';
import { getProgramById } from '../data/programs';
import type { ProgramProgress, WorkoutProgram, ProgramDay } from '../models/program';

export function useProgramProgress() {
  const [progress, setProgress] = useState<ProgramProgress | null>(null);
  const [program, setProgram] = useState<WorkoutProgram | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    loadProgramProgress().then((p) => {
      if (p) {
        setProgress(p);
        const prog = getProgramById(p.programId) ?? null;
        setProgram(prog);
      }
      setHydrated(true);
    });
  }, []);

  const todayDay: ProgramDay | null = (() => {
    if (!progress || !program) return null;
    const week = program.weeks.find((w) => w.weekNumber === progress.currentWeek);
    return week?.days.find((d) => d.dayNumber === progress.currentDay) ?? null;
  })();

  const advance = useCallback(async () => {
    if (!progress || !program) return;

    const currentWeek = program.weeks.find((w) => w.weekNumber === progress.currentWeek);
    const maxDay = currentWeek ? Math.max(...currentWeek.days.map((d) => d.dayNumber)) : 7;

    let nextWeek = progress.currentWeek;
    let nextDay = progress.currentDay + 1;

    if (nextDay > maxDay) {
      nextDay = 1;
      nextWeek = progress.currentWeek + 1;
    }

    if (nextWeek > program.durationWeeks) {
      // Program complete — restart
      nextWeek = 1;
      nextDay = 1;
    }

    const updated: ProgramProgress = {
      ...progress,
      completedDays: [...progress.completedDays, `w${progress.currentWeek}d${progress.currentDay}`],
      currentWeek: nextWeek,
      currentDay: nextDay,
      lastActivityAt: new Date().toISOString(),
    };

    await saveProgramProgress(updated);
    setProgress(updated);
  }, [progress, program]);

  const completionPercent = (() => {
    if (!progress || !program) return 0;
    const totalDays = program.weeks.reduce((acc, w) => acc + w.days.filter((d) => !d.isRest).length, 0);
    return totalDays > 0 ? Math.round((progress.completedDays.length / totalDays) * 100) : 0;
  })();

  return { progress, program, todayDay, hydrated, advance, completionPercent };
}
