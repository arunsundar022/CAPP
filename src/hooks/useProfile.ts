import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { UserProfile } from '../models/user';

const PROFILE_KEY = '@capp_profile';

const DEFAULT_PROFILE: UserProfile = {
  name: 'Athlete',
  weeklyGoalSessions: 4,
};

export function useProfile() {
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const raw = await AsyncStorage.getItem(PROFILE_KEY);
      if (raw) {
        try { setProfile(JSON.parse(raw)); } catch { /* ignore corrupt data */ }
      }
      setLoading(false);
    }
    load();
  }, []);

  const updateProfile = async (updates: Partial<UserProfile>) => {
    const newProfile = { ...profile, ...updates, updatedAt: new Date().toISOString() };
    setProfile(newProfile);
    await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(newProfile));
  };

  return { profile, loading, updateProfile };
}
