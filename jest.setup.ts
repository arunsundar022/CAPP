// Silence known non-critical warnings during tests
jest.spyOn(console, 'warn').mockImplementation((msg: string) => {
  if (typeof msg === 'string' && (
    msg.includes('act(') ||
    msg.includes('VirtualizedList') ||
    msg.includes('React.createFactory') ||
    msg.includes('NativeModule')
  )) return;
  console.warn(msg);
});

// Suppress expected console.error noise from React/RN in tests
jest.spyOn(console, 'error').mockImplementation((msg: string) => {
  if (typeof msg === 'string' && (
    msg.includes('act(') ||
    msg.includes('Warning:') ||
    msg.includes('NativeModule')
  )) return;
  console.error(msg);
});

// Mock @expo/vector-icons — not available in Jest
jest.mock('@expo/vector-icons', () => ({
  Ionicons: 'Ionicons',
}));

// Mock react-native-reanimated
jest.mock('react-native-reanimated', () => {
  const Reanimated = require('react-native-reanimated/mock');
  Reanimated.default.call = () => {};
  return Reanimated;
});

// Mock react-native-safe-area-context
jest.mock('react-native-safe-area-context', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    SafeAreaView: ({ children, ...p }: any) => React.createElement(View, p, children),
    SafeAreaProvider: ({ children, ...p }: any) => React.createElement(View, p, children),
    useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
  };
});

// Mock @react-navigation/native (navigation context)
jest.mock('@react-navigation/native', () => {
  const React = require('react');
  return {
    ...jest.requireActual('@react-navigation/native'),
    useNavigation: () => ({
      navigate: jest.fn(),
      goBack: jest.fn(),
      replace: jest.fn(),
    }),
    useFocusEffect: (cb: () => void) => cb(),
    NavigationContainer: ({ children }: { children: React.ReactNode }) => children,
  };
});
