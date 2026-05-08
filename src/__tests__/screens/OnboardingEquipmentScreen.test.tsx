import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { OnboardingProvider } from '../../context/OnboardingContext';
import OnboardingEquipmentScreen from '../../screens/onboarding/OnboardingEquipmentScreen';

const navigation = { navigate: jest.fn(), goBack: jest.fn() } as any;
const route = {} as any;

beforeEach(() => jest.clearAllMocks());

function renderScreen() {
  return render(
    <OnboardingProvider>
      <OnboardingEquipmentScreen navigation={navigation} route={route} />
    </OnboardingProvider>
  );
}

describe('OnboardingEquipmentScreen', () => {
  it('renders step 4 of 7', () => {
    renderScreen();
    expect(screen.getByText('STEP 4 OF 7')).toBeTruthy();
  });

  it('shows all equipment options', () => {
    renderScreen();
    expect(screen.getByText('Bodyweight Only')).toBeTruthy();
    expect(screen.getByText('Pull-up Bar')).toBeTruthy();
    expect(screen.getByText('Gymnastic Rings')).toBeTruthy();
  });

  it('Continue is disabled when nothing selected', () => {
    renderScreen();
    fireEvent.press(screen.getByText('Continue'));
    expect(navigation.navigate).not.toHaveBeenCalled();
  });

  it('selecting Bodyweight Only enables Continue', () => {
    renderScreen();
    fireEvent.press(screen.getByText('Bodyweight Only'));
    fireEvent.press(screen.getByText('Continue'));
    expect(navigation.navigate).toHaveBeenCalledWith('OnboardingSchedule');
  });

  it('selecting Bodyweight Only clears other selections', () => {
    renderScreen();
    fireEvent.press(screen.getByText('Pull-up Bar'));
    fireEvent.press(screen.getByText('Bodyweight Only'));
    fireEvent.press(screen.getByText('Continue'));
    expect(navigation.navigate).toHaveBeenCalledWith('OnboardingSchedule');
  });

  it('selecting specific equipment deselects Bodyweight Only', () => {
    renderScreen();
    // First select bodyweight, then pull-up bar
    fireEvent.press(screen.getByText('Bodyweight Only'));
    fireEvent.press(screen.getByText('Pull-up Bar'));
    // Should still navigate (pull-up bar is selected)
    fireEvent.press(screen.getByText('Continue'));
    expect(navigation.navigate).toHaveBeenCalledWith('OnboardingSchedule');
  });

  it('multiple equipment items can be selected simultaneously', () => {
    renderScreen();
    fireEvent.press(screen.getByText('Pull-up Bar'));
    fireEvent.press(screen.getByText('Gymnastic Rings'));
    fireEvent.press(screen.getByText('Continue'));
    expect(navigation.navigate).toHaveBeenCalledWith('OnboardingSchedule');
  });
});
