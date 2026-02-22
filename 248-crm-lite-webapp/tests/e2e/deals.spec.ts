import { test, expect } from '@playwright/test';

test.describe('Deal Pipeline', () => {
  test('should create a deal and see it on the board', async ({ page }) => {
    // Need a contact first
    await page.goto('/contacts/new');
    const contactName = `Deal Contact ${Math.random().toString(36).substring(7)}`;
    await page.fill('input[name="name"]', contactName);
    await page.fill('input[name="email"]', `${contactName.replace(/\s/g, '')}@example.com`);
    await page.click('button[type="submit"]');

    // Go to deals
    await page.goto('/deals');
    await page.click('text=Add Deal');

    // Fill deal form
    const dealTitle = `Big Deal ${Math.random().toString(36).substring(7)}`;
    await page.fill('input[name="title"]', dealTitle);
    await page.fill('input[name="value"]', '50000');

    // Select contact (native select)
    await page.selectOption('select[name="contactId"]', { label: contactName });
    await page.selectOption('select[name="status"]', 'NEW');

    await page.click('button[type="submit"]');

    await expect(page).toHaveURL(/\/deals/);

    // Check if deal is in NEW column
    // The column component has text "NEW (count)".
    // We look for the column container.
    // My Column component has:
    // <h3 ...>NEW ...</h3>
    // <div class="space-y-3">...deals...</div>

    // We can look for text inside the board.
    await expect(page.locator('text=' + dealTitle)).toBeVisible();
  });
});
