import { test, expect } from '@playwright/test';

test.describe('Whiteboard App', () => {
  test('should render whiteboard and toolbar', async ({ page }) => {
    await page.goto('/');

    // Check if toolbar exists
    await expect(page.locator('.toolbar')).toBeVisible();

    // Check if canvas exists. Fabric.js creates a wrapper .canvas-container and two canvases (lower and upper)
    await expect(page.locator('.canvas-container')).toBeVisible();
    await expect(page.locator('canvas.upper-canvas')).toBeVisible();
  });

  test('should allow selecting tools', async ({ page }) => {
    await page.goto('/');

    // Click pencil tool
    await page.click('text=✏️ Draw');
    // Check if active
    await expect(page.locator('button:has-text("✏️ Draw")')).toHaveClass(/active/);

    // Click rect tool
    await page.click('text=🟦 Rectangle');
    await expect(page.locator('button:has-text("🟦 Rectangle")')).toHaveClass(/active/);
  });

  test('should simulate drawing', async ({ page }) => {
    await page.goto('/');
    await page.click('text=✏️ Draw');

    const canvas = page.locator('canvas.upper-canvas');
    const box = await canvas.boundingBox();
    if (box) {
        await page.mouse.move(box.x + 100, box.y + 100);
        await page.mouse.down();
        await page.mouse.move(box.x + 200, box.y + 200);
        await page.mouse.up();
    }

    // Take screenshot
    await page.screenshot({ path: 'CHANGE/improvements/tests/e2e/drawing-test.png' });
  });

  test('should sync between two clients', async ({ browser }) => {
    // This test requires the WS server to be running
    const context1 = await browser.newContext();
    const context2 = await browser.newContext();
    const page1 = await context1.newPage();
    const page2 = await context2.newPage();

    await page1.goto('http://localhost:3000/');
    await page2.goto('http://localhost:3000/');

    // Create a rectangle on page 1
    await page1.click('text=🟦 Rectangle');
    const canvas1 = page1.locator('canvas.upper-canvas');
    const box1 = await canvas1.boundingBox();
    if (box1) {
        // Click to place rect
        await page1.mouse.move(box1.x + 300, box1.y + 300);
        await page1.mouse.down();
        await page1.mouse.up();
    }

    // Wait for sync
    await page2.waitForTimeout(2000);

    // Take screenshots
    await page1.screenshot({ path: 'CHANGE/improvements/tests/e2e/sync-page1.png' });
    await page2.screenshot({ path: 'CHANGE/improvements/tests/e2e/sync-page2.png' });

    await context1.close();
    await context2.close();
  });
});
