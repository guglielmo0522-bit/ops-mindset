/**
 * Cloud Functions tests, in plain Node.
 *  - npm run test:functions           unit tests of pure logic (functions/test/unit)
 *  - npm run test:functions:emulator  end-to-end against the Auth, Firestore and Functions emulators
 * Functions source uses NodeNext ".js" import specifiers; the mapper points them at the .ts files.
 */
const babelPresetExpo = require.resolve('babel-preset-expo', { paths: [require.resolve('expo/package.json')] });

module.exports = {
  testEnvironment: 'node',
  roots: ['<rootDir>/functions/test'],
  transform: { '^.+\\.[jt]sx?$': ['babel-jest', { presets: [babelPresetExpo] }] },
  moduleNameMapper: { '^(\\.{1,2}/.*)\\.js$': '$1' },
  testTimeout: 30000,
  maxWorkers: 1,
};
