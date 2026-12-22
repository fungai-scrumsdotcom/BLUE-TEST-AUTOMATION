import { test as base, type BrowserContext } from '@playwright/test';

import { openSlackProfile } from '../config/browser';
import { BlueHomePage } from '../pages/BlueHomePage';
import { SendBroadcastPage } from '../pages/SendBroadcastPage';
import { SlackClient } from '../pages/SlackClient';
import { SlackModal } from '../pages/SlackModal';

type BlueFixtures = {
  slack: SlackClient;
  /** Blue's App Home, already open. */
  blueHome: BlueHomePage;
  /** Whichever modal Blue has open. */
  modal: SlackModal;
  broadcast: SendBroadcastPage;
};

type WorkerFixtures = {
  /** Chrome on the signed-in profile, opened once per worker and shared by its tests (each gets its own tab). */
  slackProfile: BrowserContext;
};

/** Tests import ``test`` from here: every page is in the signed-in Chrome profile, and the fixtures replace the
 * steps every spec used to repeat. */
export const test = base.extend<BlueFixtures, WorkerFixtures>({
  slackProfile: [
    async ({ headless }, use) => {
      const profile = await openSlackProfile({ headless });
      await profile.tracing.start({ screenshots: true, snapshots: true });
      await use(profile);
      await profile.close();
    },
    { scope: 'worker' },
  ],

  context: async ({ slackProfile }, use) => {
    await use(slackProfile);
  },

  // Playwright's own screenshot and trace options don't reach a persistent profile, so a failed test keeps both
  // here instead (npm run test:report shows them).
  page: async ({ slackProfile }, use, testInfo) => {
    await slackProfile.tracing.startChunk({ title: testInfo.title });
    const page = await slackProfile.newPage();
    await use(page);
    if (testInfo.status !== testInfo.expectedStatus) {
      const screenshot = testInfo.outputPath('test-failed.png');
      await page.screenshot({ path: screenshot });
      await testInfo.attach('screenshot', { path: screenshot, contentType: 'image/png' });
      const trace = testInfo.outputPath('trace.zip');
      await slackProfile.tracing.stopChunk({ path: trace });
      await testInfo.attach('trace', { path: trace, contentType: 'application/zip' });
    } else {
      await slackProfile.tracing.stopChunk();
    }
    await page.close();
  },

  slack: async ({ page }, use) => {
    await use(new SlackClient(page));
  },
  blueHome: async ({ page }, use) => {
    const home = new BlueHomePage(page);
    await home.open();
    await use(home);
  },
  modal: async ({ page }, use) => {
    await use(new SlackModal(page));
  },
  broadcast: async ({ page }, use) => {
    await use(new SendBroadcastPage(page));
  },
});

export { expect } from '@playwright/test';
