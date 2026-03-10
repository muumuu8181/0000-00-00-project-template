import { test } from '@playwright/test';

test('take screenshots', async ({ page }) => {
  await page.goto('/');
  // Wait for content to load
  await page.waitForSelector('h1');
  await page.screenshot({ path: 'screenshots/dashboard.png', fullPage: true });

  await page.goto('/trainer?mode=flashcards&setId=vscode-default');
  await page.getByText('Action').waitFor();
  await page.screenshot({ path: 'screenshots/flashcards.png', fullPage: true });

  await page.goto('/custom');
  await page.waitForSelector('h1');
  await page.screenshot({ path: 'screenshots/custom.png', fullPage: true });
});
