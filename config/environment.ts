
import 'dotenv/config';

console.log('GOOGLE_EMAIL:', process.env.GOOGLE_EMAIL);
console.log('GOOGLE_PASSWORD:', process.env.GOOGLE_PASSWORD);

export const environment = {
  baseUrl: process.env.BASE_URL!,
  googleEmail: process.env.GOOGLE_EMAIL!,
  googlePassword: process.env.GOOGLE_PASSWORD!,

  expectedWorkspaceUrl:
    'https://app.slack.com/client/T08TC87EFPG/D09E9THVAM8',
};

if (!environment.baseUrl) {
  throw new Error('BASE_URL is missing in .env');
}

if (!environment.googleEmail) {
  throw new Error('GOOGLE_EMAIL is missing in .env');
}

if (!environment.googlePassword) {
  throw new Error('GOOGLE_PASSWORD is missing in .env');
}
