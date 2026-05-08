import React from 'react';
import { renderHook, act, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { OnboardingProvider, useOnboarding } from '../../context/OnboardingContext';

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <OnboardingProvider>{children}</OnboardingProvider>
);

beforeEach(() => (AsyncStorage.clear as jest.Mock)());

describe('OnboardingContext', () => {
  it('starts with default empty data', () => {
    const { result } = renderHook(() => useOnboarding(), { wrapper });
    expect(result.current.data.name).toBe('');
    expect(result.current.data.fitnessGoal).toBeNull();
    expect(result.current.data.equipment).toEqual([]);
    expect(result.current.data.injuryFlags).toEqual([]);
  });

  it('set() updates a single field', () => {
    const { result } = renderHook(() => useOnboarding(), { wrapper });

    act(() => { result.current.set('name', 'Alex'); });
    expect(result.current.data.name).toBe('Alex');
  });

  it('set() does not overwrite other fields', () => {
    const { result } = renderHook(() => useOnboarding(), { wrapper });

    act(() => { result.current.set('name', 'Alex'); });
    act(() => { result.current.set('fitnessGoal', 'strength'); });

    expect(result.current.data.name).toBe('Alex');
    expect(result.current.data.fitnessGoal).toBe('strength');
  });

  it('set() can update array fields', () => {
    const { result } = renderHook(() => useOnboarding(), { wrapper });

    act(() => { result.current.set('equipment', ['pull_up_bar', 'parallel_bars']); });
    expect(result.current.data.equipment).toEqual(['pull_up_bar', 'parallel_bars']);
  });

  it('complete() saves profile to AsyncStorage', async () => {
    const { result } = renderHook(() => useOnboarding(), { wrapper });

    act(() => {
      result.current.set('name', 'Jordan');
      result.current.set('fitnessGoal', 'skill');
      result.current.set('fitnessLevel', 'intermediate');
      result.current.set('equipment', ['pull_up_bar']);
      result.current.set('sessionsPerWeek', 4);
      result.current.set('sessionDuration', 45);
    });

    await act(async () => {
      await result.current.complete();
    });

    const stored = JSON.parse((await AsyncStorage.getItem('@capp_profile'))!);
    expect(stored.name).toBe('Jordan');
    expect(stored.fitnessGoal).toBe('skill');
    expect(stored.onboardingComplete).toBe(true);
  });

  it('complete() runs selectProgram and saves ProgramProgress', async () => {
    const { result } = renderHook(() => useOnboarding(), { wrapper });

    act(() => {
      result.current.set('name', 'Test');
      result.current.set('fitnessGoal', 'general_fitness');
      result.current.set('fitnessLevel', 'beginner');
      result.current.set('equipment', ['none']);
      result.current.set('sessionsPerWeek', 3);
      result.current.set('sessionDuration', 30);
    });

    await act(async () => {
      await result.current.complete();
    });

    const progress = JSON.parse((await AsyncStorage.getItem('capp/program/progress/v1'))!);
    expect(progress.programId).toBeTruthy();
    expect(progress.currentWeek).toBe(1);
    expect(progress.currentDay).toBe(1);
  });

  it('complete() uses weeklyGoalSessions from sessionsPerWeek', async () => {
    const { result } = renderHook(() => useOnboarding(), { wrapper });

    act(() => {
      result.current.set('sessionsPerWeek', 5);
    });

    await act(async () => {
      await result.current.complete();
    });

    const stored = JSON.parse((await AsyncStorage.getItem('@capp_profile'))!);
    expect(stored.weeklyGoalSessions).toBe(5);
  });

  it('throws if useOnboarding is used outside OnboardingProvider', () => {
    expect(() => renderHook(() => useOnboarding())).toThrow(
      'useOnboarding must be used inside OnboardingProvider'
    );
  });
});
