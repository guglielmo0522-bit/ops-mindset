/**
 * Security-rules tests. Run with `npm run test:rules` (starts the Firestore emulator).
 * Plain Node environment: the jest-expo preset resolves Firebase to its React Native build,
 * which @firebase/rules-unit-testing cannot use.
 */
const babelPresetExpo = require.resolve('babel-preset-expo', { paths: [require.resolve('expo/package.json')] });

module.exports = {
  testEnvironment: 'node',
  roots: ['<rootDir>/rules-tests'],
  transform: { '^.+\\.[jt]sx?$': ['babel-jest', { presets: [babelPresetExpo] }] },
  testTimeout: 20000,
  maxWorkers: 1,
};
