import { test, expect } from '@playwright/test';

test('has title', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/UUID Generator Webapp/);
});

test('can switch tabs', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('tab', { name: 'Validate & Inspect' }).click();
  await expect(page.getByRole('heading', { name: 'Validator & Inspector' })).toBeVisible();

  await page.getByRole('tab', { name: 'Generate' }).click();
  // Use exact match to avoid matching "UUID Generator" in header
  await expect(page.getByRole('heading', { name: 'Generator', exact: true })).toBeVisible();
});
