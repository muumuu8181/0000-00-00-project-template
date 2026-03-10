import { test, expect } from '@playwright/test';

test('verification screenshots', async ({ page }) => {
  // 1. Home Page
  await page.goto('/');
  await page.screenshot({ path: 'verification-home.png', fullPage: true });

  // 2. Create Snippet
  await page.getByRole('link', { name: 'New' }).click();
  await page.screenshot({ path: 'verification-new.png', fullPage: true });

  const title = `Verification Snippet ${Date.now()}`;
  await page.getByLabel('Title').fill(title);
  await page.getByLabel('Language').fill('typescript');
  await page.getByLabel('Tags').fill('verify, screenshot');
  await page.getByLabel('Code').fill('console.log("Verified!");');
  await page.getByRole('button', { name: 'Create Snippet' }).click();

  // 3. Home Page (Populated)
  await expect(page).toHaveURL('/');
  await expect(page.locator('h3', { hasText: title })).toBeVisible();
  await page.screenshot({ path: 'verification-home-populated.png', fullPage: true });

  // 4. Edit Page
  await page.locator('.rounded-lg', { hasText: title }).locator('a[href*="/edit"]').click();
  await expect(page.getByLabel('Title')).toHaveValue(title);
  await page.screenshot({ path: 'verification-edit.png', fullPage: true });
});
