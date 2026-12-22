import fs from 'node:fs';
import path from 'node:path';

import { test } from '@playwright/test';

import { environment } from '../config/environment';
import { SlackClient } from '../pages/SlackClient';

// npm run auth:save. Opens the QA workspace in real Chrome; a person signs in (Google, or "sign in with email" and
// the code Slack sends), and the session is saved for the tests. Nothing typed here is read or stored by this
// script: only the browser's cookies and storage once Slack has loaded.
test('sign in to the QA workspace and save the session', async ({ page, context }) => {
  const slack = new SlackClient(page);
  await slack.openWorkspace();

  console.log('\nSign in to Slack in the Chrome window. If Google refuses, use "sign in with email" instead.');
  console.log('Waiting up to 9 minutes for the workspace to load...\n');
  await slack.waitUntilSignedIn(9 * 60_000);

  fs.mkdirSync(path.dirname(environment.authFile), { recursive: true });
  await context.storageState({ path: environment.authFile, indexedDB: true });
  fs.chmodSync(environment.authFile, 0o600);
  console.log(`Saved the session to ${environment.authFile}. Keep it private: it is a live Slack login.`);
});
