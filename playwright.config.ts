import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [
    ['html', { outputFolder: 'playwright-report' }],
    ['json', { outputFile: 'test-results/results.json' }],
    ['junit', { outputFile: 'test-results/junit.xml' }],
  ],
  use: {
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    headless: true,
  },

  projects: [
    {
      name: 'admin',
      testDir: './Admin_tests',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: 'https://admin-dev.syndewos.com',
      },
    },
    {
      name: 'account',
      testDir: './Account_tests',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: 'https://account-dev.syndewos.com',
      },
    },
    {
      name: 'workspace',
      testDir: './Workspace_tests',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: 'https://workspace-dev.syndewos.com',
      },
    },
  ],
});
