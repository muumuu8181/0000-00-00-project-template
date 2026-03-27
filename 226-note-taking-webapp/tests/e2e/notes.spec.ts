import { test, expect } from '@playwright/test';

test.describe('Note Taking App', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should create a new note', async ({ page }) => {
    await page.click('text=+ New Note');
    await expect(page).toHaveURL(/notes\/[a-zA-Z0-9]+/);
    await page.fill('input[placeholder="Untitled Note"]', 'My New Note');

    // Wait for editor to load
    await page.waitForSelector('.w-md-editor-text-input');
    await page.locator('.w-md-editor-text-input').fill('This is the content of my new note.');

    // Wait for debounce (1s) to save
    await page.waitForTimeout(1500);

    // Go back to home
    await page.click('text=Notes App');
    await expect(page.locator('h3', { hasText: 'My New Note' })).toBeVisible();
    await expect(page.locator('text=This is the content').first()).toBeVisible();
  });

  test('should search for a note', async ({ page }) => {
    // Create a unique note first
    await page.click('text=+ New Note');
    const uniqueTitle = `SearchMe-${Date.now()}`;
    await page.fill('input[placeholder="Untitled Note"]', uniqueTitle);
    await page.waitForSelector('.w-md-editor-text-input');
    await page.locator('.w-md-editor-text-input').fill('Content');

    // Wait for save
    await page.waitForTimeout(1500);

    await page.click('text=Notes App');

    await page.fill('input[placeholder="Search notes..."]', uniqueTitle);
    await page.keyboard.press('Enter');

    await expect(page.locator(`text=${uniqueTitle}`)).toBeVisible();
  });

  test('should pin a note', async ({ page }) => {
     await page.click('text=+ New Note');
     await page.fill('input[placeholder="Untitled Note"]', 'Pinned Note');

     // Wait for title save
     await page.waitForTimeout(1500);

     await page.click('text=Pin'); // Button text changes to 'Pinned'
     await expect(page.locator('button', { hasText: 'Pinned' })).toBeVisible();

     // Navigate to home and reload to ensure fresh data
     await page.goto('/');

     // Find the card that contains "Pinned Note" and check if it has the pin icon
     const card = page.locator('a', { has: page.locator('text=Pinned Note') }).first();
     await expect(card.locator('text=📌')).toBeVisible();
  });

  test('should delete a note', async ({ page }) => {
      await page.click('text=+ New Note');
      await page.fill('input[placeholder="Untitled Note"]', 'Delete Me');

      // Wait for title save
      await page.waitForTimeout(1500);

      page.on('dialog', dialog => dialog.accept());
      await page.click('text=Delete');

      await expect(page).toHaveURL('http://localhost:3000/');
      await expect(page.locator('text=Delete Me')).not.toBeVisible();
  });

  test('should create a notebook', async ({ page }) => {
      const notebookName = `Notebook-${Date.now()}`;
      await page.fill('input[placeholder="+ New Notebook"]', notebookName);
      await page.keyboard.press('Enter');

      await expect(page.locator(`text=# ${notebookName}`)).toBeVisible();
  });

  test('should add a tag to a note and filter', async ({ page }) => {
      await page.click('text=+ New Note');
      await page.fill('input[placeholder="Untitled Note"]', 'Tagged Note');

      const tagInput = page.locator('input[placeholder="tag1, tag2 (comma separated)"]');
      await tagInput.fill('important-tag');
      await tagInput.press('Enter');

      // Wait for debounce/save
      await page.waitForTimeout(1500);

      // Go home
      await page.click('text=Notes App');

      // Create a non-tagged note
      await page.click('text=+ New Note');
      await page.fill('input[placeholder="Untitled Note"]', 'No Tag Note');

      // Wait for debounce/save
      await page.waitForTimeout(1500);

      await page.click('text=Notes App');

      // Check tag is in sidebar
      await expect(page.locator('aside').locator('text=# important-tag')).toBeVisible();

      // Filter by tag
      await page.click('text=# important-tag');

      // 'Tagged Note' should be visible
      await expect(page.locator('h3', { hasText: 'Tagged Note' })).toBeVisible();

      // 'No Tag Note' should NOT be visible
      await expect(page.locator('h3', { hasText: 'No Tag Note' })).not.toBeVisible();
  });
});
