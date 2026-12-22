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

  /** The title Slack shows at the top of the modal. */
  get heading(): Locator {
    return this.dialog.getByRole('heading', { level: 1 });
  }

  /** Blue opens many modals with "Loading…" and fills them in once its data is back. */
  async expectLoaded(): Promise<void> {
    await expect(this.dialog.getByText(/^⏳?\s*Loading…$/)).toHaveCount(0, { timeout: 30_000 });
  }

  /** The modal's own close button (Close, Cancel or Back, as Blue labels it), not the X in the corner. */
  async close(): Promise<void> {
    await this.dialog.getByRole('button', { name: /^(Close|Cancel|Back)$/ }).last().click();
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

  /** A rich_text_input. Slack names its editor after the block's label; the placeholder is a hidden sibling. */
  async fillRichText(label: string, value: string): Promise<void> {
    const editor = this.dialog.getByRole('textbox', { name: label, exact: true });
    await editor.click();
    await editor.pressSequentially(value);
    await expect(editor).toContainText(value);
  }

  /** A static_select: Slack draws it as a combobox whose options open in a list outside the modal. */
  async chooseOption(label: string | RegExp, option: string): Promise<void> {
    const select = this.dialog.getByRole('combobox', { name: label }).or(this.dialog.getByLabel(label)).first();
    await select.click();
    // Slack only draws the first options of a long list until it's scrolled; typing filters it down instead.
    await select.pressSequentially(option);
    await this.page.getByRole('option', { name: option, exact: true }).click();
  }

  /** A datepicker: opened from its field, then the day picked in Slack's calendar. */
  async chooseDate(label: string | RegExp, date: Date): Promise<void> {
    await this.dialog.getByRole('button', { name: label }).or(this.dialog.getByLabel(label)).first().click();
    const month = MONTHS[date.getMonth()];
    const year = date.getFullYear();
    // The calendar opens on the current month; step forward to the one the date is in.
    const monthsAhead = (year - new Date().getFullYear()) * 12 + date.getMonth() - new Date().getMonth();
    for (let i = 0; i < monthsAhead; i++) {
      await this.page.getByRole('button', { name: 'Next month' }).click();
    }
    await expect(this.page.getByRole('grid', { name: `${month} ${year}` })).toBeVisible();
    // Slack names each day in full: "Wednesday, December 23rd, 2026" (or "23 December 2026" in other locales).
    const day = `${date.getDate()}(?:st|nd|rd|th)?`;
    const name = new RegExp(`(${month}\\s+${day},?\\s+${year})|(\\b${day}\\s+${month}\\s+${year})`, 'i');
    await this.page.getByRole('grid', { name: `${month} ${year}` }).getByRole('button', { name }).click();
  }

  async expectClosed(title: string | RegExp): Promise<void> {
    await expect(this.page.getByRole('dialog').filter({ hasText: title })).toHaveCount(0, { timeout: 30_000 });
  }
}
