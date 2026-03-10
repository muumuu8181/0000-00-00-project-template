import { test, expect } from "@playwright/test";

test("can navigate to endpoint details", async ({ page }) => {
  await page.goto("/");
  // Click on the details button for the first endpoint
  const detailsButton = page.getByRole("button", { name: "Details" }).first();
  await expect(detailsButton).toBeVisible();
  await detailsButton.click();

  // Verify we are on the details page
  // Increase timeout for dev server compilation on first route visit
  await expect(page).toHaveURL(/\/endpoints\/.+/, { timeout: 30000 });
  await expect(page.getByText("Current p50")).toBeVisible({ timeout: 30000 });
  await expect(page.getByText("Latency History")).toBeVisible();
});
