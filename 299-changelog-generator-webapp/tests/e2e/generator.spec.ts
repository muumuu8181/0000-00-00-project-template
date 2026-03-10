import { test, expect } from '@playwright/test';

test.describe('Changelog Generator', () => {
  test('has title', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Changelog Generator/);
  });

  test('generates changelog from commits', async ({ page }) => {
    await page.goto('/');

    const commits = `feat(auth): add login page
fix(api): handle 404 errors
chore: update dependencies`;

    const input = page.getByLabel('Commit Input');
    await input.fill(commits);

    // Ensure value is set before clicking (Webkit sensitivity)
    await expect(input).toHaveValue(commits);

    await page.getByRole('button', { name: 'Generate Changelog' }).click();

    // Wait for generation to finish
    await expect(page.getByText('Generating...')).toBeHidden();

    // Wait for preview sections
    await expect(page.getByRole('heading', { name: 'Added' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Fixed' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Changed' })).toBeVisible();

    // Scope to preview to avoid matching input
    const previewSection = page.locator('section').filter({ hasText: 'Preview' });
    await expect(previewSection.locator('textarea', { hasText: '**auth:** add login page' })).toBeVisible();
    await expect(previewSection.locator('textarea', { hasText: '**api:** handle 404 errors' })).toBeVisible();
  });

  test('can edit changelog items', async ({ page }) => {
    await page.goto('/');
    const commits = `feat: new feature`;
    await page.getByLabel('Commit Input').fill(commits);
    await page.getByRole('button', { name: 'Generate Changelog' }).click();

    await expect(page.getByText('Generating...')).toBeHidden();

    // Locate the textarea containing the text in the preview section
    const previewSection = page.locator('section').filter({ hasText: 'Preview' });
    const textarea = previewSection.locator('textarea', { hasText: 'new feature' });
    await expect(textarea).toBeVisible();

    // Edit item
    await textarea.fill('updated feature description');

    // Check if value updated
    await expect(previewSection.locator('textarea', { hasText: 'updated feature description' })).toBeVisible();

    // Take screenshot for verification
    await page.screenshot({ path: 'playwright-report/screenshot-generated.png' });
  });

  test('shows copy and download buttons after generation', async ({ page }) => {
    await page.goto('/');
    const commits = `feat: test`;
    await page.getByLabel('Commit Input').fill(commits);
    await page.getByRole('button', { name: 'Generate Changelog' }).click();

    await expect(page.getByText('Generating...')).toBeHidden();

    await expect(page.getByRole('button', { name: 'Copy Markdown' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Download' })).toBeVisible();
  });
});
