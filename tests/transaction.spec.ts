import { test, expect } from '@playwright/test';
import path from 'path';
import fs from 'fs';

const testUser = {
  email: "test@testmail.com",
  password: "123456"
};

// Absoluter Pfad zur CSV-Datei (relativ zur aktuellen Testdatei)
const pathToCsv = path.resolve(__dirname, 'rsc/transactions.csv');

// Optional: Debug-Ausgabe, ob Datei existiert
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
  const fileInput = page.locator('input[type="file"]');
  await fileInput.setInputFiles(pathToCsv);
  await page.getByRole('button', { name: 'CSV hochladen' }).click();
});