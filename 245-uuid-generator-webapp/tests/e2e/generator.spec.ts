import { test, expect } from '@playwright/test';

test.describe('Generator', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('generates UUID v4 by default', async ({ page }) => {
    const result = page.locator('textarea');
    await expect(result).not.toBeEmpty();
    const value = await result.inputValue();
    expect(value).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
  });

  test('can generate ULID', async ({ page }) => {
    await page.getByLabel('Type').selectOption('ulid');
    await expect(page.getByLabel('Type')).toHaveValue('ulid');

    await page.getByRole('button', { name: 'Generate New' }).click();

    const result = page.locator('textarea');
    // Use regex to wait for ULID format (26 chars, alphanumeric)
    await expect(result).toHaveValue(/^[0-9A-HJKMNP-TV-Z]{26}$/i);
  });

  test('can generate multiple IDs', async ({ page }) => {
    await page.getByLabel('Count').fill('5');
    await page.getByRole('button', { name: 'Generate New' }).click();
    const result = page.locator('textarea');

    // Wait for 5 lines
    await expect(async () => {
        const value = await result.inputValue();
        const lines = value.split('\n');
        expect(lines).toHaveLength(5);
    }).toPass();
  });

  test('can toggle uppercase', async ({ page }) => {
      await page.getByLabel('Type').selectOption('uuid-v4');
      await page.getByLabel('Uppercase').click();
      await page.getByRole('button', { name: 'Generate New' }).click();
      const result = page.locator('textarea');
      await expect(result).toHaveValue(/^[0-9A-F-]{36}$/);
      // Double check no lowercase
      const value = await result.inputValue();
      expect(value).not.toMatch(/[a-z]/);
  });

  test('copy to clipboard', async ({ page, context }) => {
     await context.grantPermissions(['clipboard-write', 'clipboard-read']);

     await page.getByRole('button', { name: 'Copy', exact: true }).click();

     await expect(page.getByRole('button', { name: 'Copied' })).toBeVisible();
  });
});
