import { test } from "node:test";
import assert from "node:assert/strict";
import { storage } from "../worker/storage.mjs";
const env = {
  SUPABASE_URL: "https://abcdefghijklmnopqrst.supabase.co",
  SUPABASE_SECRET_KEY: "sb_secret_mock",
};
const id = "a".repeat(64);
test("private bucket setup, encrypted object roundtrip, expiry and duplicates", async () => {
  let obj,
    created = false;
  const st = storage(env, async (url, init) => {
    assert.equal(init.headers.apikey, env.SUPABASE_SECRET_KEY);
    assert.equal(init.redirect, "error");
    if (url.endsWith("/bucket")) {
      assert.equal(JSON.parse(init.body).public, false);
      created = true;
      return Response.json({});
    }
    if (url.endsWith("/bucket/obocas-gifts"))
      return created
        ? Response.json({ public: false })
        : Response.json({ statusCode: "404" }, { status: 400 });
    if (init.method === "POST") {
      assert.equal(init.headers["x-upsert"], "false");
      if (obj) return Response.json({ error: "Duplicate" }, { status: 400 });
      obj = JSON.parse(init.body);
      return Response.json({});
    }
    assert.ok(
      url.endsWith("/object/authenticated/obocas-gifts/" + id + ".json"),
    );
    return obj ? Response.json(obj) : Response.json({}, { status: 404 });
  });
  await st.setup();
  assert.equal(await st.get(id), null);
  const options = { customMetadata: { until: "1234" } };
  assert.ok(await st.put(id, "p1.test", options));
  assert.equal(await st.put(id, "p1.other", options), null);
  assert.deepEqual(await st.get(id), { body: "p1.test", ...options });
});
test("reject public bucket, auth errors and unexpected hosts", async () => {
  assert.throws(() => storage({ ...env, SUPABASE_URL: "https://example.org" }));
  await assert.rejects(
    storage(env, async () => Response.json({ public: true })).setup(),
  );
  await assert.rejects(
    storage(env, async () => Response.json({}, { status: 403 })).get(id),
  );
});
