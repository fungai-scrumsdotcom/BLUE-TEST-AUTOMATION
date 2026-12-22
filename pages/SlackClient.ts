import { Locator, Page, expect } from '@playwright/test';

import { environment } from '../config/environment';
import { BasePage } from './BasePage';

/** The Slack web client: is the session signed in, and getting to Blue. */
export class SlackClient extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  /** Present only once the web client has loaded a signed-in workspace (the channel sidebar). */
  get workspaceLoaded(): Locator {
    return this.page
      .locator('[data-qa="channel_sidebar"]')
      .or(this.page.getByRole('tree'))
      .first();
  }

  async openWorkspace(): Promise<void> {
    await this.navigate(environment.workspaceUrl);
  }

  async waitUntilSignedIn(timeout = 60_000): Promise<void> {
    await expect(this.workspaceLoaded).toBeVisible({ timeout });
  }

  /** Blue's app page: by its DM channel when BLUE_DM_CHANNEL_ID is set, else by name in the sidebar or the
   * quick switcher. */
  async openBlue(): Promise<void> {
    if (environment.blueDmChannelId) {
      await this.navigate(`${environment.workspaceUrl}/${environment.blueDmChannelId}`);
      await this.waitUntilSignedIn();
      return;
    }

    await this.openWorkspace();
    await this.waitUntilSignedIn();

    const name = new RegExp(`^${escapeRegExp(environment.blueAppName)}\\b`, 'i');
    const inSidebar = this.page.getByRole('treeitem', { name }).first();
    if (await inSidebar.isVisible({ timeout: 5_000 }).catch(() => false)) {
      await inSidebar.click();
      return;
    }

    await this.page.keyboard.press('ControlOrMeta+K');
    await this.page.keyboard.type(environment.blueAppName);
    await this.page.getByRole('option', { name }).first().click();
  }

  /** The app's own tabs ("Blue QA views"), not the workspace's tabs, which have a "Home" too. */
  get appTabs(): Locator {
    const name = new RegExp(`^${escapeRegExp(environment.blueAppName)}\\b.* views$`, 'i');
    return this.page.getByRole('tablist', { name });
  }

  /** One of the app's tabs (Home, Messages, About). The app reopens on whichever tab was used last. */
  async openAppTab(name: 'Home' | 'Messages' | 'About'): Promise<void> {
    const tab = this.appTabs.getByRole('tab', { name, exact: true });
    await tab.click();
    await expect(tab).toHaveAttribute('aria-selected', 'true');
  }
}

export function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
