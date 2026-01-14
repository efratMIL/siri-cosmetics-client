const { test, expect } = require('@playwright/test');

test('purchase flow and verify empty cart', async ({ page }) => {
  test.setTimeout(60000);

  // 1. כניסה למערכת והתחברות
  await page.goto('http://localhost:3000/');
  await page.getByRole('link', { name: 'Login' }).click();
  await page.getByRole('textbox', { name: 'Email' }).fill('1debbieheller@gmail.com');
  await page.getByRole('textbox', { name: 'Password' }).fill('123456');
  await page.getByRole('button', { name: 'Login' }).click();

  // 2. מעבר לדף החנות (זה השלב שהיה חסר)
  await page.waitForLoadState('networkidle');
  const shopNow = page.getByRole('link', { name: 'Shop Now' });
  await shopNow.waitFor({ state: 'visible' });
  await shopNow.click();

  // 3. בחירת שירות והוספה לסל (כעת בתוך דף ה-products)
  await page.waitForLoadState('networkidle');
  // מחפשים את הכותרת Facial ומקליקים על הפריט שלו
  const serviceItem = page.getByRole('heading', { name: 'Facial' }).first();
  await serviceItem.waitFor({ state: 'visible', timeout: 15000 });
  
  // לחיצה על השירות כדי להוסיף לסל (לפי המבנה הקודם שראינו)
  await page.locator('div, listitem').filter({ hasText: 'Facial' }).last().click();

  // 4. מעבר לסל הקניות (Checkout)
  // מחפש את האייקון של הסל שמכיל מספר גדול מ-0
  const cartIcon = page.getByRole('link').filter({ hasText: /^[1-9][0-9]*$/ });
  await cartIcon.waitFor({ state: 'visible' });
  await cartIcon.click();

  // 5. ביצוע התשלום/אישור
  await page.waitForLoadState('networkidle');
  const confirmButton = page.getByRole('button', { name: /Confirm|Pay|Book/i });
  await confirmButton.click();

  // 6. אימות ריקון הסל
  console.log("בודק אם הסל התרוקן...");
  await page.waitForTimeout(5000); // המתנה לעדכון ה-UI
  const emptyCart = page.getByRole('link', { name: '0' });
  await expect(emptyCart).toBeVisible({ timeout: 10000 });
  await expect(emptyCart).toHaveText('0');

  // 7. התנתקות
  await page.getByRole('button', { name: 'Logout' }).click();
});