
import { test, expect } from '@playwright/test';

import { environment } from '../config/environment';

import { SlackLoginPage } from '../pages/SlackLoginPage';
import { GoogleLoginPage } from '../pages/GoogleLoginPage';
import { WorkspacePage } from '../pages/WorkspacePage';

test.describe('Blue - Slack Authentication', () => {

  test('should successfully redirect user to Prosus Blue QA workspace',
    async ({ page, context }) => {

      // =====================================
      // STEP 1: INITIALIZE SLACK PAGE
      // =====================================

      const slackLogin = new SlackLoginPage(page);

      // =====================================
      // STEP 2: NAVIGATE TO SLACK
      // =====================================

      await slackLogin.navigateToLogin();

      // =====================================
      // STEP 3: LISTEN FOR GOOGLE AUTHENTICATION PAGE
      // =====================================

      const googlePagePromise = context.waitForEvent('page', {
        timeout: 30000,
      });

      // =====================================
      // STEP 4: CLICK GOOGLE LOGIN
      // =====================================

      await slackLogin.clickGoogleLogin();

      // =====================================
      // STEP 5: CAPTURE GOOGLE PAGE
      // =====================================

      const googlePage = await googlePagePromise;

      // =====================================
      // STEP 6: GOOGLE PAGE DIAGNOSTICS
      // =====================================

      console.log(
        'Google authentication URL:',
        googlePage.url()
      );

      console.log(
        'Google email configured:',
        Boolean(environment.googleEmail)
      );

      console.log(
        'Google email length:',
        environment.googleEmail?.length
      );

      // =====================================
      // STEP 7: WAIT FOR GOOGLE SIGN-IN
      // =====================================

      await expect(
        googlePage.getByRole('textbox', {
          name: /Email or phone/i,
        })
      ).toBeVisible({
        timeout: 30000,
      });

      // =====================================
      // STEP 8: INITIALIZE GOOGLE PAGE OBJECT
      // =====================================

      const googleLogin = new GoogleLoginPage(googlePage);

      // =====================================
      // STEP 9: ENTER GOOGLE EMAIL
      // =====================================

      await googleLogin.enterEmail(
        environment.googleEmail
      );

      // =====================================
      // STEP 10: ENTER GOOGLE PASSWORD
      // =====================================

      await googleLogin.enterPassword(
        environment.googlePassword
      );

      // =====================================
      // STEP 11: APPROVE GOOGLE CONSENT
      // =====================================

      await googleLogin.approveConsent();

      // =====================================
      // STEP 12: WAIT FOR SLACK WORKSPACE
      // =====================================

      const workspaceLink = page.getByRole('link', {
        name: /Open Prosus Blue QA/i,
      });

      await expect(workspaceLink).toBeVisible({
        timeout: 120000,
      });

      // =====================================
      // STEP 13: SELECT PROSUS BLUE QA
      // =====================================

      const workspace = new WorkspacePage(page);

      await workspace.selectProsusBlueQA();

      // =====================================
      // STEP 14: VERIFY FINAL REDIRECTION
      // =====================================

      await expect(page).toHaveURL(
        environment.expectedWorkspaceUrl,
        {
          timeout: 60000,
        }
      );

      console.log(
        'Successfully redirected to Prosus Blue QA workspace.'
      );

    });

});
