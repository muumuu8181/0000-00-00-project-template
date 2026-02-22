import { test, expect } from '@playwright/test';

test.describe('Navigation', () => {
  test('should navigate to Campaigns page', async ({ page }) => {
    await page.goto('/');

    // Click the Campaigns link in the header
    await page.click('nav >> text=Campaigns');

    // Verify URL
    await expect(page).toHaveURL(/.*campaigns/);

    // Verify Heading
    await expect(page.locator('h1')).toHaveText('Campaigns');

    // Verify Table exists
    await expect(page.locator('table')).toBeVisible();
  });

  test('should navigate to Attribution page', async ({ page }) => {
    await page.goto('/');

    // Click the Attribution link in the header
    await page.click('nav >> text=Attribution');

    // Verify URL
    await expect(page).toHaveURL(/.*attribution/);

    // Verify Heading
    await expect(page.locator('h1')).toHaveText('Channel Attribution');

    // Verify Chart exists
    await page.waitForSelector('.recharts-responsive-container', { state: 'visible', timeout: 10000 });
    await expect(page.locator('.recharts-responsive-container')).toBeVisible();
  });
});
