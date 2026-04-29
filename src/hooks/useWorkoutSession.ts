import { useCallback, useEffect, useMemo, useState } from 'react';
import { getExerciseById, getTemplateById } from '../data/workouts';
import type { SetLog } from '../models';
import { clearWorkoutDraft, loadWorkoutDraft, saveWorkoutDraft, saveWorkoutToHistory, type CompletedWorkout } from '../services/workoutStorage';

const TEMPLATE_ID = 'upper_body_day';

type ExerciseState = {
  exerciseId: string;
  name: string;
  target: string;
  order: number;
  completed: boolean;
  isActive: boolean;
};

function nowIso(): string {
  return new Date().toISOString();
}

function formatTarget(sets: number, reps?: number, durationSec?: number): string {
  if (reps != null) return `${sets} x ${reps} reps`;
  return `${sets} x ${durationSec ?? 0}s`;
}

export function useWorkoutSession() {
  const template = getTemplateById(TEMPLATE_ID);
  const [hydrated, setHydrated] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [startedAt, setStartedAt] = useState<string | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [completedExerciseIds, setCompletedExerciseIds] = useState<string[]>([]);
  const [logs, setLogs] = useState<SetLog[]>([]);

  const exerciseStates: ExerciseState[] = useMemo(() => {
    if (!template) return [];
    return [...template.exercises]
      .sort((a, b) => a.order - b.order)
      .map((row, idx) => {
        const ex = getExerciseById(row.exerciseId);
        return {
          exerciseId: row.exerciseId,
          name: ex?.name ?? row.exerciseId,
          target: formatTarget(row.sets, row.reps, row.durationSec),
          order: row.order,
          completed: completedExerciseIds.includes(row.exerciseId),
          isActive: idx === activeIndex,
        };
      });
  }, [template, completedExerciseIds, activeIndex]);

  const activeExercise = exerciseStates[activeIndex] ?? null;

  useEffect(() => {
    let cancelled = false;
    async function hydrate() {
      const draft = await loadWorkoutDraft();
      if (cancelled || !draft || draft.templateId !== TEMPLATE_ID) {
        setHydrated(true);
        return;
      }
      setIsRunning(draft.isRunning);
      setStartedAt(draft.startedAt);
      setElapsedSec(draft.elapsedSec);
      setActiveIndex(draft.activeIndex);
      setCompletedExerciseIds(draft.completedExerciseIds);
      setLogs(draft.logs);
      setHydrated(true);
    }
    hydrate();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveWorkoutDraft({
      templateId: TEMPLATE_ID,
      isRunning,
      startedAt,
      elapsedSec,
      activeIndex,
      completedExerciseIds,
      logs,
    }).catch(() => {
      // Ignore persistence failures on dev devices.
    });
  }, [hydrated, isRunning, startedAt, elapsedSec, activeIndex, completedExerciseIds, logs]);

  useEffect(() => {
    if (!isRunning) return;
    const t = setInterval(() => {
      setElapsedSec((v) => v + 1);
    }, 1000);
    return () => clearInterval(t);
  }, [isRunning]);

  const start = useCallback(() => {
    if (!startedAt) {
      setStartedAt(nowIso());
    }
    setIsRunning(true);
  }, [startedAt]);

  const pause = useCallback(() => setIsRunning(false), []);

  const next = useCallback(() => {
    if (!activeExercise) return;
    setCompletedExerciseIds((prev) =>
      prev.includes(activeExercise.exerciseId) ? prev : [...prev, activeExercise.exerciseId]
    );
    setActiveIndex((prev) => Math.min(prev + 1, Math.max(exerciseStates.length - 1, 0)));
  }, [activeExercise, exerciseStates.length]);

  const logSet = useCallback(() => {
    if (!template || !activeExercise) return;
    const row = [...template.exercises].sort((a, b) => a.order - b.order)[activeIndex];
    if (!row) return;
    const setNumber = logs.filter((l) => l.exerciseId === activeExercise.exerciseId).length + 1;
    const log: SetLog = {
      id: `${activeExercise.exerciseId}-${setNumber}-${Date.now()}`,
      exerciseId: activeExercise.exerciseId,
      setNumber,
      reps: row.reps,
      durationSec: row.durationSec,
      completedAt: nowIso(),
    };
    setLogs((prev) => [...prev, log]);
  }, [template, activeExercise, activeIndex, logs]);

  const reset = useCallback(() => {
    setIsRunning(false);
    setStartedAt(null);
    setElapsedSec(0);
    setActiveIndex(0);
    setCompletedExerciseIds([]);
    setLogs([]);
    clearWorkoutDraft().catch(() => {
      // Ignore persistence cleanup errors.
    });
  }, []);

  const finish = useCallback(async () => {
    if (!template) return;

    const summary: CompletedWorkout = {
      id: `workout-${Date.now()}`,
      templateId: TEMPLATE_ID,
      focus: template.focus,
      durationSec: elapsedSec,
      completedAt: nowIso(),
      totalSets: logs.length,
      exercises: exerciseStates
        .filter((es) => es.completed)
        .map((es) => ({
          name: es.name,
          sets: logs.filter((l) => l.exerciseId === es.exerciseId).length,
        })),
    };

    await saveWorkoutToHistory(summary);
    reset();
  }, [template, elapsedSec, logs, exerciseStates, reset]);

  const totalLoggedSets = logs.length;
  const completedCount = completedExerciseIds.length;
  const isComplete = exerciseStates.length > 0 && completedCount >= exerciseStates.length;

  return {
    hydrated,
    template,
    isRunning,
    startedAt,
    elapsedSec,
    exerciseStates,
    activeExercise,
    logs,
    totalLoggedSets,
    completedCount,
    isComplete,
    start,
    pause,
    next,
    logSet,
    reset,
    finish,
  };
}

