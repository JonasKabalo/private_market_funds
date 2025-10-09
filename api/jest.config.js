module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src'],
  testMatch: ['**/__tests__/**/*.test.ts'],
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/**/*.d.ts',
    '!src/index.ts',
    '!src/database/connection.ts'
  ],
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov', 'html'],
  setupFilesAfterEnv: ['<rootDir>/src/__tests__/setup.ts'],
  // Run tests serially to avoid DB cross-contamination
  maxWorkers: 1,
  testTimeout: 10000,
  transform: {
    '^.+\\.ts$': ['ts-jest', {
      useESM: false
    }]
  },
  // Set test environment variables
  setupFiles: ['<rootDir>/src/__tests__/env.setup.js']
};