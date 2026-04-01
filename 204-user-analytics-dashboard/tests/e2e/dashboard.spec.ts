import { test, expect } from "@playwright/test";

test.describe("User Analytics Dashboard", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("should load the dashboard with correct title", async ({ page }) => {
    await expect(page).toHaveTitle(/User Analytics Dashboard/);
    await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
  });

  test("should display all analytics charts", async ({ page }) => {
    // Wait for loading to finish by waiting for one of the charts to appear
    await expect(page.getByText("Conversion Funnel")).toBeVisible({ timeout: 10000 });

    await expect(page.getByText("Retention Cohorts")).toBeVisible();
    await expect(page.getByText("Session Duration")).toBeVisible();
    await expect(page.getByText("Geographic Distribution")).toBeVisible();
  });

  test("should update data when time range filter is changed", async ({ page }) => {
    // Wait for initial load
    await expect(page.getByText("Conversion Funnel")).toBeVisible({ timeout: 10000 });

    // Check initial total users (default 30 days -> ~5000)
    await expect(page.locator("div.text-2xl").first()).toContainText("5,000");

    // Change filter to 90 days
    await page.selectOption("select", "90");

    // Wait for the new value to appear. This implicitly waits for loading to finish and data to update.
    // 90 days -> 5000 * (90/30) = 15000.
    await expect(page.locator("div.text-2xl").first()).toContainText("15,000", { timeout: 10000 });
  });
});
