import { expect, test } from '../fixtures/blue';

// Read-only: each test opens one of the Admin console's tools and checks it loads, then closes it without saving,
// generating or sending anything. Wording from blue-slack: home_view.admin_console, broadcast_controller,
// survey_controller, payroll_report_controller and workspace_settings_controller.
test.describe('Blue - Admin console', () => {
  test.beforeEach(async ({ blueHome }) => {
    await blueHome.openAdminConsole();
  });

  test('Manage broadcasts opens', async ({ blueHome, modal }) => {
    await (await blueHome.requireButton('Manage broadcasts')).click();
    await expect(modal.heading).toHaveText('Manage Broadcasts');
    await modal.expectLoaded();
    await modal.close();
  });

  test('Manage surveys opens', async ({ blueHome, modal }) => {
    await (await blueHome.requireButton('Manage surveys')).click();
    await expect(modal.heading).toHaveText('Manage Surveys');
    await modal.expectLoaded();
    await modal.close();
  });

  test('the Payroll report form opens (and is cancelled, not generated)', async ({ blueHome, modal }) => {
    await (await blueHome.requireButton('Open report')).click();
    await expect(modal.heading).toHaveText('Payroll Report');
    await expect(modal.button('Generate & Send Me')).toBeVisible();
    await modal.expectText('Period');
    await modal.close();
  });

  test('every Workspace Settings section opens, and Back returns to the list', async ({ blueHome, modal }) => {
    await (await blueHome.requireButton('Open settings')).click();
    await expect(modal.heading).toHaveText('Workspace Settings');
    const manage = modal.dialog.getByRole('button', { name: 'Manage', exact: true });
    await expect(manage.first()).toBeVisible();

    const sections = await manage.count();
    for (let i = 0; i < sections; i++) {
      await manage.nth(i).click();
      await expect(modal.heading).not.toHaveText('Workspace Settings');
      const title = await modal.heading.innerText();
      await test.step(title, async () => {
        await modal.expectLoaded();
        // Soft, so one broken section is reported without hiding the rest.
        await expect.soft(modal.dialog.getByText(/Couldn't load this setting/)).toHaveCount(0);
      });
      await modal.close();
      await expect(modal.heading).toHaveText('Workspace Settings');
    }
  });
});
