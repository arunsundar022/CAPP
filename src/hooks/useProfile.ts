import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const PROFILE_KEY = '@capp_profile';

export interface UserProfile {
  name: string;
  weeklyGoalSessions: number;
}

const DEFAULT_PROFILE: UserProfile = {
  name: 'Alex',
  weeklyGoalSessions: 4,
};

export function useProfile() {
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const raw = await AsyncStorage.getItem(PROFILE_KEY);
      if (raw) {
        setProfile(JSON.parse(raw));
      }
      setLoading(false);
    }
    load();
  }, []);

  const updateProfile = async (updates: Partial<UserProfile>) => {
    const newProfile = { ...profile, ...updates };
    setProfile(newProfile);
    await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(newProfile));
  };

  return {
    profile,
    loading,
    updateProfile,
  };
}
