import { test, expect } from '@playwright/test';

test.describe('Password Generator', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should generate a password on load', async ({ page }) => {
    // Wait for the password display to not show "Click generate..."
    const passwordDisplay = page.locator('div.font-mono');
    await expect(passwordDisplay).not.toHaveText('Click generate...');
    const text = await passwordDisplay.textContent();
    expect(text?.length).toBeGreaterThan(0);
  });

  test('should regenerate password when button is clicked', async ({ page }) => {
    const passwordDisplay = page.locator('div.font-mono');
    const initialPassword = await passwordDisplay.textContent();
    expect(initialPassword).toBeTruthy();

    // Click regenerate button (title="Regenerate")
    await page.getByTitle('Regenerate').click();

    // We need to wait for password to change. Since it happens fast, we might miss it if we just compare.
    // But since state update triggers re-render, it should be fine.
    // If passwords are random, it's possible (but unlikely) to be same.
    // Let's retry assertion if needed.
    await expect(async () => {
        const newPassword = await passwordDisplay.textContent();
        expect(newPassword).not.toBe(initialPassword);
    }).toPass();
  });

  test('should update password length when slider changes', async ({ page }) => {
    const passwordDisplay = page.locator('div.font-mono');
    // Default length is 16.
    await expect(passwordDisplay).toHaveText(/^.{16}$/);

    // Change length to 8 using input range
    await page.locator('input[type="range"]').fill('8');

    // Wait for update
    await expect(passwordDisplay).toHaveText(/^.{8}$/);
  });

  test('should add to history when regenerated', async ({ page }) => {
    const passwordDisplay = page.locator('div.font-mono');

    // Click regenerate
    await page.getByTitle('Regenerate').click();

    const newPassword = await passwordDisplay.textContent();
    expect(newPassword).toBeTruthy();

    // Check history list
    const historyList = page.locator('ul.custom-scrollbar li span');
    await expect(historyList.first()).toHaveText(newPassword!);
  });

  test('should add to history when copied', async ({ page, context }) => {
    // Grant clipboard permissions
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);

    const passwordDisplay = page.locator('div.font-mono');
    await expect(passwordDisplay).not.toHaveText('Click generate...');
    const password = await passwordDisplay.textContent();
    expect(password).toBeTruthy();

    // Click copy
    await page.getByTitle('Copy to clipboard').first().click();

    // Check "Check" icon appears
    await expect(page.locator('.lucide-check').first()).toBeVisible();

    // Check history list
    const historyList = page.locator('ul.custom-scrollbar li span');
    await expect(historyList.first()).toHaveText(password!);
  });

  test('should switch to bulk generation and generate passwords', async ({ page }) => {
    // Switch tab
    await page.getByText('Bulk Generation').click();

    // Check for bulk generator header
    await expect(page.getByRole('heading', { name: 'Bulk Generator' })).toBeVisible();

    // Click generate button "Generate 10"
    await page.getByRole('button', { name: 'Generate 10' }).click();

    // Check textarea contains passwords
    const textarea = page.locator('textarea');
    await expect(textarea).toBeVisible();
    const value = await textarea.inputValue();
    const lines = value.split('\n').filter(l => l.length > 0);
    expect(lines.length).toBe(10);
  });
});
