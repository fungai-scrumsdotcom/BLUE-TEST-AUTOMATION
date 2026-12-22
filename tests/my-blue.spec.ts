import { expect, test } from '../fixtures/blue';

// Read-only: each test opens one of My Blue's features and checks it loads. Nothing is submitted or sent.
// Wording from blue-slack: home_view._directory, policies_views, your_surveys, kudos_controller,
// employee_update_controller and documents_controller.
test.describe('Blue - My Blue', () => {
  test.beforeEach(async ({ blueHome }) => {
    await blueHome.openMyBlue();
  });

  test('Browse policies opens the policy library', async ({ blueHome, modal }) => {
    await (await blueHome.requireButton('Browse policies')).click();
    await expect(modal.heading).toHaveText('Policies');
    await modal.expectLoaded();
    await expect(modal.dialog.getByText(/Policies are unavailable right now/)).toHaveCount(0);
    await modal.close();
  });

  test('Your surveys lists the surveys sent to the account', async ({ blueHome, modal }) => {
    await (await blueHome.requireButton('Your surveys')).click();
    await expect(modal.heading).toHaveText('Your Surveys');
    await modal.expectText(/Review surveys that are currently open/);
    await modal.close();
  });

  test('View kudos shows recent kudos, and Back to Home returns', async ({ blueHome, page }) => {
    await (await blueHome.requireButton('View kudos')).click();
    await expect(page.getByText('Your Recent Kudos')).toBeVisible({ timeout: 30_000 });
    await blueHome.button('Back to Home').click();
    await expect(blueHome.button(/My Blue/)).toBeVisible({ timeout: 30_000 });
  });

  test('Your information opens, and its Documents list loads', async ({ blueHome, modal }) => {
    await (await blueHome.requireButton('View or update')).click();
    await expect(modal.heading).toHaveText('Your Information');
    for (const row of ['Home Address', 'Personal Details', 'Emergency Info', 'Documents']) {
      await modal.expectText(row);
    }

    await modal.button(/^View$/).click();
    await expect(modal.heading).toHaveText('Your Documents');
    await modal.expectLoaded();
    await expect(modal.dialog.getByText(/Folder unavailable/)).toHaveCount(0);
    await modal.close();
  });
});
