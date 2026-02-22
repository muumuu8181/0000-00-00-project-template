import { test, expect } from '@playwright/test';

test.describe('Custom Sets', () => {
  test('should create, edit and delete a custom set', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Custom Sets' }).first().click();

    // Create new set
    const setName = 'My Test Set';
    await page.getByPlaceholder('Set Name (e.g. My IntelliJ Shortcuts)').fill(setName);
    await page.getByRole('button', { name: 'Create' }).click();

    // Verify it appears
    await expect(page.getByText(setName)).toBeVisible();

    // Click Edit (Edit button has "Edit" text)
    await page.getByRole('button', { name: 'Edit' }).click();

    // Add shortcut
    await page.getByPlaceholder('e.g. Save File').fill('Save Test');
    await page.getByPlaceholder('e.g. Ctrl+S').fill('Ctrl+T');
    await page.getByRole('button', { name: 'Add' }).click();

    // Verify shortcut added
    await expect(page.getByText('Save Test')).toBeVisible();
    await expect(page.getByText('Ctrl+T')).toBeVisible();

    // Save set
    await page.getByRole('button', { name: 'Save Changes' }).click();
    await expect(page.getByText('Saved!')).toBeVisible();

    // Go back
    await page.getByRole('button', { name: 'Back' }).click();

    // Verify we are on custom sets page
    await expect(page.getByText('Custom Shortcut Sets')).toBeVisible();

    // Delete set
    page.on('dialog', dialog => dialog.accept());

    // Find the delete button (trash icon)
    // The button has variant="destructive", so it has bg-destructive class
    await page.locator('button.bg-destructive').click();

    // Verify it disappears
    await expect(page.getByText(setName)).not.toBeVisible();
  });
});
