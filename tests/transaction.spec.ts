import { test } from '@playwright/test';
import * as path from 'path';
import * as fs from 'fs';
import { testUser } from './testUser';


const pathToCsv = path.resolve(__dirname, 'rsc/transactions.csv');

if (!fs.existsSync(pathToCsv)) {
  console.error('CSV-Datei nicht gefunden unter:', pathToCsv);
}

test.beforeEach(async ({ page }) => {
  await page.goto('http://localhost:5173/dashboard');
  await page.getByTestId('login_email_input').fill(testUser.email);
  await page.getByTestId('login_password_input').fill(testUser.password);
  await page.getByTestId('login_button').click();
  await page.waitForURL("http://localhost:5173/dashboard");
  await page.goto('http://localhost:5173/transactions');
});

test('csv upload should work', async ({ page }) => {
  const fileChooserPromise = page.waitForEvent('filechooser');
  await page.locator('input[type="file"]').click();
  const fileChooser = await fileChooserPromise;
  await fileChooser.setFiles(pathToCsv);

  const submitCSVButton = page.getByRole('button', { name: 'CSV hochladen' });
  if (!(await submitCSVButton.isEnabled())) {
    return;
  }

  await submitCSVButton.click();
});

test('user should be able to enter a transaction manually', async ({ page }) => {
  await page.getByTestId('transaction_amount_button').fill('100');
  await page.getByTestId('transaction_description_button').fill('Der neue Battlepass');
  await page.getByTestId('transaction_datepicker').fill('2023-10-01');
  await page.getByRole('button', { name: '📤 Abschicken' }).click();
});

test('csv download should work', async ({ page }) => {
    const downloadPromise = page.waitForEvent('download');
    await page.getByTestId('csv_download_button').click();
    const download = await downloadPromise;

    const downloadPath = await download.path();
    if (!downloadPath) {
        throw new Error('Download path is undefined');
    }

    await download.delete();
});