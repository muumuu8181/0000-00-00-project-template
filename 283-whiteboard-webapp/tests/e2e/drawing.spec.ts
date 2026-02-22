import { test, expect } from "@playwright/test";

test.describe("Whiteboard App", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    // Wait for canvas to be present (client-side rendered)
    await page.locator("canvas").waitFor();
  });

  test("should allow tool selection", async ({ page }) => {
    // Pen selected by default
    const penBtn = page.getByTitle("Pen");
    await expect(penBtn).toBeVisible();

    // Click Rectangle tool
    await page.getByTitle("Rectangle").click();

    // Click Note tool
    await page.getByTitle("Note").click();
  });

  test("should draw a rectangle and verify undo/redo", async ({ page }) => {
    // Initial state: Undo disabled
    const undoBtn = page.getByTitle("Undo");
    const redoBtn = page.getByTitle("Redo");

    await expect(undoBtn).toBeDisabled();
    await expect(redoBtn).toBeDisabled();

    // Select Rectangle
    await page.getByTitle("Rectangle").click();

    // Draw on canvas (avoid toolbar at top ~60px)
    await page.mouse.move(200, 200);
    await page.mouse.down();
    await page.mouse.move(400, 400);
    await page.mouse.up();

    // Now Undo should be enabled
    await expect(undoBtn).toBeEnabled();

    // Click Undo
    await undoBtn.click();

    // Now Undo should be disabled again (back to initial state)
    await expect(undoBtn).toBeDisabled();
    // Redo should be enabled
    await expect(redoBtn).toBeEnabled();

    // Click Redo
    await redoBtn.click();

    // Undo enabled again
    await expect(undoBtn).toBeEnabled();
  });

  test("should add a sticky note and export image", async ({ page }) => {
    // Add Note (click)
    await page.getByTitle("Note").click();
    // Click on canvas to place note
    await page.mouse.click(500, 200);

    // Verify Undo stack has 1 item
    const undoBtn = page.getByTitle("Undo");
    await expect(undoBtn).toBeEnabled();

    // Test Export
    // Need to handle download event
    const downloadPromise = page.waitForEvent("download");
    await page.getByTitle("Export PNG").click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe("whiteboard.png");
  });
});
