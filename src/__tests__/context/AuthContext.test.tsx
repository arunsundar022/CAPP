import React from 'react';
import { renderHook, act, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthProvider, useAuth } from '../../context/AuthContext';

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <AuthProvider>{children}</AuthProvider>
);

beforeEach(() => (AsyncStorage.clear as jest.Mock)());

describe('AuthContext', () => {
  it('starts with null user and isLoading true, then resolves', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper });
    expect(result.current.isLoading).toBe(true);
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.user).toBeNull();
  });

  it('signUpLocal creates a user with correct fields', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    await act(async () => {
      await result.current.signUpLocal('test@test.com', 'password123', 'Alex');
    });

    expect(result.current.user).not.toBeNull();
    expect(result.current.user?.email).toBe('test@test.com');
    expect(result.current.user?.name).toBe('Alex');
    expect(result.current.user?.provider).toBe('local');
    expect(result.current.user?.onboardingComplete).toBe(false);
  });

  it('signUpLocal persists user to AsyncStorage', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    await act(async () => {
      await result.current.signUpLocal('persist@test.com', 'pass', 'Jordan');
    });

    const stored = JSON.parse((await AsyncStorage.getItem('capp/auth/v1'))!);
    expect(stored.email).toBe('persist@test.com');
  });

  it('signInLocal returns true and sets user when email matches', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    await act(async () => {
      await result.current.signUpLocal('login@test.com', 'pass', 'Sam');
    });
    await act(async () => {
      await result.current.signOut();
    });

    let signInResult: boolean = false;
    await act(async () => {
      signInResult = await result.current.signInLocal('login@test.com', 'pass');
    });

    expect(signInResult).toBe(true);
    expect(result.current.user?.email).toBe('login@test.com');
  });

  it('signInLocal returns false for unknown email', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    let signInResult: boolean = true;
    await act(async () => {
      signInResult = await result.current.signInLocal('unknown@test.com', 'pass');
    });

    expect(signInResult).toBe(false);
    expect(result.current.user).toBeNull();
  });

  it('continueAsGuest creates a guest user', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    await act(async () => {
      await result.current.continueAsGuest();
    });

    expect(result.current.user?.provider).toBe('guest');
    expect(result.current.user?.onboardingComplete).toBe(false);
  });

  it('signOut clears the user and AsyncStorage', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    await act(async () => {
      await result.current.signUpLocal('x@x.com', 'x', 'X');
    });
    await act(async () => {
      await result.current.signOut();
    });

    expect(result.current.user).toBeNull();
    expect(await AsyncStorage.getItem('capp/auth/v1')).toBeNull();
  });

  it('markOnboardingComplete sets onboardingComplete to true', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    await act(async () => {
      await result.current.signUpLocal('o@test.com', 'pass', 'OB');
    });

    expect(result.current.user?.onboardingComplete).toBe(false);

    await act(async () => {
      await result.current.markOnboardingComplete();
    });

    expect(result.current.user?.onboardingComplete).toBe(true);
  });

  it('restores user from AsyncStorage on remount', async () => {
    await AsyncStorage.setItem('capp/auth/v1', JSON.stringify({
      id: 'restored-id', email: 'r@r.com', provider: 'local', onboardingComplete: true,
    }));

    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.user?.email).toBe('r@r.com');
    expect(result.current.user?.onboardingComplete).toBe(true);
  });

  it('throws if useAuth is used outside AuthProvider', () => {
    // renderHook without wrapper — should throw
    expect(() => renderHook(() => useAuth())).toThrow('useAuth must be used inside AuthProvider');
  });
});
