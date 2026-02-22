import { test, expect } from '@playwright/test';

test.describe('Expense Tracker', () => {
  test.beforeAll(async ({ request }) => {
    // Create a test category
    await request.post('/api/categories', {
      data: { name: 'E2E Test', monthlyLimit: 100 }
    });
  });

  test('should allow adding an expense', async ({ page }) => {
    const desc = `Test Expense ${Date.now()}`;
    await page.goto('/');

    // Open form
    await page.click('text=Add Expense');

    // Fill form
    await page.fill('input[name="description"]', desc);
    await page.fill('input[name="amount"]', '50');

    // Select category
    await page.selectOption('select[name="categoryId"]', { label: 'E2E Test' });

    // Save
    await page.click('button:has-text("Save")');

    // Verify
    const row = page.locator('.border-b', { hasText: desc });
    await expect(row).toBeVisible();
    await expect(row).toContainText('$50.00');
  });

  test('should show budget alert when limit exceeded', async ({ page }) => {
    const desc = `Expensive Item ${Date.now()}`;
    await page.goto('/');

    // Add expensive item
    await page.click('text=Add Expense');
    await page.fill('input[name="description"]', desc);
    await page.fill('input[name="amount"]', '150');
    await page.selectOption('select[name="categoryId"]', { label: 'E2E Test' });
    await page.click('button:has-text("Save")');

    // Check for alert in the specific card
    const card = page.locator('.rounded-lg').filter({ hasText: 'E2E Test' }).first();
    await expect(card).toContainText('Over Budget!');
  });

  test('should allow editing an expense', async ({ page }) => {
    const desc = `To Edit ${Date.now()}`;
    await page.goto('/');

    // Create item to edit
    await page.click('text=Add Expense');
    await page.fill('input[name="description"]', desc);
    await page.fill('input[name="amount"]', '10');
    await page.selectOption('select[name="categoryId"]', { label: 'E2E Test' });
    await page.click('button:has-text("Save")');

    const row = page.locator('.border-b', { hasText: desc });
    await expect(row).toBeVisible();

    // Find the edit button for this item
    await row.locator('button', { hasText: 'Edit' }).click();

    const newDesc = `Edited Item ${Date.now()}`;
    await page.fill('input[name="description"]', newDesc);
    await page.click('button:has-text("Save")');

    await expect(page.locator('.border-b', { hasText: newDesc })).toBeVisible();
  });

  test('should allow deleting an expense', async ({ page }) => {
    const desc = `To Delete ${Date.now()}`;
    await page.goto('/');

    // Create item to delete
    await page.click('text=Add Expense');
    await page.fill('input[name="description"]', desc);
    await page.fill('input[name="amount"]', '10');
    await page.selectOption('select[name="categoryId"]', { label: 'E2E Test' });
    await page.click('button:has-text("Save")');

    const row = page.locator('.border-b', { hasText: desc });
    await expect(row).toBeVisible();

    // Handle confirm dialog
    page.on('dialog', dialog => dialog.accept());

    await row.locator('button', { hasText: 'Delete' }).click();

    await expect(page.locator('.border-b', { hasText: desc })).not.toBeVisible();
  });
});
