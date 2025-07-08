import { test, expect } from '@playwright/test';
import { testUser } from './testUser';
import {loginAndNavigateToTransactions} from "./utils/testUtils";

test.beforeEach(async ({ page }) => {
  await loginAndNavigateToTransactions(page, testUser);
  await page.goto('http://localhost:5173/budgets');
});

test('budget input shoud work', async({ page }) => {
    await page.getByTestId('budget-amount-input').fill('400');
    await page.getByTestId('budget-submit-button').click();
});