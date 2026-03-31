const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  try {
      await page.goto('http://localhost:3000/');

      // Wait for app to load
      await page.waitForSelector('text=Timeline', { timeout: 10000 });

      // Create a post
      await page.fill('textarea', 'Hello World from Playwright!');
      await page.click('text=Post');

      // Wait for post to appear
      await page.waitForSelector('text=Hello World from Playwright!', { timeout: 5000 });

      // Like the post
      // Note: The button text is '🤍 0' initially
      const likeBtn = await page.locator('button', { hasText: '🤍 0' }).first();
      if (await likeBtn.isVisible()) {
        await likeBtn.click();
        // Verify like count increases
        await page.waitForSelector('button:has-text("❤️ 1")', { timeout: 5000 });
      } else {
        console.log('Like button not found or already liked');
      }

      // Take screenshot
      await page.screenshot({ path: 'verification/sns_screenshot.png' });
      console.log('Screenshot taken');
  } catch (e) {
      console.error(e);
      await page.screenshot({ path: 'verification/error_screenshot.png' });
  } finally {
      await browser.close();
  }
})();
