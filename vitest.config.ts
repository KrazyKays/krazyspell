import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/unit/**/*.test.ts', 'tests/v2/unit/**/*.test.ts'],
    environment: 'node',
    // La partie simulée et les preuves de faisabilité (solveur) sont longues sur les machines de CI.
    testTimeout: 120_000,
  },
});
