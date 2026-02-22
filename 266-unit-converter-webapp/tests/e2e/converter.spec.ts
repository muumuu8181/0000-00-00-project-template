import { test, expect } from '@playwright/test';

test.describe('Unit Converter', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('has title', async ({ page }) => {
    await expect(page).toHaveTitle(/Unit Converter/);
    await expect(page.getByRole('heading', { name: 'Unit Converter', level: 1 })).toBeVisible();
  });

  test('converts length (meter to centimeter)', async ({ page }) => {
    // Wait for the select to be populated
    await expect(page.locator('select').first()).toHaveValue('meter');

    // Change To unit to centimeter
    await page.locator('select').nth(1).selectOption('centimeter');

    // Input 1 -> Expect 100
    await page.locator('input').first().fill('1');
    await expect(page.locator('input').nth(1)).toHaveValue('100');

    // Input 2 -> Expect 200
    await page.locator('input').first().fill('2');
    await expect(page.locator('input').nth(1)).toHaveValue('200');
  });

  test('switches category and converts', async ({ page }) => {
    // Click Weight category
    await page.getByRole('button', { name: 'Weight' }).click();

    // Default units for Weight: gram -> kilogram
    await expect(page.locator('select').first()).toHaveValue('gram');
    await expect(page.locator('select').nth(1)).toHaveValue('kilogram');

    // Input 1000 gram -> 1 kilogram
    await page.locator('input').first().fill('1000');
    await expect(page.locator('input').nth(1)).toHaveValue('1');
  });

  test('saves to history', async ({ page }) => {
    // 1 meter -> kilometer (default to: kilometer)
    await page.locator('select').nth(1).selectOption('kilometer');
    await page.locator('input').first().fill('1000');

    // Expect 1 km
    await expect(page.locator('input').nth(1)).toHaveValue('1');

    // Click Save to History
    await page.getByRole('button', { name: 'Save to History' }).click();

    // Check if history item appears
    // The history item format: "1000 meter -> 1 kilometer" (using unicode arrow)
    await expect(page.getByText('1000 meter → 1 kilometer')).toBeVisible();
  });

  test('displays formula', async ({ page }) => {
    // 1 meter = 0.001 kilometer
    await page.locator('select').nth(1).selectOption('kilometer');
    await page.locator('input').first().fill('1');

    await expect(page.getByText('Formula: 1 meter ≈ 0.001 kilometer')).toBeVisible();
  });
});
