import { test, expect } from '@playwright/test';

test('book lifecycle: add, edit, filter, delete', async ({ page }) => {
  const uniqueTitle = `Test Book ${Date.now()}`;

  // 1. Navigate to home
  await page.goto('/');

  // 2. Add Book
  await page.getByRole('link', { name: 'Add Book' }).click();
  await expect(page).toHaveURL('/add');

  await page.getByLabel('Title').fill(uniqueTitle);
  await page.getByLabel('Author').fill('Automated Author');
  await page.getByLabel('Genre').fill('E2E Testing');
  await page.getByLabel('Rating (0-5)').fill('5');
  await page.getByLabel('Status').selectOption('WANT_TO_READ');

  await page.getByRole('button', { name: 'Save Book' }).click();

  // 3. Verify Book Added
  await expect(page).toHaveURL('/');

  // Find the specific card for this book
  const bookCard = page.locator('div.border', { hasText: uniqueTitle }).first();
  await expect(bookCard).toBeVisible();
  await expect(bookCard.getByText('Automated Author')).toBeVisible();

  // 4. Filter (Search)
  const searchInput = page.getByPlaceholder('Search books...');
  await searchInput.fill(uniqueTitle);
  await page.waitForTimeout(500);

  // Verify only our book is visible (or at least it is visible)
  await expect(bookCard).toBeVisible();

  // 5. Edit Book
  // Click Edit within the specific card
  await bookCard.getByRole('link', { name: 'Edit' }).click();

  // Check URL
  await expect(page).toHaveURL(/\/edit\/\d+/);

  // Update status and pages
  await page.getByLabel('Status').selectOption('READING');
  await page.getByLabel('Total Pages').fill('500');
  await page.getByLabel('Rating (0-5)').fill('4');

  await page.getByRole('button', { name: 'Save Book' }).click();

  // 6. Verify Update
  await expect(page).toHaveURL('/');
  // Search again to ensure we find the specific card
  await searchInput.fill(uniqueTitle);
  await page.waitForTimeout(500);

  // Re-acquire the card as the DOM might have refreshed
  const updatedCard = page.locator('div.border', { hasText: uniqueTitle }).first();

  // Status badge text is uppercase in the UI ("READING"), while options are Title Case ("Reading")
  await expect(updatedCard.getByText('READING', { exact: true })).toBeVisible();

  // 7. Delete Book
  page.on('dialog', dialog => dialog.accept());
  await updatedCard.getByRole('button', { name: 'Delete' }).click();

  // 8. Verify Deletion
  await expect(updatedCard).not.toBeVisible();
});
