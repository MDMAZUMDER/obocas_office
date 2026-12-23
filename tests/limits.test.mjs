import { test } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { edgeLimit, limit, staffGate } from "../worker/limits.mjs";
function setup(t) {
  const sql = new DatabaseSync(":memory:");
  t.after(() => sql.close());
  sql.exec(readFileSync("drizzle/0011_abuse_limits.sql", "utf8"));
  const DB = {
    prepare(q) {
      const s = sql.prepare(q);
      return {
        bind: (...a) => ({ first: () => s.get(...a), run: () => s.run(...a) }),
      };
    },
  };
  return { DB, sql };
}
test("login bursts, independent wallets, privacy, expiry and spoofed forwarding", async (t) => {
  const { DB, sql } = setup(t);
  const hit = (ip, path = "google") =>
    edgeLimit(
      new Request("https://obocas.test/api/" + path, {
        method: "POST",
        headers: {
          "cf-connecting-ip": ip,
          "x-forwarded-for": String(Math.random()),
        },
      }),
      { DB },
    );
  const ip = "192.0.2.12";
  for (let i = 0; i < 10; i++) assert.equal(await hit(ip), null);
  for (let i = 0; i < 5; i++) assert.equal((await hit(ip)).status, 429);
  assert.ok(Number((await hit(ip)).headers.get("retry-after")) > 800);
  assert.equal(await hit(ip, "payments/receipt"), null);
  assert.equal(await hit("192.0.2.13"), null);
  assert.ok(
    !JSON.stringify(sql.prepare("SELECT * FROM abuse_limits").all()).includes(
      ip,
    ),
  );
});
test("atomic cap, reset, fixed ban and recovery", async (t) => {
  const { DB } = setup(t);
  const hit = (now) => limit(DB, "claim", "user:abc", now);
  const batch = await Promise.all(Array.from({ length: 10 }, () => hit(100)));
  assert.equal(batch.filter((r) => !r).length, 8);
  assert.equal(await hit(400), null);
  for (let i = 0; i < 11; i++) await hit(401);
  assert.equal((await hit(402)).headers.get("retry-after"), "899");
  assert.equal(await hit(1301), null);
});
test("staff failures lock only that operator", async (t) => {
  const { DB } = setup(t);
  for (let i = 0; i < 5; i++) await staffGate(DB, "operator", false);
  assert.equal((await staffGate(DB, "operator", true)).status, 429);
  assert.equal(await staffGate(DB, "other", true), null);
});
