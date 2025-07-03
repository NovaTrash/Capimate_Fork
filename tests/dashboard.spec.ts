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

test('menu button should be visible and work', async ({ page }) => {
  await expect(page.getByTestId('menu_button')).toBeVisible();
  await page.getByTestId('menu_button').click();
});

test('logout button should be visible and work', async ({ page }) => {
  await expect(page.getByTestId('log_button')).toBeVisible();
  await page.getByTestId('log_button').click();
  await page.waitForURL("http://localhost:5173/");
});

test('menu links should be clickable and navigate correctly', async ({ page }) => {
  await page.getByTestId('menu_button').click();
  const dashboardLink = await page.getByRole('link', { name: 'Dashboard' });
  await dashboardLink.click();
  await page.waitForURL('http://localhost:5173/dashboard');

  await page.goto('http://localhost:5173/dashboard');
  await page.getByTestId('menu_button').click();
  const transactionsLink = await page.getByRole('link', { name: 'Transaktionen' });
  await transactionsLink.click();
  await page.waitForURL('http://localhost:5173/transactions');

  await page.goto('http://localhost:5173/dashboard');
  await page.getByTestId('menu_button').click();
  const budgetLink = await page.getByRole('link', { name: 'Budget' });
  await budgetLink.click();
  await page.waitForURL('http://localhost:5173/budgets');

  await page.goto('http://localhost:5173/dashboard');
  await page.getByTestId('menu_button').click();
  const sparzielLink = await page.getByRole('link', { name: 'Sparziel' });
  await sparzielLink.click();
  await page.waitForURL('http://localhost:5173/saving_goals');
});

test('clicking on the title should navigate to the dashboard', async ({ page }) => {
  await page.getByTestId('title').click();
  await page.waitForURL('http://localhost:5173/dashboard');
});

test('paragraph no transaction shoud be visible', async ({ page }) => {
  await expect (page.getByTestId('paragraph_notransaction')).toBeVisible();
});