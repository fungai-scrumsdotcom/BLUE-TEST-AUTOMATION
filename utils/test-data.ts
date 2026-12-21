/** One id per run, so a test's data is told apart from earlier runs' in the shared QA workspace. */
export const runId = process.env.RUN_ID || new Date().toISOString().replace(/\D/g, '').slice(0, 14);

export function unique(label: string): string {
  return `${label} ${runId}`;
}

/** Tomorrow, so a scheduled send is never in the past whatever time the suite runs. */
export function tomorrow(): Date {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  return date;
}

export const broadcastTestData = {
  title: unique('E2E broadcast'),
  message: unique('Automated test message from BLUE-TEST-AUTOMATION, please ignore.'),
  scheduledTime: '09:00',
};
