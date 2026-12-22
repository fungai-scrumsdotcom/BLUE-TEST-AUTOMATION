import fs from 'node:fs';

import { chromium, type BrowserContext } from '@playwright/test';

import { environment } from './environment';

const PLATFORMS: Record<string, string> = {
  darwin: 'Macintosh; Intel Mac OS X 10_15_7',
  win32: 'Windows NT 10.0; Win64; x64',
  linux: 'X11; Linux x86_64',
};

/** Chrome's own user agent for this machine. Headless Chrome says "HeadlessChrome"; this keeps Slack seeing the
 * same browser whether the tests run headless or not. */
async function chromeUserAgent(): Promise<string> {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const major = browser.version().split('.')[0];
    const platform = PLATFORMS[process.platform] ?? PLATFORMS.linux;
    return `Mozilla/5.0 (${platform}) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${major}.0.0.0 Safari/537.36`;
  } finally {
    await browser.close();
  }
}

/**
 * Real Chrome on the test account's own profile (SLACK_PROFILE_DIR). Signed in once, it stays signed in like any
 * browser, unlike a saved copy of the session, which Slack signed out within hours. Only one Chrome can use a
 * profile at a time: the tests run one at a time, and `npm run auth:save` must not run alongside them.
 */
export async function openSlackProfile({ headless }: { headless: boolean }): Promise<BrowserContext> {
  fs.mkdirSync(environment.profileDir, { recursive: true, mode: 0o700 });
  return chromium.launchPersistentContext(environment.profileDir, {
    channel: 'chrome',
    headless,
    viewport: { width: 1440, height: 900 },
    ...(headless ? { userAgent: await chromeUserAgent() } : {}),
    // Without the automation flags, so Google lets a person sign in through this profile.
    args: ['--disable-blink-features=AutomationControlled'],
    ignoreDefaultArgs: ['--enable-automation'],
  });
}
