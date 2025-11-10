const { pathsToModuleNameMapper } = require('ts-jest');
const { compilerOptions } = require('./tsconfig.json');

module.exports = {
  // Use ts-jest as the preset
  preset: 'ts-jest',
  
  // Use the 'node' environment for backend tests
  testEnvironment: 'node',

  // Automatically map the @/ paths from tsconfig.json
  moduleNameMapper: pathsToModuleNameMapper(compilerOptions.paths, { prefix: '<rootDir>/' }),
  
  // Find tests in this specific folder
  testMatch: [
    '**/tests/unit/**/*.test.ts'
  ],
};