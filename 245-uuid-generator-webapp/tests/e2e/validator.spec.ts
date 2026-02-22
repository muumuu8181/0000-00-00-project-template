import { test, expect } from '@playwright/test';

test.describe('Validator', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.getByRole('tab', { name: 'Validate & Inspect' }).click();
  });

  test('validates UUID v4', async ({ page }) => {
    const uuid = 'f47ac10b-58cc-4372-a567-0e02b2c3d479';
    await page.getByLabel('ID to Validate').fill(uuid);

    await expect(page.getByText('Valid Format')).toBeVisible();
    await expect(page.getByText('Type: UUID v4')).toBeVisible();
  });

  test('validates and inspects UUID v1', async ({ page }) => {
    const uuid = '21f7f8de-8051-11e6-b70d-3d44747c365e';
    await page.getByLabel('ID to Validate').fill(uuid);

    await expect(page.getByText('Valid Format')).toBeVisible();
    await expect(page.getByText('Type: UUID v1')).toBeVisible();
    await expect(page.getByText('Timestamp:')).toBeVisible();
  });

  test('shows invalid for bad input', async ({ page }) => {
    await page.getByLabel('ID to Validate').fill('not-a-uuid');
    await expect(page.getByText('Invalid Format')).toBeVisible();
  });
});
