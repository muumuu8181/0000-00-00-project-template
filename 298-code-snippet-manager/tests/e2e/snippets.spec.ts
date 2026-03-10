import { test, expect } from '@playwright/test';

test.describe('Snippet Manager', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should create a new snippet', async ({ page }) => {
    const timestamp = Date.now();
    const title = `Test Snippet ${timestamp}`;
    const language = `lang-${timestamp}`;

    await page.getByRole('link', { name: 'New' }).click();
    await page.getByLabel('Title').fill(title);
    await page.getByLabel('Language').fill(language);
    await page.getByLabel('Tags').fill('test, e2e');
    await page.getByLabel('Description').fill('This is a test snippet description');
    await page.getByLabel('Code').fill('console.log("Hello World");');
    await page.getByRole('button', { name: 'Create Snippet' }).click();

    await expect(page).toHaveURL('/');

    const card = page.locator('.rounded-lg', { hasText: title });
    await expect(card).toBeVisible();
    await expect(card.getByText(language, { exact: true })).toBeVisible();
  });

  test('should search for a snippet', async ({ page }) => {
    const uniqueTitle = `Unique Search ${Date.now()}`;
    await page.getByRole('link', { name: 'New' }).click();
    await page.getByLabel('Title').fill(uniqueTitle);
    await page.getByLabel('Language').fill('text');
    await page.getByLabel('Code').fill('search me');
    await page.getByRole('button', { name: 'Create Snippet' }).click();

    await page.getByPlaceholder('Search snippets').fill(uniqueTitle);
    const card = page.locator('.rounded-lg', { hasText: uniqueTitle });
    await expect(card).toBeVisible();

    await page.getByPlaceholder('Search snippets').fill('NonExistentSnippet12345');
    await expect(card).not.toBeVisible();
  });

  test('should update a snippet', async ({ page }) => {
    const title = `Update Test ${Date.now()}`;
    await page.getByRole('link', { name: 'New' }).click();
    await page.getByLabel('Title').fill(title);
    await page.getByLabel('Language').fill('python');
    await page.getByLabel('Code').fill('print("hello")');
    await page.getByRole('button', { name: 'Create Snippet' }).click();

    // Find the card and click edit
    const card = page.locator('.rounded-lg', { hasText: title });
    await card.locator('a[href*="/edit"]').click();

    const newTitle = `${title} Updated`;
    await page.getByLabel('Title').fill(newTitle);
    await page.getByRole('button', { name: 'Update Snippet' }).click();

    await expect(page).toHaveURL('/');
    await expect(page.locator('h3', { hasText: newTitle })).toBeVisible();
  });

  test('should delete a snippet', async ({ page }) => {
    const title = `Delete Test ${Date.now()}`;
    await page.getByRole('link', { name: 'New' }).click();
    await page.getByLabel('Title').fill(title);
    await page.getByLabel('Language').fill('go');
    await page.getByLabel('Code').fill('fmt.Println("bye")');
    await page.getByRole('button', { name: 'Create Snippet' }).click();

    const card = page.locator('.rounded-lg', { hasText: title });
    await card.locator('button:has(.text-red-500)').click();

    await expect(card).not.toBeVisible();
  });
});
