import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AUTH_KEY = 'capp/auth/v1';
const CREDENTIALS_KEY = 'capp/auth/credentials/v1';

export interface AuthUser {
  id: string;
  email?: string;
  name?: string;
  provider: 'local' | 'google' | 'apple' | 'guest';
  onboardingComplete: boolean;
}

export interface GoogleUserInfo {
  id: string;
  email: string;
  name: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  signInLocal: (email: string, password: string) => Promise<boolean>;
  signUpLocal: (email: string, password: string, name: string) => Promise<boolean>;
  signInWithGoogle: (googleUser: GoogleUserInfo) => Promise<void>;
  continueAsGuest: () => Promise<void>;
  signOut: () => Promise<void>;
  markOnboardingComplete: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem(AUTH_KEY).then((raw) => {
      if (raw) {
        try {
          setUser(JSON.parse(raw));
        } catch {
          // corrupt data — clear it
          AsyncStorage.removeItem(AUTH_KEY);
        }
      }
      setIsLoading(false);
    });
  }, []);

  const persist = useCallback(async (u: AuthUser) => {
    await AsyncStorage.setItem(AUTH_KEY, JSON.stringify(u));
    setUser(u);
  }, []);

  const signUpLocal = useCallback(async (email: string, _password: string, name: string): Promise<boolean> => {
    const newUser: AuthUser = {
      id: `local_${Date.now()}`,
      email,
      name,
      provider: 'local',
      onboardingComplete: false,
    };
    // Store credentials separately (survives signOut)
    await AsyncStorage.setItem(CREDENTIALS_KEY, JSON.stringify({ id: newUser.id, email, name, provider: 'local' }));
    await persist(newUser);
    return true;
  }, [persist]);

  const signInLocal = useCallback(async (email: string, _password: string): Promise<boolean> => {
    // First check active session
    const sessionRaw = await AsyncStorage.getItem(AUTH_KEY);
    if (sessionRaw) {
      try {
        const session: AuthUser = JSON.parse(sessionRaw);
        if (session.email === email) { setUser(session); return true; }
      } catch { /* ignore */ }
    }
    // Fall back to stored credentials
    const credRaw = await AsyncStorage.getItem(CREDENTIALS_KEY);
    if (!credRaw) return false;
    try {
      const cred = JSON.parse(credRaw);
      if (cred.email === email) {
        const restored: AuthUser = { ...cred, onboardingComplete: cred.onboardingComplete ?? false };
        await persist(restored);
        return true;
      }
    } catch { /* ignore */ }
    return false;
  }, [persist]);

  const signInWithGoogle = useCallback(async (googleUser: GoogleUserInfo) => {
    const googleAuthUser: AuthUser = {
      id: `google_${googleUser.id}`,
      email: googleUser.email,
      name: googleUser.name,
      provider: 'google',
      onboardingComplete: false,
    };
    // Check if this Google account has completed onboarding before
    const credRaw = await AsyncStorage.getItem(CREDENTIALS_KEY);
    if (credRaw) {
      try {
        const cred = JSON.parse(credRaw);
        if (cred.email === googleUser.email) {
          googleAuthUser.onboardingComplete = cred.onboardingComplete ?? false;
        }
      } catch { /* ignore */ }
    }
    await AsyncStorage.setItem(
      CREDENTIALS_KEY,
      JSON.stringify({ id: googleAuthUser.id, email: googleUser.email, name: googleUser.name, provider: 'google', onboardingComplete: googleAuthUser.onboardingComplete })
    );
    await persist(googleAuthUser);
  }, [persist]);

  const continueAsGuest = useCallback(async () => {
    const guest: AuthUser = {
      id: `guest_${Date.now()}`,
      provider: 'guest',
      onboardingComplete: false,
    };
    await persist(guest);
  }, [persist]);

  const signOut = useCallback(async () => {
    await AsyncStorage.removeItem(AUTH_KEY);
    setUser(null);
  }, []);

  const markOnboardingComplete = useCallback(async () => {
    if (!user) return;
    const updated = { ...user, onboardingComplete: true };
    await persist(updated);
  }, [user, persist]);

  return (
    <AuthContext.Provider value={{ user, isLoading, signInLocal, signUpLocal, signInWithGoogle, continueAsGuest, signOut, markOnboardingComplete }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
