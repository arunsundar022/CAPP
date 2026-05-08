import { useCallback, useEffect, useRef, useState } from 'react';
import { Accelerometer } from 'expo-sensors';
import * as Haptics from 'expo-haptics';
import {
  getCalibration, saveCalibration,
  getDefaultCalibration,
} from '../services/repCalibrationStorage';

export type RepCounterState = 'idle' | 'active' | 'calibrating';

interface Options {
  exerciseId: string;
  onRep?: (total: number) => void;
}

export function useRepCounter({ exerciseId, onRep }: Options) {
  const [state, setState] = useState<RepCounterState>('idle');
  const [repCount, setRepCount] = useState(0);
  const [isCalibrated, setIsCalibrated] = useState(false);

  // Refs for low-latency signal processing — avoids stale closure issues
  const filteredMag = useRef(1.0);
  const lastPeakTime = useRef(0);
  const threshold = useRef(1.4);
  const minIntervalMs = useRef(700);

  // Calibration state
  const calibPeaks = useRef<number[]>([]);
  const calibRepCount = useRef(0);
  const calibLastPeak = useRef(0);

  // Load saved calibration on mount
  useEffect(() => {
    getCalibration(exerciseId).then((cal) => {
      threshold.current = cal.threshold;
      minIntervalMs.current = cal.minIntervalMs;
      setIsCalibrated(!!cal.calibratedAt);
    });
  }, [exerciseId]);

  const processAcceleration = useCallback(
    (x: number, y: number, z: number) => {
      const alpha = 0.1; // low-pass smoothing factor
      const raw = Math.sqrt(x * x + y * y + z * z);
      filteredMag.current = alpha * raw + (1 - alpha) * filteredMag.current;
      const now = Date.now();

      if (state === 'active') {
        if (
          filteredMag.current > threshold.current &&
          now - lastPeakTime.current > minIntervalMs.current
        ) {
          lastPeakTime.current = now;
          setRepCount((prev) => {
            const next = prev + 1;
            onRep?.(next);
            return next;
          });
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
      } else if (state === 'calibrating') {
        // Collect peaks for 3 confirmed reps during calibration
        if (
          filteredMag.current > 1.2 && // loose threshold for detection
          now - calibLastPeak.current > 500
        ) {
          calibLastPeak.current = now;
          calibPeaks.current.push(filteredMag.current);
          calibRepCount.current += 1;

          if (calibRepCount.current >= 3) {
            // Auto-tune: use 80% of average peak magnitude
            const avgPeak =
              calibPeaks.current.reduce((s, v) => s + v, 0) /
              calibPeaks.current.length;
            const tuned = parseFloat((avgPeak * 0.8).toFixed(3));
            threshold.current = tuned;
            saveCalibration({
              exerciseId,
              threshold: tuned,
              minIntervalMs: minIntervalMs.current,
              calibratedAt: new Date().toISOString(),
            });
            setIsCalibrated(true);
            setState('idle');
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          }
        }
      }
    },
    [state, exerciseId, onRep]
  );

  // Subscribe / unsubscribe based on state
  useEffect(() => {
    if (state === 'idle') return;

    Accelerometer.setUpdateInterval(50); // 20 Hz — sufficient for rep counting
    const sub = Accelerometer.addListener(({ x, y, z }: { x: number; y: number; z: number }) =>
      processAcceleration(x, y, z)
    );
    return () => sub.remove();
  }, [state, processAcceleration]);

  const start = useCallback(() => {
    setRepCount(0);
    lastPeakTime.current = 0;
    filteredMag.current = 1.0;
    setState('active');
  }, []);

  const stop = useCallback(() => {
    setState('idle');
  }, []);

  const reset = useCallback(() => {
    setState('idle');
    setRepCount(0);
  }, []);

  const startCalibration = useCallback(() => {
    calibPeaks.current = [];
    calibRepCount.current = 0;
    calibLastPeak.current = 0;
    filteredMag.current = 1.0;
    // Reset to loose defaults for detection during calibration
    const def = getDefaultCalibration(exerciseId);
    minIntervalMs.current = def.minIntervalMs;
    setState('calibrating');
  }, [exerciseId]);

  const cancelCalibration = useCallback(() => {
    setState('idle');
  }, []);

  return {
    repCount,
    state,
    isCalibrated,
    start,
    stop,
    reset,
    startCalibration,
    cancelCalibration,
    calibProgress: calibRepCount.current, // 0–3 during calibration
  };
}
