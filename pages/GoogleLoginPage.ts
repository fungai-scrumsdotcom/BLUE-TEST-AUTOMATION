
import { Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class GoogleLoginPage extends BasePage {

  constructor(page: Page) {
    super(page);
  }

  async enterEmail(email: string): Promise<void> {

    // Locate Google's email input
    const emailField = this.page.getByRole('textbox', {
      name: /Email or phone/i,
    });

    // Wait until the field is available
    await expect(emailField).toBeVisible({
      timeout: 30000,
    });

    // Focus the input
    await emailField.click();

    // Clear any existing value
    await emailField.fill('');

    // Type email character by character
    await emailField.pressSequentially(email, {
      delay: 100,
    });

    // Verify email was entered
    await expect(emailField).toHaveValue(email);

    console.log('Google email entered successfully');

    // Click Next
    await this.page.getByRole('button', {
      name: 'Next',
    }).click();

    // Verify password screen appears
    await expect(
      this.page.getByRole('textbox', {
        name: /Enter your password/i,
      })
    ).toBeVisible({
      timeout: 30000,
    });
  }

  async enterPassword(password: string): Promise<void> {

    const passwordField = this.page.getByLabel(
      /Enter your password/i
    );

    await expect(passwordField).toBeVisible({
      timeout: 30000,
    });

    await passwordField.fill(password);

    await expect(passwordField).toHaveValue(/.+/);

    await this.page.getByRole('button', {
      name: 'Next',
    }).click();
  }

  async approveConsent(): Promise<void> {

    const continueButton = this.page.getByRole('button', {
      name: /^Continue$/i,
    });

    if (await continueButton.isVisible().catch(() => false)) {
      await continueButton.click();
    }
  }
}
