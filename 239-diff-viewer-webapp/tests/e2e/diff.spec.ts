import { test, expect } from '@playwright/test';

test.describe('Diff Viewer E2E', () => {
  test('should display diff when text is entered', async ({ page }) => {
    await page.goto('/');

    const originalInput = page.getByPlaceholder('Paste original text here...');
    const modifiedInput = page.getByPlaceholder('Paste modified text here...');

    await originalInput.fill('line 1\nline 2');
    await modifiedInput.fill('line 1\nline 2 modified');

    // Wait for debounce and rendering
    await page.waitForTimeout(1000);

    // Check for diff output
    // The diff viewer should show "line 2 modified" as added (green)
    // and "line 2" as removed (red).

    // We look for text content.
    // Use a more specific locator to avoid matching the input textarea
    const diffViewer = page.locator('.bg-\\[\\#1e1e1e\\]');
    await expect(diffViewer.getByText('line 2 modified')).toBeVisible();
  });

  test('should update URL with query params', async ({ page }) => {
    await page.goto('/');

    await page.getByPlaceholder('Paste original text here...').fill('test original');
    await page.waitForTimeout(1000);

    // URL encoding might vary, checking for "test" and "original"
    const url = page.url();
    expect(url).toContain('original=test');
  });

  test('should toggle view mode', async ({ page }) => {
    await page.goto('/');

    // Click on Unified button
    await page.getByRole('button', { name: 'Unified' }).click();

    // Check if view mode changed in URL
    await page.waitForTimeout(1000);
    expect(page.url()).toContain('view=unified');
  });
});
