import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';

// Load environment variables from .env file
dotenv.config();

test.describe('User Story 2 - Sign Up', () => {
  test('TC-US2-001 Successful sign-up creates a new user', async ({ page }) => {
    const ts = Date.now();
    const user = {
      name: 'Yokheved Test',
      email: `yokheved+${ts}@example.com`,
      password: 'Test1234!',
      confirmPassword: 'Test1234!',
      phone: '0501234567',
      address: 'Jerusalem',
    };

    const baseurl = `http://localhost:${process.env.PORT || 3000}`;
    console.log(`Running sign-up test against: ${baseurl}`);

    // 1) Go to app
    await page.goto(baseurl, { waitUntil: 'networkidle' });

    // // Wait for the React app to load - check for the header/logo
    // await page.getByText('Siri Cosmetics').waitFor({ timeout: 100000 });
    
    // Debug: Take screenshot of home page
    await page.screenshot({ path: `test-results/01-homepage-${ts}.png`, fullPage: true });
    
    // Debug: Print page title and URL
    console.log('Page title:', await page.title());
    console.log('Current URL:', page.url());

    // 2) Navigate to Sign Up - Click "Sign up" link in header (MUI Button with RouterLink renders as <a>)
    await page.getByRole('link', { name: /sign up/i }).click();

    // Wait for registration page to load
    await expect(page.getByRole('heading', { name: /create account/i })).toBeVisible();

    // 3) Fill form with exact field labels from your Register component
    await page.getByLabel(/full name/i).fill(user.name);
    await page.getByLabel(/email/i).fill(user.email);
    await page.getByLabel(/phone/i).fill(user.phone);
    await page.getByLabel(/address/i).fill(user.address);
    await page.getByLabel(/password/i).first().fill(user.password);
    await page.getByLabel(/confirm password/i).fill(user.confirmPassword);

    // ✅ Screenshot of the website itself (before submit)
    await page.screenshot({ path: `test-results/signup-form-${ts}.png`, fullPage: true });

    // 4) Submit - Click "Sign Up" button
    await page.getByRole('button', { name: /^Sign up$/i }).click();

    // 5) Assert success - Check for success message first
    await expect(page.getByText(/Registration successful/i)).toBeVisible({ timeout: 10000 });

    // ✅ Screenshot after successful registration
    await page.screenshot({ path: `test-results/signup-success-${ts}.png`, fullPage: true });
  });
});
