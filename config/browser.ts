import { devices, type BrowserContextOptions } from '@playwright/test';

// Desktop Chrome's user agent, so Slack sees a normal browser even when the tests run headless.
const { defaultBrowserType: _browserType, ...desktopChrome } = devices['Desktop Chrome'];

/** The browser every test (and the session check) uses. */
export const slackBrowser: BrowserContextOptions = {
  ...desktopChrome,
  viewport: { width: 1440, height: 900 },
};
