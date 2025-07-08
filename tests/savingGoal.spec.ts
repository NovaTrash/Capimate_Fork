import { test } from '@playwright/test';
import { testUser } from './testUser';

test.beforeEach(async ({ page }) => {
  await page.goto('http://localhost:5173/');
  await page.getByTestId('login_email_input').fill(testUser.email);
  await page.getByTestId('login_password_input').fill(testUser.password);
  await page.getByTestId('login_button').click();
  await page.waitForURL("http://localhost:5173/dashboard");
  await page.goto('http://localhost:5173/saving_goals');
});

test('entering a saving goal should work', async ({ page }) => {
  await deleteSavingGoal(page);
  await page.getByTestId('savings-goal-amount-input').fill('1000');
  await page.getByTestId('saving-goal-name-input').fill('Dickes Macbook');
  await page.getByTestId('submit-saving-goal-button').click();
  await deleteSavingGoal(page);
});

async function deleteSavingGoal(page) {
  const deleteButton = page.getByTestId('delete-saving-goal-button');
  if (await deleteButton.isVisible()) {
    await deleteButton.click();

    const confirmButton = page.getByTestId('confirm-delete-button');
    if (await confirmButton.isVisible()) {
      await confirmButton.click();
    }
  }
}


