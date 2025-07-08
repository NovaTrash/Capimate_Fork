import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:5173/register');
});

test('user should be able to register', async ({ page }) => {
    await page.getByTestId('register_email_input').fill('test@testmail.com');
    await page.getByTestId('register_name_input').fill('Test');
    await page.getByTestId('register_firstname_input').fill('User');
    await page.getByTestId('register_password_input').fill('123456');
    await page.getByTestId('register_passwordConfirm_input').fill('123456');
    await page.getByTestId('register_birthday_input').fill('2000-01-01');
    await page.getByTestId('register_acceptTOS_button').click();
    await page.getByTestId('register_button').click();
});