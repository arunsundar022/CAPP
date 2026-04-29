import AsyncStorage from '@react-native-async-storage/async-storage';

const HEALTH_STORAGE_KEY = '@capp_health_data';

export interface HealthData {
  isConnected: boolean;
  hrv: number;
  restingHR: number;
  sleepHours: number;
  readinessScore: number;
  lastSync: string | null;
}

const DEFAULT_HEALTH_DATA: HealthData = {
  isConnected: false,
  hrv: 58,
  restingHR: 54,
  sleepHours: 7.4,
  readinessScore: 82,
  lastSync: null,
};

export async function saveHealthData(data: HealthData): Promise<void> {
  try {
    await AsyncStorage.setItem(HEALTH_STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.error('Failed to save health data', e);
  }
}

export async function loadHealthData(): Promise<HealthData> {
  try {
    const jsonValue = await AsyncStorage.getItem(HEALTH_STORAGE_KEY);
    return jsonValue != null ? JSON.parse(jsonValue) : DEFAULT_HEALTH_DATA;
  } catch (e) {
    console.error('Failed to load health data', e);
    return DEFAULT_HEALTH_DATA;
  }
}

// Simulated sync logic
export async function syncHealthData(): Promise<HealthData> {
  // In a real app, this would call Apple HealthKit or Google Fit
  const mockSync: HealthData = {
    isConnected: true,
    hrv: Math.floor(Math.random() * (65 - 45) + 45), // Random HRV between 45-65
    restingHR: Math.floor(Math.random() * (60 - 50) + 50), // Random RHR between 50-60
    sleepHours: parseFloat((Math.random() * (9 - 6) + 6).toFixed(1)), // Random Sleep 6-9h
    readinessScore: 0, // Will be calculated
    lastSync: new Date().toISOString(),
  };

  // Calculate readiness score (simplified formula)
  // Higher HRV is better, lower RHR is better, 8h sleep is optimal
  const hrvScore = (mockSync.hrv / 70) * 40;
  const sleepScore = (mockSync.sleepHours / 8) * 40;
  const rhrScore = (50 / mockSync.restingHR) * 20;
  mockSync.readinessScore = Math.min(100, Math.round(hrvScore + sleepScore + rhrScore));

  await saveHealthData(mockSync);
  return mockSync;
}

export async function disconnectHealthData(): Promise<void> {
  await saveHealthData(DEFAULT_HEALTH_DATA);
}
