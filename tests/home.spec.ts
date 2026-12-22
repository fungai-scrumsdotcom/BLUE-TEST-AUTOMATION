import { workspaceUrlPattern } from '../config/environment';
import { expect, test } from '../fixtures/blue';

test.describe('Blue - Home', () => {
  test('Blue opens in the QA workspace with its Home tab', async ({ blueHome, page }) => {
    await expect(page).toHaveURL(workspaceUrlPattern);
    await expect(blueHome.button(/My Blue/)).toBeVisible();
  });

  test('a Blue admin sees the Admin console', async ({ blueHome }) => {
    await blueHome.openAdminConsole();
    await expect(blueHome.button(/New broadcast or survey/)).toBeVisible();
    await expect(blueHome.button(/Manage broadcasts/)).toBeVisible();
  });

  test('a Blue admin can switch back to My Blue', async ({ blueHome }) => {
    await blueHome.openAdminConsole();
    await blueHome.openMyBlue();
  });
});
