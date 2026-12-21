import { Locator, Page, expect } from '@playwright/test';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

/**
 * The Block Kit modal Blue has open (the top one when Slack stacks them). Every locator is scoped to it, so a
 * field on the page behind, or in another modal, is never picked up by mistake.
 */
export class SlackModal {
  constructor(private readonly page: Page) {}

  get dialog(): Locator {
    return this.page.getByRole('dialog').last();
  }

  async expectTitle(title: string | RegExp): Promise<void> {
    await expect(this.dialog).toBeVisible();
    await expect(this.dialog.getByText(title).first()).toBeVisible();
  }

  async expectText(text: string | RegExp): Promise<void> {
    await expect(this.dialog.getByText(text).first()).toBeVisible();
  }

  button(name: string | RegExp): Locator {
    return this.dialog.getByRole('button', { name });
  }

  /** The modal's own submit (Next, Send Broadcast, Delete…), as Slack labels it from the view. */
  async submit(name: string | RegExp): Promise<void> {
    await this.button(name).last().click();
  }

  async chooseRadio(name: string | RegExp): Promise<void> {
    await this.dialog.getByRole('radio', { name }).check();
  }

  async setCheckbox(name: string | RegExp, checked = true): Promise<void> {
    await this.dialog.getByRole('checkbox', { name }).setChecked(checked);
  }

  /** A plain_text_input, found by its placeholder (Blue's labels repeat across steps; placeholders don't). */
  async fillByPlaceholder(placeholder: string | RegExp, value: string): Promise<void> {
    const input = this.dialog.getByPlaceholder(placeholder);
    await input.fill(value);
    await expect(input).toHaveValue(value);
  }

  /** A rich_text_input: a contenteditable box, the one whose placeholder matches. */
  async fillRichText(placeholder: string | RegExp, value: string): Promise<void> {
    const editor = this.dialog
      .locator('[contenteditable="true"]')
      .filter({ has: this.page.getByText(placeholder) })
      .or(this.dialog.getByRole('textbox', { name: placeholder }))
      .first();
    await editor.click();
    await editor.pressSequentially(value);
    await expect(editor).toContainText(value);
  }

  /** A static_select: Slack draws it as a combobox whose options open in a list outside the modal. */
  async chooseOption(label: string | RegExp, option: string): Promise<void> {
    await this.dialog.getByRole('combobox', { name: label }).or(this.dialog.getByLabel(label)).first().click();
    await this.page.getByRole('option', { name: option, exact: true }).click();
  }

  /** A datepicker: opened from its field, then the day picked in Slack's calendar. */
  async chooseDate(label: string | RegExp, date: Date): Promise<void> {
    await this.dialog.getByRole('button', { name: label }).or(this.dialog.getByLabel(label)).first().click();
    const month = MONTHS[date.getMonth()];
    const day = date.getDate();
    // Slack names each day in full ("Tuesday, December 22, 2026" or "22 December 2026"), whichever locale.
    const name = new RegExp(
      `(${month}\\s+${day}\\b.*${date.getFullYear()})|(\\b${day}\\s+${month}\\s+${date.getFullYear()})`, 'i',
    );
    const calendar = this.page.getByRole('gridcell', { name }).or(this.page.getByRole('button', { name }));
    await calendar.first().click();
  }

  async expectClosed(title: string | RegExp): Promise<void> {
    await expect(this.page.getByRole('dialog').filter({ hasText: title })).toHaveCount(0, { timeout: 30_000 });
  }
}
