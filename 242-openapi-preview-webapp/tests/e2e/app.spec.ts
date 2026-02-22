import { test, expect } from '@playwright/test';

const validSpec = `
openapi: 3.0.0
info:
  title: Test API
  version: 1.0.0
paths:
  /test:
    get:
      summary: Get Test
      responses:
        '200':
          description: OK
`;

const invalidSpec = `
openapi: 3.0.0
info:
  title: Test API
# Missing paths
`;

const prevSpec = `
openapi: 3.0.0
info:
  title: Test API
  version: 1.0.0
paths:
  /test:
    get:
      summary: Get Test
      responses:
        '200':
          description: OK
  /old:
    get:
      summary: Old Path
      responses:
        '200':
          description: OK
`;

test.describe('OpenAPI Preview Webapp', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should load the page correctly', async ({ page }) => {
    await expect(page).toHaveTitle(/OpenAPI Preview/);
    await expect(page.getByText('OpenAPI Preview & Diff')).toBeVisible();
  });

  test('should validate and render a valid spec', async ({ page }) => {
    // Paste valid spec
    await page.getByPlaceholder('Paste your OpenAPI YAML or JSON here...').fill(validSpec);

    // Switch to Preview tab
    await page.getByRole('button', { name: 'Preview Docs' }).click();

    // Check if Redoc renders the title
    // Redoc usually renders the title in an h1
    // We look for "Test API" which is in the spec info.title
    // However, Redoc might render it differently.
    // We can also check for "Get Test" operation summary.
    // Increasing timeout as Redoc initial render might be slow
    await expect(page.getByRole('heading', { name: 'Test API' }).first()).toBeVisible({ timeout: 10000 });
    // "Get Test" might appear multiple times (sidebar, content), check if at least one is visible
    await expect(page.getByText('Get Test').first()).toBeVisible();
  });

  test('should show error for invalid spec', async ({ page }) => {
    // Paste invalid spec
    await page.getByPlaceholder('Paste your OpenAPI YAML or JSON here...').fill(invalidSpec);

    // Check for error alert
    await expect(page.getByText("Missing 'paths' object.")).toBeVisible();
  });

  test('should show diff between specs', async ({ page }) => {
    // 1. Enter Current Spec (validSpec - has /test, missing /old)
    await page.getByPlaceholder('Paste your OpenAPI YAML or JSON here...').fill(validSpec);

    // 2. Switch to "Edit Previous" tab
    await page.getByText('Edit Previous (for Diff)').click();

    // 3. Enter Previous Spec (prevSpec - has /test and /old)
    await page.getByPlaceholder('Paste the previous version of your spec here to compare...').fill(prevSpec);

    // 4. Switch to Diff tab
    await page.getByRole('button', { name: 'Compare / Diff' }).click();

    // 5. Verify Diff
    // Expect /old to be removed
    await expect(page.getByText('paths > /old')).toBeVisible();
    // Since it's removed, we expect a minus icon or "Removed value" text if detailed view,
    // or just the path being listed with red styling (class check is fragile, text is better).
    // Our DiffViewer implementation shows "Removed value" for values or just the path for structural changes.
    // For path removal, microdiff might show type: REMOVE, path: ["paths", "/old"].

    // Wait for the diff to be calculated
    await expect(page.getByText('Comparison Results')).toBeVisible();

    // Check if the removed path is listed
    await expect(page.getByText('paths > /old')).toBeVisible();
  });
});
