import { useEffect, useState } from 'react';
import { loadWorkoutHistory, type CompletedWorkout } from '../services/workoutStorage';

export function useWorkoutHistory() {
  const [history, setHistory] = useState<CompletedWorkout[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchHistory = async () => {
    const data = await loadWorkoutHistory();
    setHistory(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  return {
    history,
    loading,
    refresh: fetchHistory,
  };
}
