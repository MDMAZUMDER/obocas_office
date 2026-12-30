import { test, expect } from "@playwright/test";
import compiled from "../dist/server/index.js";
import {
  randomBytes,
  pbkdf2Sync,
  createCipheriv,
  createHash,
} from "node:crypto";

const worker = compiled.default ?? compiled;
const locales = ["bn", "en", "ar"];
const three = [0, 2, 4, 5, 6, 9, 10, 15, 18];
const origin = "https://obocas.test";
// Exercise the compiled worker without posting test cards to production.
async function routes(page, theme, locked = false) {
  const token = "g" + randomBytes(16).toString("base64url");
  const salt = randomBytes(16),
    iv = randomBytes(12);
  const key = pbkdf2Sync(token, salt, 600000, 32, "sha256");
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const raw = JSON.stringify({
    theme,
    to: "আফসানা",
    from: "Mira",
    note: "A gift for you " + theme,
  });
  const box = Buffer.concat([
    cipher.update(raw),
    cipher.final(),
    cipher.getAuthTag(),
  ]);
  const body = [
    "p1",
    ...[salt, iv, box].map((x) => x.toString("base64url")),
  ].join(".");
  const id = createHash("sha256").update(token).digest("hex");
  const env = {
    ...(locked
      ? {
          GOOGLE_CLIENT_ID: "test.apps.googleusercontent.com",
          GOOGLE_VAULT_SECRET: "a".repeat(64),
        }
      : {}),
    DB: {
      prepare: () => ({
        all: () => ({ results: [] }),
        bind: (x) => ({ first: () => (x === id ? { body } : null) }),
      }),
    },
  };
  await page.route("**/*", async (route) => {
    const url = route.request().url();
    if (!url.startsWith(origin + "/")) return route.abort();
    const res = await worker.fetch(new Request(url), env);
    await route.fulfill({
      status: res.status,
      headers: Object.fromEntries(res.headers),
      body: Buffer.from(await res.arrayBuffer()),
    });
  });
  return token;
}
async function fit(page) {
  const size = await page.evaluate(() => ({
    width: innerWidth,
    scroll: document.documentElement.scrollWidth,
  }));
  expect.soft(size.scroll).toBeLessThanOrEqual(size.width + 1);
}
async function checkTouch(target) {
  await target.scrollIntoViewIfNeeded();
  const rect = await target.boundingBox();
  expect.soft(rect.height).toBeGreaterThanOrEqual(43.9);
  expect.soft(rect.width).toBeGreaterThanOrEqual(43.9);
  expect.soft(rect.x).toBeGreaterThanOrEqual(-1);
  expect
    .soft(rect.x + rect.width)
    .toBeLessThanOrEqual(target.page().viewportSize().width + 1);
}
async function giftOnly(page) {
  await expect(page.locator(".gift-only")).toBeVisible();
  await expect(
    page.locator(
      ".studio .shopbar,.studio .account,.studio .store-foot,.recipient > a,.recipient .art > button:not(.repeat)",
    ),
  ).toHaveCount(0);
}
for (let id = 0; id < 20; id++)
  test("open theme " + id, async ({ page }) => {
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const token = await routes(page, id);
    await page.goto("/" + locales[id % 3] + "/#" + token);
    const control = page.locator(".experience .reveal-control");
    await expect(control).toBeVisible();
    await giftOnly(page);
    await page.evaluate(() => document.fonts.ready);
    await fit(page);
    await checkTouch(control);
    const n = three.includes(id) ? 3 : 1;
    for (let i = 0; i < n; i++) {
      await expect(control.locator(".image" + id + ".level" + i)).toHaveCount(
        1,
      );
      await control.tap();
      await expect(
        control.locator(".image" + id + ".level" + (i + 1)),
      ).toHaveCount(1);
      const animated = await control.evaluate(
        (el) => el.querySelector("svg").getAnimations({ subtree: true }).length,
      );
      expect.soft(animated, "animated drawing part").toBeGreaterThan(0);
    }
    await expect(page.locator(".letter")).toHaveText("A gift for you " + id);
    await fit(page);
    await giftOnly(page);
    await expect(page.locator(".gift-invite a")).toHaveAttribute(
      "href",
      "/" + locales[id % 3] + "/#collection",
    );
    const replay = page.locator(".recipient .repeat");
    await checkTouch(replay);
    await replay.tap();
    await expect(page.locator(".gift-invite")).toHaveCount(0);
    await expect(control.locator(".level0")).toHaveCount(1);
    await expect(page.locator(".recipient .letter")).toHaveCount(0);
    expect(errors).toEqual([]);
  });
for (const lang of locales)
  test("gallery " + lang, async ({ page }) => {
    await routes(page, 0);
    await page.goto("/" + lang + "/");
    await page.evaluate(() => document.fonts.ready);
    await fit(page);
    await expect(page.locator(".pink-guide .trust")).toHaveCount(0);
    await expect(page.locator("#how section")).toHaveCount(3);
    await expect(page.locator(".reviews blockquote").first()).toBeVisible();
    for (const q of await page.locator("#faq summary").all()) {
      await q.tap();
      await expect(q.locator("..").locator("p")).toBeVisible();
      await fit(page);
      await q.tap();
    }
    await expect(page.locator(".tile")).toHaveCount(21);
    for (const selector of [
      ".drawer-toggle",

      ".birthday-hero .make",
      ".filters button",
    ])
      for (const b of await page.locator(selector).all()) await checkTouch(b);
    await page.locator(".tile").nth(1).tap();
    await page.locator("dialog.sample .screen-play").tap();
    await expect(page.locator("dialog.sample .projection")).toBeVisible();
    await page.locator("dialog.sample .film-dialog>button:last-child").tap();
    await expect(page.locator(".names")).toBeVisible();
    await fit(page);
  });
test("phone and desktop layouts", async ({ page }, info) => {
  await routes(page, 1);
  await page.goto("/bn/");
  await page.evaluate(() => document.fonts.ready);
  for (const [width, height] of [
    [320, 640],
    [390, 844],
    [844, 390],
    [1366, 940],
  ]) {
    await page.setViewportSize({ width, height });
    await fit(page);
    await page.screenshot({
      path: info.outputPath("home-" + width + ".png"),
      fullPage: width === 1366,
      scale: "css",
      animations: "disabled",
    });
  }
});
test("swipe moves one photo and a quick follow-up tap works", async ({
  page,
}) => {
  const token = await routes(page, 5);
  await page.goto("/bn/#" + token);
  const control = page.locator(".reveal-control");
  await expect(control).toBeVisible();
  await control.evaluate((el) => {
    el.setPointerCapture = () => {};
    const r = el.getBoundingClientRect();
    for (const [type, dx] of [
      ["pointerdown", 50],
      ["pointerup", -50],
    ])
      el.dispatchEvent(
        new PointerEvent(type, {
          pointerId: 1,
          isPrimary: true,
          pointerType: "touch",
          clientX: r.x + r.width / 2 + dx,
          clientY: r.y + 80,
          bubbles: true,
        }),
      );
    el.dispatchEvent(new MouseEvent("click", { bubbles: true, detail: 1 }));
  });
  await expect(control.locator(".level1")).toHaveCount(1);
  await control.tap();
  await expect(control.locator(".level2")).toHaveCount(1);
  await control.tap();
  await expect(page.locator(".letter")).toBeVisible();
});

test("hero preview works with an empty search result", async ({ page }) => {
  await routes(page, 0);
  const mounted = page.waitForRequest("**/api/session");
  await page.goto("/bn/");
  await mounted;
  await expect(page.locator(".tile")).toHaveCount(21);
  await page.locator(".search").fill("zzzzzzzz");
  await expect(page.locator(".tile")).toHaveCount(0);
  await page.locator(".moment .demo-actions button").first().tap();
  await expect(page.locator(".moment h2")).toHaveText("খুলে দেখবে?");
});
for (const lang of locales)
  test("support " + lang, async ({ page }, info) => {
    await routes(page, 0);
    await page.goto("/" + lang + "/support/");
    await page.evaluate(() => document.fonts.ready);
    await fit(page);
    await expect(page.locator(".channels a[href^=mailto]")).toHaveAttribute(
      "href",
      "mailto:support@obocas.com",
    );
    await page.screenshot({
      path: info.outputPath("support.png"),
      scale: "css",
      fullPage: true,
    });
    await expect(page.locator(".channels a[target=_blank]")).toHaveAttribute(
      "href",
      "https://wa.me/966551829436",
    );
    await page.locator(".review-link").tap();
    await expect(page.locator("dialog a[href^='mailto:']")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator(".drawer a[href$='/gifts/']")).toHaveAttribute(
      "href",
      "/" + lang + "/gifts/",
    );
    await page.setViewportSize({ width: 1366, height: 940 });
    await page.screenshot({
      path: info.outputPath("wide.png"),
      scale: "css",
      fullPage: true,
    });
  });
for (const lang of locales)
  test("my gifts " + lang, async ({ page }, info) => {
    const token = await routes(page, 1);
    await page.goto("/" + lang + "/support/");
    await page.locator(".drawer-toggle").tap();
    await page.locator(".drawer a[href$='/gifts/']").tap();
    await expect(page.locator(".first-gift .unseal")).toHaveAttribute(
      "href",
      "/" + lang + "/pink/#collection",
    );
    await expect(page.locator(".first-gift p")).not.toHaveText("…");
    await fit(page);
    await page.screenshot({
      path: info.outputPath("empty.png"),
      scale: "css",
      fullPage: true,
    });
    await page.locator(".manage").tap();
    await expect(page.locator(".account>dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await page.evaluate(
      (link) =>
        localStorage.setItem(
          "obocas-links",
          JSON.stringify([link, link, "invalid"]),
        ),
      "/" + lang + "/#" + token,
    );
    await page.reload();
    await expect(page.locator(".gift-shelf li")).toHaveCount(1);
    await fit(page);
    await page.locator(".gift-shelf .unseal").tap();
    await expect(page.locator(".experience .reveal-control")).toBeVisible();
  });
test("Public browsing and gift reading, Google required to create", async ({
  page,
}) => {
  const token = await routes(page, 1, true);
  await page.goto("/bn/pink/");
  await expect(page.locator(".birthday-hero")).toBeVisible();
  await page.locator(".birthday-hero .make").tap();
  await expect(page.locator("#signin")).toBeAttached();
  await page.goto("/bn/");
  await expect(page.locator(".birthday-hero")).toBeVisible();
  await page.locator(".birthday-hero .make").tap();
  await expect(page.locator("#signin")).toBeAttached();
  await page.goto("/bn/support/");
  await page.locator(".review-link").tap();
  await expect(page.locator("#signin")).toBeAttached();
  await page.goto("/en/#" + token);
  await expect(page.locator(".experience .reveal-control")).toBeVisible({
    timeout: 15000,
  });
  await expect(page.locator("#signin")).toHaveCount(0);
  await page.locator(".experience .reveal-control").tap();
});

test("login layout and language links", async ({ page }, info) => {
  await routes(page, 1, true);
  await page.route("https://accounts.google.com/gsi/client", (r) =>
    r.fulfill({
      contentType: "application/javascript",
      body: `window.google={accounts:{id:{initialize(){},renderButton(slot,options){let button=document.createElement("button");button.style.cssText="width:"+options.width+"px;background:white;border:1px solid #ddd;color:#333";button.textContent="Google";slot.append(button)}}}}`,
    }),
  );
  await page.goto("/bn/pink/?create=8");
  await expect(page.locator("#signin button")).toBeVisible();
  for (const width of [320, 390, 1366]) {
    await page.setViewportSize({ width, height: width === 320 ? 568 : 840 });
    await fit(page);
    await page.screenshot({
      path: info.outputPath("login-" + width + ".png"),
      scale: "css",
      fullPage: true,
    });
  }
  await page.locator("nav a[lang=ar]").tap();
  await expect(page).toHaveURL(/ar\/pink\//);
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await page.locator("nav a[lang=en]").tap();
  await expect(page.locator("h1")).toHaveText("Welcome");
});

import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
async function signed(page, customer = false, google = true) {
  const db = new DatabaseSync(":memory:");
  for (const name of [
    "0000_cards",
    "0001_members",
    "0002_sessions",
    "0003_shop",
    "0004_controls",
    "0005_login",
    "0006_google_identity",
    "0007_payments",
    "0010_payment_item",
    "0011_abuse_limits",
    "0014_admin",
    "0015_team",
    "0016_permissions",
    "0017_team_activity",
    "0018_selected_slips",
    "0019_heart_tree",
  ])
    db.exec(readFileSync("drizzle/" + name + ".sql", "utf8"));
  if (customer) {
    const id = randomBytes(32).toString("hex");
    db.prepare(
      "INSERT INTO members(id,email,last_login) VALUES(?,?,unixepoch()-3600)",
    ).run(id, "rumi@example.com");
    db.prepare("INSERT INTO gift_profiles(owner,value) VALUES(?,?)").run(
      id,
      JSON.stringify({ name: "Rumi", age: 26 }),
    );
  }
  const hash = (s) => createHash("sha256").update(s).digest("hex");
  const token = randomBytes(32).toString("hex"),
    staff = randomBytes(32).toString("hex");
  db.prepare(
    "INSERT INTO google_sessions(token,subject,display_name,expires) VALUES(?,?,?,unixepoch()+300)",
  ).run(hash(token), "test", "Mira");
  const objects=new Map();
  const env = {
    BUCKET:{put(id,body){objects.set(id,{body});return true},get(id){return objects.get(id)}},
    GOOGLE_CLIENT_ID: "test.apps.googleusercontent.com",
    GOOGLE_VAULT_SECRET: token,
    SUPPORT_DIGEST: hash(staff),
    DB: {
      prepare(s) {
        const q = db.prepare(s);
        return {
          first: () => q.get(),
          all: () => ({ results: q.all() }),
          bind: (...args) => ({
            run: () => ({ meta: q.run(...args) }),
            first: () => q.get(...args),
            all: () => ({ results: q.all(...args) }),
          }),
        };
      },
    },
  };
  await page.route("**/*", async (route) => {
    const req = route.request();
    if (!req.url().startsWith(origin + "/")) return route.abort();
    const headers = new Headers(req.headers());
    headers.set("cookie", (google ? "__Host-obocas=" + token + "; " : "") + (await page.context().cookies(req.url())).map(c=>c.name+"="+c.value).join("; "));
    if (req.postData()) {
      headers.set("origin", origin);
      headers.set("content-length", String(Buffer.byteLength(req.postData())));
    }
    const res = await worker.fetch(
      new Request(req.url(), {
        method: req.method(),
        headers,
        body: req.postData() || undefined,
      }),
      env,
    );
    await route.fulfill({
      status: res.status,
      body: Buffer.from(await res.arrayBuffer()),
      headers: Object.fromEntries(res.headers),
    });
  });
  return staff;
}
test("shop profile, menu and policy", async ({ page }, info) => {
  await signed(page);
  await page.goto("/bn/profile/");
  await page.locator("input[name=name]").fill("আয়েশা");
  await page.locator("input[name=age]").fill("28");
  await page.locator("input[name=signature]").fill("সারা");
  await page.locator(".faces button").nth(2).tap();
  await page.locator(".room summary").tap();
  await page.locator(".checks input").first().check();
  await page.locator(".room button[type=submit]").tap();
  await expect(page.locator(".room [role=status]")).toContainText("সেভ");
  await page.reload();
  await expect(page.locator("input[name=age]")).toHaveValue("28");
  await expect(page.locator("input[name=signature]")).toHaveValue("সারা");
  await fit(page);
  await page.screenshot({
    path: info.outputPath("profile.png"),
    scale: "css",
    fullPage: true,
  });
  await page.locator(".drawer-toggle").tap();
  await expect(page.locator(".drawer")).toBeVisible();
  await page.screenshot({ path: info.outputPath("drawer.png"), scale: "css" });
  await page.locator(".drawer a[href='/bn/']").tap();
  await page.locator(".foot-grid button").first().tap();
  await expect(page.locator(".store-foot dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.locator(".foot-grid a[href$='#collection']").tap();
  await expect(page.locator("#collection")).toBeVisible();
  await page.locator(".make").first().tap();
  await expect(
    page
      .locator(".names input")
      .first()
      .or(page.locator(".names input").last())
      .first(),
  ).toBeVisible();
  await expect
    .poll(() =>
      page.locator(".names input").evaluateAll((a) => a.map((x) => x.value)),
    )
    .toContain("সারা");
});
test("shop admin publishing", async ({ page }, info) => {
  const staff = await signed(page);
  await page.goto("/en/admin/");
  await page.locator(".unlock input[name=password]").fill(staff);
  await page.locator(".unlock > button:first-of-type").tap();
  await expect(page.locator(".summary")).toBeVisible();
  await fit(page);
  await page.screenshot({
    path: info.outputPath("panel.png"),
    fullPage: true,
    scale: "css",
  });
  await page.locator(".room input[type=text]").nth(1).fill("Hello Obocas");
  await page.locator(".sections button").nth(1).tap();
  await page.getByLabel("Featured theme").selectOption("2");
  await page.locator(".checks input").first().uncheck();
  await page.locator(".sections button").nth(5).tap();
  const editor = page.locator(".guide-editor");
  await expect(editor.locator("[data-kind=trust]")).toHaveCount(0);
  await editor.locator("[data-kind=faq] summary").tap();
  await editor
    .locator("[data-kind=faq] .ed-row input")
    .first()
    .fill("My test question?");
  await editor
    .locator("[data-kind=faq] textarea")
    .first()
    .fill("Private test answer");
  await editor.locator("[data-kind=faq] button").first().tap();
  await fit(page);
  await page.locator(".sheet > button").tap();
  await expect(page.locator(".room [role=status]")).toHaveText("Saved");
  await page.goto("/en/");
  await expect(page.locator(".shop-note")).toHaveText("Hello Obocas");
  await expect(page.locator(".pink-guide .trust")).toHaveCount(0);
  await page.locator("#faq summary").first().tap();
  await expect(page.locator("#faq p").first()).toHaveText(
    "Private test answer",
  );
  await expect(page.locator(".pink-guide > *").nth(1)).toHaveAttribute(
    "id",
    "faq",
  );
  await expect(page.locator(".tile")).toHaveCount(20);
  await expect(page.locator(".birthday-hero")).toHaveClass(/theme2/);
  await page.setViewportSize({ width: 1366, height: 940 });
  await fit(page);
  await page.screenshot({
    path: info.outputPath("home.png"),
    scale: "css",
    fullPage: true,
  });
});

test("shop desktop and narrow layouts", async ({ page }, info) => {
  const staff = await signed(page);
  await page.setViewportSize({ width: 1366, height: 920 });
  await page.goto("/bn/profile/");
  await expect(page.locator(".identity")).toBeVisible();
  await fit(page);
  await page.screenshot({
    path: info.outputPath("desktop-profile.png"),
    scale: "css",
    fullPage: true,
  });
  await page.goto("/bn/admin/");
  await page.locator(".unlock input[name=password]").fill(staff);
  await page.locator(".unlock > button:first-of-type").tap();
  await expect(page.locator(".summary")).toBeVisible();
  await page.locator(".sections button").nth(1).tap();
  await fit(page);
  await page.screenshot({
    path: info.outputPath("desktop-admin.png"),
    scale: "css",
    fullPage: true,
  });
  await page.setViewportSize({ width: 320, height: 640 });
  for (const button of await page.locator(".sections button").all()) {
    await button.tap();
    await fit(page);
  }
  await page.goto("/ar/support/");
  await page.locator(".drawer-toggle").tap();
  await expect(page.locator(".drawer")).toBeVisible();
  await fit(page);
  await page.locator(".drawer a[lang=en]").tap();
  await expect(page).toHaveURL(/en\/support\//);
});

test("shop localized guide controls", async ({ page }, info) => {
  const staff = await signed(page);
  await page.goto("/bn/admin/");
  await page.locator(".unlock input[name=password]").fill(staff);
  await page.locator(".unlock > button:first-of-type").tap();
  await page.locator(".sections button").nth(5).tap();
  const editor = page.locator(".guide-editor");
  const how = editor.locator("[data-kind=how]");
  await how.locator("summary").tap();
  await how.locator(".ed-row select").first().selectOption({ value: "4" });
  await how.locator(".ed-row input").first().fill("গিফট বেছে নিন");
  await fit(page);
  await page.screenshot({
    path: info.outputPath("guide-editor.png"),
    scale: "css",
    fullPage: true,
  });
  await how.locator("summary").tap();
  const r = editor.locator("[data-kind=reviews]");
  await r.locator("summary").tap();
  await r.locator("select").first().selectOption("samples");
  await r.locator("textarea").first().fill("একটি চিঠি");
  await r.locator("summary").tap();
  const faq = editor.locator("[data-kind=faq]");
  await faq.locator("summary").tap();
  await faq.locator("input[type=checkbox]").uncheck();
  await page.locator(".sheet > button").tap();
  await expect(page.locator(".room [role=status]")).toHaveText("সেভ হয়েছে");
  await page.goto("/bn/pink/");
  await expect(page.locator("#how h3").first()).toHaveText("গিফট বেছে নিন");
  await expect(page.locator("#how svg.image4")).toHaveCount(1);
  await expect(page.locator(".reviews blockquote").first()).toContainText(
    "একটি চিঠি",
  );
  await expect(page.locator("#faq, .foot-grid a[href$='#faq']")).toHaveCount(0);
  await page.goto("/en/");
  await expect(page.locator("#faq summary")).toHaveCount(4);
  await expect(page.locator("#how h3").first()).toHaveText("Pick a theme");
});
test("customer directory", async ({ page }, info) => {
  const staff = await signed(page);
  await page.goto("/bn/profile/");
  await expect(page.locator("input").first()).toHaveValue("Mira");
  await page.goto("/bn/admin/");
  await page.locator(".unlock input[name=password]").fill(staff);
  await page.locator(".unlock > button:first-of-type").tap();
  await page.getByRole("button", { name: "গ্রাহক", exact: true }).tap();
  await expect(page.locator(".customers article")).toContainText("Mira");
  await fit(page);
  await page.screenshot({
    path: info.outputPath("customers.png"),
    scale: "css",
    fullPage: true,
  });
  await page.locator(".customers input").fill("unknown");
  await expect(page.locator(".customers")).toContainText(
    "কোনো অ্যাকাউন্ট পাওয়া যায়নি",
  );
  await page.locator(".customers input").fill("mira");
  await expect(page.locator(".customers article")).toContainText("Mira");
});

test("customer controls", async ({ page }, info) => {
  const staff = await signed(page, true);
  await page.goto("/bn/profile/");
  await expect(page.locator("input[name=name]")).toHaveValue("Mira");
  await page.goto("/bn/admin/");
  await page.locator(".unlock input[name=password]").fill(staff);
  await page.locator(".unlock > button:first-of-type").tap();
  await page.getByRole("button", { name: "গ্রাহক", exact: true }).tap();
  const customer = page
    .locator(".customers article")
    .filter({ hasText: "Rumi" });
  await expect(customer).toBeVisible();
  await expect(customer.locator(".customer-tools")).toBeHidden();
  await customer.locator("summary").tap();
  await expect(customer.locator(".client-facts")).toContainText("২৬");
  await expect(customer.locator("summary")).toContainText("rumi@example.com");
  await page.setViewportSize({ width: 320, height: 740 });
  await fit(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(
    page
      .locator(".customers article")
      .filter({ hasText: "Mira" })
      .locator(".customer-tools button"),
  ).toHaveCount(0);
  await customer.getByText("লেনদেনের ইতিহাস").tap();
  await expect(customer.getByText("লেনদেন নেই")).toBeVisible();
  await fit(page);
  await page.screenshot({
    path: info.outputPath("controls.png"),
    scale: "css",
    fullPage: true,
    animations: "disabled",
  });
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.screenshot({
    path: info.outputPath("directory.png"),
    scale: "css",
    fullPage: true,
  });
  await page.setViewportSize({ width: 390, height: 844 });
  page.on("dialog", (dialog) => dialog.accept());
  await customer.getByText("স্থগিত করুন").tap();
  await expect(customer.locator(".blocked")).toBeVisible();
  const filter = page.locator(".customers select");
  await filter.selectOption("suspended");
  await expect(page.locator(".customers article")).toHaveCount(1);
  await customer.locator("summary").tap();
  await customer.getByText("চালু করুন").tap();
  await expect(page.locator(".customers")).toContainText(
    "কোনো অ্যাকাউন্ট পাওয়া যায়নি",
  );
  await filter.selectOption("active");
  await customer.locator("summary").tap();
  await customer.getByText("সব ডিভাইস থেকে লগআউট").tap();
  await expect(page.locator(".customers [role=status]")).toContainText(
    "আপডেট হয়েছে",
  );
  await page.setViewportSize({ width: 1366, height: 850 });
  await fit(page);
});

test("gift cards navigation and personalization", async ({ page }, info) => {
  await routes(page, 0);
  await page.goto("/bn/pink/");
  await page.evaluate(() => document.fonts.ready);
  await page.locator(".gift-strip").scrollIntoViewIfNeeded();
  await fit(page);
  await page.locator(".gift-strip").evaluate((el) =>
    window.scrollTo({
      top: el.getBoundingClientRect().top + scrollY - 70,
      behavior: "instant",
    }),
  );
  await page.screenshot({
    path: info.outputPath("mobile.png"),
    scale: "css",
    animations: "disabled",
  });
  await page.locator(".product-arrow.forward").tap();
  await expect
    .poll(() => page.locator(".gift-track").evaluate((e) => e.scrollLeft))
    .toBeGreaterThan(100);
  await page.locator(".view-gifts").tap();
  await expect(page.locator(".gift-track.expanded article")).toHaveCount(21);
  await page.locator(".view-gifts").tap();
  await page.setViewportSize({ width: 1366, height: 900 });
  await fit(page);
  await page.locator("#collection").evaluate((el) =>
    window.scrollTo({
      top: el.getBoundingClientRect().top + scrollY,
      behavior: "instant",
    }),
  );
  await page.screenshot({
    path: info.outputPath("desktop.png"),
    scale: "css",
    animations: "disabled",
  });
  await page.locator(".personalize").first().tap();
  await expect(page.locator(".names")).toBeVisible();
});

test("live phone editor", async ({ page }, info) => {
  await routes(page, 0);
  await page.goto("/bn/?create=5");
  await page.locator(".names input").first().fill("নীলা");
  await page.locator(".names input").last().fill("আরিফ");
  await page
    .locator(".panel textarea")
    .first()
    .fill("সেদিনের বৃষ্টি আর এক কাপ চা। সেই দুপুরটা আজও আমার খুব প্রিয়।");
  const picture = await page
    .locator(".shopbar .wordmark")
    .first()
    .screenshot({ animations: "disabled", timeout: 3000 });
  await page.locator(".panel input[type=file]").first().setInputFiles({
    name: "test.png",
    mimeType: "image/png",
    buffer: picture,
  });
  await page.locator(".draft-preview-button").tap();
  await expect(page.locator(".device-screen .wall img")).toHaveCount(1);
  await expect(page.locator(".device-screen .letter")).toContainText("বৃষ্টি");
  await fit(page);
  await page.screenshot({
    path: info.outputPath("phone.png"),
    scale: "css",
    animations: "disabled",
  });
  await page.locator(".try-opening").tap();
  await expect(page.locator(".device-screen .screen-play")).toBeVisible();
  await page.locator(".try-opening").tap();
  await page.locator(".draft-preview .dialog-secondary").first().tap();
  await expect(page.locator(".names input").first()).toHaveValue("নীলা");
  await page.setViewportSize({ width: 1366, height: 940 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await fit(page);
  await page.screenshot({
    path: info.outputPath("editor.png"),
    scale: "css",
    animations: "disabled",
  });
  await page.locator(".names input").first().fill("লাবণ্য");
  await page.locator(".draft-preview-button").click();
  await expect(page.locator(".device-screen article small")).toHaveText(
    "লাবণ্য",
  );
});
test("Google login has no birthday permission", async ({ page }) => {
  await routes(page, 1, true);
  await page.goto("/bn/profile/");
  await expect(page.locator("#signin")).toBeAttached();
  expect(await page.content()).not.toMatch(
    /user.birthday.read|people.googleapis.com|offerAge/,
  );
});

test("business report and in-place refresh", async ({ page }, info) => {
  const staff = await signed(page, true);
  await page.goto("/bn/profile/");
  await expect(page.locator("input[name=name]")).toHaveValue("Mira");
  await page.goto("/bn/admin/");
  await page.locator(".unlock input[name=password]").fill(staff);
  await page.locator(".unlock > button:first-of-type").tap();
  await page.locator(".sections button").nth(2).tap();
  const panel = page.locator(".business-report");
  await expect(panel.locator(".report-stats strong").first()).toHaveText("২");
  await panel.locator("select").selectOption("7");
  await expect(panel.locator("tbody tr")).toHaveCount(7);
  await page.evaluate(() => (window.sameDocument = true));
  const refreshed = page.waitForResponse(
    (r) =>
      r.url().endsWith("/api/shop") &&
      r.request().postDataJSON()?.action === "report" &&
      r.request().postDataJSON()?.days === 7,
  );
  await page.getByText("রিফ্রেশ", { exact: true }).tap();
  await refreshed;
  await expect(panel.locator("tbody tr")).toHaveCount(7);
  expect(await page.evaluate(() => window.sameDocument)).toBe(true);
  await fit(page);
  await page.screenshot({
    path: info.outputPath("business.png"),
    scale: "css",
    fullPage: true,
  });
  await page.setViewportSize({ width: 1366, height: 880 });
  await fit(page);
  await page.screenshot({
    path: info.outputPath("report.png"),
    scale: "css",
    fullPage: true,
  });
});

test("five digit gift PIN", async ({ page }, info) => {
  await signed(page);
  await page.goto("/bn/?create=1");
  await page.locator(".names input").first().fill("রিয়া");
  await page.locator(".names input").last().fill("নিলা");
  await page.locator(".panel textarea").first().fill("গোপন বার্তা");
  await page.locator('[data-lock="pin"]').tap();
  const field = page.locator(".gift-pin"),
    submit = page.locator("form.panel > button:last-child");
  await field.fill("০১২৩");
  await expect(submit).toBeDisabled();
  await field.fill("০১২৩৪");
  await expect(field).toHaveValue("01234");
  await fit(page);
  await page.screenshot({
    path: info.outputPath("pin.png"),
    scale: "css",
    animations: "disabled",
  });
  await submit.tap();
  const link = await page
    .locator(".ready textarea")
    .inputValue({ timeout: 10000 });
  expect(link).toMatch(/#n[\w-]{22}$/);
  await page.goto("/bn/open/" + new URL(link).hash);
  await expect(field).toBeVisible();
  await expect(page.locator(".letter")).toHaveCount(0);
  await field.fill("55555");
  await submit.tap();
  await expect(page.locator(".layout [role=alert]")).toBeVisible({
    timeout: 10000,
  });
  await field.fill("٠١٢٣٤");
  await submit.tap();
  await expect(page.locator(".screen-play")).toBeVisible({
    timeout: 10000,
  });
  await page.locator(".screen-play").tap();
  await page.locator(".projection button").last().tap();
  await expect(page.locator(".letter")).toHaveText("গোপন বার্তা");
  await giftOnly(page);
  await expect(page.locator(".recipient .story")).toHaveCount(1);
  await page.screenshot({
    path: info.outputPath("recipient.png"),
    scale: "css",
    animations: "disabled",
    fullPage: true,
  });
});

import jsQR from "jsqr";
import { PNG } from "pngjs";
function scan(bytes) {
  const { data, width, height } = PNG.sync.read(bytes);
  return jsQR(new Uint8ClampedArray(data), width, height)?.data;
}
test("gift QR roundtrip", async ({ page }, info) => {
  await signed(page);
  await page.goto("/bn/?create=1");
  await page.locator(".names input").first().fill("রিয়া");
  await page.locator(".names input").last().fill("নিলা");
  await page.locator(".panel textarea").first().fill("For you");
  await page.locator("form.panel > button:last-child").tap();
  const link = await page
    .locator(".ready textarea")
    .inputValue({ timeout: 10000 });
  const qr = page.locator(".gift-qr canvas");
  await fit(page);
  const bytes = await qr.screenshot({ scale: "css", animations: "disabled" });
  expect(scan(bytes)).toBe(link);
  const download = page.waitForEvent("download", { timeout: 6000 });
  await page.getByText("কিউআর ডাউনলোড").tap();
  const file = await download;
  expect(file.suggestedFilename()).toBe("obocas-gift.png");
  const decoded = scan(readFileSync(await file.path()));
  expect(decoded).toBe(link);
  await expect(page.locator(".gift-qr")).toHaveAttribute("href", decoded);
  await page.emulateMedia({ media: "print" });
  await expect(qr).toBeVisible();
  await page.emulateMedia({ media: "screen" });
  await page.goto(decoded);
  await page.locator(".screen-play").tap();
  await page.locator(".projection button").last().tap();
  await expect(page.locator(".letter")).toHaveText("For you");
});

test("copy a sample letter", async ({ page }) => {
  await routes(page, 0);
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (value) => {
          window.copiedSample = value;
        },
      },
    });
  });
  await page.goto("/bn/");
  const card = page.locator(".postcard").first();
  await card.locator("button").tap();
  await expect(card.locator("button")).toContainText("কপি হয়েছে");
  expect(await page.evaluate(() => window.copiedSample)).toBe(
    await card.locator("p").textContent(),
  );
  await fit(page);
});

test("recipient invitation opens theme collection", async ({ page }, info) => {
  const token = await routes(page, 1);
  await page.goto("/bn/open/#" + token);
  await expect(page.locator(".gift-invite")).toHaveCount(0);
  await page.locator(".experience .reveal-control").tap();
  const link = page.locator(".gift-invite a");
  await expect(link).toBeVisible();
  await page.screenshot({
    path: info.outputPath("invite.png"),
    fullPage: true,
  });
  await link.tap();
  await expect(page.locator("#collection")).toBeVisible();
  await page.locator("#how").screenshot({ path: info.outputPath("how.png") });
  await page.locator("#how .make-link").tap();
  await expect(page.locator("#collection")).toBeInViewport();
});

test("template builder publishes a reusable gift", async ({ page }, info) => {
  const staff = await signed(page);
  async function admin() {
    await page.goto("/bn/admin/");
    await page.locator(".unlock input[name=password]").fill(staff);
    await page.locator(".unlock > button:first-of-type").tap();
    await page.locator(".sections button").nth(7).tap();
  }
  await admin();
  const editor = page.locator(".pattern-editor");
  await editor.locator("button").first().tap();
  await editor.locator("[name=templateTitle]").fill("একটু ভালোবাসা");
  await editor.locator("[name=animation]").selectOption("1");
  await editor.locator("[name=intro]").fill("তোমার জন্য ছোট্ট চমক");
  await editor.locator("textarea").fill("তোমার হাসিতেই আমার দিনটা সুন্দর হয়।");
  await fit(page);
  const save = page.locator(".sheet > button");
  await save.tap();
  await expect(save).toBeDisabled();
  await expect(page.locator(".room [role=status]")).toHaveText("সেভ হয়েছে");
  expect(
    await page.evaluate(
      async () => (await (await fetch("/api/shop")).json()).templates,
    ),
  ).toEqual([]);
  await admin();
  await editor.locator("input[type=checkbox]").check();
  await editor.screenshot({
    path: info.outputPath("mobile.png"),
    scale: "css",
  });
  await page.setViewportSize({ width: 1366, height: 890 });
  await fit(page);
  await page.screenshot({
    path: info.outputPath("builder.png"),
    scale: "css",
    fullPage: true,
  });
  await editor.locator(".screen-play").tap();
  await expect(editor.locator(".projection")).toBeVisible();
  await save.tap();
  await expect(page.locator(".room [role=status]")).toHaveText("সেভ হয়েছে");
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto("/bn/");
  const tile = page.locator(".pattern-card");
  await expect(tile).toContainText("একটু ভালোবাসা");
  await tile.locator(".pattern-actions button").first().tap();
  await expect(tile.locator(".film-frame small")).toHaveText(
    "তোমার জন্য ছোট্ট চমক",
  );
  await fit(page);
  await tile.locator(".pattern-actions button").last().tap();
  await page.locator(".names input").first().fill("রিয়া");
  await page.locator(".names input").last().fill("নিলা");
  await expect(page.locator(".panel textarea").first()).toHaveValue(
    "তোমার হাসিতেই আমার দিনটা সুন্দর হয়।",
  );
  await page.locator("form.panel > button:last-child").tap();
  const link = await page
    .locator(".ready textarea")
    .inputValue({ timeout: 10000 });
  await admin();
  page.on("dialog", (dialog) => dialog.accept());
  await editor.locator(".pattern-actions button").last().tap();
  await save.tap();
  await expect(page.locator(".room [role=status]")).toHaveText("সেভ হয়েছে");
  await page.goto("/bn/open/" + new URL(link).hash);
  await expect(page.locator(".film-frame small")).toHaveText(
    "তোমার জন্য ছোট্ট চমক",
  );
  await page.locator(".screen-play").tap();
  await page.locator(".projection button").last().tap();
  await expect(page.locator(".recipient article h2")).toHaveText(
    "একটু ভালোবাসা",
  );
  await fit(page);
});

test("wallet checkout waits for trusted confirmation", async ({
  page,
}, info) => {
  const staff = await signed(page);
  await page.goto("/bn/admin/");
  await page.locator(".unlock input[name=password]").fill(staff);
  await page.locator(".unlock > button:first-of-type").tap();
  await page.locator(".sections button").nth(8).tap();
  const receiver = page.locator(".receiver-download a");
  await page.locator(".ledger-filters select").first().selectOption("bkash");
  await page.locator(".ledger-filters select").last().selectOption("automatic");
  await page.locator(".ledger-filters input[type=search]").fill("TEST");
  await expect(page.locator(".ledger")).toContainText("কোনো লেনদেন পাওয়া যায়নি");
  await fit(page);
  const expected = readFileSync("receiver/downloads/ObocasReceiver-test.apk");
  await expect(receiver).toBeVisible();
  if (info.project.name === "Android") {
    const download = page.waitForEvent("download", { timeout: 10000 });
    await receiver.tap();
    const apk = await download;
    expect(apk.suggestedFilename()).toBe("ObocasReceiver-test.apk");
    expect(readFileSync(await apk.path()).equals(expected)).toBe(true);
  } else {
    // iOS cannot install APKs. Check the authenticated response, not OS handling.
    const bytes = await receiver.evaluate(async (link) => {
      const response = await fetch(link.href);
      return Array.from(new Uint8Array(await response.arrayBuffer()));
    });
    expect(Buffer.from(bytes).equals(expected)).toBe(true);
  }
  await page.locator(".sheet input[type=checkbox]").check();
  const nagad = info.project.name === "iPhone";
  const amount = nagad ? 245 : 125;
  await page.locator(".sheet input[type=number]").first().fill("600");
  await page.locator(".item-prices summary").tap();
  await page.locator('[data-price="1"]').fill(String(amount));
  await page.locator(".item-prices summary").tap();
  await page.locator(".sheet input[type=tel]").first().fill("01700000000");
  if (info.project.name === "iPhone")
    await page.locator(".sheet input[type=tel]").last().fill("01800000000");
  await page.locator(".sheet > button").tap();
  await expect(page.locator(".room [role=status]")).toHaveText("সেভ হয়েছে");
  await fit(page);
  await page.screenshot({
    path: info.outputPath("payments.png"),
    scale: "css",
    fullPage: true,
  });
  await page.goto("/bn/?create=1");
  await page.locator(".names input").first().fill("রিয়া");
  await page.locator(".names input").last().fill("নীল");
  await page.locator(".panel textarea").first().fill("Hello");
  await page.locator(".gift-pin").fill("13579");
  const payment = page.locator(".panel .pay-block");
  await expect(payment).toHaveCount(0);
  const finish = page.locator("form.panel > button:last-child");
  await finish.tap();
  await expect(payment).toBeVisible();
  await expect(page.locator(".ready")).toHaveCount(0);
  await page.locator(".gift-checkout .change").tap();
  await expect(page.locator(".panel textarea").first()).toHaveValue("Hello");
  await finish.tap();
  await expect(payment).toBeVisible();
  await page
    .locator(".gift-checkout")
    .screenshot({
      timeout: 20000,
      animations: "disabled",
      path: info.outputPath("step.png"),
      scale: "css",
    });
  await payment.getByText(nagad ? "Nagad" : "bKash", { exact: true }).tap();
  await expect(payment).toContainText(nagad ? "01800000000" : "01700000000");
  await expect(payment.locator(".pay-clock")).toBeVisible();
  await expect(payment.locator(".pay-top")).toContainText("৳" + amount);
  await expect(payment.locator(".wallets button")).toHaveCount(
    info.project.name === "Android" ? 1 : 2,
  );
  await fit(page);
  await payment.locator("input").first().fill("01900000000");
  await payment.locator("input").last().fill("ABCD123456");
  await payment.locator("input[name=amount]").fill("1");
  await expect(payment.getByText("পেমেন্ট যাচাই করুন")).toBeDisabled();
  await payment.locator("input[name=amount]").fill(String(amount));
  await payment.getByText("পেমেন্ট যাচাই করুন").tap();
  await expect(payment.locator("[role=status]")).toContainText("যাচাই চলছে");
  const submit = page.locator("form.panel > button:last-child");
  await expect(submit).toBeDisabled();
  await fit(page);
  await payment.screenshot({
    timeout: 20000,
    animations: "disabled",
    path: info.outputPath("checkout.png"),
    scale: "css",
  });
  const response = await page.evaluate(
    async ({ staff, amount, nagad }) => {
      const post = async (url, data, headers) =>
        fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json", ...headers },
          body: JSON.stringify(data),
        });
      const { key } = await (
        await post("/api/shop", { action: "device" }, { "X-Obocas": staff })
      ).json();
      const check = await post("/api/payments/receipt",
        { provider: nagad ? "nagad" : "bkash", direction: "check" },
        { Authorization: "Bearer " + key });
      if (!(await check.json()).active) throw Error("Receiver not paired");
      return (
        await post(
          "/api/payments/receipt",
          {
            provider: nagad ? "nagad" : "bkash",
            direction: "credit",
            sender: "01900000000",

            amount,
            tx: "ABCD123456",
            received: Math.floor(Date.now() / 1000),
          },
          { Authorization: "Bearer " + key },
        )
      ).status;
    },
    { staff, nagad, amount },
  );
  expect(response).toBe(200);
  await expect(submit).toBeEnabled({ timeout: 12000 });
  await submit.tap();
  await expect(page.locator(".ready textarea")).toBeVisible({ timeout: 10000 });
});

test("digital gift catalog edits prices and creates a design", async ({
  page,
}) => {
  const staff = await signed(page);
  await page.goto("/bn/admin/");
  await page.locator(".unlock input[name=password]").fill(staff);
  await page.locator(".unlock > button:first-of-type").tap();
  await page.locator(".sections button").nth(9).tap();
  const cards = page.locator(".gift-grid button");
  await expect(cards).toHaveCount(21);
  await fit(page);
  await cards.nth(1).tap();
  await page.locator('[name="bn-theme-1"]').fill("গোলাপ");
  await page.locator('[name="giftPrice"]').fill("255");
  await page.getByText("এই ডিজাইনে নতুন গিফট").tap();
  await expect(page.locator("[name=animation]")).toHaveValue("1");
  await page.locator("[name=templateTitle]").fill("গোলাপ বাগান");
  await fit(page);
  await page.locator(".sheet > button").tap();
  await expect(page.locator(".room [role=status]")).toHaveText("সেভ হয়েছে");
  await page.getByText("সব গিফট", { exact: true }).tap();
  await page.locator(".gift-office input[type=search]").fill("গোলাপ");
  await expect(cards).toHaveCount(2);
  await expect(cards.first()).toContainText("255");
});

test("direct design editor for every original gift", async ({ page }) => {
  test.setTimeout(90000);
  const staff = await signed(page);
  await page.goto("/bn/admin/");
  await page.locator(".unlock input[name=password]").fill(staff);
  await page.locator(".unlock > button:first-of-type").tap();
  await page.locator(".sections button").nth(9).tap();
  const phone = page.locator(".control-screen");
  for (let i = 0; i < 21; i++) {
    await page.locator(".gift-grid button").nth(i).click();
    await page.locator("[name=originalIntro]").fill("Hello " + i);
    await expect(phone.locator(".film-frame small")).toHaveText("Hello " + i);
    await page.locator("[name=animation]").selectOption("1");
    await expect(phone.locator(".reel")).toHaveAttribute("data-animation", "1");
    if (i === 0) {
      await page.locator(".look-fields input[type=file]").setInputFiles({
        name: "card.png",
        mimeType: "image/png",
        buffer: await phone.screenshot(),
      });
      await expect(phone.locator("image")).toBeVisible();
      await phone.locator(".screen-play").tap();
      await expect(phone.locator(".projection")).toBeVisible();
      await fit(page);
    }
    await page.getByText("সব গিফট", { exact: true }).click();
  }
  await page.locator(".sheet > button").tap();
  await expect(page.locator(".room [role=status]")).toHaveText("সেভ হয়েছে");
  const looks = await page.evaluate(
    async () => (await (await fetch("/api/shop")).json()).designs,
  );
  expect(Object.keys(looks)).toHaveLength(21);
  expect(looks[0].image).toMatch(/^data:image\/jpeg/);
});

test("cinema covers and all nine chapters of 21 films", async ({
  page,
}, info) => {
  test.setTimeout(360000);
  page.setDefaultTimeout(18000);
  const issues = [];
  page.on("pageerror", (e) => issues.push(e.message));
  await signed(page);
  await page.goto("/bn/");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".gift-product")).toHaveCount(21);
  await fit(page);
  await page.screenshot({ path: info.outputPath("hero.png"), timeout: 30000 });
  const film = page.locator(".film-modal .reel");
  for (let n = 0; n < 21; n++) {
    await page
      .locator(".gift-product .tile")
      .nth(n)
      .evaluate((el) => el.click());
    await expect(film).toBeVisible();
    const secs = Number(await film.getAttribute("data-seconds"));
    expect(secs).toBeGreaterThanOrEqual(90);
    expect(secs).toBeLessThanOrEqual(180);
    if (n === 20)
      await page.screenshot({
        path: info.outputPath("tt.png"),
        timeout: 30000,
      });
    await film.locator(".screen-play").evaluate((el) => el.click());
    const stages = await film.evaluate(async (el) => {
      const seek = el.querySelector("input"),
        set = Object.getOwnPropertyDescriptor(
          HTMLInputElement.prototype,
          "value",
        ).set;
      const stages = [];
      for (let j = 0; j < 9; j++) {
        set.call(seek, String(((j + 0.1) * Number(seek.max)) / 9));
        seek.dispatchEvent(new Event("input", { bubbles: true }));
        await new Promise((r) => queueMicrotask(r));
        stages.push([
          Number(el.dataset.scene),
          !!el.querySelector(".film-frame h2")?.textContent,
          !!el.querySelector(".atelier"),
        ]);
      }
      return stages;
    });
    expect(stages).toEqual(
      Array.from({ length: 9 }, (_, i) => [i, true, true]),
    );
    await page.locator(".dismiss-film").evaluate((el) => el.click());
  }
  await page.setViewportSize({ width: 1366, height: 900 });
  await fit(page);
  await page.screenshot({ path: info.outputPath("wide.png"), timeout: 30000 });
  expect(issues).toEqual([]);
});

test("creator film signed-in link delivery and replay", async ({
  page,
}, info) => {
  test.setTimeout(120000);
  page.setDefaultTimeout(15000);
  await signed(page);
  await page.goto("/bn/?create=20");
  await page.locator("[name=audience]").fill("2350000");
  await page.locator(".names input").first().fill("Nila Studio");
  await page.locator(".names input").last().fill("Nadia");
  await page.locator(".panel textarea").first().fill("Two million stories");
  await page.locator("form.panel > button:last-child").tap();
  const link = await page.locator(".ready textarea").inputValue();
  await page.goto("/bn/open/" + new URL(link).hash);
  await expect(page.locator(".reel h2")).toHaveText("Nila Studio");
  await page.locator(".screen-play").tap();
  await expect(page.locator(".projection")).toBeVisible();
  await page.locator(".projection button").nth(1).tap();
  await page.locator(".projection input").evaluate((el) => {
    const change = Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      "value",
    ).set;
    change.call(el, String(Number(el.max) * 0.73));
    el.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await expect(page.locator(".audience")).toContainText(
    (2350000).toLocaleString("bn"),
  );
  await fit(page);
  await page.locator(".projection button").nth(1).tap();
  await page.screenshot({
    path: info.outputPath("creator.png"),
    scale: "css",
    timeout: 20000,
  });
  await page.locator(".projection input").evaluate((el) => {
    Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      "value",
    ).set.call(el, String(Number(el.max) - 0.5));
    el.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await expect(page.locator(".letter")).toHaveText("Two million stories", {
    timeout: 10000,
  });
  await page.locator(".recipient .repeat").tap();
  await expect(page.locator(".screen-play")).toBeVisible();
});

test("film runs to the end in real time",async({page})=>{
  test.setTimeout(180000)
  await signed(page)
  await page.goto("/en/?create=0")
  await page.locator(".names input").first().fill("Mira")
  await page.locator(".names input").last().fill("Rumi")
  await page.locator(".panel textarea").first().fill("Make a wish.")
  await page.locator("form.panel > button:last-child").tap()
  const url=await page.locator(".ready textarea").inputValue()
  await page.goto("/en/open/"+new URL(url).hash)
  await page.locator(".screen-play").tap()
  const t=Date.now()
  await expect(page.locator(".letter")).toHaveText("Make a wish.",{timeout:123000})
  expect(Date.now()-t).toBeGreaterThan(95000)
  await giftOnly(page)
})

async function checkEye(form,name){
  const input=form.locator("input[name="+name+"]");
  const eye=input.locator("..").locator(".eye-toggle");
  const value=await input.inputValue();
  await checkTouch(eye);
  await expect(input).toHaveAttribute("type","password");
  await eye.tap();
  await expect(input).toHaveAttribute("type","text");
  await expect(input).toHaveValue(value);
  await eye.tap();
  await expect(input).toHaveAttribute("type","password");
  await expect(input).toHaveValue(value);
}
test("admin password setup and sign-in without Google", async ({page})=>{
  const key=await signed(page,false,false);
  await page.goto("/bn/admin/");
  const form=page.locator(".unlock");
  await fit(page);
  await form.locator(".plain").tap();
  await form.locator("[name=id]").fill("owner");
  await form.locator("[name=recovery]").fill(key);
  await form.locator("[name=password]").fill("Test#842");
  await checkEye(form,"password");
  await form.locator("[name=confirm]").fill("Test#842");
  await checkEye(form,"confirm");
  await checkEye(form,"recovery");
  await form.locator(":scope > button").first().tap();
  await expect(page.locator(".summary")).toBeVisible();
  await page.locator(".panel-heading .actions button").first().tap();
  await form.locator("[name=id]").fill("owner");
  await form.locator("[name=password]").fill("Test#842");
  await checkEye(form,"password");
  await form.locator(":scope > button").first().tap();
  await expect(page.locator(".summary")).toBeVisible();
  await fit(page);
});

test("super admin creates restricted admin and grants customer access",async ({page})=>{
 const key=await signed(page,false,false);
 await page.goto("/en/admin/");
 const login=async(id,password)=>{
   await page.locator(".unlock [name=id]").fill(id);
   await page.locator(".unlock [name=password]").fill(password);
   await page.locator(".unlock > button").first().tap();
   await expect(page.locator(".summary")).toBeVisible();
 };
 const lock=()=>page.locator(".panel-heading .actions button").first().tap();
 await login("admin",key);
 await page.getByText("Admin team",{exact:true}).tap();
 await page.locator(".add-staff").tap();
 const form=page.locator(".team-editor");
 await form.locator("[name=username]").fill("helper");
 await form.locator("[name=pass]").fill("Testing#1234");
 await checkEye(form,"pass");
 await form.locator('input[value="3"]').check();
 await form.locator(":scope > button").first().tap();
 await expect(page.locator(".team-list")).toContainText("helper");
 await fit(page);
 await lock();
 await login("helper","Testing#1234");
 await expect(page.locator(".sections button")).toHaveCount(1);
 await expect(page.locator(".sections")).toContainText("Reviews");
 await lock();
 await login("admin",key);
 await page.getByText("Admin team",{exact:true}).tap();
 const row=page.locator(".team-list div.sheet");
 await row.locator("summary").tap();
 await row.locator('input[value="11"]').check();
 await expect(row.locator('input[value="6"]')).toBeChecked();
 await row.locator("form button").tap();
 await expect(page.locator(".team-list [role=status]")).toHaveText("Saved");
 await lock();
 await login("helper","Testing#1234");
 await expect(page.locator(".sections button")).toHaveCount(2);
 await page.getByText("Customers",{exact:true}).tap();
 await fit(page);
 await lock();
 await login("admin",key);
 await page.getByText("Admin team",{exact:true}).tap();
 await row.getByText("Change ID",{exact:true}).tap();
 await form.locator("[name=username]").fill("staff2");
 await form.locator(":scope > button").first().tap();
 await expect(row).toContainText("staff2");
 await page.locator(".team-filter input").fill("staff2");
 await fit(page);
 page.once("dialog",dialog=>dialog.accept());
 await row.locator(".staff-delete").tap();
 await expect(row).toHaveCount(0);
 await page.locator(".team-history summary").tap();
 await expect(page.locator(".team-history")).toContainText("Delete admin");
 await fit(page);
});

test("classic pink birthday showcase and all current gifts", async ({page},info)=>{
  await routes(page,0);
  await page.goto("/bn/");
  await page.evaluate(()=>document.fonts.ready);
  const hero=page.locator(".birthday-hero");
  await expect(hero.locator(".moment .bear")).toBeVisible();
  await expect(hero.locator(".issue-nav")).toHaveCount(0);
  await fit(page);
  await page.screenshot({path:info.outputPath("pink.png"),scale:"css"});
  await hero.locator(".demo-actions button").first().tap();
  await expect(hero.locator(".moment h2")).toHaveText("খুলে দেখবে?");
  await expect(hero.locator(".mini .bear")).toBeVisible();
  await fit(page);
  await page.setViewportSize({width:1158,height:901});
  await page.evaluate(()=>window.scrollTo(0,0));
  await fit(page);
  await page.screenshot({path:info.outputPath("wide.png"),scale:"css"});
  await page.locator(".gift-strip").scrollIntoViewIfNeeded();
  await page.screenshot({path:info.outputPath("shelf.png"),scale:"css"});
});

test("selected slip import and sender list",async({page})=>{
 const key=await signed(page,false,false);
 await page.goto("/bn/admin/#slip%3DABC123456%2C600%2C2025-01-02T13%3A00%3A00");
 await page.locator(".unlock input[name=password]").fill(key);
 await page.locator(".unlock > button:first-of-type").tap();
 const panel=page.locator(".slip-panel");
 await expect(panel).toContainText("ABC123456");
 expect(page.url()).not.toContain("ABC123456");
 await panel.locator("input").fill("bKash");
 await panel.locator("form button").first().tap();
 await expect(panel.locator("[name=sender] option")).toHaveCount(2);
 await panel.locator("[name=sender]").selectOption({index:1});
 await panel.locator("article button").first().tap();
 await expect(panel).toContainText("মেলেনি");
 await expect(panel).toContainText("13:00:00");
 await fit(page);
 expect(await page.evaluate(()=>fetch("/api/receiver/ObocasSMSImport.apk").then(r=>r.status))).toBe(200);
});

test("Moon birthday puzzle and letter", async ({page})=>{
  await routes(page,0);
  await page.goto("/bn/?preview=moon");
  const scene=page.locator(".moonScene");
  await expect(scene).toBeVisible();
  await scene.evaluate(el=>Promise.all(el.getAnimations().map(a=>a.finished)));
  await page.screenshot({path:"/tmp/moon-"+page.viewportSize().width+".png"});
  const next=scene.locator(".moonNext");
  await next.tap();
  await expect(scene.locator(".moonCake")).toBeVisible();
  await next.tap();
  await expect(scene.locator(".moonCake.blown")).toBeVisible();
  await next.tap();
  for(let i=0;i<4;i++)await scene.locator(".moonGrid button").nth(i).tap();
  await expect(next).toHaveText("চিঠি পড়ি");
  await next.tap();
  await expect(scene.locator(".moonLetter")).toContainText("Obocas");
  await next.tap();
  await expect(scene.locator(".moonAlbum")).toBeVisible();
  await next.tap();
  await expect(scene.locator(".moonPrint")).toBeVisible();
  await fit(page);
});

test("Rose birthday complete journey",async({page})=>{
 await routes(page,1);
 await page.goto("/bn/?preview=birthday2");
 const gift=page.locator(".partyGift"), action=gift.locator(".pAction");
 await gift.locator("input").waitFor();await gift.locator(".partyPaper").evaluate(el=>Promise.all(el.getAnimations().map(a=>a.finished)));
 if(page.viewportSize().width===360)await page.screenshot({path:"/tmp/roseLock.png"});
 await gift.locator("input").fill("1234");await action.tap();
 await expect(gift.locator('[role="alert"]')).toBeVisible();
 await gift.locator("input").fill("০০০০");
 for(let i=0;i<=8;i++){
 await action.tap();
 await expect(gift).toHaveAttribute("data-step",String(i));
 await gift.locator('.partyPaper').evaluate(el=>Promise.all(el.getAnimations().map(a=>a.finished)));
 await fit(page);
 if(page.viewportSize().width===360)await page.screenshot({path:'/tmp/party'+i+'.png'});
 if(i===4){await gift.locator(".pTiles button").first().tap();await gift.locator(".pTiles button").last().tap();await action.tap();await expect(gift.locator('p')).toContainText('মিলে গেছে')}
 }
 await action.tap();await expect(gift.locator("input")).toBeVisible()
});

test("Classic homepage and separate ribbon preview", async ({ page }) => {
  await routes(page, 0);
  await page.goto("/bn/");
  await expect(page.locator(".classic-hero .mini strong")).toBeVisible();
  await expect(page.locator(".gift-bow")).toHaveCount(0);
  await page.goto("/bn/?theme=ribbon");
  await expect(page.locator(".gift-bow")).toBeVisible();
  await expect(page.locator(".issue-nav")).toHaveCount(0);
  await page.reload();
  await expect(page.locator(".gift-bow")).toBeVisible();
  await expect(page.locator(".issue-nav")).toHaveCount(0);
  await page.goto("/en/");
  await expect(page.locator(".classic-hero .mini strong")).toBeVisible();
});

test("homepage design switch persists across locales", async ({ page }) => {
  const staff = await signed(page);
  for (const theme of ["ribbon", "classic"]) {
    await page.goto("/bn/admin/");
    if (!(await page.locator(".summary").isVisible())) {
      await page.locator(".unlock input[name=password]").fill(staff);
      await page.locator(".unlock > button:first-of-type").tap();
    }
    await page.locator(".sections button").nth(1).tap();
    const design = page.getByLabel("হোমপেজের ডিজাইন");
    await expect(design).toHaveValue(theme === "ribbon" ? "classic" : "ribbon");
    await design.selectOption(theme);
    await expect(page.locator(".room .sheet > a[href*='?theme=']")).toHaveAttribute("href", "/bn/?theme=" + theme);
    await fit(page);
    await page.locator(".sheet > button").tap();
    await expect(page.locator(".room [role=status]")).toHaveText("সেভ হয়েছে");
    await page.goto("/en/");
    await expect(page.locator(theme === "ribbon" ? ".gift-bow" : ".classic-hero")).toBeVisible();
    await page.goto("/bn/?theme=classic");
    await expect(page.locator(".classic-hero")).toBeVisible();
  }
});

test("hero editor keeps designs and translations separate", async ({ page }) => {
  const staff = await signed(page);
  await page.goto("/bn/admin/");
  await page.locator(".unlock input[name=password]").fill(staff);
  await page.locator(".unlock > button:first-of-type").tap();
  await page.locator(".sections button").nth(1).tap();
  const editor = page.locator(".hero-edit");
  await editor.locator(":scope > summary").tap();
  await editor.locator('[name="hero-title"]').fill("গোলাপি");
  await editor.locator('[name="hero-cta"]').fill("সব দেখুন");
  await editor.locator('[name="hero-action"]').selectOption("collection");
  await editor.locator("details summary").nth(1).tap();
  await editor.locator('[name="hero-message0"]').fill("তোমার উপহার");
  await editor.locator('[name="hero-image0"]').setInputFiles({
    name: "sample.png", mimeType:"image/png", buffer: await page.screenshot({scale:"css"})
  });
  await expect(editor.locator("img")).toBeVisible();
  await editor.locator('[name="edit-hero"]').selectOption("ribbon");
  await expect(editor.locator('[name="hero-title"]')).toHaveValue("");
  await editor.locator('[name="hero-title"]').fill("রিবন");
  await fit(page);
  await page.locator(".sheet > button").tap();
  await expect(page.locator(".room [role=status]")).toHaveText("সেভ হয়েছে");
  await page.goto("/bn/");
  await expect(page.locator(".invitation h1")).toContainText("গোলাপি");
  await expect(page.locator(".moment img")).toBeVisible();
  await expect(page.locator(".moment h2")).toHaveText("তোমার উপহার");
  await page.locator(".make").first().tap();
  await expect(page).toHaveURL(/#collection$/);
  await page.goto("/bn/?theme=ribbon");
  await expect(page.locator(".invitation h1")).toContainText("রিবন");
  await expect(page.locator(".moment svg.bear")).toBeVisible();
  await page.goto("/en/");
  await expect(page.locator(".invitation h1")).toContainText("Birthday");
});

import {zipSync,strToU8} from "fflate";
test("ZIP edition auto publishes, personalizes and opens in a sandbox",async({page})=>{
 const staff=await signed(page);
 await page.goto("/bn/admin/");
 await page.locator(".unlock input[name=password]").fill(staff);
 await page.locator(".unlock > button:first-of-type").tap();
 await page.locator(".sections button").nth(7).tap();
 const upload=page.locator('[name=templateZip]');
 const put=html=>upload.setInputFiles({name:"gift.zip",mimeType:"application/zip",buffer:Buffer.from(zipSync({"gift/index.html":strToU8(html),"gift/style.css":strToU8("h1{color:rgb(42, 42, 42)}")}))});
 await put("<script>void 0</script>");
 await expect(page.locator(".zip-import [role=alert]")).toBeVisible();
 await put('<title>Garden</title><link rel="stylesheet" href="style.css"><h1>{{to}}</h1><details><summary>Open</summary><p>{{note}}</p></details>');
 await expect(page.locator(".room [role=status]")).toHaveText("সেভ হয়েছে",{timeout:9000});
 await fit(page);
 await page.goto("/bn/");
 const tile=page.locator(".pattern-card");
 await expect(tile).toContainText("Garden");
 await tile.locator(".pattern-actions button").first().tap();
 await expect(tile.frameLocator("iframe").locator("h1")).toHaveCSS("color","rgb(42, 42, 42)");
 await tile.locator(".pattern-actions button").last().tap();
 await page.locator(".names input").first().fill("রিয়া");
 await page.locator(".names input").last().fill("নিলা");
 await page.locator(".panel textarea").first().fill("Love <b>you</b>");
 await page.locator("form.panel > button:last-child").tap();
 const link=await page.locator(".ready textarea").inputValue();
 await page.goto("/bn/open/"+new URL(link).hash);
 await expect(page.locator(".imported-gift iframe")).toHaveAttribute("sandbox","");
 const frame=page.frameLocator(".imported-gift iframe");
 await expect(frame.locator("h1")).toHaveText("রিয়া");
 await frame.locator("summary").tap();
 await expect(frame.locator("p")).toHaveText("Love <b>you</b>");
 await fit(page);
});

test("ZIP edition sample roundtrip",async({page},info)=>{
  const staff=await signed(page);
  await page.goto("/bn/admin/");
  await page.locator(".unlock input[name=password]").fill(staff);
  await page.locator(".unlock > button:first-of-type").tap();
  await page.locator(".sections button").nth(7).tap();
  const saved=page.waitForEvent("download");
  await page.locator(".zip-import button").tap();
  const path=info.outputPath("sample.zip");
  await (await saved).saveAs(path);
  await page.locator('[name=templateZip]').setInputFiles(path);
  await expect(page.locator("[name=templateTitle]")).toHaveValue("রঙিন চিঠি");
  await expect(page.frameLocator(".pattern-editor iframe").locator("summary")).toHaveText("চিঠি খুলি");
});

test("ZIP edition drop publishes large isolated JS", async ({page})=>{
  const staff=await signed(page);
  await page.goto("/bn/admin/");
  await page.locator(".unlock input[name=password]").fill(staff);
  await page.locator(".unlock > button:first-of-type").tap();
  await page.locator(".sections button").nth(7).tap();
  const zip=zipSync({
    "gift/index.html":strToU8('<title>Lights</title><button>Open</button><script src="./app.js"></script>'),
    "gift/app.js":strToU8('document.querySelector("button").onclick=function(){try{this.textContent=parent.document.title}catch{this.textContent="Isolated"}}'),
    "gift/photo.png":randomBytes(1100000)
  });
  await page.locator('.zip-import').evaluate((el,data)=>{
    const file=new File([Uint8Array.from(atob(data),c=>c.charCodeAt(0))],"lights.zip");
    const event=new Event("drop",{bubbles:true,cancelable:true});
    Object.defineProperty(event,"dataTransfer",{value:{files:[file]}});
    el.dispatchEvent(event);
  },Buffer.from(zip).toString("base64"));
  await expect(page.locator("[name=templateTitle]")).toHaveValue("Lights",{timeout:15000});
  await page.goto("/bn/");
  const tile=page.locator(".pattern-card");
  await tile.locator(".pattern-actions button").first().tap();
  await expect(tile.locator("iframe")).toHaveAttribute("sandbox","allow-scripts");
  const button=tile.frameLocator("iframe").locator("button");
  await button.tap();
  await expect(button).toHaveText("Isolated");
});

test("desktop ZIP drop outside upload box",async({browser,browserName},info)=>{
  test.skip(browserName!=="chromium","Uses desktop Chromium file drag protocol");
  const page=await browser.newPage({viewport:{width:1440,height:900}});
  try {
    const staff=await signed(page);
    await page.goto(origin+"/bn/admin/");
    await page.locator(".unlock input[name=password]").fill(staff);
    await page.locator(".unlock > button:first-of-type").click();
    await page.locator(".sections button").nth(7).click();
    await expect(page.locator(".zip-import")).toBeVisible();
    const client=await page.context().newCDPSession(page);
    async function drop(name,entries){
      const path=info.outputPath(name);
      (await import("node:fs")).writeFileSync(path,zipSync(entries));
      for(const type of ["dragEnter","dragOver","drop"]){
        await client.send("Input.dispatchDragEvent",{type,x:36,y:80,data:{items:[],files:[path],dragOperationsMask:1}});
      }
    }
    await drop("bad.zip",{"readme.md":strToU8("test")});
    await expect(page.locator(".zip-import [role=alert]")).toContainText("index.html");
    await expect(page.locator(".zip-selected")).toContainText("bad.zip");
    await page.locator(".sections button").nth(9).click();
    await drop("good.zip",{
      "site/README.md":strToU8("demo"),
      "site/index.html":strToU8('<title>Desktop</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Example"><h1>Waiting</h1><script src="/app.js"></script>'),
      "site/app.js":strToU8('document.querySelector("h1").textContent=window.__PERSONALIZED__.senderName')
    });
    await expect(page.locator(".zip-selected")).toContainText("good.zip");
    await expect(page.locator(".zip-import strong[aria-live]")).toContainText("Desktop");
    await page.locator(".sections button").nth(7).click();
    await expect(page.frameLocator(".pattern-editor iframe").locator("h1")).toHaveText("Obocas");
  } finally {await page.close()}
});
