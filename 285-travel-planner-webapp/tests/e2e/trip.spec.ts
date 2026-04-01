import { test, expect } from '@playwright/test';

test.describe('Trip Planner', () => {
  test('should create a trip, add items, and navigate tabs', async ({ page }) => {
    const timestamp = Date.now();
    const tripName = `Test Trip ${timestamp}`;

    // 1. Navigate to home
    await page.goto('/');

    // 2. Create Trip
    await page.click('text=Create Trip');
    await page.fill('input[name="name"]', tripName);
    await page.fill('input[name="startDate"]', '2025-06-01');
    await page.fill('input[name="endDate"]', '2025-06-10');
    await page.fill('input[name="budget"]', '2000');

    // Submit form (Create button inside modal)
    await page.click('button[type="submit"]');

    // 3. Verify trip appears
    const tripCard = page.locator('.relative').filter({ hasText: tripName });
    await expect(tripCard).toBeVisible();
    await expect(tripCard).toContainText('Budget: $2000.00');

    // 4. Navigate to details
    await tripCard.getByRole('button', { name: 'View' }).click();

    // 5. Verify details page
    await expect(page.locator('h2', { hasText: tripName })).toBeVisible({ timeout: 10000 });

    // 6. Add Activity
    await page.click('text=Add Activity');
    await page.fill('input[name="name"]', 'City Tour');
    await page.fill('input[name="date"]', '2025-06-02');
    await page.click('button[type="submit"]');

    // Verify activity
    await expect(page.locator('text=City Tour')).toBeVisible();
    await expect(page.locator('text=Monday, Jun 2')).toBeVisible();

    // 7. Budget Tab
    await page.click('text=Budget');
    await expect(page.locator('text=Total Budget')).toBeVisible();
    // Use first() because it might appear in Total and Remaining
    await expect(page.locator('text=$2000.00').first()).toBeVisible();

    // Add Expense
    await page.click('text=Add Expense');
    await page.fill('input[name="description"]', 'Lunch');
    await page.fill('input[name="amount"]', '50');
    await page.click('button[type="submit"]');

    await expect(page.locator('text=Lunch')).toBeVisible();
    await expect(page.locator('text=$1950.00')).toBeVisible();

    // 8. Packing Tab
    await page.click('text=Packing List');
    await page.click('text=Add Item');
    await page.fill('input[name="name"]', 'Toothbrush');
    await page.click('button[type="submit"]');

    await expect(page.locator('text=Toothbrush')).toBeVisible();

    // 9. Check PDF button
    await expect(page.getByRole('button', { name: 'Download PDF' })).toBeVisible({ timeout: 10000 });
  });
});
