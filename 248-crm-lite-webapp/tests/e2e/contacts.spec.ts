import { test, expect } from '@playwright/test';

test.describe('Contact Management', () => {
  test('should create a new contact', async ({ page }) => {
    await page.goto('/contacts');

    // Check if "Add Contact" button exists
    await expect(page.locator('text=Add Contact')).toBeVisible();
    await page.click('text=Add Contact');

    // Should be on new contact page
    await expect(page).toHaveURL(/\/contacts\/new/);

    // Fill form
    const randomId = Math.random().toString(36).substring(7);
    const name = `Test Contact ${randomId}`;
    await page.fill('input[name="name"]', name);
    await page.fill('input[name="email"]', `test-${randomId}@example.com`);
    await page.fill('input[name="company"]', 'Test Company');
    await page.click('button[type="submit"]');

    // Should redirect to contacts list
    await expect(page).toHaveURL(/\/contacts/);

    // Check if contact is visible
    await expect(page.locator(`text=${name}`)).toBeVisible();
  });

  test('should delete a contact', async ({ page }) => {
    // Create a contact first
    await page.goto('/contacts/new');
    const randomId = Math.random().toString(36).substring(7);
    const name = `Delete Me ${randomId}`;
    await page.fill('input[name="name"]', name);
    await page.fill('input[name="email"]', `delete-${randomId}@example.com`);
    await page.click('button[type="submit"]');

    await expect(page).toHaveURL(/\/contacts/);
    await expect(page.locator(`text=${name}`)).toBeVisible();

    // Find the card and delete
    const card = page.locator('.rounded-lg', { hasText: name }).first();
    await expect(card).toBeVisible();

    // Click delete button inside that card
    await card.locator('button:has-text("Delete")').click();

    // Verify it's gone
    await expect(page.locator(`text=${name}`)).not.toBeVisible();
  });
});
