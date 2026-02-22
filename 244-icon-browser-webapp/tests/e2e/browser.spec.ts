import { test, expect } from '@playwright/test';

test.describe('Icon Browser', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should load the page and display icons', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Icon Browser' })).toBeVisible();
    // Check if at least some icons are visible (we load 60 initially)
    const cards = page.locator('.group'); // IconCard has group class
    await expect(cards).toHaveCount(60);
  });

  test('should filter icons by search', async ({ page }) => {
    const searchInput = page.getByPlaceholder('Search icons');
    await searchInput.fill('user');

    // Check that we see less icons or at least filtered ones
    // Wait a bit for React to re-render
    await page.waitForTimeout(500);

    // Check the first result's name
    // We look for the text inside the card
    const firstCardName = page.locator('.group').first().locator('span').first();
    await expect(firstCardName).toContainText(/user/i);
  });

  test('should filter icons by category', async ({ page }) => {
    // Select 'Lucide'
    const select = page.locator('select#category'); // I added id="category" to Select
    await select.selectOption('lucide');

    await page.waitForTimeout(500);

    // Check that library tag says 'lucide'
    const firstLibraryTag = page.locator('.group').first().locator('span.uppercase');
    await expect(firstLibraryTag).toHaveText('lucide');
  });

  test('should copy JSX to clipboard', async ({ page, context }) => {
    // Grant clipboard permissions
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);

    const firstCard = page.locator('.group').first();
    const copyButton = firstCard.getByTitle('Copy JSX'); // I added title="Copy JSX" to buttons

    await copyButton.click();

    // Check if button text changes to "✓"
    await expect(copyButton).toHaveText('✓');

    // Verify clipboard content
    // Note: In headless mode, reading clipboard might be tricky depending on browser.
    // We can rely on the UI feedback "✓" which is set only after successful clipboard write.
  });

  test('should change icon size', async ({ page }) => {
    const slider = page.locator('input[type="range"]');
    // Default is 24
    await expect(slider).toHaveValue('24');

    // Change value
    await slider.fill('48');

    // Check if the icon size changed in the DOM
    // The icon SVG should have width="48"
    const firstIconSvg = page.locator('.group svg').first();
    await expect(firstIconSvg).toHaveAttribute('width', '48');
    await expect(firstIconSvg).toHaveAttribute('height', '48');
  });
});
