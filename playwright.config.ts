import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  globalSetup: './health-check.ts',
  timeout: 45_000,
  retries: 1,
  workers: 1,
  reporter: [['html', { open: 'never' }], ['list'], ['github']],
  use: {
    baseURL: 'https://parabank.parasoft.com/parabank/',
    headless: true,
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    {
      name: 'api',
      testMatch: /api\/.*\.spec\.ts/,
    },
    {
      name: 'chromium',
      testIgnore: /api\/.*\.spec\.ts/,
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
