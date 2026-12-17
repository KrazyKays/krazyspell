/// <reference types="vitest/config" />
import { execSync } from 'node:child_process';
import { defineConfig } from 'vite';

// Version affichée dans le jeu : hash court du commit (le propriétaire n'a pas de console sur téléphone).
function commitCourt(): string {
  try {
    return execSync('git rev-parse --short HEAD').toString().trim();
  } catch {
    return process.env.GITHUB_SHA?.slice(0, 7) ?? 'dev';
  }
}

export default defineConfig({
  base: '/krazyspell/',
  define: {
    __APP_VERSION__: JSON.stringify(commitCourt()),
  },
  build: {
    // Phaser (~410 Ko gzip) change rarement : chunk séparé pour profiter du cache.
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [{ name: 'phaser', test: /node_modules[\\/]phaser/ }],
        },
      },
    },
    chunkSizeWarningLimit: 1600,
  },
  // tests/e2e/ appartient à Playwright.
  test: { include: ['tests/**/*.test.ts'] },
});
