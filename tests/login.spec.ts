import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('http://localhost:5173/login');
});

test('login page should be reacheable', async ({ page }) => {
  await expect (page.getByTestId('login_email_input')).toBeDefined();
  await expect (page.getByTestId('login_email_input')).toBeVisible();

});