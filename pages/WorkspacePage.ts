
import { Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class WorkspacePage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  async selectProsusBlueQA(): Promise<void> {
    await this.page
      .getByRole('link', {
        name: /Open Prosus Blue QA/i,
      })
      .click();
  }

  async verifyWorkspaceUrl(
    expectedUrl: string
  ): Promise<void> {
    await expect(this.page).toHaveURL(expectedUrl);
  }
}
