
import { Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class SlackLoginPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  async navigateToLogin(): Promise<void> {
    await this.navigate('https://slack.com/signin#/signin');
  }

  async clickGoogleLogin(): Promise<void> {
    await this.page
      .getByRole('button', { name: 'Google' })
      .click();
  }
}
