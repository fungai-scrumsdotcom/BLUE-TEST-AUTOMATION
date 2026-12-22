import fs from 'node:fs';

import { environment } from '../config/environment';
import { test as setup } from '../fixtures/blue';

const SIGN_IN_AGAIN = 'Run `npm run auth:save` and sign in (see README).';

// Runs before every spec (the "blue" project depends on it). A profile that isn't signed in stops the run here with
// what to do, rather than every test timing out on Slack's sign-in page.
setup('the Chrome profile is signed in to the QA workspace', async ({ page, slack }) => {
  if (!fs.existsSync(environment.profileDir)) {
    throw new Error(`No Chrome profile at ${environment.profileDir}. ${SIGN_IN_AGAIN}`);
  }

  await slack.openWorkspace();
  // Whichever comes first: the workspace, or Slack sending the browser to its sign-in page.
  const signedIn = slack.workspaceLoaded.waitFor({ timeout: 60_000 }).then(() => true, () => false);
  const signedOut = page.waitForURL(/sign-?in|\/sso/, { timeout: 60_000 }).then(() => false, () => false);
  if (!(await Promise.race([signedIn, signedOut]))) {
    throw new Error(`The Chrome profile isn't signed in to Slack (${page.url().split('?')[0]}). ${SIGN_IN_AGAIN}`);
  }
});
