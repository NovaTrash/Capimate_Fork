import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:5173/register');
});

test('registration page should be visible', async ({ page }) => {
    await expect (page.getByTestId('register_email_input')).toBeVisible();

});