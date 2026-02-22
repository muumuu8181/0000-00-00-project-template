import { test, expect } from '@playwright/test';

test.describe('Meeting Flow', () => {
  test('should create a meeting, add notes, and manage action items', async ({ page }) => {
    // 1. Create a meeting
    await page.goto('/');

    // Fill out the create meeting form
    const title = 'E2E Test Meeting ' + Date.now();
    await page.fill('input[name="title"]', title);
    // Date input defaults to today, which is fine
    await page.click('button:has-text("Create Meeting")');

    // 2. Verify redirect and title
    await expect(page).toHaveURL(/\/meetings\/\d+/);
    await expect(page.locator('h1')).toHaveText(title);

    // 3. Add a note
    const noteContent = 'This is a test note created by Playwright.';
    await page.fill('textarea[name="content"]', noteContent);
    await page.click('button:has-text("Add Note")');

    // Verify note appears
    await expect(page.locator('text=' + noteContent)).toBeVisible();

    // 4. Add action item
    const taskName = 'Critical Action Item';
    const ownerName = 'QA Team';

    await page.fill('input[name="task"]', taskName);
    await page.fill('input[name="owner"]', ownerName);
    await page.click('button:has-text("Add Action Item")');

    // Verify action item appears
    await expect(page.locator(`text=${taskName}`)).toBeVisible();
    await expect(page.locator(`text=${ownerName}`)).toBeVisible();

    // 5. Toggle action item
    // Find the checkbox associated with the task
    // The structure is list item -> div -> input[checkbox]
    // We can find the row that contains the text, then find the checkbox within it
    const row = page.locator('li', { hasText: taskName });
    const checkbox = row.locator('input[type="checkbox"]');

    await checkbox.check();

    // Verify completion style (line-through)
    // The text element should have line-through class
    // In ActionItemList.tsx: <div className={item.status ? "line-through text-gray-500" : ""}>
    // We wait for the class to be applied (server action round trip)
    await expect(row.locator('.line-through')).toBeVisible();
  });
});
