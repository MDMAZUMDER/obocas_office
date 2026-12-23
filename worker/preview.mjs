import { createServer } from "node:http";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import worker from "../dist/server/index.js";
const db = new DatabaseSync(":memory:");
db.exec(readFileSync("drizzle/0000_cards.sql", "utf8"));
db.exec(readFileSync("drizzle/0001_members.sql", "utf8"));
db.exec(readFileSync("drizzle/0002_sessions.sql", "utf8"));
db.exec(readFileSync("drizzle/0003_shop.sql", "utf8"));
db.exec(readFileSync("drizzle/0004_controls.sql", "utf8"));
db.exec(readFileSync("drizzle/0005_login.sql", "utf8"));
db.exec(readFileSync("drizzle/0006_google_identity.sql", "utf8"));
db.exec(readFileSync("drizzle/0007_payments.sql", "utf8"));
db.exec(readFileSync("drizzle/0010_payment_item.sql", "utf8"));
db.exec(readFileSync("drizzle/0011_abuse_limits.sql","utf8"));
const objects = new Map();
const env = {
  DB: {
    prepare(sql) {
      const stmt = db.prepare(sql);
      return {
        first: () => stmt.get(),
        all: () => ({ results: stmt.all() }),
        bind(...args) {
          const stmt = db.prepare(sql);
          return {
            run: () => ({ meta: stmt.run(...args) }),
            first: () => stmt.get(...args),
            all: () => ({ results: stmt.all(...args) }),
          };
        },
      };
    },
  },
  BUCKET: {
    put: (id, body) => {
      objects.set(id, body);
      return {};
    },
    get: (id) => (objects.has(id) ? { body: objects.get(id) } : null),
  },
};
const arg = (flag, fallback) =>
  process.argv.includes(flag)
    ? process.argv[process.argv.indexOf(flag) + 1]
    : fallback;
createServer(async (req, res) => {
  try {
    const data = [];
    for await (const part of req) data.push(part);
    const response = await worker.fetch(
      new Request("http://" + req.headers.host + req.url, {
        method: req.method,
        headers: {...req.headers,"cf-connecting-ip":req.socket.remoteAddress},
        body: data.length ? Buffer.concat(data) : undefined,
      }),
      env,
    );
    res.writeHead(response.status, Object.fromEntries(response.headers));
    res.end(Buffer.from(await response.arrayBuffer()));
  } catch {
    res.writeHead(500);
    res.end();
  }
}).listen(Number(arg("--port", "4173")), arg("--host", "127.0.0.1"));
