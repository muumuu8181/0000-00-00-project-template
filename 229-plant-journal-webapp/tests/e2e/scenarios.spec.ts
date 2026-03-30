import { test, expect } from '@playwright/test';

test.describe('Plant Journal App', () => {
  test('should allow creating, viewing, logging, and deleting a plant', async ({ page }) => {
    // 1. Create a plant
    console.log('Navigating to home...');
    await page.goto('/');
    await expect(page).toHaveTitle(/Plant Journal/);

    // Click "Add Plant" (Navbar or body)
    console.log('Clicking Add Plant...');
    // Use a robust selector. The Navbar has "Add Plant".
    await page.getByRole('navigation').getByRole('link', { name: 'Add Plant' }).click();
    await expect(page).toHaveURL(/\/new/);

    // Fill form
    const plantName = `Test Plant ${Date.now()}`;
    console.log(`Creating plant: ${plantName}`);
    await page.getByLabel('Plant Name').fill(plantName);
    await page.getByLabel('Species').fill('Monstera Testus');
    await page.getByLabel('Watering Frequency').fill('5');
    await page.getByLabel('Fertilizing Frequency').fill('15');

    // Submit
    await page.getByRole('button', { name: 'Add Plant' }).click();

    // Verify redirect to home and plant exists
    await expect(page).toHaveURL('/');
    await expect(page.getByText(plantName)).toBeVisible();

    // 2. View details
    console.log('Viewing details...');
    // Find the card with the plant name and click "View Details" inside it
    const plantCard = page.locator('.rounded-lg', { hasText: plantName });
    await plantCard.getByRole('link', { name: 'View Details' }).click();

    // Wait for navigation
    await page.waitForURL(/\/plants\/\d+/);

    await expect(page.getByRole('heading', { name: plantName })).toBeVisible();
    await expect(page.getByText('Monstera Testus')).toBeVisible();

    // 3. Add a log
    console.log('Adding log...');
    await page.getByLabel('Log Type').selectOption('water');
    await page.getByLabel('Note').fill('Watered thoroughly today.');
    await page.getByRole('button', { name: 'Save Entry' }).click();

    // Verify log appears (might need to wait for revalidation/reload)
    // Since server actions revalidatePath, the page should update.
    await expect(page.getByText('Watered thoroughly today.')).toBeVisible();

    // 4. Delete plant
    console.log('Deleting plant...');
    await page.getByRole('button', { name: 'Delete Plant' }).click();

    // Verify redirect to home and plant gone
    await expect(page).toHaveURL('/');
    await expect(page.getByText(plantName)).not.toBeVisible();
  });
});
