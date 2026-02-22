import { test, expect } from '@playwright/test';

test.describe('Server Status Page', () => {
  test('should display public status page correctly', async ({ page }) => {
    await page.goto('/');

    // Check title
    await expect(page).toHaveTitle(/Service Status/);

    // Check system status header
    await expect(page.locator('h1', { hasText: /Operational|Outage|Degraded/ })).toBeVisible();

    // Check components list
    // Use more specific locators
    const componentsSection = page.locator('section', { hasText: 'System Status' });
    await expect(componentsSection.getByText('API', { exact: true })).toBeVisible();
    await expect(componentsSection.getByText('Dashboard', { exact: true })).toBeVisible();
    await expect(componentsSection.getByText('Database', { exact: true })).toBeVisible();

    // Take screenshot
    await page.screenshot({ path: 'playwright-report/public-status-page.png', fullPage: true });
  });

  test('should allow subscribing to updates', async ({ page }) => {
    await page.goto('/');

    const email = `test-${Date.now()}@example.com`;

    // Scroll to subscribe form
    await page.getByPlaceholder('example@domain.com').fill(email);
    await page.getByRole('button', { name: 'Subscribe' }).click();

    // Check for success message
    await expect(page.getByText('Subscribed successfully!')).toBeVisible();
  });

  test('should update component status via admin', async ({ page }) => {
    // 1. Check initial status (assume Operational from seed, or whatever state)
    // To be safe, let's set it to OPERATIONAL first via admin
    await page.goto('/admin');

    // Target the specific row for 'API'
    // We look for a div with class 'border' that contains a span with exact text 'API'
    const apiRow = page.locator('div.border', { has: page.locator('span.font-semibold', { hasText: /^API$/ }) });

    await expect(apiRow).toBeVisible();

    // Click OPERATIONAL button within that row
    await apiRow.getByRole('button', { name: 'OPERATIONAL' }).click();
    await expect(page.locator('text=Updated component status to OPERATIONAL')).toBeVisible();

    // 2. Go to home and verify
    await page.goto('/');
    const apiComponent = page.locator('div.border', { has: page.locator('span.font-semibold', { hasText: /^API$/ }) });
    await expect(apiComponent).toBeVisible();
    // Check status badge inside the component card
    await expect(apiComponent).toContainText('Operational');

    // 3. Go to admin and set to OUTAGE
    await page.goto('/admin');
    await apiRow.getByRole('button', { name: 'OUTAGE' }).click();
    await expect(page.locator('text=Updated component status to OUTAGE')).toBeVisible();

    // 4. Go to home and verify OUTAGE
    await page.goto('/');
    await expect(apiComponent).toContainText('Major Outage');

    // Verify overall status header changed
    // The header h1 should contain "Major Outage"
    await expect(page.locator('h1', { hasText: 'Major Outage' })).toBeVisible();

    // 5. Cleanup: Set back to OPERATIONAL
    await page.goto('/admin');
    await apiRow.getByRole('button', { name: 'OPERATIONAL' }).click();
    await expect(page.locator('text=Updated component status to OPERATIONAL')).toBeVisible();
  });
});
