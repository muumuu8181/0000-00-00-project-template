const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();

    console.log('Navigating to http://localhost:3000');
    await page.goto('http://localhost:3000');

    console.log('Filling text...');
    await page.getByPlaceholder('Paste original text here...').fill('function add(a, b) {\n  return a + b;\n}');
    await page.getByPlaceholder('Paste modified text here...').fill('function add(a, b) {\n  return a - b;\n}');

    // Wait for debounce and rendering
    await page.waitForTimeout(2000);

    // Take screenshot
    console.log('Taking screenshot...');
    await page.screenshot({ path: 'verification.png', fullPage: true });

    console.log('Screenshot saved to verification.png');
  } catch (e) {
    console.error('Error:', e);
  } finally {
    await browser.close();
  }
})();
