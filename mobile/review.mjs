import {expect} from "@playwright/test";

export async function checkReview(page, locale, width, screenshot) {
  await page.locator('input[name="to"]').fill("Nadia");
  await page.locator('input[name="from"]').fill("Sam");
  await page.locator("textarea[name=letter]").fill({bn:"শুভ বিবাহবার্ষিকী!",en:"Happy anniversary!",ar:"ذكرى زواج سعيدة!"}[locale]);
  const open = page.locator("form.panel > button").last();
  await open.click();
  const dialog = page.locator(".gift-review");
  await expect(dialog).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const buttons = dialog.locator("button");
  await expect(buttons).toHaveCount(2);
  for (const button of await buttons.all()) {
    await expect(button).toHaveCSS("font-size", "16px");
    await expect(button).toHaveCSS("text-decoration-line", "none");
    await expect(button).toBeInViewport({ratio: 1});
  }
  const [edit, pay] = await Promise.all((await buttons.all()).map(b => b.boundingBox()));
  expect(edit.width).toBeCloseTo(pay.width, 0);
  expect(edit.height).toBe(pay.height);
  expect(edit.height).toBeGreaterThanOrEqual(44);
  if (width === 390) {
    expect(edit.x).toBe(pay.x);
    expect(pay.y).toBeGreaterThan(edit.y + edit.height);
  } else {
    expect(edit.y).toBe(pay.y);
    const [left, right] = locale === "ar" ? [pay, edit] : [edit, pay];
    expect(right.x).toBeGreaterThan(left.x + left.width);
  }
  if (screenshot) await page.screenshot({path: screenshot});
  await buttons.first().click();
  await expect(dialog).toBeHidden();
  await expect(page.locator('input[name="to"]')).toHaveValue("Nadia");
}
