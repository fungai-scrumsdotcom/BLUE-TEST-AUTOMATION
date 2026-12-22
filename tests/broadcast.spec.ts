import { required } from '../config/environment';
import { expect, test } from '../fixtures/blue';
import { broadcastTestData, tomorrow } from '../utils/test-data';

test.describe('Blue - Broadcast Management', () => {
  test('a Blue admin schedules a broadcast, and it is deleted again', async ({ blueHome, broadcast }) => {
    const recipient = required('BROADCAST_RECIPIENT_EMAIL');
    const { title, message, scheduledTime } = broadcastTestData;

    await test.step('open the Send Broadcast wizard from the Admin console', async () => {
      await blueHome.openAdminConsole();
      await blueHome.startNewBroadcast();
      await broadcast.expectOpen();
    });

    await test.step('Step 1: send to the test account only', async () => {
      await broadcast.sendToEmails(recipient);
    });

    await test.step('Step 2: compose', async () => {
      await broadcast.compose(title, message, process.env.BROADCAST_SURVEY || undefined);
    });

    await test.step('Step 3: preview, schedule for tomorrow and send', async () => {
      await broadcast.expectPreview(title);
      await broadcast.schedule(tomorrow(), scheduledTime);
      await broadcast.send();
    });

    await blueHome.openMessages();
    const confirmation = await test.step('Blue confirms it in the DM', async () => {
      return broadcast.expectScheduledConfirmation(title);
    });

    await test.step('clean up: delete the scheduled broadcast', async () => {
      await broadcast.deleteScheduled(confirmation);
      // Blue rewrites the confirmation in place (build_broadcast_dm_card).
      await expect(broadcast.message(title).filter({ hasText: 'Broadcast Deleted' })).toBeVisible({ timeout: 30_000 });
    });
  });
});
