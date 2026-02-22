import { test, expect } from '@playwright/test';

test.describe('Inventory Management', () => {
  test('should create, update, and delete a product', async ({ page }) => {
    await page.goto('/inventory');

    await page.getByRole('button', { name: 'Add Product' }).click();

    await page.getByLabel('Name').fill('Test Product');
    const sku = `TEST-${Date.now()}`;
    await page.getByLabel('SKU').fill(sku);
    await page.getByLabel('Quantity').fill('10');
    await page.getByLabel('Price ($)').fill('99.99');
    await page.getByLabel('Low Stock Alert').fill('5');

    await page.getByRole('button', { name: 'Save Product' }).click();

    // Verify in list
    // Use .first() because multiple tests might run and leave artifacts if not cleaned, though date.now helps
    await expect(page.getByRole('cell', { name: 'Test Product' }).first()).toBeVisible();
    await expect(page.getByRole('cell', { name: sku })).toBeVisible();

    // Edit
    const row = page.getByRole('row', { name: sku });
    await row.getByRole('button', { name: 'Edit' }).click();

    await page.getByLabel('Name').fill('Updated Product');
    await page.getByRole('button', { name: 'Save Product' }).click();

    await expect(page.getByRole('cell', { name: 'Updated Product' }).first()).toBeVisible();

    // Delete
    page.on('dialog', dialog => dialog.accept());

    // Refresh row reference after update (name changed)
    const updatedRow = page.getByRole('row', { name: 'Updated Product' });
    // Note: if multiple updated products exist, this might fail without stricter scoping,
    // but with unique SKU we can scope by SKU again if Name is not unique.
    // Ideally we find row by SKU.
    const rowBySku = page.getByRole('row').filter({ hasText: sku });
    await rowBySku.getByRole('button', { name: 'Delete' }).click();

    await expect(page.getByRole('cell', { name: 'Updated Product' })).not.toBeVisible();
  });
});
