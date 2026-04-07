import { test, expect } from '@playwright/test';

test.describe('Webhook Inspector', () => {
  test('should create a webhook, receive a request, and display details', async ({ page, request }) => {
    // 1. Navigate to home
    await page.goto('/');
    await expect(page).toHaveTitle(/Webhook Inspector/);

    // 2. Create Webhook
    const createButton = page.getByRole('button', { name: /Create New Webhook/i });
    await createButton.click();

    // 3. Wait for redirect
    await page.waitForURL(/\/webhook\/.+/);
    const url = page.url();
    const webhookId = url.split('/').pop();
    expect(webhookId).toBeTruthy();

    // 4. Get the ingest URL
    // The UI shows the full URL. We can construct it or read it.
    const ingestUrl = `${page.url().replace(/\/webhook\/[^/]+/, '')}/api/ingest/${webhookId}`;
    console.log('Ingest URL:', ingestUrl);

    // 5. Send a POST request to the webhook
    const payload = { message: 'Hello Playwright', timestamp: Date.now() };
    const apiResponse = await request.post(ingestUrl, {
      data: payload,
      headers: {
        'x-custom-header': 'playwright-test',
      },
    });
    expect(apiResponse.ok()).toBeTruthy();

    // 6. Wait for request to appear in the list
    // The list polls every 3 seconds. We wait for the list item.
    // The list item shows the method (POST).
    const requestItem = page.locator('button', { hasText: 'POST' }).first();
    await expect(requestItem).toBeVisible({ timeout: 10000 });

    // 7. Click the request
    await requestItem.click();

    // 8. Verify Details
    // Headers tab is not default, body is default.
    // Check Body
    const bodyTab = page.getByRole('button', { name: 'body' });
    await expect(bodyTab).toHaveClass(/border-blue-500/); // Active

    await expect(page.locator('pre')).toContainText('Hello Playwright');

    // Check Headers
    await page.getByRole('button', { name: 'headers' }).click();
    await expect(page.locator('text=x-custom-header')).toBeVisible();
    await expect(page.locator('text=playwright-test')).toBeVisible();

    // 9. Replay (Optional but good to test UI)
    // We need to handle the prompt
    page.on('dialog', async (dialog) => {
      console.log(`Dialog message: ${dialog.message()}`);
      if (dialog.message().includes('target URL')) {
        await dialog.accept(ingestUrl); // Replay to self
      } else {
        await dialog.accept(); // Alert for success
      }
    });

    const replayButton = page.getByTitle('Replay Request');
    await replayButton.click();

    // Wait for success alert (which is also a dialog)
    // The dialog handler above handles it.
    // We can verify a second request appears in the list (since we replayed to self)
    // Wait a bit for poll
    await expect(page.locator('button', { hasText: 'POST' })).toHaveCount(2, { timeout: 10000 });

    // Take a screenshot for verification
    await page.screenshot({ path: 'test-results/webhook-inspector-e2e.png' });
  });
});
