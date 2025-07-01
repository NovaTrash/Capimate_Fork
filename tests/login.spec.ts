import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('http://localhost:5173/login');
});

test('fields should be visible', async ({ page }) => {
  await expect (page.getByTestId('login_email_input')).toBeDefined();
  await expect (page.getByTestId('login_email_input')).toBeVisible();

  await expect(page.getByTestId('login_password_input')).toBeDefined();
  await expect(page.getByTestId('login_password_input')).toBeVisible();

  await expect(page.getByTestId('login_button')).toBeDefined();
  await expect(page.getByTestId('login_button')).toBeVisible();

});