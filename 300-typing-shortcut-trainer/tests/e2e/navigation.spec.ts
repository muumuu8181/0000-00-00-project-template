import { test, expect } from '@playwright/test';

test.describe('Navigation and Flashcards', () => {
  test('should navigate to flashcards and flip card', async ({ page }) => {
    await page.goto('/');

    // Check title
    await expect(page.getByText('Master Your Keys')).toBeVisible();

    // Select VS Code Default (default selection)
    // Click Flashcards button
    await page.getByText('Flashcards').click();

    // Verify we are on trainer page
    await expect(page).toHaveURL(/.*mode=flashcards/);
    await expect(page.getByText('VS Code Default - Flashcards')).toBeVisible();

    // Check first card content (Action side)
    await expect(page.getByText('Action')).toBeVisible();
    await expect(page.getByText('Command Palette')).toBeVisible();

    // Flip card
    await page.locator('.perspective-1000, .cursor-pointer').first().click();

    // Check answer side (Keys side)
    await expect(page.getByText('Shortcut Keys')).toBeVisible();
    await expect(page.getByText('Ctrl+Shift+P')).toBeVisible();

    // Next card
    await page.getByRole('button', { name: 'Next' }).click();
    await expect(page.getByText('Quick Open')).toBeVisible();

    // Back to dashboard
    await page.getByText('Back to Dashboard').click();
    await expect(page).toHaveURL('/');
  });
});
