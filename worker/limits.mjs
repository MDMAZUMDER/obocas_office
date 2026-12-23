// Scope bans so a noisy browser cannot interrupt receipt delivery on shared Wi-Fi.
// Each rule is [allowed requests, window seconds, extra attempts before ban].
const rules = {
  staffErrors: [5, 300, 3],
  adminLogin: [5, 300, 3],
  login: [10, 300, 5],
  admin: [90, 60, 10],
  receipt: [240, 60, 30],
  giftWrite: [12, 60, 5],
  giftRead: [120, 60, 20],
  payment: [90, 60, 15],
  account: [60, 60, 10],
  read: [180, 60, 30],
  page: [120, 60, 20],
  start: [8, 300, 4],
  claim: [8, 300, 4],
  status: [30, 60, 10],
  publish: [6, 60, 4],
  staff: [60, 60, 10],
};
const penalty = 900;
function group(path, method) {
  const write = method !== "GET" && method !== "HEAD";
  if (path === "/api/admin/login") return "adminLogin";
  if (path === "/api/google") return "login";
  if (path === "/api/payments/receipt") return "receipt";
  if (path === "/api/payments") return "payment";
  if (path === "/api/shop" && write) return "admin";
  if (/^\/api\/(cards|boxes)\//.test(path))
    return write ? "giftWrite" : "giftRead";
  if (path.startsWith("/api/")) return write ? "account" : "read";
  if (method === "GET" && path.startsWith("/_next/static/")) return null;
  return "page";
}
function denied(seconds) {
  return Response.json(
    { error: "rate_limited", retryAfter: seconds },
    {
      status: 429,
      headers: {
        "Retry-After": String(seconds),
        "Cache-Control": "private, no-store",
      },
    },
  );
}
// The edge must overwrite CF-Connecting-IP. Never use client-controlled forwarding headers.
async function identifier(env, ip) {
  const secret = env.GOOGLE_VAULT_SECRET || env.SUPPORT_DIGEST || "local";
  const bytes = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode("abuse-v1|" + secret + "|" + ip),
  );
  return Array.from(new Uint8Array(bytes).slice(0, 16), (x) =>
    x.toString(16).padStart(2, "0"),
  ).join("");
}
const bans = new Map();
const fallback = new Map();
export async function limit(
  db,
  scope,
  identity,
  now = Math.floor(Date.now() / 1000),
) {
  const [cap, seconds, extra] = rules[scope],
    bucket = scope + ":" + identity;
  // Once the counter reaches cap + extra, the block is not extended by retries.
  const until = bans.get(bucket);
  if (until > now) return denied(until - now);
  if (until) bans.delete(bucket);
  const row = await db
    .prepare(
      `INSERT INTO abuse_limits(bucket,hits,expires) VALUES(?,1,?)
   ON CONFLICT(bucket) DO UPDATE SET
   hits=CASE WHEN expires<=? THEN 1 ELSE hits+1 END,
   expires=CASE WHEN expires<=? THEN excluded.expires
     WHEN hits+1=? THEN ? ELSE expires END
   RETURNING hits,expires`,
    )
    .bind(bucket, now + seconds, now, now, cap + extra, now + penalty)
    .first();
  if (row.hits >= cap + extra) {
    if (bans.size >= 4096) bans.delete(bans.keys().next().value);
    bans.set(bucket, row.expires);
  }
  if (row.hits === 1 && Math.random() < 0.04) {
    await db
      .prepare(
        "DELETE FROM abuse_limits WHERE bucket IN (SELECT bucket FROM abuse_limits WHERE expires<=? ORDER BY expires LIMIT 100)",
      )
      .bind(now)
      .run();
  }
  return row.hits > cap ? denied(row.expires - now) : null;
}
export async function edgeLimit(request, env) {
  const scope = group(new URL(request.url).pathname, request.method);
  if (!scope) return null;
  const ip = request.headers.get("cf-connecting-ip");
  if (ip && /^[0-9a-f:.]{2,45}$/i.test(ip))
    return limit(
      env.DB,
      scope,
      "ip:" + (await identifier(env, ip.toLowerCase())),
    );
  // Hosts without trusted address metadata get a high shared burst ceiling, never an IP ban.
  const now = Math.floor(Date.now() / 1000);
  const [cap, seconds] = rules[scope];
  let row = fallback.get(scope);
  if (!row || row.expires <= now)
    fallback.set(scope, (row = { hits: 0, expires: now + seconds }));
  return ++row.hits > cap * 20 ? denied(row.expires - now) : null;
}

// The two admin endpoints share one failed-key budget per signed-in operator.
export async function staffGate(db, owner, valid) {
  if (!owner) return null;
  const identity = "user:" + owner;
  if (!valid) return limit(db, "staffErrors", identity);
  const state = await db
    .prepare("SELECT hits,expires FROM abuse_limits WHERE bucket=?")
    .bind("staffErrors:" + identity)
    .first();
  const left = state?.expires - Math.floor(Date.now() / 1000);
  if (left > 0 && state.hits >= rules.staffErrors[0]) return denied(left);
  return null;
}
