import { test, expect } from "@playwright/test";

test("can add and delete an endpoint", async ({ page }) => {
  await page.goto("/");

  // Add new endpoint
  await page.fill('input[name="name"]', "Test Service");
  await page.fill('input[name="url"]', "https://api.test.com");
  await page.selectOption('select[name="method"]', "POST");
  await page.click('button[type="submit"]');

  // Verify it appears in the list
  await expect(page.getByText("Test Service")).toBeVisible();
  await expect(page.getByText("https://api.test.com")).toBeVisible();

  // Delete the endpoint
  // We need to handle the confirm dialog
  page.on("dialog", (dialog) => dialog.accept());

  // Find the row with "Test Service" and click the delete button
  // Note: The delete button is the first button in the actions cell, or we can look for the trash icon
  // In our implementation, the first button in the actions cell is the delete button (trash icon)
  const row = page.getByRole("row", { name: "Test Service" });
  await row.getByRole("button").first().click();

  // Verify it is gone
  await expect(page.getByText("Test Service")).not.toBeVisible();
});
