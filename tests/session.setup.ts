import fs from 'node:fs';

import { test as setup } from '@playwright/test';

import { slackBrowser } from '../config/browser';
import { environment } from '../config/environment';
import { SlackClient } from '../pages/SlackClient';

const SIGN_IN_AGAIN = 'Run `npm run auth:save` and sign in again (see README).';

// Runs before every spec (the "blue" project depends on it). A missing or expired session stops the run here with
// what to do, rather than every test timing out on Slack's sign-in page.
setup('the saved Slack session still opens the QA workspace', async ({ browser }) => {
  if (!fs.existsSync(environment.authFile)) {
    throw new Error(`No saved Slack session at ${environment.authFile}. ${SIGN_IN_AGAIN}`);
  }

  const context = await browser.newContext({ ...slackBrowser, storageState: environment.authFile });
  try {
    const page = await context.newPage();
    const slack = new SlackClient(page);
    await slack.openWorkspace();
    // Whichever comes first: the workspace, or Slack sending the browser to its sign-in page.
    const signedIn = slack.workspaceLoaded.waitFor({ timeout: 60_000 }).then(() => true, () => false);
    const signedOut = page.waitForURL(/sign-?in|\/sso/, { timeout: 60_000 }).then(() => false, () => false);
    if (!(await Promise.race([signedIn, signedOut]))) {
      throw new Error(`The saved Slack session no longer signs in (${page.url().split('?')[0]}). ${SIGN_IN_AGAIN}`);
    }
    // Slack renews the login now and then and retires the old one. Playwright only reads the file, so without
    // saving it back, the next run starts from the retired login and is signed out.
    await context.storageState({ path: environment.authFile, indexedDB: true });
    fs.chmodSync(environment.authFile, 0o600);
  } finally {
    await context.close();
  }
});
