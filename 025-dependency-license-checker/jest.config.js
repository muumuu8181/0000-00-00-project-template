/** @type {import('ts-jest').JestConfigWithTsJest} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  testMatch: ['**/*.test.ts'],
  transformIgnorePatterns: [
    'node_modules/(?!(license-checker-rseidelsohn)/)'
  ],
  transform: {
      '^.+\\.[tj]sx?$': ['ts-jest', {
          useESM: true,
          tsconfig: {
              allowJs: true
          }
      }],
  }
};
