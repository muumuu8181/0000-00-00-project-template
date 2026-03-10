import { test, expect } from '@playwright/test';

test.describe('Team Performance Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('has title', async ({ page }) => {
    await expect(page).toHaveTitle(/Team Performance Dashboard/);
    await expect(page.getByRole('heading', { name: 'Team Performance Dashboard' })).toBeVisible();
  });

  test('displays velocity chart', async ({ page }) => {
    const chart = page.locator('#velocity-chart');
    await expect(chart).toBeVisible();
    await expect(page.getByText('Sprint Velocity')).toBeVisible();
  });

  test('displays PR turnaround chart', async ({ page }) => {
    const chart = page.locator('#pr-chart');
    await expect(chart).toBeVisible();
    await expect(page.getByText('PR Review Turnaround')).toBeVisible();
  });

  test('displays deployment frequency chart', async ({ page }) => {
    const chart = page.locator('#deployment-chart');
    await expect(chart).toBeVisible();
    await expect(page.getByText('Deployment Frequency')).toBeVisible();
  });

  test('displays contribution table', async ({ page }) => {
    const table = page.locator('#contribution-table');
    await expect(table).toBeVisible();
    await expect(page.getByText('Individual Contributions')).toBeVisible();

    // Check for mock data presence
    await expect(page.getByRole('cell', { name: 'Alice' })).toBeVisible();
    await expect(page.getByRole('cell', { name: 'Bob' })).toBeVisible();
  });

  test('responsive layout check', async ({ page }) => {
    // Mobile view
    await page.setViewportSize({ width: 375, height: 667 });
    await expect(page.locator('#velocity-chart')).toBeVisible();

    // Desktop view
    await page.setViewportSize({ width: 1280, height: 720 });
    await expect(page.locator('#velocity-chart')).toBeVisible();
  });

  test('capture screenshot', async ({ page }) => {
    await expect(page.locator('#velocity-chart')).toBeVisible();
    // Wait a bit for animations
    await page.waitForTimeout(1000);
    await page.screenshot({ path: 'dashboard-screenshot.png', fullPage: true });
  });
});
