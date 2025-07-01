import { test, expect } from '@playwright/test';

const testUser = {
  email : "test@testmail.com",
  password : "123456"
}

const wrronTestUser = {
  email : "ronniecoleman@massispower.com",
  password : "YEAHHHBUDDY"
}

test.beforeEach(async ({ page }) => {
  await page.goto('http://localhost:5173/');
});

test('fields should be visible', async ({ page }) => {
  await expect (page.getByTestId('login_email_input')).toBeVisible();
  await expect(page.getByTestId('login_password_input')).toBeVisible();
  await expect(page.getByTestId('login_button')).toBeVisible();
});

test('user should be able to login', async ({ page }) => {
  await page.getByTestId('login_email_input').fill(testUser.email);
  await page.getByTestId('login_password_input').fill(testUser.password);
  await page.getByTestId('login_button').click();
  await page.waitForURL("http://localhost:5173/dashboard");
});

test('user should not be able to login with wrong credentials', async ({ page }) => {
  await page.getByTestId('login_email_input').fill(wrronTestUser.email);
  await page.getByTestId('login_password_input').fill(wrronTestUser.password);
  await page.getByTestId('login_button').click();

  await expect(page).not.toHaveURL("http://localhost:5173/dashboard");
});