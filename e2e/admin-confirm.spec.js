const { test, expect } = require("@playwright/test");

test("admin confirm and extreme long wait for client date 18", async ({
  page,
}) => {
  // הגדרת זמן המתנה מקסימלי לטסט כולו (למקרה של איטיות קיצונית)
  test.setTimeout(120000);

  // 1. כניסה למערכת כמנהל
  await page.goto("http://localhost:3000/");
  await page.getByRole("link", { name: "Login" }).click();
  await page
    .getByRole("textbox", { name: "Email" })
    .fill("yokheved.rose@gmail.com");
  await page.getByRole("textbox", { name: "Password" }).fill("SiriAdminPswd");
  await page.getByRole("button", { name: "Login" }).click();

  // 2. מעבר לדף ניהול תורים והמתנה לטעינה
  await page.getByRole("link", { name: "Manage All Appointments" }).click();
  await page.waitForLoadState("networkidle");

  // המתנה לטבלה - עד 45 שניות
  await page.waitForSelector("table", { timeout: 45000 });
  await page.waitForTimeout(5000);

  const rows = page.locator("tr").filter({ hasText: /debbie/i });
  const count = await rows.count();

  console.log(`מנהל: מצאתי ${count} שורות לאישור`);

  for (let i = 0; i < count; i++) {
    const currentRow = rows.nth(i);
    const approveButton = currentRow.getByRole("button", {
      name: /Approve|Confirm/i,
    });
    if (
      (await approveButton.isVisible()) &&
      (await approveButton.isEnabled())
    ) {
      await approveButton.click();
      await page.waitForTimeout(2000); // המתנה לעדכון DB
    }
  }

  // 3. התנתקות וכניסה כדבי הלר
  await page.getByRole("button", { name: "Logout" }).click();
  await page.getByRole("link", { name: "Login" }).click();
  await page
    .getByRole("textbox", { name: "Email" })
    .fill("1debbieheller@gmail.com");
  await page.getByRole("textbox", { name: "Password" }).fill("123456");
  await page.getByRole("button", { name: "Login" }).click();

  // 4. מעבר לדף התורים והמתנה "סבלנית" במיוחד
  await page.getByRole("link", { name: "View Appointments" }).click();

  console.log("מתחיל המתנה קיצונית לטעינת לוח השנה (עד 60 שניות)...");

  // המתנה לטעינת רשת + המתנה סטטית ארוכה
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(15000); // מחכה 15 שניות רק כדי שה-UI יתייצב

  // 5. חיפוש התאריך 18 עם ניסיונות חוזרים אוטומטיים
  const day18 = page
    .locator("div, p, span, [role='button']")
    .filter({ hasText: /^18$/ })
    .first();

  // מחכה שהאלמנט יהיה קיים ב-DOM וגם גלוי
  await day18.waitFor({ state: "attached", timeout: 600000 });
  await day18.waitFor({ state: "visible", timeout: 600000 });

  console.log("התאריך 18 זוהה, מנסה ללחוץ...");
  await day18.click({ force: true }); // force עוזר אם יש אלמנט שקוף מעליו

  // 6. אימות הסטטוס בתוך המודאל
  const confirmedStatus = page.getByText(/Confirmed|מאושר/i).first();

  // המתנה של 20 שניות להופעת המילה "Confirmed"
  await expect(confirmedStatus).toBeVisible({ timeout: 20000 });

  console.log("התור אומת בהצלחה כ-Confirmed!");
  await page.getByRole("button", { name: "Close", exact: true }).click();

  // 7. התנתקות סופית
  await page.getByRole("button", { name: "Logout" }).click();
});
