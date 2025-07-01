import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:5173/register');
});

test('registration page should be visible', async ({ page }) => {
    await expect (page.getByTestId('register_email_input')).toBeVisible();
    await expect (page.getByTestId('register_name_input')).toBeVisible();
    await expect (page.getByTestId('register_firstname_input')).toBeVisible();
    await expect (page.getByTestId('register_password_input')).toBeVisible();
    await expect (page.getByTestId('register_passwordConfirm_input')).toBeVisible();
    await expect (page.getByTestId('register_birthday_input')).toBeVisible();
    await expect (page.getByTestId('register_button')).toBeVisible();
    await expect (page.getByTestId('register_acceptTOS_button')).toBeVisible();

});