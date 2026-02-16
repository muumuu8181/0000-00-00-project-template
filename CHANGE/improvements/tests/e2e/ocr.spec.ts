import { test, expect } from '@playwright/test';

test.describe('OCR Tool', () => {
  test('should load the OCR tool page and display key elements', async ({ page }) => {
    // Navigate to the OCR tool entry point
    // The base URL is usually set in playwright.config.ts, but since we are accessing a specific file path
    // served by Vite from the root, we use the relative path.
    await page.goto('/CREATE/web/ocr/index.html');

    // Check for the main title
    await expect(page.locator('h1')).toHaveText('文字認識 (OCR) ツール');

    // Check for the language selector
    const languageSelect = page.locator('#language-select');
    await expect(languageSelect).toBeVisible();
    await expect(languageSelect).toHaveValue('eng');

    // Check for the dropzone
    // Note: The class name 'dropzone' is applied in ImageUploader.jsx
    const dropzone = page.locator('.dropzone');
    await expect(dropzone).toBeVisible();
    await expect(dropzone).toContainText('ここに画像またはPDFをドラッグ＆ドロップ');
  });

  test('should allow changing language', async ({ page }) => {
    await page.goto('/CREATE/web/ocr/index.html');

    const languageSelect = page.locator('#language-select');
    await languageSelect.selectOption('jpn');

    await expect(languageSelect).toHaveValue('jpn');
  });
});
