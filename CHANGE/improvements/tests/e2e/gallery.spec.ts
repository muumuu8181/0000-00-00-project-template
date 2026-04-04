import { test, expect } from '@playwright/test';

test.describe('Advanced Image Gallery', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to the gallery page
    await page.goto('http://localhost:3000/CREATE/web/app/gallery.html');
  });

  test('should load the gallery with images', async ({ page }) => {
    // Check title
    await expect(page).toHaveTitle(/Advanced Image Gallery/);

    // Check header
    await expect(page.locator('header h1')).toHaveText('Advanced Image Gallery');

    // Check search bar
    await expect(page.locator('.search-input')).toBeVisible();

    // Check grid container
    const grid = page.locator('.gallery-app main > div'); // Should be the grid div
    await expect(grid).toBeVisible();

    // Check if images are rendered (at least some)
    const images = page.locator('.image-card');
    await expect(images.first()).toBeVisible();

    // Check initial count (mock data generates 100, but virtual scroll renders less)
    const count = await images.count();
    expect(count).toBeGreaterThan(0);
  });

  test('should filter images by search term', async ({ page }) => {
    const searchInput = page.locator('.search-input');
    await searchInput.fill('Image 1'); // Should match Image 1, Image 10, etc.

    // Wait for filter to apply
    await page.waitForTimeout(500);

    const images = page.locator('.image-card h3');
    // Verify first visible image title contains "Image 1"
    if (await images.count() > 0) {
      const firstTitle = await images.first().innerText();
      expect(firstTitle).toContain('Image 1');
    }
  });

  test('should open slideshow on image click', async ({ page }) => {
    const firstImage = page.locator('.image-card').first();
    await firstImage.click();

    // Check slideshow overlay
    const overlay = page.locator('.slideshow-overlay');
    await expect(overlay).toBeVisible();

    // Check image in slideshow
    const slideImg = overlay.locator('img');
    await expect(slideImg).toBeVisible();

    // Close slideshow
    await overlay.locator('.close-btn').click();
    await expect(overlay).not.toBeVisible();
  });

  test('should open upload modal', async ({ page }) => {
    const uploadBtn = page.locator('.upload-btn');
    await uploadBtn.click();

    // Check modal
    const modal = page.locator('.modal-content');
    await expect(modal).toBeVisible();
    await expect(modal.locator('h2')).toHaveText('Upload Image');

    // Close modal
    await page.locator('.modal-actions button[type="button"]').click(); // Cancel button
    await expect(modal).not.toBeVisible();
  });
});