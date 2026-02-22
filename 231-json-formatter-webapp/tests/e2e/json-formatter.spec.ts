import { test, expect } from '@playwright/test';

test.describe('JSON Formatter', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should format valid JSON', async ({ page }) => {
    const editor = page.locator('.monaco-editor').first();
    await expect(editor).toBeVisible();

    await editor.click();
    // Use insertText to avoid auto-closing brace issues with Monaco
    await page.keyboard.insertText('{"a":1,"b":2}');

    // Initial check: should be 1 line
    await expect(page.locator('.view-line')).toBeVisible();

    // Click Format in toolbar
    await page.getByTestId('toolbar').getByRole('button', { name: 'Format', exact: true }).click();

    // Verify content changed to multiple lines
    await expect(async () => {
      const lineCount = await page.locator('.view-line').count();
      expect(lineCount).toBeGreaterThan(1);
    }).toPass();
  });

  test('should show error for invalid JSON', async ({ page }) => {
    const editor = page.locator('.monaco-editor').first();
    await expect(editor).toBeVisible();

    await editor.click();
    await page.keyboard.insertText('{invalid');

    // Click Format in toolbar
    await page.getByTestId('toolbar').getByRole('button', { name: 'Format', exact: true }).click();

    // Check for error message
    await expect(page.getByText('Invalid JSON')).toBeVisible();
  });

  test('should validate JSON against Schema', async ({ page }) => {
    // Switch to Validate mode
    await page.getByTestId('header').getByRole('button', { name: 'Validate' }).click();

    const validateBtn = page.getByTestId('toolbar').getByRole('button', { name: 'Validate', exact: true });
    await expect(validateBtn).toBeVisible();

    const editors = page.locator('.monaco-editor');

    // Input JSON
    await editors.nth(0).click();
    await page.keyboard.insertText('{"age": 25}');

    // Input Schema
    await editors.nth(1).click();
    await page.keyboard.insertText('{"type":"object","properties":{"age":{"type":"number"}}}');

    // Click Validate
    await validateBtn.click();

    // Expect success
    await expect(page.getByText('Valid JSON')).toBeVisible();
  });

  test('should detect schema violation', async ({ page }) => {
    // Switch to Validate mode
    await page.getByTestId('header').getByRole('button', { name: 'Validate' }).click();

    const editors = page.locator('.monaco-editor');

    // Input JSON
    await editors.nth(0).click();
    await page.keyboard.insertText('{"age": "twenty"}');

    // Input Schema
    await editors.nth(1).click();
    await page.keyboard.insertText('{"type":"object","properties":{"age":{"type":"number"}}}');

    // Click Validate
    await page.getByTestId('toolbar').getByRole('button', { name: 'Validate', exact: true }).click();

    // Expect error
    await expect(page.getByText('Invalid JSON')).toBeVisible();
    await expect(page.locator('ul > li')).toContainText('number');
  });

  test('should display diff view', async ({ page }) => {
    await page.getByTestId('header').getByRole('button', { name: 'Diff' }).click();

    await expect(page.getByText('Original', { exact: true })).toBeVisible();
    await expect(page.getByText('Modified', { exact: true })).toBeVisible();
    await expect(page.getByText('Diff Result', { exact: true })).toBeVisible();

    const editors = page.locator('.monaco-editor');
    await expect(editors.first()).toBeVisible();
  });
});
