import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { AuthProvider } from '../../context/AuthContext';
import WelcomeScreen from '../../screens/auth/WelcomeScreen';

const mockNavigate = jest.fn();
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ navigate: mockNavigate, goBack: jest.fn() }),
}));

const navigation = { navigate: mockNavigate, goBack: jest.fn() } as any;
const route = {} as any;

function renderScreen() {
  return render(
    <AuthProvider>
      <WelcomeScreen navigation={navigation} route={route} />
    </AuthProvider>
  );
}

beforeEach(() => {
  jest.clearAllMocks();
});

describe('WelcomeScreen', () => {
  it('renders the app name CAPP', () => {
    renderScreen();
    expect(screen.getByText('CAPP')).toBeTruthy();
  });

  it('renders Continue with Email button', () => {
    renderScreen();
    expect(screen.getByText('Continue with Email')).toBeTruthy();
  });

  it('renders sign-in link', () => {
    renderScreen();
    expect(screen.getByText('I already have an account')).toBeTruthy();
  });

  it('renders Continue as Guest button', () => {
    renderScreen();
    expect(screen.getByText('Continue as Guest')).toBeTruthy();
  });

  it('navigates to SignUp on email button press', () => {
    renderScreen();
    fireEvent.press(screen.getByText('Continue with Email'));
    expect(navigation.navigate).toHaveBeenCalledWith('SignUp');
  });

  it('navigates to SignIn on sign-in link press', () => {
    renderScreen();
    fireEvent.press(screen.getByText('I already have an account'));
    expect(navigation.navigate).toHaveBeenCalledWith('SignIn');
  });
});
