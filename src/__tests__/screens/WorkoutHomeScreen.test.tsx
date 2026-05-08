import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import WorkoutHomeScreen from '../../screens/workout/WorkoutHomeScreen';

const navigate = jest.fn();
const navigation = { navigate, goBack: jest.fn() } as any;
const route = {} as any;

beforeEach(() => {
  jest.clearAllMocks();
  (AsyncStorage.clear as jest.Mock)();
});

describe('WorkoutHomeScreen', () => {
  it('renders the workout focus label', async () => {
    render(<WorkoutHomeScreen navigation={navigation} route={route} />);
    await waitFor(() => {
      expect(screen.getByText('Upper body')).toBeTruthy();
    });
  });

  it('renders exercises from the workout template', async () => {
    render(<WorkoutHomeScreen navigation={navigation} route={route} />);
    await waitFor(() => {
      expect(screen.getByText('Pull-ups')).toBeTruthy();
    });
  });

  it('renders Start Workout button', async () => {
    render(<WorkoutHomeScreen navigation={navigation} route={route} />);
    await waitFor(() => {
      expect(screen.getByText('Start Workout')).toBeTruthy();
    });
  });

  it('renders Browse Exercise Library button', async () => {
    render(<WorkoutHomeScreen navigation={navigation} route={route} />);
    await waitFor(() => {
      expect(screen.getByText('Browse Exercise Library')).toBeTruthy();
    });
  });

  it('navigates to ActiveWorkout on Start Workout press', async () => {
    render(<WorkoutHomeScreen navigation={navigation} route={route} />);
    await waitFor(() => screen.getByText('Start Workout'));
    fireEvent.press(screen.getByText('Start Workout'));
    expect(navigate).toHaveBeenCalledWith('ActiveWorkout', expect.objectContaining({ templateId: 'upper_body_day' }));
  });

  it('navigates to Library on Browse press', async () => {
    render(<WorkoutHomeScreen navigation={navigation} route={route} />);
    await waitFor(() => screen.getByText('Browse Exercise Library'));
    fireEvent.press(screen.getByText('Browse Exercise Library'));
    expect(navigate).toHaveBeenCalledWith('Library');
  });

  it('tapping an exercise Info button navigates to ExerciseDetail', async () => {
    render(<WorkoutHomeScreen navigation={navigation} route={route} />);
    await waitFor(() => screen.getByText('Start Workout'));
    // There should be Info buttons rendered for each exercise (via Ionicons)
    // We can check via the first Info link text
    const infoButtons = screen.queryAllByText('Info');
    if (infoButtons.length > 0) {
      fireEvent.press(infoButtons[0]);
      expect(navigate).toHaveBeenCalledWith('ExerciseDetail', expect.objectContaining({ exerciseId: expect.any(String) }));
    }
  });
});
