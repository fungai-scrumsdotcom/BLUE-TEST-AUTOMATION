import { Locator, Page, expect, test } from '@playwright/test';

import { BasePage } from './BasePage';
import { SlackClient } from './SlackClient';

// Home's own line under the Admin console heading (blue-slack home_view.admin_console).
const ADMIN_ONLY = 'Only Blue admins see this tab';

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

  /** A Home button the test needs. Blue only shows a feature's button while its flag is on in the workspace, so a
   * missing one skips the test (with the reason in the report) rather than failing it. */
  async requireButton(name: string | RegExp): Promise<Locator> {
    const button = this.button(name);
    const shown = await button.waitFor({ timeout: 10_000 }).then(() => true, () => false);
    test.skip(!shown, `"${name}" isn't on Blue's Home in this workspace (its feature flag may be off)`);
    return button;
  }

  // Home reopens on whichever tab was used last. Clicking the tab already shown makes Blue redraw Home, and a click
  // that lands mid-redraw is lost, so each switch only clicks when it changes the tab.

  async openAdminConsole(): Promise<void> {
    const adminOnly = this.page.getByText(ADMIN_ONLY);
    if (!(await adminOnly.isVisible())) {
      await this.button(/Admin console/).click();
    }
    await expect(adminOnly).toBeVisible({ timeout: 30_000 });
  }

  async openMyBlue(): Promise<void> {
    const adminOnly = this.page.getByText(ADMIN_ONLY);
    if (await adminOnly.isVisible()) {
      await this.button(/My Blue/).click();
    }
    await expect(adminOnly).toBeHidden({ timeout: 30_000 });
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
