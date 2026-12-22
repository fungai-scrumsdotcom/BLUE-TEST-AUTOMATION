import { defineConfig } from '@playwright/test';

// npm run auth:save: a person signs in to Slack once in the tests' Chrome profile (config/browser.ts).
export default defineConfig({
  testDir: './auth',
  testMatch: /save-session\.ts/,
  timeout: 10 * 60_000,
  workers: 1,
  reporter: 'list',
});
