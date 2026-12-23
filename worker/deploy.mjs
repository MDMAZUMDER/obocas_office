import { storage } from "./storage.mjs";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { parseEnv } from "node:util";

const config = JSON.parse(readFileSync("wrangler.json", "utf8"));
const file = ".env.cloudflare";
const e = parseEnv(readFileSync(file, "utf8"));
if (
  !/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(e.D1_DATABASE_ID) ||
  /^0{8}-0000-0000-0000-0{12}$/.test(e.D1_DATABASE_ID)
)
  throw Error("Set D1_DATABASE_ID");
if (
  !/^[\w-]+\.apps\.googleusercontent\.com$/.test(e.GOOGLE_CLIENT_ID) ||
  !(e.GOOGLE_VAULT_SECRET?.length >= 32) ||
  !/^([a-f0-9]{64})$/.test(e.ADMIN_KEY)
)
  throw Error("Check Google and admin configuration");
config.d1_databases[0].database_id = e.D1_DATABASE_ID;
const secrets = {
  SUPABASE_URL: e.SUPABASE_URL,
  SUPABASE_SECRET_KEY: e.SUPABASE_SECRET_KEY,
  GOOGLE_CLIENT_ID: e.GOOGLE_CLIENT_ID,
  GOOGLE_VAULT_SECRET: e.GOOGLE_VAULT_SECRET,
  SUPPORT_DIGEST: createHash("sha256").update(e.ADMIN_KEY).digest("hex"),
};
const cf = "wrangler.production.json";
writeFileSync(cf, JSON.stringify(config, null, 2));
const run = (...args) =>
  execFileSync(
    process.execPath,
    ["node_modules/wrangler/bin/wrangler.js", ...args, "--config", cf],
    { stdio: "inherit" },
  );
run("deploy", "--dry-run");
await storage(secrets).setup();
run("d1", "migrations", "apply", "DB", "--remote");
const dir = mkdtempSync(join(tmpdir(), "obocas-"));
try {
  const path = join(dir, "secrets.json");
  writeFileSync(path, JSON.stringify(secrets), { mode: 0o600 });
  run("deploy", "--secrets-file", path);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
