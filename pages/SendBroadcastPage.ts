
import { Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class SendBroadcastPage extends BasePage {

  constructor(page: Page) {
    super(page);
  }

  // STEP 1: SELECT RECIPIENTS

  async selectSpecifyEmails(): Promise<void> {
    await this.page
      .getByRole('radio', { name: /Specify Emails/i })
      .check();
  }

  async enterRecipientEmail(email: string): Promise<void> {
    await this.page
      .getByPlaceholder(/Enter email addresses/i)
      .fill(email);
  }

  async clickNext(): Promise<void> {
    await this.page
      .getByRole('button', { name: 'Next' })
      .click();
  }

  // STEP 2: COMPOSE MESSAGE

  async enterBroadcastTitle(title: string): Promise<void> {
    await this.page
      .getByPlaceholder(/April all-hands reminder/i)
      .fill(title);
  }

  async enterBroadcastMessage(message: string): Promise<void> {
    const messageEditor = this.page.locator(
      '[contenteditable="true"]'
    ).last();

    await messageEditor.fill(message);
  }

  async attachSurvey(surveyName: string): Promise<void> {
    const surveyCheckbox = this.page.getByLabel(
      /Attach Survey/i
    );

    if (!(await surveyCheckbox.isChecked())) {
      await surveyCheckbox.check();
    }

    await this.page
      .getByRole('combobox')
      .filter({ has: this.page.locator('option') })
      .selectOption({ label: surveyName });
  }

  // STEP 3: SCHEDULE SEND

  async selectScheduleDate(date: string): Promise<void> {
    await this.page
      .getByLabel(/^Date/i)
      .selectOption({ label: date });
  }

  async selectScheduleTime(time: string): Promise<void> {
    await this.page
      .getByLabel(/^Time/i)
      .selectOption(time);
  }

  async sendBroadcast(): Promise<void> {
    await this.page
      .getByRole('button', { name: 'Send Broadcast' })
      .click();
  }

  // VALIDATION

  async verifyBroadcastScheduled(title: string): Promise<void> {
    await expect(
      this.page.getByText('Broadcast Scheduled')
    ).toBeVisible();

    await expect(
      this.page.getByText(title, { exact: true })
    ).toBeVisible();
  }
}
