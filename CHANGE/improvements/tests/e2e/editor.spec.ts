import { test, expect } from "@playwright/test";

test.describe("Collaboration Editor E2E Tests", () => {
  test("should navigate to editor from main page and load correctly", async ({
    page,
  }) => {
    // Navigate to the main app
    await page.goto("http://localhost:3000/CREATE/web/app/index.html");

    // Click the link to the editor
    // Using partial text match or specific locator
    const editorLink = page.locator('a[href="editor/index.html"]');
    await expect(editorLink).toBeVisible();
    await editorLink.click();

    // Verify URL
    await expect(page).toHaveURL(/.*editor\/index\.html/);

    // Verify Editor loads
    // Wait for the editor container to be visible
    await expect(page.locator(".editor-container")).toBeVisible({
      timeout: 10000,
    });

    // Verify specific elements
    await expect(page.locator(".status-bar")).toBeVisible();
    await expect(page.locator(".ql-editor")).toBeVisible();

    // Test interaction
    const editor = page.locator(".ql-editor");
    await editor.click();
    await page.keyboard.type("Hello World from Playwright!");
    await expect(editor).toContainText("Hello World from Playwright!");

    // Check Status Bar elements
    await expect(page.locator("text=Status:")).toBeVisible();
    await expect(page.locator(".user-input input")).toBeVisible(); // Username input
    await expect(page.locator('button:has-text("Undo")')).toBeVisible();
    await expect(page.locator('button:has-text("Redo")')).toBeVisible();
  });
});
