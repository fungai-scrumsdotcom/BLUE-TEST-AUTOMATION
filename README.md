# BLUE-TEST-AUTOMATION

End-to-end tests for Blue in the **Prosus Blue QA** Slack workspace, with Playwright and TypeScript.

## Setup

```bash
npm ci
npx playwright install chromium
cp .env.example .env        # then fill in BROADCAST_RECIPIENT_EMAIL (the test account's own email)
```

## Signing in: once, not on every run

Google refuses sign-ins from browsers it sees as automated, and 2-step verification can't be scripted, so the tests
don't sign in through Google. A person signs in once and the session is saved:

```bash
npm run auth:save
```

This opens real Chrome on the QA workspace. Sign in however works: Google, or **sign in with email** and the code
Slack sends. Once the workspace has loaded, the session is saved to `.auth/qa-admin.json` and the window closes.

- `.auth/` is gitignored. The file **is a live Slack login**: never commit, share or paste it.
- Every run checks the session first (`tests/session.setup.ts`). If it's missing or has expired, the run stops there
  with "Run `npm run auth:save`…" instead of every test timing out on Slack's sign-in page.
- Use a dedicated QA test account that is a Blue admin, not a personal one.

## Running

| | |
|---|---|
| `npm test` | Everything, headless (`HEADLESS=false` in `.env`, or `npm run test:headed`, to watch) |
| `npm run test:session` | Only the session check |
| `npm run test:broadcast` | Only the broadcast test |
| `npm run test:report` | The last run's HTML report (traces, screenshots and videos of failures) |
| `npm run check` | Type check, and list the tests Playwright finds (catches a spec it can't see) |

## Layout

- `config/`: `.env` settings (`environment.ts`) and the browser every test uses (`browser.ts`).
- `fixtures/blue.ts`: import `test` and `expect` from here. Fixtures: `blueHome` (Blue's App Home, already open),
  `modal` (the open Slack modal, every locator scoped to it), `broadcast`, `slack`.
- `pages/`: page objects. `SlackModal` handles Block Kit inputs (text, rich text, radio buttons, checkboxes, selects,
  date pickers); Slack draws selects and date pickers itself, so `selectOption` doesn't work on them.
- `tests/`: specs (`*.spec.ts`) and the session check (`session.setup.ts`).
- `auth/save-session.ts`: what `npm run auth:save` runs.

## Writing tests

- Data is unique per run (`unique()` in `utils/test-data.ts`), and a test cleans up what it made, e.g. the broadcast
  test deletes the broadcast it scheduled.
- Send only to the test account (`BROADCAST_RECIPIENT_EMAIL`), never to real people.
- Prefer role, label and placeholder locators, scoped to the modal; take Blue's wording from blue-slack
  (`app/slack_app/…`) and keep it in one constant per page object.
