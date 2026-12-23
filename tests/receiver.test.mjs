import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

test("legacy receiver binds once, never follows a wallet change", t => {
  const db = new DatabaseSync(":memory:");
  t.after(() => db.close());
  const migrate = name => db.exec(readFileSync("drizzle/" + name + ".sql", "utf8"));
  migrate("0003_shop");
  migrate("0007_payments");
  const key = "a".repeat(64);
  db.prepare("INSERT INTO payment_device VALUES(1,?)").run(key);
  const set = bkash => db.prepare("INSERT OR REPLACE INTO shop_settings VALUES(1,1,?)")
    .run(JSON.stringify({ payment: { enabled: true, bkash, nagad: "01800000000" } }));
  for (const number of ["01700000000", "01900000000"]) {
    set(number);
    migrate("0013_receiver_binding");
    assert.equal(db.prepare("SELECT digest FROM payment_device").get().digest,
      key + ":01700000000:01800000000");
  }
});
