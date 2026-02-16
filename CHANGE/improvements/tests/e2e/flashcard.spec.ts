import { test, expect } from '@playwright/test';

test.describe('Flashcard App E2E', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should load the app and render React components', async ({ page }) => {
    // Check title (from HTML)
    await expect(page).toHaveTitle('FlashCard App');

    // Check React content (from Layout.tsx)
    await expect(page.locator('h1', { hasText: 'FlashCard' })).toBeVisible();

    // Check initial view (DeckList)
    await expect(page.locator('h2', { hasText: 'マイデッキ' })).toBeVisible();
  });
});
