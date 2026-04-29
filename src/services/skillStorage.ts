import AsyncStorage from '@react-native-async-storage/async-storage';

const SKILLS_STORAGE_KEY = '@capp_skill_progress';

export interface SkillProgress {
  [skillId: string]: {
    state: 'locked' | 'unlocked' | 'active';
    completedAt?: string;
  };
}

export async function saveSkillProgress(progress: SkillProgress): Promise<void> {
  try {
    await AsyncStorage.setItem(SKILLS_STORAGE_KEY, JSON.stringify(progress));
  } catch (e) {
    console.error('Failed to save skill progress', e);
  }
}

export async function loadSkillProgress(): Promise<SkillProgress | null> {
  try {
    const jsonValue = await AsyncStorage.getItem(SKILLS_STORAGE_KEY);
    return jsonValue != null ? JSON.parse(jsonValue) : null;
  } catch (e) {
    console.error('Failed to load skill progress', e);
    return null;
  }
}

export async function clearSkillProgress(): Promise<void> {
  try {
    await AsyncStorage.removeItem(SKILLS_STORAGE_KEY);
  } catch (e) {
    console.error('Failed to clear skill progress', e);
  }
}
