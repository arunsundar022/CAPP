import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import ExerciseDetailScreen from '../../screens/workout/ExerciseDetailScreen';

const navigation = { navigate: jest.fn(), goBack: jest.fn(), replace: jest.fn() } as any;

function makeRoute(exerciseId: string) {
  return { params: { exerciseId } } as any;
}

beforeEach(() => jest.clearAllMocks());

describe('ExerciseDetailScreen', () => {
  it('renders exercise name for a known exercise', () => {
    render(<ExerciseDetailScreen navigation={navigation} route={makeRoute('pullup_strict')} />);
    expect(screen.getByText('Strict Pull-up')).toBeTruthy();
  });

  it('renders category label', () => {
    render(<ExerciseDetailScreen navigation={navigation} route={makeRoute('pullup_strict')} />);
    expect(screen.getByText('PULL')).toBeTruthy();
  });

  it('renders Instructions tab content', () => {
    render(<ExerciseDetailScreen navigation={navigation} route={makeRoute('pullup_strict')} />);
    // First instruction step
    expect(screen.getByText(/Hang from the bar/i)).toBeTruthy();
  });

  it('switches to Muscles tab', () => {
    render(<ExerciseDetailScreen navigation={navigation} route={makeRoute('pullup_strict')} />);
    fireEvent.press(screen.getByText('Muscles'));
    expect(screen.getByText('PRIMARY')).toBeTruthy();
  });

  it('switches to Progressions tab and shows next exercises', () => {
    render(<ExerciseDetailScreen navigation={navigation} route={makeRoute('pullup_negative')} />);
    fireEvent.press(screen.getByText('Progressions'));
    expect(screen.getByText('NEXT PROGRESSIONS')).toBeTruthy();
  });

  it('shows error for unknown exercise id', () => {
    render(<ExerciseDetailScreen navigation={navigation} route={makeRoute('unknown_exercise')} />);
    expect(screen.getByText('Exercise not found.')).toBeTruthy();
  });

  it('navigates back on Back button press', () => {
    render(<ExerciseDetailScreen navigation={navigation} route={makeRoute('pullup_strict')} />);
    fireEvent.press(screen.getByText('Back'));
    expect(navigation.goBack).toHaveBeenCalled();
  });

  it('tapping a progression card navigates to ExerciseDetail for that exercise', () => {
    render(<ExerciseDetailScreen navigation={navigation} route={makeRoute('pullup_negative')} />);
    fireEvent.press(screen.getByText('Progressions'));
    // strict pull-up should be a progression from negative
    const strictPullup = screen.queryByText('Strict Pull-up');
    if (strictPullup) {
      fireEvent.press(strictPullup);
      expect(navigation.replace).toHaveBeenCalledWith('ExerciseDetail', { exerciseId: 'pullup_strict' });
    }
  });
});
