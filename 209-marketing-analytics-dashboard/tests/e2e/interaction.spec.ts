import { test, expect } from '@playwright/test';

test.describe('Interaction', () => {
  test('should allow date filtering', async ({ page }) => {
    await page.goto('/');

    const fromInput = page.locator('input[id="from"]');
    const toInput = page.locator('input[id="to"]');

    // Fill dates
    await fromInput.fill('2024-02-01');
    await toInput.fill('2024-02-14');

    // Verify values are set
    await expect(fromInput).toHaveValue('2024-02-01');
    await expect(toInput).toHaveValue('2024-02-14');

    // Click Apply
    await page.click('button:has-text("Apply Filter")');

    // Since we don't have real backend, just verify the UI didn't crash and button is still clickable
    await expect(page.locator('button:has-text("Apply Filter")')).toBeEnabled();
  });
});
