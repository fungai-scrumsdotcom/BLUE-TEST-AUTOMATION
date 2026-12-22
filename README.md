# BLUE-TEST-AUTOMATION

End-to-end tests for Blue in the **Prosus Blue QA** Slack workspace, written with Playwright and TypeScript. The tests
drive the Slack web client in real Chrome as a Blue admin, the same way a person would.

## What you need

- **Node.js 20 or later** (tested with Node 24) and npm.
- **Google Chrome**, installed normally. The tests use your installed Chrome, not a browser Playwright downloads.
- **A QA test account** in the Prosus Blue QA workspace that is a **Blue admin**. Use a dedicated test account, not
  your personal one: the tests send broadcasts to it and act as it.

## First-time setup, step by step

### 1. Get the code and install

```bash
git clone https://github.com/fungai-scrumsdotcom/BLUE-TEST-AUTOMATION.git
cd BLUE-TEST-AUTOMATION
npm ci
```

### 2. Create your `.env`

```bash
cp .env.example .env
```

Open `.env` and set:

| Setting | What to put | Required |
|---|---|---|
| `BROADCAST_RECIPIENT_EMAIL` | The test account's own email. The broadcast test sends only to this address. | Yes |
| `BLUE_APP_NAME` | Blue's name in the workspace's sidebar: `Blue QA` in Prosus Blue QA. | Yes (default `Blue QA`) |
| `BLUE_DM_CHANNEL_ID` | Blue's DM channel for the test account: open Blue in Slack in the browser and copy the `D…` part of the URL. Blue opens faster by URL than by name. | No |
| `SLACK_TEAM_ID` | The workspace id. Already set for Prosus Blue QA. | Already set |
| `HEADLESS` | `false` to watch Chrome while the tests run. | No |
| `BROADCAST_SURVEY` | A survey to attach to the test broadcast, by its name in the survey list. | No |

`.env` is gitignored: never commit it.

### 3. Sign in to Slack once

```bash
npm run auth:save
```

1. A Chrome window opens on the Prosus Blue QA sign-in page.
2. Sign in as the test account. Either **Continue With Google**, or type the email, choose **Continue With Email**,
   and enter the code Slack sends.
3. Wait for the workspace to load. The window closes by itself, and the terminal says `Signed in`.

You have 9 minutes to sign in. Chrome keeps the login in the project's own profile, `.auth/chrome-profile`, so the
tests stay signed in like any browser does, and you don't sign in on every run.

Why not let the tests sign in themselves: Google refuses sign-ins from browsers it sees as automated, and 2-step
verification can't be scripted.

> `.auth/` is gitignored. The profile **is a live Slack login** for the test account: never commit, share or copy it.

### 4. Run the tests

```bash
npm test
```

The first test checks the profile is still signed in. If it isn't, the run stops there with
"Run `npm run auth:save`…": do step 3 again. The whole run takes about a minute and a half.

### 5. Look at the results

```bash
npm run test:report
```

This opens the last run's report in your browser. A failed test has a screenshot of the page at the moment it failed,
and a trace you can step through action by action. Both are also in `test-results/`.

## Everyday commands

| Command | What it does |
|---|---|
| `npm test` | Runs everything, headless |
| `npm run test:headed` | Runs everything with Chrome visible |
| `npm run test:debug` | Runs with the Playwright inspector, pausing at each step |
| `npx playwright test tests/my-blue.spec.ts` | Runs one file (any spec in `tests/`) |
| `npx playwright test -g "Payroll"` | Runs tests whose name contains "Payroll" |
| `npm run test:session` | Only checks the profile is signed in |
| `npm run test:broadcast` | Only the broadcast test |
| `npm run test:report` | Opens the last run's report |
| `npm run check` | Type check, and lists every test Playwright finds |
| `npm run auth:save` | Signs the profile in again |

## What the tests cover

| File | Tests | Changes anything? |
|---|---|---|
| `tests/home.spec.ts` | Blue opens on its Home tab; the Admin console shows for an admin; switching back to My Blue | No |
| `tests/my-blue.spec.ts` | Browse policies; Your surveys; View kudos and "Back to Home"; Your information and its Documents list | No |
| `tests/admin-console.spec.ts` | Manage broadcasts; Manage surveys; the Payroll report form (cancelled, never generated); every Workspace Settings section opens and Back returns | No |
| `tests/broadcast.spec.ts` | Schedules a broadcast to the test account for tomorrow, checks Blue's confirmation in the DM, then deletes it | Yes, and cleans up |

When Blue doesn't show a feature's button in the workspace (its feature flag is off), that feature's test is
**skipped** with the reason, not failed.

## When something goes wrong

| What you see | What to do |
|---|---|
| "The Chrome profile isn't signed in to Slack… Run `npm run auth:save`" | Run `npm run auth:save` and sign in again (step 3). |
| "No Chrome profile at .auth/chrome-profile" | You haven't signed in on this machine yet: step 3. |
| "Chromium distribution 'chrome' is not found" | Install Google Chrome, or run `npx playwright install chrome`. |
| Chrome won't start, or the profile is "in use" | Only one Chrome can use the profile at a time. Close the `auth:save` window, or wait for the other run to finish. |
| "BROADCAST_RECIPIENT_EMAIL is missing from .env" | Set it in `.env` (step 2). |
| A test is skipped | Its feature is turned off in the workspace. Nothing to fix in the tests. |
| The broadcast test failed halfway | It may have left a scheduled broadcast to the test account. Open Blue's Messages tab, find the "E2E broadcast …" confirmation and press Delete, or delete it from Admin console → Manage broadcasts. |

## How the project is laid out

- `config/environment.ts`: the `.env` settings.
- `config/browser.ts`: opens Chrome on the signed-in profile.
- `fixtures/blue.ts`: import `test` and `expect` from here, not from `@playwright/test`. Its fixtures:
  - `blueHome`: Blue's App Home, already open.
  - `modal`: the open Slack modal, with every locator scoped to it.
  - `broadcast`: the Send Broadcast wizard.
  - `slack`: the Slack web client.
- `pages/`: page objects.
  - `SlackModal` fills Block Kit inputs: text, rich text, radio buttons, checkboxes, selects and date pickers. Slack
    draws its own selects and date pickers, so Playwright's `selectOption` doesn't work on them.
  - `BlueHomePage` and `SendBroadcastPage` hold Blue's wording.
- `tests/`: the specs (`*.spec.ts`), and the sign-in check (`session.setup.ts`) that runs before them.
- `auth/save-session.ts`: what `npm run auth:save` runs.

## Adding a test, step by step

1. **Find Blue's wording** in blue-slack, under `app/slack_app/…`: the button label, the modal's title, and the text
   your test will check. Use the branch deployed to QA.
2. **Pick or add a page object** in `pages/`. Keep Blue's wording in a constant at the top of it, so a copy change in
   Blue is a one-line fix here.
3. **Write the spec** in `tests/`, importing from the fixtures:

   ```ts
   import { expect, test } from '../fixtures/blue';

   test('Manage surveys opens', async ({ blueHome, modal }) => {
     await blueHome.openAdminConsole();
     await (await blueHome.requireButton('Manage surveys')).click(); // skipped if the button isn't shown
     await expect(modal.heading).toHaveText('Manage Surveys');
     await modal.expectLoaded();
     await modal.close();
   });
   ```

4. **Run it with Chrome visible**: `npx playwright test tests/<file>.spec.ts --headed`.
5. **If a locator doesn't match**, open `test-results/<test>/error-context.md`. It lists everything on the page by
   role and name, which is what Playwright's `getByRole` locators match.
6. **Run `npm run check`** before you commit.

Rules for tests:

- Read-only where you can. A test that creates something deletes it again, like the broadcast test.
- Data is unique per run: use `unique()` from `utils/test-data.ts`.
- Send only to the test account (`BROADCAST_RECIPIENT_EMAIL`), never to real people.
- Don't test flows that can't be undone, such as resignation, claims, pay information requests, events or support
  tickets: they notify real teams and write to HiBob.
- Prefer role, label and placeholder locators, scoped to the modal.
