import { test, expect } from "@playwright/test";
import path from "path";

test("take screenshots", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Monitored Endpoints")).toBeVisible();

  // Wait for initial data to be fully visible
  await expect(page.getByText("User Service")).toBeVisible();
  await page.waitForTimeout(500);

  // Use absolute path or relative to project root correctly
  await page.screenshot({ path: "screenshots/dashboard.png", fullPage: true });

  // Go to details
  const detailsButton = page.getByRole("button", { name: "Details" }).first();
  await expect(detailsButton).toBeVisible();
  await detailsButton.click();

  // Increase timeout for first load compilation
  await expect(page.getByText("Latency History")).toBeVisible({ timeout: 30000 });

  // Wait for chart animation
  await page.waitForTimeout(2000);

  await page.screenshot({ path: "screenshots/details.png", fullPage: true });
});
