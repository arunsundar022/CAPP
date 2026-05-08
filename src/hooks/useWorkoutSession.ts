import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getExerciseById, getTemplateById } from '../data/workouts';
import { getRichExerciseById } from '../data/exercises';
import type { SetLog } from '../models';
import {
  clearWorkoutDraft, loadWorkoutDraft, saveWorkoutDraft,
  saveWorkoutToHistory, loadWorkoutHistory, type CompletedWorkout,
} from '../services/workoutStorage';

const TEMPLATE_ID = 'upper_body_day';
const DEFAULT_REST_SEC = 90;

export type SetInput = {
  reps: number;
  weightKg: number;
  logged: boolean;
};

export type ExerciseState = {
  exerciseId: string;
  name: string;
  target: string;
  targetReps: number;
  targetSets: number;
  order: number;
  completed: boolean;
  isActive: boolean;
  sets: SetInput[];
};

type PreviousSession = Record<string, { reps: number; weightKg: number }[]>;

function nowIso(): string {
  return new Date().toISOString();
}

function formatTarget(sets: number, reps?: number, durationSec?: number): string {
  if (reps != null) return `${sets} × ${reps} reps`;
  return `${sets} × ${durationSec ?? 0}s`;
}

function buildDefaultSets(sets: number, reps: number): SetInput[] {
  return Array.from({ length: sets }, () => ({ reps, weightKg: 0, logged: false }));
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
  const [perSetInputs, setPerSetInputs] = useState<Record<string, SetInput[]>>({});
  const [restSec, setRestSec] = useState(0);
  const [restRunning, setRestRunning] = useState(false);
  const [prevSession, setPrevSession] = useState<PreviousSession>({});
  const restTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ─── Build exercise states ──────────────────────────────────────────────
  const exerciseStates: ExerciseState[] = useMemo(() => {
    if (!template) return [];
    return [...template.exercises]
      .sort((a, b) => a.order - b.order)
      .map((row, idx) => {
        const rich = getRichExerciseById(row.exerciseId);
        const basic = getExerciseById(row.exerciseId);
        const name = rich?.name ?? basic?.name ?? row.exerciseId;
        const defaultSets = buildDefaultSets(row.sets, row.reps ?? 0);
        const sets = perSetInputs[row.exerciseId] ?? defaultSets;
        return {
          exerciseId: row.exerciseId,
          name,
          target: formatTarget(row.sets, row.reps, row.durationSec),
          targetReps: row.reps ?? 0,
          targetSets: row.sets,
          order: row.order,
          completed: completedExerciseIds.includes(row.exerciseId),
          isActive: idx === activeIndex,
          sets,
        };
      });
  }, [template, completedExerciseIds, activeIndex, perSetInputs]);

  const activeExercise = exerciseStates[activeIndex] ?? null;

  // ─── Hydrate from draft ─────────────────────────────────────────────────
  useEffect(() => {
    let cancelled = false;
    async function hydrate() {
      // Load previous session for "last time" ghost values
      const history = await loadWorkoutHistory();
      const prev = history.find((h) => h.templateId === TEMPLATE_ID);
      if (prev) {
        const prevMap: PreviousSession = {};
        prev.exercises.forEach((ex) => {
          // Rebuild per-exercise previous sets from top-level data
          prevMap[ex.name] = Array.from({ length: ex.sets }, () => ({ reps: 0, weightKg: 0 }));
        });
        if (!cancelled) setPrevSession(prevMap);
      }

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
    return () => { cancelled = true; };
  }, []);

  // ─── Auto-save draft ────────────────────────────────────────────────────
  useEffect(() => {
    if (!hydrated) return;
    saveWorkoutDraft({
      templateId: TEMPLATE_ID, isRunning, startedAt,
      elapsedSec, activeIndex, completedExerciseIds, logs,
    }).catch(() => {});
  }, [hydrated, isRunning, startedAt, elapsedSec, activeIndex, completedExerciseIds, logs]);

  // ─── Session timer ──────────────────────────────────────────────────────
  useEffect(() => {
    if (!isRunning) return;
    const t = setInterval(() => setElapsedSec((v) => v + 1), 1000);
    return () => clearInterval(t);
  }, [isRunning]);

  // ─── Rest timer ─────────────────────────────────────────────────────────
  useEffect(() => {
    if (!restRunning) {
      if (restTimerRef.current) clearInterval(restTimerRef.current);
      return;
    }
    restTimerRef.current = setInterval(() => {
      setRestSec((v) => {
        if (v <= 1) {
          setRestRunning(false);
          return 0;
        }
        return v - 1;
      });
    }, 1000);
    return () => {
      if (restTimerRef.current) clearInterval(restTimerRef.current);
    };
  }, [restRunning]);

  // ─── Actions ────────────────────────────────────────────────────────────
  const start = useCallback(() => {
    if (!startedAt) setStartedAt(nowIso());
    setIsRunning(true);
  }, [startedAt]);

  const pause = useCallback(() => setIsRunning(false), []);

  const updateSetInput = useCallback((
    exerciseId: string,
    setIndex: number,
    field: 'reps' | 'weightKg',
    value: number,
  ) => {
    setPerSetInputs((prev) => {
      const existing = prev[exerciseId] ?? [];
      const updated = [...existing];
      if (!updated[setIndex]) {
        updated[setIndex] = { reps: 0, weightKg: 0, logged: false };
      }
      updated[setIndex] = { ...updated[setIndex], [field]: value };
      return { ...prev, [exerciseId]: updated };
    });
  }, []);

  const logSet = useCallback((setIndex: number) => {
    if (!template || !activeExercise) return;
    const row = [...template.exercises].sort((a, b) => a.order - b.order)[activeIndex];
    if (!row) return;

    const input = perSetInputs[activeExercise.exerciseId]?.[setIndex];
    const reps = input?.reps ?? row.reps;
    const weightKg = input?.weightKg ?? 0;

    const log: SetLog = {
      id: `${activeExercise.exerciseId}-${setIndex + 1}-${Date.now()}`,
      exerciseId: activeExercise.exerciseId,
      setNumber: setIndex + 1,
      reps,
      durationSec: row.durationSec,
      weightKg,
      completedAt: nowIso(),
    };
    setLogs((prev) => [...prev, log]);

    // Mark set as logged in inputs
    setPerSetInputs((prev) => {
      const existing = prev[activeExercise.exerciseId] ?? [];
      const updated = [...existing];
      if (!updated[setIndex]) updated[setIndex] = { reps: reps ?? 0, weightKg, logged: false };
      updated[setIndex] = { ...updated[setIndex], logged: true };
      return { ...prev, [activeExercise.exerciseId]: updated };
    });

    // Start rest timer
    setRestSec(DEFAULT_REST_SEC);
    setRestRunning(true);
  }, [template, activeExercise, activeIndex, perSetInputs]);

  const skipRest = useCallback(() => {
    setRestRunning(false);
    setRestSec(0);
  }, []);

  const next = useCallback(() => {
    if (!activeExercise) return;
    setCompletedExerciseIds((prev) =>
      prev.includes(activeExercise.exerciseId) ? prev : [...prev, activeExercise.exerciseId]
    );
    setActiveIndex((prev) => Math.min(prev + 1, Math.max(exerciseStates.length - 1, 0)));
    setRestRunning(false);
    setRestSec(0);
  }, [activeExercise, exerciseStates.length]);

  const reset = useCallback(() => {
    setIsRunning(false);
    setStartedAt(null);
    setElapsedSec(0);
    setActiveIndex(0);
    setCompletedExerciseIds([]);
    setLogs([]);
    setPerSetInputs({});
    setRestRunning(false);
    setRestSec(0);
    clearWorkoutDraft().catch(() => {});
  }, []);

  const finish = useCallback(async () => {
    if (!template) return;
    const totalVolume = logs.reduce((acc, l) => acc + ((l.reps ?? 0) * (l.weightKg ?? 0)), 0);
    const summary: CompletedWorkout = {
      id: `workout-${Date.now()}`,
      templateId: TEMPLATE_ID,
      focus: template.focus,
      durationSec: elapsedSec,
      completedAt: nowIso(),
      totalSets: logs.length,
      totalVolumeKg: totalVolume,
      exercises: exerciseStates
        .filter((es) => es.completed)
        .map((es) => ({
          name: es.name,
          sets: logs.filter((l) => l.exerciseId === es.exerciseId).length,
        })),
    };
    await saveWorkoutToHistory(summary);
    reset();
    return summary.id;
  }, [template, elapsedSec, logs, exerciseStates, reset]);

  const totalLoggedSets = logs.length;
  const completedCount = completedExerciseIds.length;
  const isComplete = exerciseStates.length > 0 && completedCount >= exerciseStates.length;

  return {
    hydrated, template, isRunning, startedAt, elapsedSec,
    exerciseStates, activeExercise, activeIndex,
    logs, totalLoggedSets, completedCount, isComplete,
    perSetInputs, prevSession,
    restSec, restRunning,
    start, pause, next, logSet, updateSetInput, skipRest, reset, finish,
  };
}
