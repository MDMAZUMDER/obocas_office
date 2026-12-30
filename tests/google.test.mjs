import { test } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { generateKeyPair, exportJWK, SignJWT } from "jose";
import { googleGate } from "../worker/google.mjs";

test("Google gate, verified identity, public recipient, session revocation", async (t) => {
  const db = new DatabaseSync(":memory:");
  for (const name of [
    "0001_members",
    "0002_sessions",
    "0003_shop",
    "0004_controls",
    "0005_login",
    "0006_google_identity",
    "0007_payments",
    "0010_payment_item",
    "0011_abuse_limits",
  ])
    db.exec(readFileSync("drizzle/" + name + ".sql", "utf8"));
  const client = "test.apps.googleusercontent.com",
    origin = "https://obocas.test";
  const env = {
    GOOGLE_CLIENT_ID: client,
    GOOGLE_VAULT_SECRET: "a".repeat(64),
    DB: {
      prepare: (s) => ({
        bind: (...args) => ({
          first: () => db.prepare(s).get(...args),
          run: () => ({ meta: db.prepare(s).run(...args) }),
        }),
      }),
    },
  };
  function call(path, cookie = "", data) {
    const body = JSON.stringify(data);
    return googleGate(
      new Request(origin + path, {
        method: body ? "POST" : "GET",
        headers: {
          cookie,
          origin,
          "content-type": "application/json",
          "content-length": String(body?.length || 0),
        },
        body,
      }),
      env,
    );
  }
  const response = await call("/bn/gifts/");
  const cookie = response.headers.get("set-cookie").split(";")[0];
  const html = await response.text();
  const nonce = html.match(/nonce:'([a-f0-9]+)'/)[1];
  assert.match(html, /লগইন/);
  assert.equal(await call("/bn/open/"), null);
  assert.equal(await call("/api/cards/" + "b".repeat(64)), null);
  assert.equal(
    (await call("/api/cards/" + "b".repeat(64), "", {})).status,
    401,
  );
  assert.equal(await call("/api/member"), null);
  assert.equal((await call("/api/member", "", {})).status, 401);
  for (const path of ["/bn/", "/en/pink/", "/ar/support/"])
    assert.equal(await call(path), null);
  assert.match(await (await call("/bn/?create=0")).text(), /id="signin"/);
  const { privateKey, publicKey } = await generateKeyPair("RS256");
  const jwk = await exportJWK(publicKey);
  t.mock.method(globalThis, "fetch", async () =>
    Response.json({ keys: [{ ...jwk, kid: "test" }] }),
  );
  const credential = await new SignJWT({
    nonce,
    email_verified: true,
    email: "demo@example.com",
    name: "Demo",
  })
    .setSubject("user123")
    .setIssuedAt()
    .setExpirationTime("5m")
    .setAudience(client)
    .setIssuer("https://accounts.google.com")
    .setProtectedHeader({ alg: "RS256", kid: "test" })
    .sign(privateKey);
  assert.equal(
    (
      await call("/api/google", "__Host-obocas=" + "0".repeat(64), {
        credential,
      })
    ).status,
    401,
  );
  const signed = await call("/api/google", cookie, { credential });
  assert.equal(signed.status, 200);
  const sid = signed.headers.get("set-cookie").split(";")[0];
  assert.equal(await call("/bn/gifts/", sid), null);
  const account = await (await call("/api/session", sid)).json();
  assert.ok((await (await call("/api/profile", sid)).json()).last_login > 0);
  const identity = await (await call("/api/profile", sid)).json();
  assert.equal(identity.email, "demo@example.com");
  assert.equal(identity.google_name, "Demo");
  assert.equal(
    (await call("/api/profile", sid, { importAge: 28, email: identity.email }))
      .status,
    400,
  );
  assert.equal(identity.age, null);
  assert.equal(account.name, "Demo");
  assert.match(account.key, /^[0-9a-f]{64}$/);
  assert.equal((await call("/api/logout", sid, {})).status, 200);
  assert.equal((await call("/api/session", sid)).status, 401);
  db.close();
});

test("catalog, gift information and sitemap are public with Google enabled", async () => {
  const env = { GOOGLE_CLIENT_ID: "test.apps.googleusercontent.com" };
  for (const path of ["obocas-gift-v1.jpg","sitemap.xml", "en/templates/", "bn/ideas/", "ar/privacy/", "bn/terms/", "en/shipping/", "ar/refund/", "en/about/", "bn/complaints/"]) {
    assert.equal(await googleGate(new Request("https://obocas.test/" + path), env), null, path);
  }
});
