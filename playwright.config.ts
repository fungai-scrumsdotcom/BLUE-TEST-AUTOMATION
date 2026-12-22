import { defineConfig } from '@playwright/test';

import { slackBrowser } from './config/browser';
import { environment } from './config/environment';

const ci = !!process.env.CI;

export default defineConfig({
  testDir: './tests',

  fullyParallel: false,
  forbidOnly: ci,
  retries: ci ? 2 : 0,
  // One Slack account: tests share its Blue DM and Home tab, so they run one at a time.
  workers: 1,

  timeout: 180_000,
  expect: {
    timeout: 15_000,
  },

  reporter: ci
    ? [['list'], ['github'], ['html', { open: 'never' }]]
    : [['list'], ['html', { open: 'never' }]],

  use: {
    headless: environment.headless,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
  },

  projects: [
    {
      // Checks the saved session before anything else runs, and stops the run with what to do if it's gone.
      name: 'session',
      testMatch: /session\.setup\.ts/,
    },
    {
      name: 'blue',
      testMatch: /.*\.spec\.ts/,
      dependencies: ['session'],
      use: {
        ...slackBrowser,
        storageState: environment.authFile,
      },
    },
  ],
});
