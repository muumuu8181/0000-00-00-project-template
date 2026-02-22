import { test, expect } from "@playwright/test";

test("has title", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/API Latency Monitor/);
});

test("dashboard loads with endpoints", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Monitored Endpoints")).toBeVisible();
  // Check for mock data presence
  await expect(page.getByText("User Service")).toBeVisible();
  await expect(page.getByText("Payment Gateway")).toBeVisible();
});
