import { test, expect } from '@playwright/test';

test.describe('Knowledge Base E2E', () => {
  test('should create, view, edit, and check history of an article', async ({ page }) => {
    // 1. Create Article
    await page.goto('/articles/new');

    const title = `E2E Test Article ${Date.now()}`;
    const content = '# Hello World\nThis is a test article.';

    await page.fill('input[name="title"]', title);
    await page.fill('input[name="category"]', 'Testing');
    await page.fill('input[name="tags"]', 'e2e, playwright');
    await page.fill('textarea[name="content"]', content);

    await page.click('button[type="submit"]');

    // Wait for redirect
    await page.waitForURL(/\/articles\/.+/);

    // Verify View Page
    await expect(page.getByTestId('article-title')).toHaveText(title);
    await expect(page.locator('.prose')).toContainText('Hello World');

    // 2. Edit Article
    await page.click('text=Edit Article');
    await page.waitForURL(/\/edit/);

    const newTitle = title + ' (Edited)';
    await page.fill('input[name="title"]', newTitle);
    await page.click('button[type="submit"]');

    // Wait for redirect back to view
    await page.waitForURL(/\/articles\/.+/);
    await expect(page.getByTestId('article-title')).toHaveText(newTitle);

    // 3. Check History
    await page.click('text=View History');
    await page.waitForURL(/\/history/);

    // Should see at least one history entry (the original version)
    await expect(page.locator('text=Version from').first()).toBeVisible();
    await expect(page.locator('text=Title: ' + title)).toBeVisible(); // The old title
  });

  test('should search for articles', async ({ page }) => {
    // Seed an article first (or assume one exists/create one quickly)
    // For isolation, let's create one.
    await page.goto('/articles/new');
    const uniqueTerm = `SearchableTerm${Date.now()}`;
    await page.fill('input[name="title"]', `Article with ${uniqueTerm}`);
    await page.fill('input[name="category"]', 'Search');
    await page.fill('textarea[name="content"]', 'Content here');
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/articles\/.+/);

    // Go to home
    await page.goto('/');

    // Search
    const searchInput = page.locator('input[placeholder="Search articles..."]');
    await searchInput.fill(uniqueTerm);

    // Wait for debounce and URL update
    await page.waitForURL((url) => url.searchParams.get('query') === uniqueTerm);

    // Verify result appears
    await expect(page.locator('text=' + uniqueTerm)).toBeVisible();

    // Clear search
    await searchInput.fill('');
    await page.waitForURL((url) => !url.searchParams.has('query'));
  });
});
