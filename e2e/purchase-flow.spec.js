import { test, expect } from "@playwright/test";

test("test", async ({ page }) => {
  // הגדרת זמן המתנה ארוך יותר לטסט כולו
  test.setTimeout(60000);

  await page.goto("http://localhost:3000/");
  await page.getByRole("link", { name: "Login" }).click();
  await page
    .getByRole("textbox", { name: "Email" })
    .fill("1debbieheller@gmail.com");
  await page.getByRole("textbox", { name: "Password" }).fill("123456");
  await page.getByRole("button", { name: "Login" }).click();

  // המתנה לטעינת הדף אחרי התחברות
  await page.waitForLoadState("networkidle");
  await page.getByRole("link", { name: "Shop Now" }).click();

  // המתנה לטעינת המוצרים
  await page.waitForLoadState("networkidle");
  await page.getByRole("img", { name: "Hydrating Face Cream" }).click();

  // פתרון לכפילות: הוספנו .first() והמתנה לכפתור
  const addBtn = page.getByRole("button", { name: "Add to Cart" }).first();
  await addBtn.waitFor({ state: "visible" });
  await addBtn.click();

  // המתנה שהסל יתעדכן (שלא יהיה "0") לפני הלחיצה
  const cartLink = page.getByRole("link", { name: "0" });
  await cartLink.click();

  await page.getByRole("button", { name: "Pay with Credit Card" }).click();

  // מילוי פרטים
  await page
    .getByRole("textbox", { name: "Card Number" })
    .fill("1234 5678 9012 3456");
  await page
    .getByRole("textbox", { name: "Cardholder Name" })
    .fill("Debbie gg");
  await page.getByRole("textbox", { name: "Expiry Date" }).fill("05/31");
  await page.getByRole("textbox", { name: "CVV" }).fill("444");

  // לחיצה על תשלום והמתנה לעיבוד
  await page.getByRole("button", { name: /Pay ₪/ }).click();

  // המתנה להודעה שהסל ריק ואימות
  const emptyMessage = page.getByText("Your cart is empty");
  await expect(emptyMessage).toBeVisible({ timeout: 15000 });
});
