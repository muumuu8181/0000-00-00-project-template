import { test, expect } from '@playwright/test';

test.describe('Reading List App', () => {
  test('should allow adding a new item', async ({ page }) => {
    const title = `Test Book ${Date.now()}`;
    await page.goto('/');

    // Fill the form
    await page.fill('input[name="title"]', title);
    await page.fill('input[name="url"]', 'https://example.com');
    await page.selectOption('select[name="status"]', 'to-read');
    await page.fill('input[name="tags"]', 'test, playwright');
    await page.fill('textarea[name="notes"]', 'Testing notes');

    // Submit
    await page.click('button[type="submit"]');

    // Verify it appears in the list (To Read tab is default)
    const itemCard = page.locator('div[data-testid="item-card"]').filter({ hasText: title });
    await expect(itemCard).toBeVisible();

    // Check tags and notes
    await expect(itemCard).toContainText('Tags: test, playwright');
    await expect(itemCard).toContainText('Testing notes');
  });

  test('should allow changing status', async ({ page }) => {
    const title = `Status Change Book ${Date.now()}`;
    // Add item first
    await page.goto('/');
    await page.fill('input[name="title"]', title);
    await page.click('button[type="submit"]');
    await expect(page.locator(`text=${title}`)).toBeVisible();

    // Change status to reading
    const itemCard = page.locator('div[data-testid="item-card"]').filter({ hasText: title });
    await itemCard.locator('select[aria-label="Change Status"]').selectOption('reading');

    // Wait for the change to be reflected (item disappears from current tab)
    await expect(itemCard).not.toBeVisible();

    // Navigate to "Reading" tab
    await page.click('a[href="/?status=reading"]');

    // Verify it's present in "Reading" tab
    await expect(page.locator(`text=${title}`)).toBeVisible();
  });

  test('should allow deleting an item', async ({ page }) => {
    const title = `Delete Me Book ${Date.now()}`;
    // Add item first
    await page.goto('/');
    await page.fill('input[name="title"]', title);
    await page.click('button[type="submit"]');
    await expect(page.locator(`text=${title}`)).toBeVisible();

    // Handle confirm dialog
    page.on('dialog', dialog => dialog.accept());

    // Click delete
    const itemCard = page.locator('div[data-testid="item-card"]').filter({ hasText: title });
    await itemCard.locator('button[aria-label="Delete"]').click();

    // Verify it's gone
    await expect(page.locator(`text=${title}`)).not.toBeVisible();
  });

  test('should show stats', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByTestId('stat-total')).toContainText('Total Items');
    await expect(page.getByTestId('stat-reading')).toContainText('Reading');
    await expect(page.getByTestId('stat-done')).toContainText('Completed');
    await expect(page.getByTestId('stat-week')).toContainText('This Week');
  });
});
