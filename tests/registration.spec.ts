import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:5173/registration');
});

test('registration page should be reacheable', async({ page })=>{
    await expect (page.getByTestId('register-email-input')).toBeVisible();

})