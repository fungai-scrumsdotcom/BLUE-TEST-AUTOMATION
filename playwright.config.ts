import { defineConfig } from '@playwright/test';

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

  // Every test runs in the signed-in Chrome profile (fixtures/blue.ts), which also keeps a failed test's screenshot
  // and trace: Playwright's own screenshot, trace and video options don't apply to a persistent profile.
  use: {
    headless: environment.headless,
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
  },

  projects: [
    {
      // Checks the profile is still signed in before anything else runs, and stops the run with what to do if not.
      name: 'session',
      testMatch: /session\.setup\.ts/,
    },
    {
      name: 'blue',
      testMatch: /.*\.spec\.ts/,
      dependencies: ['session'],
    },
  ],
});
