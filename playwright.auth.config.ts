import { defineConfig } from '@playwright/test';

// npm run auth:save: a person signs in to Slack once, in real Chrome, and the session is saved for the tests.
// Real Chrome without the automation banner, because Google refuses sign-ins from browsers it sees as automated.
export default defineConfig({
  testDir: './auth',
  testMatch: /save-session\.ts/,
  timeout: 10 * 60_000,
  workers: 1,
  reporter: 'list',
  use: {
    channel: 'chrome',
    headless: false,
    viewport: null,
    launchOptions: {
      args: ['--disable-blink-features=AutomationControlled', '--start-maximized'],
      ignoreDefaultArgs: ['--enable-automation'],
    },
  },
});
