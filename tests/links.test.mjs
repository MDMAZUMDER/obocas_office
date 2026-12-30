import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { giftUrl, saveGift, loadGift, seal } from "../src/lib/card.ts";
import worker from "../worker/index.mjs";
test("encrypted short links, legacy links and passwords", async (t) => {
  const db = new DatabaseSync(":memory:");
  db.exec(readFileSync("drizzle/0000_cards.sql", "utf8"));
  db.exec(readFileSync("drizzle/0003_shop.sql", "utf8"));
  const env = {
    DB: {
      prepare(sql) {
        return {
          bind(...args) {
            const stmt = db.prepare(sql);
            return {
              run: () => ({ meta: stmt.run(...args) }),
              first: () => stmt.get(...args),
            };
          },
        };
      },
    },
  };
  const origin = "https://example.org";
  t.mock.method(globalThis, "fetch", async (path, init) => {
    const req = new Request(origin + path, init);
    if (init) {
      req.headers.set("origin", origin);
      req.headers.set("content-length", String(init.body.length));
    }
    return worker.fetch(req, env);
  });
  for (const note of ["hello", "উপহার".repeat(60), "مبروك"])
    for (const pw of ["", "strong password"]) {
      const card = { theme: 1, to: "এক", from: "দুই", note };
      const token = await saveGift(card, pw);
      assert.equal(token.length, 23);
      assert.deepEqual(await loadGift(token, pw), card);
      assert.deepEqual(await loadGift(await seal(card, pw), pw), card);
      if (pw) await assert.rejects(loadGift(token, "incorrect"));
    }
  assert.equal(db.prepare("select count(*) as n from cards").get().n, 6);
  const gift = { theme: 1, from: "A", to: "B", note: "hello" };
  for (const invalid of ["", "1234", "123456", "12x34"])
    await assert.rejects(saveGift(gift, invalid, false, true));
  const pinLink = await saveGift(gift, "01234", false, true);
  assert.match(pinLink, /^n/);
  await assert.rejects(loadGift(pinLink, ""));
  assert.deepEqual(await loadGift(pinLink, "01234"), gift);
  db.close();
});

test("all themes and encrypted media take the object storage route", async (t) => {
  const store = new Map();
  const env = {
    DB: { prepare: () => ({ bind: () => ({ first: () => null }) }) },
    BUCKET: {
      put: (id, body) => {
        store.set(id, body);
        return {};
      },
      get: (id) => (store.has(id) ? { body: store.get(id) } : null),
    },
  };
  t.mock.method(globalThis, "fetch", async (path, init) => {
    const origin = "https://example.org";
    const req = new Request(origin + path, init);
    if (init) {
      req.headers.set("origin", origin);
      req.headers.set("content-length", String(init.body.length));
    }
    return worker.fetch(req, env);
  });
  const card = {
    theme: 18,
    to: "A",
    from: "B",
    note: "hello",
    photos: ["data:image/jpeg;base64," + "a".repeat(140000)],
    captions: ["one"],
    reasons: ["two"],
    date: "2026-01-01",
    milestones: "first",
    font: 2,
    song: "data:audio/mpeg;base64,AAA=",
    movie: "data:video/mp4;base64,AAA=",
  };
  for (let i = 0; i < 20; i++)
    assert.deepEqual(
      await loadGift(await seal({ ...card, theme: i }, ""), ""),
      { ...card, theme: i },
    );
  const token = await saveGift(card, "a long password");
  assert.equal(token.length, 23);
  assert.equal(store.size, 1);
  assert.deepEqual(await loadGift(token, "a long password"), card);
  await assert.rejects(loadGift(token, "bad"));
  await assert.rejects(
    loadGift(await seal({ ...card, photos: ["javascript:bad"] }, ""), ""),
  );
});

test("sharing accepts only short OBocas gift URLs", () => {
  const token = "g" + "a".repeat(22);
  for (const locale of ["bn", "en", "ar"])
    assert.equal(giftUrl(locale, token), `https://obocas.com/${locale}/#${token}`);
  for (const value of ["about:srcdoc?lang=en", "data:text/html,x", token + "?to=x"]) {
    assert.throws(() => giftUrl("en", value));
    assert.throws(() => giftUrl(value, token));
  }
});
