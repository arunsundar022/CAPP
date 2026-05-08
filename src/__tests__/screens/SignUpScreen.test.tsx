import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthProvider } from '../../context/AuthContext';
import SignUpScreen from '../../screens/auth/SignUpScreen';

const navigation = { navigate: jest.fn(), goBack: jest.fn() } as any;
const route = {} as any;

beforeEach(() => {
  jest.clearAllMocks();
  (AsyncStorage.clear as jest.Mock)();
});

function renderScreen() {
  return render(
    <AuthProvider>
      <SignUpScreen navigation={navigation} route={route} />
    </AuthProvider>
  );
}

describe('SignUpScreen', () => {
  it('renders name, email and password fields', () => {
    renderScreen();
    expect(screen.getByPlaceholderText('Alex')).toBeTruthy();
    expect(screen.getByPlaceholderText('you@email.com')).toBeTruthy();
    expect(screen.getByPlaceholderText('Min. 8 characters')).toBeTruthy();
  });

  it('shows error when name is empty on submit', async () => {
    renderScreen();
    fireEvent.press(screen.getByText('Create Account'));
    await waitFor(() => {
      expect(screen.getByText('Please enter your name.')).toBeTruthy();
    });
  });

  it('shows error for invalid email', async () => {
    renderScreen();
    fireEvent.changeText(screen.getByPlaceholderText('Alex'), 'Jordan');
    fireEvent.changeText(screen.getByPlaceholderText('you@email.com'), 'notanemail');
    fireEvent.press(screen.getByText('Create Account'));
    await waitFor(() => {
      expect(screen.getByText('Enter a valid email address.')).toBeTruthy();
    });
  });

  it('shows error for short password', async () => {
    renderScreen();
    fireEvent.changeText(screen.getByPlaceholderText('Alex'), 'Jordan');
    fireEvent.changeText(screen.getByPlaceholderText('you@email.com'), 'j@test.com');
    fireEvent.changeText(screen.getByPlaceholderText('Min. 8 characters'), 'short');
    fireEvent.press(screen.getByText('Create Account'));
    await waitFor(() => {
      expect(screen.getByText('Password must be at least 8 characters.')).toBeTruthy();
    });
  });

  it('creates account successfully with valid inputs', async () => {
    renderScreen();
    fireEvent.changeText(screen.getByPlaceholderText('Alex'), 'Jordan');
    fireEvent.changeText(screen.getByPlaceholderText('you@email.com'), 'jordan@test.com');
    fireEvent.changeText(screen.getByPlaceholderText('Min. 8 characters'), 'securepassword');
    fireEvent.press(screen.getByText('Create Account'));
    await waitFor(async () => {
      const stored = await AsyncStorage.getItem('capp/auth/v1');
      expect(stored).not.toBeNull();
      expect(JSON.parse(stored!).email).toBe('jordan@test.com');
    });
  });

  it('navigates to SignIn when sign-in link is pressed', () => {
    renderScreen();
    fireEvent.press(screen.getByText('Sign in'));
    expect(navigation.navigate).toHaveBeenCalledWith('SignIn');
  });

  it('navigates back when Back is pressed', () => {
    renderScreen();
    fireEvent.press(screen.getByText('← Back'));
    expect(navigation.goBack).toHaveBeenCalled();
  });
});
