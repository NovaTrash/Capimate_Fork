import { test, expect } from '@playwright/test';


const testUser = {
  email : "test@testmail.com",
  password : "123456"
}

test.beforeEach(async ({ page }) => {
  await page.goto('http://localhost:5173/dashboard');
  await page.getByTestId('login_email_input').fill(testUser.email);
  await page.getByTestId('login_password_input').fill(testUser.password);
  await page.getByTestId('login_button').click();
  await page.waitForURL("http://localhost:5173/dashboard");
});

test('dashboard should have the correct title', async ({ page }) => {
  await expect(page).toHaveTitle('Capimate');
});

test('dashboard should show the correct elements', async ({ page }) => {
  await expect(page.getByTestId('dashboard')).toBeVisible();
  await expect(page.getByTestId('recommendations')).toBeVisible();
});

test('menu button shouuld be visible and work', async ({ page }) => {
  await expect(page.getByTestId('menu_button')).toBeVisible();
  await page.getByTestId('menu_button').click();
});

test('logout button should be visible and work', async ({ page }) => {
  await expect(page.getByTestId('log_button')).toBeVisible();
  await page.getByTestId('log_button').click();
  await page.waitForURL("http://localhost:5173/");
});
