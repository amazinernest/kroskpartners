import { defineConfig, devices } from '@playwright/test';

/**
 * End-to-end tests run against a running server (default: production build on :3100).
 *   npm run build && npm start -- -p 3100   (with DATABASE_URL pointing at a seeded test DB)
 *   BASE_URL=http://localhost:3100 npm run test:e2e
 * Set CHROME_PATH to use a system Chrome instead of Playwright's bundled browsers.
 */
const launchOptions = process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {};

export default defineConfig({
  testDir: './tests',
  globalTeardown: './tests/global-teardown.ts',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [['list'], ['json', { outputFile: 'test-results/results.json' }]],
  use: { baseURL: process.env.BASE_URL ?? 'http://localhost:3100', trace: 'retain-on-failure', launchOptions },
  projects: [
    { name: 'desktop-chrome', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 }, launchOptions }, testIgnore: /mobile\.spec\.ts/ },
    { name: 'mobile-chrome', use: { ...devices['Pixel 7'], launchOptions }, testMatch: /mobile\.spec\.ts/ },
  ],
});
