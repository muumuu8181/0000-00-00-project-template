import { test, expect } from '@playwright/test';

test.describe('Customer Churn Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should load the dashboard with correct title', async ({ page }) => {
    await expect(page).toHaveTitle(/Customer Churn Dashboard/);
    await expect(page.getByRole('heading', { name: 'Churn Analytics Dashboard' })).toBeVisible();
  });

  test('should display key metrics cards', async ({ page }) => {
    await expect(page.getByText('Total Customers')).toBeVisible();
    await expect(page.getByText('Churn Rate')).toBeVisible();
    await expect(page.getByText('Revenue at Risk')).toBeVisible();
    await expect(page.getByText('Active Campaigns')).toBeVisible();
  });

  test('should display charts and tables', async ({ page }) => {
    // Check for chart containers
    await expect(page.getByText('Revenue Impact')).toBeVisible();
    await expect(page.getByText('Churn Risk Distribution')).toBeVisible();

    // Check for Cohort Table
    await expect(page.getByRole('heading', { name: 'Cohort Retention' })).toBeVisible();
    await expect(page.getByRole('table').first()).toBeVisible();

    // Check for Win-Back Campaigns
    await expect(page.getByRole('heading', { name: 'Win-Back Campaigns' })).toBeVisible();
    await expect(page.getByRole('table').last()).toBeVisible();
  });

  test('should verify specific data content', async ({ page }) => {
    // Check if the cohort table has data rows
    const rows = page.locator('table').first().locator('tbody tr');
    await expect(rows).toHaveCount(5);

    // Check if Win-Back Campaigns table has data
    const campaignRows = page.locator('table').last().locator('tbody tr');
    await expect(campaignRows).toHaveCount(3);
  });
});
