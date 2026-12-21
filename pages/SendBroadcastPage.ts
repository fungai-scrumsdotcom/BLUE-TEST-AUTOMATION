import { Locator, Page, expect } from '@playwright/test';

import { BasePage } from './BasePage';
import { SlackModal } from './SlackModal';

// Blue's wording (blue-slack app/slack_app/broadcast_controller.py), so a copy change there is a one-line fix here.
const WIZARD_TITLE = 'Send Broadcast';
const TITLE_PLACEHOLDER = /April all-hands reminder/i;
const MESSAGE_PLACEHOLDER = /Enter your broadcast message here/i;
const EMAILS_PLACEHOLDER = /Enter email addresses/i;
const DELETE_TITLE = 'Delete Broadcast?';

/** The Send Broadcast wizard: Step 1 recipients, Step 2 compose, Step 3 preview, schedule and send. */
export class SendBroadcastPage extends BasePage {
  private readonly modal: SlackModal;

  constructor(page: Page) {
    super(page);
    this.modal = new SlackModal(page);
  }

  // STEP 1: SELECT RECIPIENTS

  async expectOpen(): Promise<void> {
    await this.modal.expectTitle(WIZARD_TITLE);
    await this.modal.expectText(/Step 1: Select Recipients/);
  }

  async sendToEmails(emails: string): Promise<void> {
    await this.modal.chooseRadio(/Specify Emails/i);
    await this.modal.fillByPlaceholder(EMAILS_PLACEHOLDER, emails);
    await this.modal.submit('Next');
  }

  // STEP 2: COMPOSE MESSAGE

  async compose(title: string, message: string, survey?: string): Promise<void> {
    await this.modal.fillByPlaceholder(TITLE_PLACEHOLDER, title);
    await this.modal.fillRichText(MESSAGE_PLACEHOLDER, message);
    if (survey) {
      await this.modal.setCheckbox(/Attach Survey/i);
      await this.modal.chooseOption(/Survey/i, survey);
    }
    await this.modal.submit('Next');
  }

  // STEP 3: PREVIEW, SCHEDULE AND SEND

  async expectPreview(title: string): Promise<void> {
    await this.modal.expectText(/Step 3: Preview & Send/);
    await this.modal.expectText(title);
  }

  /** Schedules for ``when``; both are in the Slack account's own time zone, as Blue's form says. */
  async schedule(when: Date, time: string): Promise<void> {
    await this.modal.chooseDate(/^Date/, when);
    await this.modal.chooseOption(/^Time/, time);
  }

  async send(): Promise<void> {
    await this.modal.submit(WIZARD_TITLE);
    await this.modal.expectClosed(WIZARD_TITLE);
  }

  // BLUE'S DM AFTERWARDS

  /** The newest message in Blue's DM that mentions ``text``. */
  message(text: string): Locator {
    return this.page
      .locator('[data-qa="message_container"]')
      .or(this.page.getByRole('listitem'))
      .filter({ hasText: text })
      .last();
  }

  async expectScheduledConfirmation(title: string): Promise<Locator> {
    const confirmation = this.message(title).filter({ hasText: 'Broadcast Scheduled' });
    await expect(confirmation).toBeVisible({ timeout: 60_000 });
    return confirmation;
  }

  /** Deletes a scheduled broadcast from its confirmation in Blue's DM, so test runs leave nothing behind. */
  async deleteScheduled(confirmation: Locator): Promise<void> {
    await confirmation.hover();
    await confirmation.getByRole('button', { name: /Delete/ }).click();
    await this.modal.expectTitle(DELETE_TITLE);
    await this.modal.submit('Delete');
    await this.modal.expectClosed(DELETE_TITLE);
  }
}
