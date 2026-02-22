import { test, expect } from '@playwright/test';

test.describe('Dashboard', () => {
  test('should load the dashboard and display key metrics', async ({ page }) => {
    await page.goto('/');

    // Check title
    await expect(page).toHaveTitle(/Marketing Analytics Dashboard/);

    // Check KPIs
    await expect(page.getByText('Total Revenue')).toBeVisible();
    await expect(page.getByText('Conversions').first()).toBeVisible();
    await expect(page.getByText('Impressions')).toBeVisible();
    await expect(page.getByText('Active Campaigns')).toBeVisible();
  });

  test('should display charts', async ({ page }) => {
    await page.goto('/');

    // Wait for charts to render (client-side)
    await page.waitForSelector('.recharts-responsive-container', { state: 'visible', timeout: 10000 });

    // Check for chart containers
    await expect(page.locator('.recharts-responsive-container').first()).toBeVisible();
  });
});
