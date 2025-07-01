import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('http://localhost:5173/login');
});

test('fields should be visible', async ({ page }) => {
  expect (page.getByTestId('login_email_input')).toBeDefined();
  expect (page.getByTestId('login_email_input')).toBeVisible();

  expect(page.getByTestId('login_password_input')).toBeDefined();
  expect(page.getByTestId('login_password_input')).toBeVisible();

  expect(page.getByTestId('login_button')).toBeDefined();
  expect(page.getByTestId('login_button')).toBeVisible();
});