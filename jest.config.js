'use strict';

const jestExpoPreset = require('jest-expo/jest-preset');

module.exports = {
  ...jestExpoPreset,

  // Prepend our globals file so it runs BEFORE react-native and jest-expo setup files
  setupFiles: [
    '<rootDir>/jest.globals.js',
    ...(jestExpoPreset.setupFiles || []),
  ],

  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],

  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?)|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@unimodules/.*|unimodules|sentry-expo|native-base|react-native-svg|lottie-react-native|victory-native)',
  ],

  moduleNameMapper: {
    ...jestExpoPreset.moduleNameMapper,
    '^@/(.*)$': '<rootDir>/src/$1',
    '@react-native-async-storage/async-storage':
      '@react-native-async-storage/async-storage/jest/async-storage-mock',
    '^expo/src/utils/getBundleUrl(.*)$': '<rootDir>/src/__mocks__/getBundleUrl.ts',
    '^react-native/Libraries/NativeModules/specs/NativeSourceCode$':
      '<rootDir>/src/__mocks__/nativeSourceCode.ts',
    '^expo-haptics$': '<rootDir>/src/__mocks__/expo-haptics.ts',
    '^expo-linear-gradient$': '<rootDir>/src/__mocks__/expo-linear-gradient.ts',
    '^lottie-react-native$': '<rootDir>/src/__mocks__/lottie-react-native.ts',
    '^expo-auth-session/providers/google$': '<rootDir>/src/__mocks__/expo-auth-session-google.ts',
    '^expo-web-browser$': '<rootDir>/src/__mocks__/expo-web-browser.ts',
  },

  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/**/*.d.ts',
    '!src/**/__tests__/**',
    '!src/__mocks__/**',
  ],

  coverageReporters: ['text', 'lcov'],
};
