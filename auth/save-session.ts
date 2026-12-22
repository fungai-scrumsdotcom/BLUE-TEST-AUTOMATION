import { test } from '@playwright/test';

import { openSlackProfile } from '../config/browser';
import { environment } from '../config/environment';
import { SlackClient } from '../pages/SlackClient';

// npm run auth:save. Opens the QA workspace in Chrome on the tests' profile; a person signs in (Google, or "sign in
// with email" and the code Slack sends), and the profile stays signed in for the tests. Nothing typed here is read
// or stored by this script.
test('sign in to the QA workspace in the tests\' Chrome profile', async () => {
  const profile = await openSlackProfile({ headless: false });
  try {
    const page = profile.pages()[0] ?? (await profile.newPage());
    const slack = new SlackClient(page);
    await slack.openWorkspace();

    console.log('\nSign in to Slack in the Chrome window. If Google refuses, use "sign in with email" instead.');
    console.log('Waiting up to 9 minutes for the workspace to load...\n');
    await slack.waitUntilSignedIn(9 * 60_000);
    console.log(`Signed in. The profile is in ${environment.profileDir}: keep it private, it is a live Slack login.`);
  } finally {
    // Closing Chrome writes the profile to disk.
    await profile.close();
  }
});
