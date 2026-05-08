import { useCallback, useEffect, useState } from 'react';
import { SKILL_NODES, SkillNode, SkillState } from '../data/skills';
import { loadSkillProgress, saveSkillProgress, SkillProgress } from '../services/skillStorage';
import { loadWorkoutHistory } from '../services/workoutStorage';
import type { SetLog } from '../models';

// Count cumulative sets for an exercise across all sessions
function countSetsForExercise(logs: SetLog[], exerciseId: string): number {
  return logs.filter((l) => l.exerciseId === exerciseId).length;
}

export function useSkills() {
  const [nodes, setNodes] = useState<SkillNode[]>(SKILL_NODES);
  const [hydrated, setHydrated] = useState(false);
  const [newlyUnlocked, setNewlyUnlocked] = useState<SkillNode[]>([]);

  useEffect(() => {
    async function init() {
      const [saved, history] = await Promise.all([
        loadSkillProgress(),
        loadWorkoutHistory(),
      ]);

      // Flatten all historical set logs
      const allLogs: SetLog[] = history.flatMap((session) =>
        (session as any).logs ?? []
      );

      const merged = SKILL_NODES.map((node): SkillNode => {
        // Restore manually saved state first
        const savedState = saved?.[node.id]?.state;
        let state: SkillState = savedState ?? node.state;

        // Auto-evaluate: if node has criteria and is not already unlocked
        if (node.requiredExerciseId && node.requiredSets && state !== 'unlocked') {
          const done = countSetsForExercise(allLogs, node.requiredExerciseId);
          if (done >= node.requiredSets) {
            state = 'unlocked';
          } else if (done > 0) {
            state = 'active';
          }
        }

        const progressText = buildProgressText(node, allLogs, state);
        return { ...node, state, progressText };
      });

      // Cascade: if a node is unlocked, set the next harder row to active
      cascadeUnlocks(merged);
      setNodes([...merged]);
      setHydrated(true);
    }
    init();
  }, []);

  function buildProgressText(node: SkillNode, logs: SetLog[], state: SkillState): string {
    if (state === 'unlocked') return 'Mastered';
    if (!node.requiredExerciseId || !node.requiredSets) return node.progressText;
    const done = countSetsForExercise(logs, node.requiredExerciseId);
    return `${Math.min(done, node.requiredSets)}/${node.requiredSets} sets`;
  }

  function cascadeUnlocks(arr: SkillNode[]) {
    arr.forEach((node) => {
      if (node.state === 'unlocked') {
        const nextRow = node.row - 1;
        arr.forEach((other) => {
          if (other.domain === node.domain && other.row === nextRow && other.state === 'locked') {
            other.state = 'active';
          }
        });
      }
    });
  }

  // Re-evaluate after a workout session completes
  const evaluateAfterWorkout = useCallback(async () => {
    const history = await loadWorkoutHistory();
    const allLogs: SetLog[] = history.flatMap((session) => (session as any).logs ?? []);
    const saved = await loadSkillProgress();

    const freshlyUnlocked: SkillNode[] = [];

    const updated = nodes.map((node): SkillNode => {
      if (node.state === 'unlocked') return node;
      if (!node.requiredExerciseId || !node.requiredSets) return node;

      const done = countSetsForExercise(allLogs, node.requiredExerciseId);

      let newState: SkillState = node.state;
      if (done >= node.requiredSets) newState = 'unlocked';
      else if (done > 0) newState = 'active';

      if (newState === 'unlocked') {
        freshlyUnlocked.push({ ...node, state: 'unlocked' });
      }

      const progressText = buildProgressText(node, allLogs, newState);
      return { ...node, state: newState, progressText };
    });

    cascadeUnlocks(updated);
    setNodes([...updated]);
    setNewlyUnlocked(freshlyUnlocked);

    // Persist updated states
    const progress: SkillProgress = {};
    updated.forEach((n) => { progress[n.id] = { state: n.state }; });
    await saveSkillProgress(progress);

    return freshlyUnlocked;
  }, [nodes]);

  const updateNodeState = useCallback(async (nodeId: string, newState: SkillState) => {
    const completedNode = nodes.find((n) => n.id === nodeId);

    let updatedNodes = nodes.map((n): SkillNode => {
      if (n.id === nodeId) {
        return { ...n, state: newState, progressText: newState === 'unlocked' ? 'Mastered' : n.progressText };
      }
      return n;
    });

    if (completedNode && newState === 'unlocked') {
      const nextRow = completedNode.row - 1;
      updatedNodes = updatedNodes.map((n): SkillNode => {
        if (n.domain === completedNode.domain && n.row === nextRow && n.state === 'locked') {
          return { ...n, state: 'active' as SkillState };
        }
        return n;
      });
    }

    setNodes(updatedNodes);

    const progress: SkillProgress = {};
    updatedNodes.forEach((n) => { progress[n.id] = { state: n.state }; });
    await saveSkillProgress(progress);
  }, [nodes]);

  const completeNode = useCallback((nodeId: string) => updateNodeState(nodeId, 'unlocked'), [updateNodeState]);
  const clearNewlyUnlocked = useCallback(() => setNewlyUnlocked([]), []);

  return { nodes, hydrated, completeNode, evaluateAfterWorkout, newlyUnlocked, clearNewlyUnlocked };
}
