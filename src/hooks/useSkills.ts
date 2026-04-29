import { useEffect, useState } from 'react';
import { SKILL_NODES, SkillNode, SkillState } from '../data/skills';
import { loadSkillProgress, saveSkillProgress, SkillProgress } from '../services/skillStorage';

export function useSkills() {
  const [nodes, setNodes] = useState<SkillNode[]>(SKILL_NODES);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    async function init() {
      const saved = await loadSkillProgress();
      if (saved) {
        const merged = SKILL_NODES.map((node) => {
          if (saved[node.id]) {
            return { ...node, state: saved[node.id].state };
          }
          return node;
        });
        setNodes(merged);
      }
      setHydrated(true);
    }
    init();
  }, []);

  const updateNodeState = async (nodeId: string, newState: SkillState) => {
    const updatedNodes = nodes.map((n) => {
      if (n.id === nodeId) {
        return { ...n, state: newState, progressText: newState === 'unlocked' ? 'complete' : n.progressText };
      }
      return n;
    });

    // Simple unlock logic: if row N is unlocked/complete, set row N-1 to active if it was locked
    // This is a simplified version; real trees might have specific dependencies
    const completedNode = nodes.find(n => n.id === nodeId);
    if (completedNode && newState === 'unlocked') {
        const domainNodes = updatedNodes.filter(n => n.domain === completedNode.domain);
        const nextRow = completedNode.row - 1;
        
        domainNodes.forEach(n => {
            if (n.row === nextRow && n.state === 'locked') {
                n.state = 'active';
            }
        });
    }

    setNodes([...updatedNodes]);

    // Persist
    const progress: SkillProgress = {};
    updatedNodes.forEach((n) => {
      progress[n.id] = { state: n.state };
    });
    await saveSkillProgress(progress);
  };

  const completeNode = (nodeId: string) => {
    updateNodeState(nodeId, 'unlocked');
  };

  const activateNode = (nodeId: string) => {
    updateNodeState(nodeId, 'active');
  };

  return {
    nodes,
    hydrated,
    completeNode,
    activateNode,
  };
}
