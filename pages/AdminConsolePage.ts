
import { Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class AdminConsolePage extends BasePage {

  constructor(page: Page) {
    super(page);
  }

  async openAdminConsole(): Promise<void> {
    await this.page
      .getByRole('button', { name: /Admin console/i })
      .click();
  }

  async verifyAdminConsoleLoaded(): Promise<void> {
    await expect(
      this.page.getByRole('button', { name: /New broadcast/i })
    ).toBeVisible();
  }

  async openNewBroadcast(): Promise<void> {
    await this.page
      .getByRole('button', { name: /New broadcast/i })
      .click();
  }
}
