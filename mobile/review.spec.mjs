import {test} from "@playwright/test";
import {checkReview} from "./review.mjs";

for (const locale of ["bn", "en", "ar"]) {
  for (const width of [390, 1440]) {
    test(`Gift review ${locale} at ${width}px`, async ({page, browserName}) => {
      test.skip(!process.env.PREVIEW_ORIGIN || browserName !== "chromium");
      await page.setViewportSize({width, height: width === 390 ? 844 : 900});
      await page.goto(new URL(`/${locale}/edit/anniversary-surprise/`, process.env.PREVIEW_ORIGIN).href);
      await checkReview(page, locale, width);
    });
  }
}
