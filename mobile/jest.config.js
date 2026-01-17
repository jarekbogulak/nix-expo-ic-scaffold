// Jest configuration for Expo SDK 53 + React Native 0.79
module.exports = {
    preset: 'jest-expo',
  setupFilesAfterEnv: ['@testing-library/jest-native/extend-expect'],
    // Do not ignore any node_modules for transform; pnpm nested paths can break allowlists
    // The default transformIgnorePatterns from jest-expo doesn't work with pnpm,
    // so we tell Jest to transform all modules.
    transformIgnorePatterns: [],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
      // Mock Flow-based RN polyfill to avoid parse issues in Jest
      '^@react-native/js-polyfills/error-guard$': '<rootDir>/jest/mocks/error-guard.js',
      '^@declarations/(.*)$': '<rootDir>/../src/declarations/$1',
  },
};
