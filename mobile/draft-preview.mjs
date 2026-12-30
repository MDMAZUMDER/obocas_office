import assert from "node:assert/strict";
import {expect} from "@playwright/test";

export async function checkGate(dialog, width) {
  const frame = dialog.frameLocator("iframe");
  await expect(frame.locator("#gateYes")).toBeVisible();
  await expect(frame.locator(".previewBar:visible, #previewBar:visible")).toHaveCount(0);
  assert.deepEqual(await dialog.locator("iframe").boundingBox(), {x:0,y:0,width,height:844});
  if (width === 390) {
    const panel = frame.locator('[data-screen="gate"] .panel');
    await expect.poll(async () => (await panel.boundingBox()).height).toBeLessThan(650);
  }
}

export async function checkDraft(page, origin, locale, width) {
  await page.setViewportSize({width, height:844});
  await page.goto(origin+locale+"/edit/anniversary-surprise/");
  const name = page.locator('input[name="to"]');
  await name.fill("Masum");
  await page.locator('.schema-field input[type=file]').first().setInputFiles("public/obocas-gift-v1.jpg");
  const photo = page.locator(".schema-photo img").first();
  const src = await photo.getAttribute("src");
  assert(src.startsWith("data:image/"));
  const dialog = page.locator(".draft-preview");
  await expect(page.locator(".composer iframe, .live-device")).toHaveCount(0);
  for (const value of ["Masum","Masum Ali"]) {
    await name.fill(value);
    await page.evaluate(()=>window.scrollTo(0,document.body.scrollHeight));
    const button = page.locator(".draft-preview-button");
    await expect(button).toBeInViewport();
    await button.click();
    await expect(dialog).toBeVisible();
    const box = await dialog.boundingBox();
    assert.equal(box.width,width);
    assert.equal(box.height,844);
    await expect(dialog.frameLocator("iframe").locator("#introFor")).toContainText(value);
    await expect(dialog.locator(".album-strip, img")).toHaveCount(0);
    const frame = dialog.frameLocator("iframe");
    await checkGate(dialog,width);
    await expect(frame.locator("#progressDots:visible, .carDots:visible")).toHaveCount(0);
    for (const key of ["heartsSub", "shutter", "swipeHint", "flipsSub", "envSub", "scratchSub"]) {
      await expect(frame.locator(`#giftView [data-i18n="${key}"]`)).toHaveCSS("clip-path", "inset(50%)");
    }
    await expect(dialog.locator(".dialog-secondary")).toBeInViewport({ratio:1});
    if (value === "Masum") {
      await frame.locator("#gateYes").click();
      await frame.locator("[data-next]:visible").first().click();
      const hearts = frame.locator(".glowHeart");
      await expect(hearts).toHaveCount(5);
      for (const heart of await hearts.all()) await heart.click();
      await frame.locator("#heartsNext").click();
      await expect(frame.locator("#shutterBtn")).toHaveAccessibleName(/.+/);
      await frame.locator("#shutterBtn").click();
      const album = frame.locator("#photoImg");
      await expect(album).toBeVisible();
      assert.equal(await album.getAttribute("src"),src);
      await expect.poll(()=>album.evaluate(img=>img.naturalWidth)).toBeGreaterThan(0);
    }
    await dialog.locator("button").first().click();
    await expect(dialog).toBeHidden();
    await expect(name).toHaveValue(value);
    assert.equal(await photo.getAttribute("src"),src);
  }
  console.log("Passed",origin,locale,width);
}
