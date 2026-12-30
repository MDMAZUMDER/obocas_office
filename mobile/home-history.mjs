import { chromium } from "playwright";
import assert from "node:assert/strict";

const origin = process.env.HOME_TEST_ORIGIN || "http://127.0.0.1:4173";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  ...(process.env.HTTPS_PROXY && origin.startsWith("https:") ? { proxy: { server: process.env.HTTPS_PROXY } } : {}),
});
try {
  await Promise.all(["bn", "en", "ar"].map(async locale => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    page.on("pageerror", error => console.error(error.message));
    const url = origin + "/" + locale + "/";
    const response = await page.goto(url, { waitUntil: "domcontentloaded" });
    assert.equal(response.status(), 200);
    await page.locator(".birthday-hero:not([aria-busy])").first().waitFor();
    const nav = page.locator(".featured-library .collection-nav");
    assert.equal(await nav.count(), 0);
    const gift = "/" + locale + "/#g" + "a".repeat(22);
    await page.evaluate(link => localStorage.setItem("obocas-links", JSON.stringify(["invalid", link])), gift);
    await page.reload({ waitUntil: "domcontentloaded" });
    await nav.locator("summary").click();
    assert.match(await nav.innerText(), /· 1/);
    assert.equal(await nav.locator(".saved a").getAttribute("href"), gift);
    await nav.locator(".saved button").click();
    await nav.waitFor({ state: "detached" });
    assert.equal(await page.evaluate(() => localStorage.getItem("obocas-links")), "[]");
    console.log(url, "passed 0 → 1 → 0", await page.locator("h2").allTextContents());
  }));
} finally {
  await browser.close();
}
