import { test, expect } from "@playwright/test";

test.describe("QR Code Generator", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("should load the page and generate default QR code", async ({ page }) => {
    await expect(page).toHaveTitle(/QR Code Generator/);
    await expect(page.getByRole("heading", { name: "QR Code Generator" })).toBeVisible();

    // Check if image is generated
    const qrImage = page.locator("img[alt='QR Code']");
    await expect(qrImage).toBeVisible();

    // Check if source contains data:image
    const src = await qrImage.getAttribute("src");
    expect(src).toContain("data:image/png;base64");
  });

  test("should update QR code when text changes", async ({ page }) => {
    const qrImage = page.locator("img[alt='QR Code']");
    // Wait for initial generation
    await expect(qrImage).toBeVisible();
    const initialSrc = await qrImage.getAttribute("src");

    await page.getByPlaceholder("Enter text here").fill("New Text Data");

    // Wait for debounce and update
    await page.waitForTimeout(1000);

    const newSrc = await qrImage.getAttribute("src");
    expect(newSrc).not.toBe(initialSrc);
  });

  test("should switch tabs and input fields", async ({ page }) => {
    await page.getByRole("tab", { name: "URL" }).click();
    await expect(page.getByLabel("URL")).toBeVisible();

    await page.getByRole("tab", { name: "vCard" }).click();
    await expect(page.getByLabel("First Name")).toBeVisible();

    await page.getByRole("tab", { name: "WiFi" }).click();
    await expect(page.getByLabel("Network Name (SSID)")).toBeVisible();
  });

  test("should adjust settings", async ({ page }) => {
    const qrImage = page.locator("img[alt='QR Code']");
    await expect(qrImage).toBeVisible();
    const initialSrc = await qrImage.getAttribute("src");

    // Change size
    await page.getByLabel("Size (px)").fill("500");
    await page.waitForTimeout(1000);

    const newSrc = await qrImage.getAttribute("src");
    expect(newSrc).not.toBe(initialSrc);
  });

  test("should download QR code", async ({ page }) => {
    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: "PNG" }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe("qrcode.png");
  });

  test("should handle batch generation", async ({ page }) => {
    await page.getByRole("tab", { name: "Batch Generator" }).click();
    await expect(page.getByText("Enter CSV data")).toBeVisible();

    await page.getByLabel("CSV Data").fill("test1,file1\ntest2,file2");

    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: "Generate & Download ZIP" }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe("qrcodes.zip");
  });
});
