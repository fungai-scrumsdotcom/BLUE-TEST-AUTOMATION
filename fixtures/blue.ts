import { test as base } from '@playwright/test';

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

/** Tests import ``test`` from here: the saved session is already loaded (playwright.config.ts), and the fixtures
 * replace the sign-in steps every spec used to repeat. */
export const test = base.extend<BlueFixtures>({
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
