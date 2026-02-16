import { test, expect } from '@playwright/test';

test.describe('Stock Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to the app entry point
    await page.goto('/CREATE/web/app/index.html');
  });

  test('should display the dashboard', async ({ page }) => {
    await expect(page.locator('h1')).toHaveText('Real-time Stock Dashboard');
  });

  test('should display the ticker', async ({ page }) => {
    // Wait for ticker data to load
    await expect(page.locator('.ticker-container')).toBeVisible();
    // The ticker might take a second to load data
    await expect(page.locator('.ticker-item')).toBeVisible();
  });

  test('should allow adding portfolio items', async ({ page }) => {
    // Fill in the form
    await page.locator('input[placeholder="Symbol"]').first().fill('TSLA');
    await page.locator('input[placeholder="Quantity"]').first().fill('10');
    await page.locator('input[placeholder="Avg Price"]').first().fill('700');

    // Click Add
    await page.locator('.portfolio-add-form button').click();

    // Verify it was added
    const list = page.locator('.portfolio-list');
    await expect(list).toContainText('TSLA');
    await expect(list).toContainText('Qty: 10');
  });

  test('should display alerts section', async ({ page }) => {
    await expect(page.locator('.alerts-container')).toBeVisible();
    await expect(page.locator('.active-alerts')).toBeVisible();
  });
});
