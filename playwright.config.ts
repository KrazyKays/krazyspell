import { defineConfig, devices } from '@playwright/test';

// Sessions cloud : seul Chromium est préinstallé, à cet emplacement (AGENTS.md §7).
const executablePath =
  process.env.CLAUDE_CODE_REMOTE === 'true' ? '/opt/pw-browsers/chromium' : undefined;

export default defineConfig({
  testDir: 'tests/e2e',
  forbidOnly: !!process.env.CI,
  reporter: 'list',
  // La CI (rendu logiciel, appareils émulés) est 3 à 5 fois plus lente qu'en local, et varie d'un
  // tiers d'une machine à l'autre : le test le plus long y prend de 43 à plus de 60 s.
  timeout: 120_000,
  use: {
    baseURL: 'http://localhost:4173/krazyspell/',
    launchOptions: { executablePath },
  },
  projects: [
    { name: 'iphone', use: { ...devices['iPhone 15'], browserName: 'chromium' } },
    { name: 'pixel', use: { ...devices['Pixel 7'], browserName: 'chromium' } },
    { name: 'desktop', use: { ...devices['Desktop Chrome'], browserName: 'chromium' } },
  ],
  // On teste ce qui sera déployé : build de prod servi sous /krazyspell/.
  webServer: {
    command: 'npm run build && npx vite preview --port 4173 --strictPort',
    url: 'http://localhost:4173/krazyspell/',
    reuseExistingServer: !process.env.CI,
  },
});
