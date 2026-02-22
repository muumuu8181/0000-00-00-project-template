import { test, expect } from '@playwright/test';

test.describe('Regex Tester', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should verify page title', async ({ page }) => {
    await expect(page).toHaveTitle(/Regex Tester/);
    await expect(page.locator('h1')).toContainText('Regex Tester');
  });

  test('should highlight matches', async ({ page }) => {
    await page.getByPlaceholder('regex...').fill('test');
    await page.getByPlaceholder('Enter text to test...').fill('This is a test string.');

    // Expect a mark element with 'test' text
    const mark = page.locator('mark').first();
    await expect(mark).toBeVisible();
    await expect(mark).toHaveText('test');
  });

  test('should show match info and groups', async ({ page }) => {
    await page.getByPlaceholder('regex...').fill('(\\w+)@(\\w+)\\.(\\w+)');
    await page.getByPlaceholder('Enter text to test...').fill('user@example.com');

    // Check Match Info card content
    await expect(page.getByText('Match 1: "user@example.com"')).toBeVisible();

    // Check Groups
    // The list items contain "Group X: "Y""
    await expect(page.getByText('Group 1: "user"')).toBeVisible();
    await expect(page.getByText('Group 2: "example"')).toBeVisible();
    await expect(page.getByText('Group 3: "com"')).toBeVisible();
  });

  test('should update URL on input change', async ({ page }) => {
    await page.getByPlaceholder('regex...').fill('abc');
    await page.getByPlaceholder('flags').fill('i');
    await page.getByPlaceholder('Enter text to test...').fill('ABC');

    // Check URL
    await expect(page).toHaveURL(/pattern=abc/);
    await expect(page).toHaveURL(/flags=i/);
    await expect(page).toHaveURL(/text=ABC/);
  });

  test('should load state from URL parameters', async ({ page }) => {
    // Navigate with query params
    await page.goto('/?pattern=xyz&flags=g&text=XYZ');

    // Verify inputs are populated
    await expect(page.getByPlaceholder('regex...')).toHaveValue('xyz');
    await expect(page.getByPlaceholder('flags')).toHaveValue('g');
    await expect(page.getByPlaceholder('Enter text to test...')).toHaveValue('XYZ');
  });
});
