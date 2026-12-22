import { Locator, Page, expect } from '@playwright/test';

import { BasePage } from './BasePage';
import { SlackClient } from './SlackClient';

/** Blue's App Home: My Blue for everyone, the Admin console tab for Blue admins. */
export class BlueHomePage extends BasePage {
  private readonly slack: SlackClient;

  constructor(page: Page) {
    super(page);
    this.slack = new SlackClient(page);
  }

  async open(): Promise<void> {
    await this.slack.openBlue();
    await this.slack.openAppTab('Home');
    await expect(this.button(/My Blue/)).toBeVisible({ timeout: 30_000 });
  }

  button(name: string | RegExp): Locator {
    return this.page.getByRole('button', { name }).first();
  }

  async openAdminConsole(): Promise<void> {
    await this.button(/Admin console/).click();
    // Home's own line under the Admin console heading (home_view.admin_console).
    await expect(this.page.getByText('Only Blue admins see this tab')).toBeVisible({ timeout: 30_000 });
  }

  async startNewBroadcast(): Promise<void> {
    await this.button(/New broadcast or survey/).click();
  }

  /** Blue's DM with this account, for what Blue sends back (confirmations, broadcasts). */
  async openMessages(): Promise<void> {
    // Reopened, not clicked through: after a modal closes, Slack leaves the tabs on the page without their names.
    await this.slack.openBlue();
    await this.slack.openAppTab('Messages');
  }
}
