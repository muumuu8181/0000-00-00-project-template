import { test, expect } from '@playwright/test';

test.describe('Deployment Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should display the dashboard title', async ({ page }) => {
    await expect(page.locator('h1')).toContainText('Deployment Dashboard');
  });

  test('should display stats cards', async ({ page }) => {
    await expect(page.locator('text=Total Deployments')).toBeVisible();
    await expect(page.locator('text=Success Rate')).toBeVisible();
    await expect(page.locator('text=Failures/Rollbacks')).toBeVisible();
    await expect(page.locator('text=Avg Duration')).toBeVisible();
  });

  test('should filter by environment', async ({ page }) => {
    // Initial state (All) - Total 8
    // Find the card that contains "Total Deployments"
    // Using a more robust locator strategy for the card
    const totalCard = page.locator('div.rounded-lg').filter({ hasText: 'Total Deployments' });

    // Use first() because filter might match nested elements if structure is complex,
    // but here div.rounded-lg should be the card.
    // However, if there are multiple matches (e.g. wrapper div), take the one that looks like a card.
    // Let's rely on the text '8' being inside it.
    await expect(totalCard.getByText('8', { exact: true })).toBeVisible();

    // Check "Production" filter - Total 6
    await page.click('button:has-text("Production")');
    await expect(totalCard.getByText('6', { exact: true })).toBeVisible();

    // Check "Staging" filter - Total 2
    await page.click('button:has-text("Staging")');
    await expect(totalCard.getByText('2', { exact: true })).toBeVisible();
  });

  test('should display chart', async ({ page }) => {
    // Recharts renders multiple .recharts-surface (legend items also have it sometimes)
    // We just want to ensure the chart is rendered.
    await expect(page.locator('.recharts-surface').first()).toBeVisible();
  });

  test('should display recent deployments list', async ({ page }) => {
     await expect(page.locator('text=Recent Deployments')).toBeVisible();
     // Check for a specific service from mock data
     await expect(page.locator('text=api-gateway').first()).toBeVisible();
  });

  test('should take a screenshot', async ({ page }) => {
    // Wait for animations/rendering
    await page.waitForTimeout(1000);
    await page.screenshot({ path: 'screenshots/dashboard.png', fullPage: true });
  });
});
