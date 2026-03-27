import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

test.describe('Habit Challenge App', () => {
  test.beforeAll(() => {
    // Ensure DB is seeded
    try {
      execSync('npm run seed', { stdio: 'inherit' });
    } catch (e) {
      console.log('Seed might have failed or already seeded', e);
    }
  });

  test('User can join a challenge and log a habit', async ({ page }) => {
    // 1. Visit Home
    await page.goto('/');
    await expect(page.locator('h1')).toContainText('Habit Challenge');

    // Check if challenges are listed
    const challengeCard = page.locator('.rounded-lg').filter({ hasText: '30-Day Fitness' });
    await expect(challengeCard).toBeVisible();

    // 2. View Challenge
    await challengeCard.getByRole('link', { name: 'View Challenge' }).click();
    await expect(page.getByRole('heading', { name: '30-Day Fitness' })).toBeVisible();

    // 3. Join Challenge
    // Check if we are prompted to join (since we are a new user in this browser context)
    const joinInput = page.locator('input[name="name"]');
    await expect(joinInput).toBeVisible();

    await joinInput.fill('Test User');
    await page.getByRole('button', { name: 'Join Challenge' }).click();

    // 4. Verify Joined State
    // Should now see "Log Today's Habit" instead of join form
    const logButton = page.getByRole('button', { name: "Log Today's Habit" });
    await expect(logButton).toBeVisible();

    // 5. Log Habit
    await logButton.click();

    // 6. Verify Log in Team Activity
    // The list might take a moment or require refresh if not using real-time (Server Actions revalidatePath handles it)
    await expect(page.locator('.text-sm', { hasText: 'Test User' })).toBeVisible();
    await expect(page.locator('.text-xs', { hasText: 'completed 30 min workout' })).toBeVisible();
  });
});
