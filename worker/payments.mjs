import {limit} from "./limits.mjs";
const reply = (body = {}, status = 200) =>
  Response.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
const phone = (n) => typeof n === "string" && /^01[3-9][0-9]{8}$/.test(n);
const wallet = (v) => v === "bkash" || v === "nagad";
const txid = (v) => typeof v === "string" && /^[A-Z0-9]{6,32}$/.test(v);
const amount = (v) => Number.isSafeInteger(v) && v >= 1 && v <= 25000;
const now = () => Math.floor(Date.now() / 1000);
const sql = (db, s, ...args) => db.prepare(s).bind(...args);
const validItem = (k) =>
  typeof k === "string" && /^(?:[0-9]|1[0-9]|20|t[a-f0-9]{16})$/.test(k);
export function validPay(p) {
  return (
    p &&
    typeof p.enabled === "boolean" &&
    [p.bkash, p.nagad].every((v) => v === "" || phone(v)) &&
    (amount(p.price) || (!p.enabled && p.price === 0)) &&
    (!p.enabled || !!(p.bkash || p.nagad)) &&
    Object.keys(p).every((k) =>
      ["enabled", "price", "bkash", "nagad", "prices", "accounts", "coupon"].includes(k),
    ) &&
    (p.coupon == null || (typeof p.coupon.code==="string" && /^[A-Z0-9_-]{3,24}$/.test(p.coupon.code) &&
      amount(p.coupon.discount) && Number.isSafeInteger(p.coupon.until) && p.coupon.until>0)) &&
    (p.accounts === undefined ||
      (Array.isArray(p.accounts) &&
        p.accounts.length <= 40 &&
        p.accounts.every(
          (a) =>
            a &&
            wallet(a.provider) &&
            phone(a.number) &&
            Object.keys(a).length === 2,
        ))) &&
    (p.prices === undefined ||
      (p.prices &&
        typeof p.prices === "object" &&
        !Array.isArray(p.prices) &&
        Object.keys(p.prices).length <= 53 &&
        Object.entries(p.prices).every(([k, v]) => validItem(k) && amount(v))))
  );
}
async function digest(key) {
  return Array.from(
    new Uint8Array(
      await crypto.subtle.digest("SHA-256", new TextEncoder().encode(key)),
    ),
    (b) => b.toString(16).padStart(2, "0"),
  ).join("");
}
// A lookup can retry a missed match, but cannot supply evidence of a credit.
// The partial payment_once index prevents concurrent retries from paying twice.
const eligible = `o.paid IS NULL AND o.used IS NULL AND o.tx IS NOT NULL
  AND o.created >= unixepoch()-86400 AND EXISTS (
    SELECT 1 FROM payment_receipts r
    WHERE r.tx=o.tx AND r.provider=o.provider AND r.receiver=o.receiver
    AND r.sender=o.sender AND r.amount=o.amount
    AND r.received BETWEEN o.created AND o.created+3600)`;
async function reconcile(db, owner) {
  await sql(db, `UPDATE OR IGNORE payment_orders AS o SET paid=unixepoch(),source='app'
    WHERE o.owner=? AND ${eligible}`, owner).run();
}
async function reconcileTransaction(db, provider, tx, receiver) {
  await sql(db, `UPDATE OR IGNORE payment_orders SET paid=unixepoch(),source='app'
    WHERE id=(
      SELECT o.id FROM payment_orders o
      WHERE o.provider=? AND o.tx=? AND o.receiver=? AND ${eligible}
      ORDER BY o.created, o.rowid LIMIT 1
    )`, provider, tx, receiver).run();
}
const receiptMatch = `o.paid IS NOT NULL AND o.provider=r.provider
        AND o.tx=r.tx AND o.sender=r.sender AND o.receiver=r.receiver AND o.amount=r.amount
        AND r.received BETWEEN o.created AND o.created+3600`;
export async function receipt(req, db) {
  const key = req.headers.get("Authorization") || "";
  if (
    req.method !== "POST" ||
    !/^Bearer [a-f0-9]{64}$/.test(key) ||
    req.headers.get("content-type") !== "application/json" ||
    Number(req.headers.get("content-length") ?? Infinity) > 2048
  )
    return reply({}, 403);
  const device = await db
    .prepare("SELECT digest FROM payment_device WHERE id=1")
    .first();
  const [hash, bkash, nagad] = (device?.digest || "").split(":");
  if (hash !== (await digest(key.slice(7)))) return reply({}, 403);
  const r = await req.json().catch(() => null);
  if (wallet(r?.provider)) {
    const row = await db
      .prepare("SELECT value FROM shop_settings WHERE id=1")
      .first();
    const payment = row && JSON.parse(row.value).payment;
    const bound = r.provider === "bkash" ? bkash : nagad;
    if (r.direction === "lookup") {
      if (!phone(bound) || bound !== payment?.[r.provider]) return reply({},403);
      if (!txid(r.tx)) return reply({},400);
      if (payment.enabled) await reconcileTransaction(db, r.provider, r.tx, bound);
      const order = await sql(db,`
        SELECT paid, used IS NOT NULL AS redeemed, created
        FROM payment_orders WHERE provider=? AND tx=? AND receiver=?
        ORDER BY paid IS NOT NULL DESC, created DESC LIMIT 1`,
        r.provider,r.tx,bound).first();
      const status = !order ? "missing" : order.paid != null ?
        (order.redeemed ? "used" : "paid") :
        order.created < now()-86400 ? "expired" : "pending";
      return reply({status});
    }
    if (!payment?.enabled || !phone(payment[r.provider]))
      return reply({ accepted: false });
    if (bound !== undefined) {
      if (!bound || bound !== payment[r.provider])
        return reply({ accepted: false });
      if (r.direction === "check") return reply({ active: true });
      if (r.receiver === undefined) r.receiver = bound;
    }
    if (r.receiver !== payment[r.provider]) return reply({ accepted: false });
  }
  if (
    !r ||
    !wallet(r.provider) ||
    !txid(r.tx) ||
    !phone(r.sender) ||
    !phone(r.receiver) ||
    !amount(r.amount) ||
    r.direction !== "credit" ||
    !Number.isSafeInteger(r.received) ||
    r.received > now() + 30 ||
    r.received < now() - 86400
  )
    return reply({}, 400);
  await sql(
    db,
    "DELETE FROM payment_receipts WHERE received<?",
    now() - (6 * 365 + 2) * 86400, // Six years including leap days.
  ).run();
  const args = [r.provider, r.tx, r.sender, r.receiver, r.amount, r.received];
  await sql(
    db,
    "INSERT OR IGNORE INTO payment_receipts(provider,tx,sender,receiver,amount,received) VALUES(?,?,?,?,?,?)",
    ...args,
  ).run();
  const same = await sql(
    db,
    "SELECT tx FROM payment_receipts WHERE provider=? AND tx=? AND sender=? AND receiver=? AND amount=?",
    ...args.slice(0, 5),
  ).first();
  if (!same) return reply({}, 409);
  await reconcileTransaction(db, r.provider, r.tx, r.receiver);
  const match = await sql(db, `
    SELECT 1 FROM payment_receipts r JOIN payment_orders o ON ${receiptMatch}
    WHERE r.provider=? AND r.tx=? LIMIT 1`, r.provider, r.tx).first();
  return reply({ accepted: true, matched: !!match });
}
export async function checkout(req, db, owner, settings) {
  const config = settings.payment;
  if (
    !owner ||
    req.method !== "POST" ||
    req.headers.get("origin") !== new URL(req.url).origin ||
    req.headers.get("content-type") !== "application/json" ||
    Number(req.headers.get("content-length") ?? Infinity) > 1024
  )
    return reply({}, 403);
  const body = await req.json().catch(() => null);
  if (!body || !["start", "status", "claim"].includes(body.action))
    return reply({}, 400);
  const blocked=await limit(db,body.action,"user:"+owner);
  if(blocked)return blocked;
  const item = body.item ?? "";
  if (item !== "" && !validItem(item)) return reply({}, 400);
  let price = config?.prices?.[item] ?? config?.price ?? 0;
  if(body.coupon && body.action==="start"){
    const c=config?.coupon;
    if(!c || c.code!==body.coupon || c.until<=now() || !amount(c.discount) || c.discount>=price)
      return reply({error:"coupon"},400);
    price-=c.discount;
  }
  if (body.action === "start") {
    if(item.startsWith("t") && !config?.prices?.[item])return reply({},400);
    if (
      !config?.enabled ||
      !wallet(body.provider) ||
      !config[body.provider] ||
      !item
    )
      return reply({}, 400);
    const theme = item.startsWith("t")
      ? settings.templates?.find((t) => t.id === item && t.live)?.theme
      : Number(item);
    if (theme === undefined || settings.hidden?.includes(theme))
      return reply({}, 400);
    const { provider } = body;
    await sql(
      db,
      "DELETE FROM payment_orders WHERE paid IS NULL AND tx IS NULL AND created<?",
      now() - 604800,
    ).run();
    await sql(
      db,
      `INSERT INTO payment_orders(id,owner,provider,receiver,amount,item)
      SELECT ?,?,?,?,?,? WHERE NOT EXISTS (SELECT id FROM payment_orders WHERE owner=? AND item=? AND used IS NULL AND (paid IS NOT NULL OR (created>=unixepoch()-3600 AND provider=? AND receiver=? AND amount=?)))`,
      crypto.randomUUID(),
      owner,
      provider,
      config[provider],
      price,
      item,
      owner,
      item,
      provider,
      config[provider],
      price,
    ).run();
  }
  if (body.action === "claim") {
    if (
      !amount(body.amount) ||
      !txid(body.tx) ||
      !phone(body.sender) ||
      typeof body.id !== "string"
    )
      return reply({}, 400);
    const updated = await sql(
      db,
      "UPDATE payment_orders SET tx=?,sender=? WHERE owner=? AND id=? AND (item=? OR (item='' AND amount=?)) AND amount=? AND paid IS NULL AND created>=unixepoch()-86400",
      body.tx,
      body.sender,
      owner,
      body.id,
      item,
      price,
      body.amount,
    ).run();
    if (!updated.meta.changes) return reply({}, 409);
  }
  await reconcile(db, owner);
  const order = await sql(
    db,
    `SELECT id,provider,receiver,amount,tx,sender,created,paid FROM payment_orders
 WHERE owner=? AND (item=? OR (item='' AND amount=?)) AND used IS NULL AND (paid IS NOT NULL OR (tx IS NOT NULL AND created>=unixepoch()-86400) OR (created>=unixepoch()-3600 AND (amount=? OR id=? OR ?=1) AND ((provider='bkash' AND receiver=?) OR (provider='nagad' AND receiver=?))))
 ORDER BY (paid IS NOT NULL) DESC,(id=?) DESC,(provider=? AND receiver=? AND amount=?) DESC,created DESC,rowid DESC LIMIT 1`,
    owner,
    item,
    price,
    price,
    typeof body.id === "string" ? body.id : "",
    body.action==="status"?1:0,
    config?.bkash || "",
    config?.nagad || "",
    typeof body.id === "string" ? body.id : "",
    wallet(body.provider) ? body.provider : "",
    wallet(body.provider) ? config?.[body.provider] || "" : "",
    price,
  ).first();
  return reply({ order: order ?? null });
}
export async function staffPay(db, body, actor) {
  if (!actor) return reply({}, 403);
  if (body.action === "device") {
    const key =
      crypto.randomUUID().replaceAll("-", "") +
      crypto.randomUUID().replaceAll("-", "");
    if (body.disable)
      await sql(db, "DELETE FROM payment_device WHERE id=?", 1).run();
    else {
      const row = await db
        .prepare("SELECT value FROM shop_settings WHERE id=1")
        .first();
      const p = row && JSON.parse(row.value).payment;
      await sql(
        db,
        "INSERT OR REPLACE INTO payment_device(id,digest) VALUES(1,?)",
        [await digest(key), p?.bkash || "", p?.nagad || ""].join(":"),
      ).run();
    }
    return reply({ key: body.disable ? "" : key });
  }
  if (body.action !== "payments") return reply({},403);
  const ref = body.ref ?? "";
  if (typeof ref !== "string" || (ref && !/^[a-f0-9]{12}$/.test(ref)))
    return reply({}, 400);
  const page = body.page ?? 0;
  if (!Number.isSafeInteger(page) || page < 0 || page > 1000000)
    return reply({}, 400);
  const {provider="",state="",day="",query=""}=body;
  if ((provider!==""&&!wallet(provider)) || typeof day!=="string" ||
      (day!=="" && !/^\d{4}-\d{2}-\d{2}$/.test(day)) ||
      typeof query!=="string" || query.length>64 ||
      !["","pending","expired","automatic","manual","paid"].includes(state)) return reply({},400);
  const conditions=["((?='' AND tx IS NOT NULL) OR substr(owner,1,12)=?)"];
  const params=[actor,ref,ref];
  if(provider){conditions.push("provider=?");params.push(provider)}
  if(day){conditions.push("date(created,'unixepoch','+6 hours')=?");params.push(day)}
  const search = "(instr(upper(tx),upper(?)) OR instr(sender,?) OR instr(receiver,?))";
  const term=query.trim();
  if(term){conditions.push(search);params.push(term,term,term)}
  const {receiptPage=0,match=""}=body;
  if(!Number.isSafeInteger(receiptPage)||receiptPage<0||receiptPage>1000000||
     !["","matched","unmatched"].includes(match)) return reply({},400);
  if(state==="pending")conditions.push("paid IS NULL AND tx IS NOT NULL AND created>=unixepoch()-86400");
  if(state==="expired")conditions.push("paid IS NULL AND created<unixepoch()-86400");
  if(["automatic","manual","paid"].includes(state))conditions.push("paid IS NOT NULL");
  if(state==="automatic")conditions.push("source='app'");
  if(state==="manual")conditions.push("source<>'app'");
  const size=ref?100:20;
  const rows = (
    await sql(db,
      `SELECT substr(owner,1,12) AS ref,id,item,provider,receiver,amount,tx,sender,created,paid,used IS NOT NULL AS used,
 CASE WHEN source='app' THEN 'app' ELSE 'manual' END AS method,owner=? AS self
 FROM payment_orders WHERE ${conditions.join(" AND ")} ORDER BY created DESC,id LIMIT ? OFFSET ?`,
      ...params,size+1,page*size,
    ).all()
  ).results;
  const receiptFilters = ["1"];
  const values = [];
  if(provider){receiptFilters.push("provider=?");values.push(provider)}
  if(day){receiptFilters.push("date(received,'unixepoch','+6 hours')=?");values.push(day)}
  if(term){receiptFilters.push(search);values.push(term,term,term)}
  const receipts = ref ? [] : (await sql(db,
    `SELECT * FROM (
      SELECT r.provider,r.tx,r.sender,r.receiver,r.amount,r.received,
        o.id AS orderId,o.item,o.paid,o.paid IS NOT NULL AS matched
      FROM (SELECT * FROM payment_receipts WHERE ${receiptFilters.join(" AND ")}) r
      LEFT JOIN payment_orders o ON ${receiptMatch}
    ) WHERE (?='' OR matched=?) ORDER BY received DESC,provider,tx LIMIT ? OFFSET ?`,
    ...values,match,Number(match==="matched"),size+1,receiptPage*size
  ).all()).results;
  const totals = await db
    .prepare(
      `SELECT coalesce(sum(CASE WHEN paid>=unixepoch('now','+6 hours','start of day','-6 hours') THEN amount END),0) AS today,
       count(CASE WHEN paid IS NULL AND tx IS NOT NULL AND created>=unixepoch()-86400 THEN 1 END) AS pending,
       count(*) AS started,count(tx) AS claimed,count(paid) AS count,count(used) AS issued,coalesce(sum(CASE WHEN paid IS NOT NULL THEN amount END),0) AS total FROM payment_orders`,
    )
    .first();
  return reply({
    receipts:receipts.slice(0,size),receiptMore:receipts.length>size,
    rows:rows.slice(0,size),
    more:rows.length>size,
    totals,
    paired: !!(await db
      .prepare("SELECT id FROM payment_device WHERE id=1")
      .first()),
  });
}
export async function publish(req, env, owner, store) {
  const settings = await store(env.DB);
  if (settings.paused) return reply({}, 503);
  if (!settings.payment?.enabled) return null;
  const id = req.headers.get("X-Order");
  if (!owner || !id) return reply({}, 402);
  const item = req.headers.get("X-Gift-Item") ?? "";
  if (item !== "" && !validItem(item)) return reply({}, 402);
  const price = settings.payment.prices?.[item] ?? settings.payment.price;
  const reservation = crypto.randomUUID();
  const result = await sql(
    env.DB,
    "UPDATE payment_orders SET used=? WHERE id=? AND owner=? AND (item=? OR (item='' AND amount=?)) AND paid IS NOT NULL AND used IS NULL",
    reservation,
    id,
    owner,
    item,
    price,
  ).run();
  if (!result.meta.changes) return reply({}, 402);
  return async () =>
    sql(
      env.DB,
      "UPDATE payment_orders SET used=NULL WHERE used=?",
      reservation,
    ).run();
}
