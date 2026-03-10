import { test, expect } from '@playwright/test';

test.describe('Text Tools Webapp', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('has correct title', async ({ page }) => {
    await expect(page).toHaveTitle(/Text Tools Webapp/);
  });

  test('performs uppercase transformation', async ({ page }) => {
    const input = 'hello world';
    const expectedOutput = 'HELLO WORLD';

    // Type into the input textarea
    await page.getByPlaceholder('Paste your text here...').fill(input);

    // Select transformation (ensure uppercase is selected)
    await page.locator('select').selectOption('uppercase');

    // Click Run button
    await page.getByRole('button', { name: 'Run' }).click();

    // Check output
    const outputTextarea = page.getByPlaceholder('Result will appear here...');
    await expect(outputTextarea).toHaveValue(expectedOutput);

    // Take screenshot
    await page.screenshot({ path: 'test-results/uppercase-test.png', fullPage: true });
  });

  test('clears input', async ({ page }) => {
    await page.getByPlaceholder('Paste your text here...').fill('some text');
    await page.getByRole('button', { name: 'Clear' }).click();
    await expect(page.getByPlaceholder('Paste your text here...')).toHaveValue('');
  });

  test('performs duplicate removal', async ({ page }) => {
    const input = 'line1\nline2\nline1';
    const expectedOutput = 'line1\nline2';

    await page.getByPlaceholder('Paste your text here...').fill(input);

    // Select "Remove Duplicates"
    await page.locator('select').selectOption('remove-duplicates');

    await page.getByRole('button', { name: 'Run' }).click();

    const outputTextarea = page.getByPlaceholder('Result will appear here...');
    await expect(outputTextarea).toHaveValue(expectedOutput);
  });

  test('extracts emails', async ({ page }) => {
      const input = 'Contact us at test@example.com or support@domain.org for help.';
      const expectedOutput = 'test@example.com\nsupport@domain.org';

      await page.getByPlaceholder('Paste your text here...').fill(input);
      await page.locator('select').selectOption('extract-emails');
      await page.getByRole('button', { name: 'Run' }).click();

      const outputTextarea = page.getByPlaceholder('Result will appear here...');
      await expect(outputTextarea).toHaveValue(expectedOutput);
  });
});
