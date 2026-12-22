import 'dotenv/config';

// Nothing here is ever logged: .env can hold an email address, and the Chrome profile is a live login.

function setting(name: string, fallback = ''): string {
  return (process.env[name] ?? '').trim() || fallback;
}

/** A setting the calling test can't run without; named in the error so the fix is obvious. */
export function required(name: string): string {
  const value = setting(name);
  if (!value) {
    throw new Error(`${name} is missing from .env (see .env.example)`);
  }
  return value;
}

const teamId = setting('SLACK_TEAM_ID', 'T08TC87EFPG');

export const environment = {
  /** The Prosus Blue QA workspace's team id, as in app.slack.com/client/<team id>. */
  teamId,
  workspaceUrl: `https://app.slack.com/client/${teamId}`,
  /** Blue's name in the Slack sidebar and the quick switcher. */
  blueAppName: setting('BLUE_APP_NAME', 'Blue QA'),
  /** Blue's DM channel for the test account (D…); when set, Blue is opened by URL rather than by name. */
  blueDmChannelId: setting('BLUE_DM_CHANNEL_ID'),
  /** The Chrome profile the test account is signed in to (npm run auth:save). It's a live login: keep it private. */
  profileDir: setting('SLACK_PROFILE_DIR', '.auth/chrome-profile'),
  headless: setting('HEADLESS', 'true').toLowerCase() !== 'false',
};

/** Any page of the QA workspace in the web client, whichever channel is open. */
export const workspaceUrlPattern = new RegExp(`^https://app\\.slack\\.com/client/${teamId}(?:[/?#]|$)`);
