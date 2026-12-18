
import { defineConfig } from '@playwright/test';
import 'dotenv/config';

export default defineConfig({
  testDir: './tests',

  fullyParallel: false,

  forbidOnly: !!process.env.CI,

  retries: process.env.CI ? 2 : 0,

  workers: 1,

  timeout: 180000,

  expect: {
    timeout: 15000,
  },

  reporter: [
    ['list'],
    ['html', { open: 'never', port: 9324 }],
  ],

  use: {
    baseURL: process.env.BASE_URL,

    browserName: 'chromium',

    headless: false,

    viewport: {
      width: 1440,
      height: 900,
    },

    screenshot: 'only-on-failure',

    trace: 'retain-on-failure',

    video: 'retain-on-failure',

    actionTimeout: 15000,

    navigationTimeout: 30000,
  },
});
