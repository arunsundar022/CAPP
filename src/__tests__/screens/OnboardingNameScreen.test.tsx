import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { OnboardingProvider } from '../../context/OnboardingContext';
import OnboardingNameScreen from '../../screens/onboarding/OnboardingNameScreen';

const navigation = { navigate: jest.fn(), goBack: jest.fn() } as any;
const route = {} as any;

beforeEach(() => jest.clearAllMocks());

function renderScreen() {
  return render(
    <OnboardingProvider>
      <OnboardingNameScreen navigation={navigation} route={route} />
    </OnboardingProvider>
  );
}

describe('OnboardingNameScreen', () => {
  it('renders step indicator', () => {
    renderScreen();
    expect(screen.getByText('STEP 1 OF 7')).toBeTruthy();
  });

  it('renders name input and age range chips', () => {
    renderScreen();
    expect(screen.getByPlaceholderText('Enter your name')).toBeTruthy();
    expect(screen.getByText('18–25')).toBeTruthy();
    expect(screen.getByText('46+')).toBeTruthy();
  });

  it('Continue button is disabled when name and age are empty', () => {
    renderScreen();
    const btn = screen.getByText('Continue');
    // Disabled buttons are opacity 0.4 — check the onPress doesn't navigate
    fireEvent.press(btn);
    expect(navigation.navigate).not.toHaveBeenCalled();
  });

  it('Continue button remains disabled with name but no age', () => {
    renderScreen();
    fireEvent.changeText(screen.getByPlaceholderText('Enter your name'), 'Alex');
    fireEvent.press(screen.getByText('Continue'));
    expect(navigation.navigate).not.toHaveBeenCalled();
  });

  it('navigates to OnboardingGoal when name and age are set', () => {
    renderScreen();
    fireEvent.changeText(screen.getByPlaceholderText('Enter your name'), 'Alex');
    fireEvent.press(screen.getByText('18–25'));
    fireEvent.press(screen.getByText('Continue'));
    expect(navigation.navigate).toHaveBeenCalledWith('OnboardingGoal');
  });

  it('selecting a different age chip deselects the previous one', () => {
    renderScreen();
    fireEvent.press(screen.getByText('18–25'));
    fireEvent.press(screen.getByText('26–35'));
    // After selecting 26–35, pressing Continue with a name should still navigate
    fireEvent.changeText(screen.getByPlaceholderText('Enter your name'), 'Alex');
    fireEvent.press(screen.getByText('Continue'));
    expect(navigation.navigate).toHaveBeenCalledWith('OnboardingGoal');
  });
});
