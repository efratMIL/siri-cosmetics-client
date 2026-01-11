import { test, expect } from '@playwright/test';

/**
 * USER STORY 1: Admin updates stock for a single product and the change is visible to a customer.
 */

test.describe('Admin updates one product stock', () => {
  const ADMIN_EMAIL = 'yokheved.rose@gmail.com';
  const ADMIN_PASSWORD = 'SiriAdminPswd';
  const CLIENT_EMAIL = 'rabinovitztami@gmail.com';
  const CLIENT_PASSWORD = '123456';
  const BASE_URL = process.env.PLAYWRIGHT_BASE_URL || `http://localhost:${process.env.PORT || 3000}`;

  test('Admin updates stock and customer sees the change', async ({ page }) => {
    test.setTimeout(60000);
    let productPath = '';
    const timestamp = Date.now();
    const screenshotDir = `test-results/update-stock/${timestamp}`;
    let expectedStock = 0;

    // Admin logs in
    await page.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle' });
    await page.getByLabel(/email/i).fill(ADMIN_EMAIL);
    await page.getByLabel(/password/i).fill(ADMIN_PASSWORD);
    await page.locator('form').getByRole('button', { name: /^login$/i }).click();
    await expect(page).toHaveURL(new RegExp(`${BASE_URL}/?$`), { timeout: 10000 });
    await expect(page.getByRole('button', { name: /logout/i })).toBeVisible();
    await page.screenshot({
      path: `${screenshotDir}/01-admin-home.png`,
      fullPage: true,
    });

    //Admin navigates to products and opens the first product
    await page.goto(`${BASE_URL}/products`, { waitUntil: 'networkidle' });
    await page.screenshot({
      path: `${screenshotDir}/02-products.png`,
      fullPage: true,
    });
    await page.waitForSelector('.MuiCard-root', { timeout: 10000 });
    const firstProductCard = page.locator('.MuiCard-root').first();
    await Promise.all([
      page.waitForURL(/\/products\//i, { timeout: 10000 }),
      firstProductCard.click(),
    ]);
    await expect(page.getByRole('button', { name: /^edit$/i })).toBeVisible({ timeout: 10000 });
    productPath = new URL(page.url()).pathname;
    await page.screenshot({
      path: `${screenshotDir}/03-product-page.png`,
      fullPage: true,
    });

    // Admin updates stock in the edit dialog
    await page.getByRole('button', { name: /^edit$/i }).click();
    await expect(page.getByRole('dialog')).toBeVisible({ timeout: 5000 });
    const stockField = page.getByLabel(/stock/i);
    const currentStockRaw = await stockField.inputValue();
    const currentStock = Number.parseInt(currentStockRaw || '0', 10);
    expectedStock = Number.isNaN(currentStock) ? 1 : currentStock + 1;
    await stockField.fill(expectedStock.toString());
    await page.getByRole('button', { name: /update product/i }).click();
    await expect(page.getByText(/product updated successfully/i)).toBeVisible({ timeout: 5000 });
    await expect(page.getByRole('dialog')).toBeHidden({ timeout: 5000 });
    await page.screenshot({
      path: `${screenshotDir}/04-updated.png`,
      fullPage: true,
    });

    //Admin logs out
    await page.getByRole('button', { name: /logout/i }).click();
    await page.waitForURL(
      url => url.href === `${BASE_URL}/` || url.href === `${BASE_URL}/login`,
      { timeout: 10000 }
    );
    await page.screenshot({
      path: `${screenshotDir}/05-admin-logged-out.png`,
      fullPage: true,
    });

    // // Customer logs in
    await page.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle' });
    await page.getByLabel(/email/i).fill(CLIENT_EMAIL);
    await page.getByLabel(/password/i).fill(CLIENT_PASSWORD);
    await page.locator('form').getByRole('button', { name: /^login$/i }).click();
    await expect(page).toHaveURL(new RegExp(`${BASE_URL}/?$`), { timeout: 10000 });
    await expect(page.getByRole('button', { name: /logout/i })).toBeVisible();
    await expect.poll(async () => page.evaluate(() => localStorage.getItem('token'))).not.toBeNull();
    await page.screenshot({
      path: `${screenshotDir}/06-customer-home.png`,
      fullPage: true,
    });

    // Customer views the same product and sees updated stock
    await page.goto(`${BASE_URL}${productPath}`, { waitUntil: 'domcontentloaded' });
    const stockEl = page.getByTestId('stock-value');
    await expect(stockEl).toHaveText(
      new RegExp(`\\b${expectedStock}\\b\\s*available`, 'i'),
      { timeout: 10000 }
    );
    await page.screenshot({
      path: `${screenshotDir}/07-customer-product.png`,
      fullPage: true,
    });

  });
});
