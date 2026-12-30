import { test } from "@playwright/test";
import { checkDraft, checkGate } from "./draft-preview.mjs";

for (const locale of ["bn", "en", "ar"]) {
  for (const width of [390, 1440]) {
    test(`Draft preview ${locale} at ${width}px`, async ({page, browserName}) => {
      test.skip(!process.env.PREVIEW_ORIGIN || browserName !== "chromium");
      await checkDraft(page, new URL("/", process.env.PREVIEW_ORIGIN).href, locale, width);
    });
  }
}

test("Fullscreen detail preview at 390px", async ({page,browserName}) => {
  test.skip(!process.env.PREVIEW_ORIGIN || browserName !== "chromium");
  await page.setViewportSize({width:390,height:844});
  await page.goto(new URL("/bn/templates/anniversary-surprise/",process.env.PREVIEW_ORIGIN).href);
  await page.locator(".pattern-actions button").first().click();
  await checkGate(page.locator(".gift-screen"),390);
});
