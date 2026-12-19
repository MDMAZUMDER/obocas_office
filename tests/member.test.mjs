import { test } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { createKey, member } from "../src/lib/member.ts";
import worker from "../worker/index.mjs";

test("account sync, access separation, encrypted bookmarks, support replies and limits", async (t) => {
  const db = new DatabaseSync(":memory:");
  for (const file of ["0000_cards", "0001_members"])
    db.exec(readFileSync("drizzle/" + file + ".sql", "utf8"));
  const staff = createKey();
  const env = {
    SUPPORT_DIGEST: createHash("sha256").update(staff).digest("hex"),
    DB: {
      prepare(sql) {
        const stmt = db.prepare(sql);
        return {
          all: () => ({ results: stmt.all() }),
          bind(...params) {
            return {
              run: () => ({ meta: stmt.run(...params) }),
              first: () => stmt.get(...params),
              all: () => ({ results: stmt.all(...params) }),
            };
          },
        };
      },
    },
  };
  const origin = "https://example.org";
  t.mock.method(globalThis, "fetch", async (path, init) => {
    const req = new Request(origin + path, init);
    req.headers.set("origin", origin);
    req.headers.set("content-length", String(Buffer.byteLength(init.body)));
    return worker.fetch(req, env);
  });
  const one = createKey(),
    two = createKey();
  await assert.rejects(member(one, "list"), /403/);
  await member(one, "create");
  await member(two, "create");
  const link = "/bn/#g" + "A".repeat(22);
  await member(one, "save", link, "স্মৃতি");
  await member(one, "save", link, "স্মৃতি");
  const result = await member(one, "list");
  assert.equal(result.gifts.length, 1);
  assert.equal(result.gifts[0].link, link);
  assert.equal(result.gifts[0].name, "স্মৃতি");
  const stored = JSON.stringify(db.prepare("select * from bookmarks").all());
  for (const part of ["স্মৃতি", link, one]) assert(!stored.includes(part));
  assert.deepEqual((await member(two, "list")).gifts, []);
  await member(two, "forget", result.gifts[0].item);
  assert.equal((await member(one, "list")).gifts.length, 1);
  await member(one, "forget", result.gifts[0].item);
  assert.deepEqual((await member(one, "list")).gifts, []);
  await member(one, "ask", "", "কীভাবে গিফট সেভ করব?");
  const { tickets } = await member(staff, "inbox");
  assert.equal(tickets.length, 1);
  assert.deepEqual((await member(two, "list")).tickets, []);
  await assert.rejects(member(one, "inbox"), /403/);
  await assert.rejects(member(two, "reply", tickets[0].id, "no"), /403/);
  await member(staff, "reply", tickets[0].id, "অ্যাকাউন্টে রাখুন নির্বাচন করুন।");
  assert.match((await member(one, "list")).tickets[0].answer, /নির্বাচন/);
  await assert.rejects(
    member(staff, "reply", tickets[0].id, "duplicate"),
    /409/,
  );
  await member(one, "review", "5", "Great");
  const pending = (await member(staff, "inbox")).reviews[0];
  await assert.rejects(member(two, "approve", pending.id), /403/);
  const publicReviews = async () =>
    (
      await (
        await worker.fetch(new Request(origin + "/api/member"), env)
      ).json()
    ).reviews;
  assert.equal((await publicReviews()).length, 0);
  await member(staff, "approve", pending.id);
  assert.equal((await publicReviews())[0].message, "Great");
  await member(staff, "reject", pending.id);
  assert.equal((await publicReviews()).length, 0);
  for (let i = 0; i < 9; i++) await member(one, "ask", "", "help");
  await assert.rejects(member(one, "ask", "", "help"), /429/);
  db.close();
});
