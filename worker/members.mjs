import {staffGate} from "./limits.mjs";
export async function memberEndpoint(req, env, actor, staff=false) {
  const reply = (obj, status = 200) =>
    Response.json(obj, {
      status,
      headers: {
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  if (req.method === "GET")
    return reply({
      reviews: (
        await env.DB.prepare(
          "SELECT id,stars,message FROM reviews WHERE approved=1 ORDER BY created DESC LIMIT 20",
        ).all()
      ).results,
    });
  const denied = () => reply({}, 403);
  if (
    req.method !== "POST" ||
    req.headers.get("Origin") !== new URL(req.url).origin ||
    req.headers.get("content-type") !== "application/json"
  )
    return denied();
  if (Number(req.headers.get("content-length") ?? Infinity) > 8192)
    return reply({}, 413);
  const key = req.headers.get("x-obocas") || "";
  if (!/^[a-f0-9]{64}$/.test(key)) return denied();
  const hash = async (text) =>
    Array.from(
      new Uint8Array(
        await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)),
      ),
      (n) => n.toString(16).padStart(2, "0"),
    ).join("");
  const owner = await hash(key);
  const input = await req.json().catch(() => null);
  if (!input || typeof input.action !== "string") return reply({}, 400);
  const { action, item, payload } = input;
  const sql = (s, ...args) =>
    args.length ? env.DB.prepare(s).bind(...args) : env.DB.prepare(s);
  if(Array.isArray(staff)&&!staff.includes(3))return denied();
  if(staff && !["inbox","approve","reject"].includes(action))return denied();
  const validText =
    typeof payload === "string" &&
    payload.trim().length > 0 &&
    payload.length <= 1000;
  const idOK = typeof item === "string" && /^[0-9a-f-]{36}$/.test(item);
  if (["inbox", "approve", "reject"].includes(action)) {
    const valid=staff || !!env.SUPPORT_DIGEST && owner===env.SUPPORT_DIGEST;
    const blocked=await staffGate(env.DB,actor,valid);
    if(blocked)return blocked;
    if(!valid)return denied();
    if (action === "approve" || action === "reject") {
      if (!idOK) return reply({}, 400);
      await sql(
        action === "approve"
          ? "UPDATE reviews SET approved=1 WHERE id=?"
          : "DELETE FROM reviews WHERE id=?",
        item,
      ).run();
    }
    return reply({
      reviews: (
        await sql(
          "SELECT id,stars,message,approved FROM reviews ORDER BY approved, created DESC LIMIT 100",
        ).all()
      ).results,
    });
  }
  if (owner === env.SUPPORT_DIGEST) return denied();
  if (action === "create") {
    const info = await sql(
      "INSERT OR IGNORE INTO members(id) VALUES(?)",
      owner,
    ).run();
    if (!info.meta.changes) return reply({}, 409);
  } else if (
    !(await sql(
      "SELECT id FROM members WHERE id=? AND suspended=0",
      owner,
    ).first())
  )
    return denied();
  switch (action) {
    case "create":
    case "list":
      break;
    case "review":
      if (
        !validText ||
        payload.length > 300 ||
        !["1", "2", "3", "4", "5"].includes(item)
      )
        return reply({}, 400);
      await sql(
        "INSERT OR REPLACE INTO reviews(owner,id,stars,message) VALUES (?,?,?,?)",
        owner,
        crypto.randomUUID(),
        Number(item),
        payload.trim(),
      ).run();
      break;
    case "save": {
      if (
        typeof item !== "string" ||
        !/^([a-f0-9]{64})$/.test(item) ||
        typeof payload !== "string" ||
        !/^[A-Za-z0-9+\/]{16}\.[A-Za-z0-9+\/=]{40,1900}$/.test(payload)
      )
        return reply({}, 400);
      const result = await sql(
        "INSERT INTO bookmarks(owner,item,payload) SELECT ?,?,? WHERE (SELECT count(*) FROM bookmarks WHERE owner=?)<200 OR EXISTS(SELECT 1 FROM bookmarks WHERE owner=? AND item=?) ON CONFLICT(owner,item) DO UPDATE SET payload=excluded.payload",
        owner,
        item,
        payload,
        owner,
        owner,
        item,
      ).run();
      if (!result.meta.changes) return reply({}, 429);
      break;
    }
    case "forget":
      if (typeof item !== "string") return reply({}, 400);
      await sql(
        "DELETE FROM bookmarks WHERE owner=? AND item=?",
        owner,
        item,
      ).run();
      break;
    default:
      return reply({}, 400);
  }
  const gifts = await sql(
    "SELECT item,payload FROM bookmarks WHERE owner=? ORDER BY created DESC,rowid DESC",
    owner,
  ).all();
  return reply({ gifts: gifts.results });
}
