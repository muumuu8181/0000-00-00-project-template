import { test, expect } from '@playwright/test';

test.describe('Dashboard Alerts', () => {
  test('should show low stock alert', async ({ page }) => {
    await page.goto('/inventory');
    await page.getByRole('button', { name: 'Add Product' }).click();

    const sku = `LOW-${Date.now()}`;
    await page.getByLabel('Name').fill('Low Stock Item');
    await page.getByLabel('SKU').fill(sku);
    await page.getByLabel('Quantity').fill('2');
    await page.getByLabel('Price ($)').fill('10');
    await page.getByLabel('Low Stock Alert').fill('5');
    await page.getByRole('button', { name: 'Save Product' }).click();

    await page.goto('/');

    await expect(page.getByText('Low Stock Alert')).toBeVisible();
    await expect(page.getByText(sku)).toBeVisible();
  });
});
