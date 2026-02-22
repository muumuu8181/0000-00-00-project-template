import { test, expect } from '@playwright/test';

test.describe('Energy Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should display dashboard title', async ({ page }) => {
    await expect(page.locator('h1')).toHaveText('Energy Dashboard');
  });

  test('should display usage chart', async ({ page }) => {
    await expect(page.getByText('Daily Usage')).toBeVisible();
    await expect(page.locator('.recharts-responsive-container').first()).toBeVisible();
  });

  test('should switch view modes', async ({ page }) => {
    // Initial state is Daily
    await expect(page.getByText('Daily Usage')).toBeVisible();

    // Switch to Weekly
    await page.getByRole('combobox').selectOption('weekly');
    await expect(page.getByText('Weekly Usage')).toBeVisible();

    // Switch to Monthly
    await page.getByRole('combobox').selectOption('monthly');
    await expect(page.getByText('Monthly Usage')).toBeVisible();
  });

  test('should display cost estimation', async ({ page }) => {
    await expect(page.getByText('Estimated Cost')).toBeVisible();
    // Check for currency format (starts with $)
    await expect(page.locator('.text-4xl').first()).toHaveText(/^\$\d+\.\d{2}$/);
  });

  test('should display peak alerts', async ({ page }) => {
    await expect(page.getByText('Peak Alerts')).toBeVisible();
    // Check for alerts list
    const alerts = page.locator('.space-y-4 > div'); // Adjust selector based on structure
    await expect(alerts.first()).toBeVisible();
  });

  test('should display device breakdown', async ({ page }) => {
    await expect(page.getByText('Device Breakdown')).toBeVisible();
    // Check for pie chart container
    await expect(page.locator('.recharts-responsive-container').last()).toBeVisible();
  });
});
