import { test, expect } from '@playwright/test';

test.describe('Quiz Mode', () => {
  test('should complete a quiz flow', async ({ page }) => {
    await page.goto('/');

    // Start Quiz
    await page.getByText('Quiz Mode').click();
    await expect(page).toHaveURL(/.*mode=quiz/);

    // First question: Command Palette -> Ctrl+Shift+P
    await expect(page.getByText('Command Palette')).toBeVisible();

    // Type incorrect answer
    const input = page.getByPlaceholder('e.g. Ctrl+C');
    await input.fill('wrong answer');
    await page.getByRole('button', { name: 'Submit' }).click();

    // Check feedback
    await expect(page.getByText('Correct answer: Ctrl+Shift+P')).toBeVisible();

    // Next question
    await page.getByRole('button', { name: 'Next Question' }).click();

    // Second question: Quick Open -> Ctrl+P
    await expect(page.getByText('Quick Open')).toBeVisible();

    // Type correct answer
    await input.fill('Ctrl+P');
    await page.getByRole('button', { name: 'Submit' }).click();

    // Check feedback
    await expect(page.getByText('Correct!')).toBeVisible();

    // Check Score
    await expect(page.getByText('Score: 1')).toBeVisible();
  });
});
