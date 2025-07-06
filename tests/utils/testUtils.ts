export async function loginAndNavigateToTransactions(page, testUser) {
    await page.goto('http://localhost:5173/dashboard');
    await page.getByTestId('login_email_input').fill(testUser.email);
    await page.getByTestId('login_password_input').fill(testUser.password);
    await page.getByTestId('login_button').click();
    await page.waitForURL("http://localhost:5173/dashboard");
}