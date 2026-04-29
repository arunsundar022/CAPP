import { useEffect, useState } from 'react';
import { HealthData, loadHealthData, syncHealthData as performSync, disconnectHealthData as performDisconnect } from '../services/healthService';

export function useHealth() {
  const [healthData, setHealthData] = useState<HealthData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchHealth = async () => {
    const data = await loadHealthData();
    setHealthData(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchHealth();
  }, []);

  const sync = async () => {
    setLoading(true);
    const data = await performSync();
    setHealthData(data);
    setLoading(false);
  };

  const disconnect = async () => {
    await performDisconnect();
    await fetchHealth();
  };

  return {
    healthData,
    loading,
    sync,
    disconnect,
  };
}
