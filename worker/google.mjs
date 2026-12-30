import { profile } from "./shop.mjs";
import { loginView } from "./login.mjs";
import { createRemoteJWKSet, jwtVerify } from "jose";
const keys = createRemoteJWKSet(
  new URL("https://www.googleapis.com/oauth2/v3/certs"),
);
const hex = (b) =>
  Array.from(new Uint8Array(b), (v) => v.toString(16).padStart(2, "0")).join(
    "",
  );
const bytes = (s) => new TextEncoder().encode(s);
const digest = async (s) =>
  hex(await crypto.subtle.digest("SHA-256", bytes(s)));
const random = () => hex(crypto.getRandomValues(new Uint8Array(32)));
const cookie = (id, seconds) =>
  "__Host-obocas=" +
  id +
  "; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=" +
  seconds;
function json(data, status = 200, set) {
  const headers = {
    "Cache-Control": "private,no-store",
    "X-Content-Type-Options": "nosniff",
  };
  if (set) headers["Set-Cookie"] = set;
  return Response.json(data, { headers, status });
}
export async function googleGate(req, env, auth = {}) {
  const { origin, pathname: p } = new URL(req.url);
  const client = env.GOOGLE_CLIENT_ID;
  if (!client) return p === "/api/session" ? json({ enabled: false }) : null;
  const get = req.method === "GET";
  if ((get || req.method === "HEAD") && p === "/obocas-gift-v1.jpg") return null;
  const q = new URL(req.url).searchParams;
  const intent = /^(?:[0-9]|1[0-9]|20|t[a-f0-9]{16})$/.test(q.get("create") ?? "")
    ? "?create=" + q.get("create")
    : q.get("review") === "1"
      ? "?review=1"
      : q.get("staff") === "1"
        ? "?staff=1"
        : "";
  if (get && !intent && /^\/(en|bn|ar)(?:\/(templates|ideas|about|privacy|terms|shipping|refund|complaints|pink|anniversary|support|edit|detail))?\/?$/.test(p)) return null;
  if (get && /^\/(en|bn|ar)\/(edit|templates)\/[a-z0-9][a-z0-9-]*\/?$/.test(p))
    return null;
  if (get && (p === "/sitemap.xml" || p === "/api/member" || p === "/api/shop")) return null;
  if (
    get &&
    (/^\/api\/(cards|boxes)\/[a-f0-9]{64}$/.test(p) ||
      /^\/(en|ar|bn)\/open\/?$/.test(p) ||
      p.startsWith("/_next/static/") ||
      p === "/")
  )
    return null;
  if (
    !/^[a-zA-Z0-9_-]+\.apps\.googleusercontent\.com$/.test(client) ||
    !(env.GOOGLE_VAULT_SECRET?.length >= 32)
  )
    return json({}, 503);
  const sid = req.headers
    .get("cookie")
    ?.match(/(?:^|;\s*)__Host-obocas=([a-f0-9]{64})(?:;|$)/)?.[1];
  const token = sid ? await digest(sid) : "";
  const sql = (s, ...args) => env.DB.prepare(s).bind(...args);
  const fail = () => json({}, 401);
  if (p === "/api/logout" || p === "/api/google") {
    if (
      req.method !== "POST" ||
      req.headers.get("origin") !== origin ||
      req.headers.get("content-type") !== "application/json"
    )
      return fail();
    if (p === "/api/logout") {
      if (token)
        await sql("DELETE FROM google_sessions WHERE token=?", token).run();
      return json({}, 200, cookie("", 0));
    }
    if (!sid || Number(req.headers.get("content-length") ?? Infinity) > 10000)
      return fail();
    let claims;
    try {
      const { credential } = await req.json();
      const { payload } = await jwtVerify(credential, keys, {
        issuer: ["https://accounts.google.com", "accounts.google.com"],
        audience: client,
        algorithms: ["RS256"],
        requiredClaims: ["exp", "sub", "iat"],
        maxTokenAge: "10m",
      });
      if (
        payload.nonce !== token ||
        !payload.sub ||
        payload.email_verified !== true ||
        typeof payload.email !== "string" ||
        !payload.email.includes("@") ||
        payload.email.length > 320 ||
        (payload.azp && payload.azp !== client)
      )
        return fail();
      claims = payload;
    } catch {
      return fail();
    }
    const { owner } = await register({
      subject: claims.sub,
      display_name: String(claims.name || "Google"),
    });
    const state = await sql(
      "SELECT suspended,session_version FROM members WHERE id=?",
      owner,
    ).first();
    if (state.suspended) return json({}, 403, cookie("", 0));
    const session = random();
    await sql(
      "DELETE FROM google_sessions WHERE expires<=unixepoch() OR token=?",
      token,
    ).run();
    await sql(
      "INSERT INTO google_sessions VALUES(?,?,?,unixepoch()+604800,?)",
      await digest(session),
      claims.sub,
      String(claims.name || "Google").slice(0, 70),
      state.session_version,
    ).run();
    await sql(
      "UPDATE members SET last_login=unixepoch(),google_name=?,email=? WHERE id=?",
      String(claims.name || "").slice(0, 100),
      claims.email,
      owner,
    ).run();
    return json({}, 200, cookie(session, 604800));
  }
  async function register(row, write = true) {
    const h = await crypto.subtle.importKey(
      "raw",
      bytes(env.GOOGLE_VAULT_SECRET),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"],
    );
    const key = hex(
      await crypto.subtle.sign(
        "HMAC",
        h,
        bytes("obocas-google:" + row.subject),
      ),
    );
    const owner = await digest(await digest("login:" + key));
    if (!write) return { key, owner };
    await sql("INSERT OR IGNORE INTO members(id) VALUES(?)", owner).run();

    await sql(
      "INSERT OR IGNORE INTO gift_profiles(owner,value) VALUES(?,?)",
      owner,
      JSON.stringify({
        name: row.display_name.trim().slice(0, 40) || "Google",
        avatar: 0,
        signature: "",
        favorites: [],
      }),
    ).run();
    return { key, owner };
  }
  const row =
    token &&
    (await sql(
      "SELECT subject,display_name,session_version FROM google_sessions WHERE token=? AND expires>unixepoch()",
      token,
    ).first());
  if (row) {
    const { owner, key } = await register(
      row,
      p === "/api/session" || p === "/api/profile",
    );
    const state = await sql(
      "SELECT suspended,session_version FROM members WHERE id=?",
      owner,
    ).first();
    if (
      state &&
      (state.suspended || row.session_version !== state.session_version)
    ) {
      await sql("DELETE FROM google_sessions WHERE token=?", token).run();
      if (!get || p.startsWith("/api/")) return json({}, 401, cookie("", 0));
    } else {
      auth.owner = owner;
      if (p !== "/api/session" && p !== "/api/profile") return null;
      if (p === "/api/profile")
        return profile(req, env.DB, owner, row.display_name);
      return json({ enabled: true, key, name: row.display_name });
    }
  }
  if (
    !get ||
    !/^\/(en|bn|ar)(\/(pink|anniversary|support|gifts|profile|admin))?\/?$/.test(p)
  )
    return fail();
  const lang = p.split("/")[1],
    nonce = sid || random();
  const title = {
    en: "Sign in to obocas.com",
    bn: "obocas.com-এ লগইন করুন",
    ar: "تسجيل الدخول إلى obocas.com",
  }[lang];
  return new Response(
    `<!doctype html><html lang="${lang}" dir="${lang === "ar" ? "rtl" : "ltr"}"><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>${title}</title>
${loginView(lang, p + intent)}
<script>
if(/^#(?:[kgn][\\w-]{22}$|[vp]1\\.)/.test(location.hash))location.replace('/${lang}/open/'+location.hash);
else{
const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';
const slot=document.getElementById('signin'),retry=document.getElementById('retry');
retry.onclick=()=>location.reload();
const error=()=>{slot.replaceChildren();retry.hidden=false;document.querySelector('p').textContent=${JSON.stringify({ en: "Sign-in failed. Reload to retry.", bn: "লগইন হয়নি। পেজটি আবার খুলুন।", ar: "تعذر الدخول. أعد تحميل الصفحة." }[lang])}};
s.onerror=error;s.onload=()=>{try{slot.replaceChildren();google.accounts.id.initialize({client_id:'${client}',nonce:'${await digest(nonce)}',callback:async({credential})=>{try{const r=await fetch('/api/google',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({credential})});if(r.ok){location.reload()}else if(r.status===403){slot.replaceChildren();document.querySelector('p').textContent=${JSON.stringify({ en: "Account suspended. Contact support.", bn: "অ্যাকাউন্ট স্থগিত আছে। সাপোর্টে যোগাযোগ করুন।", ar: "تم تعليق الحساب. تواصل مع الدعم." }[lang])}}else error()}catch{error()}}});google.accounts.id.renderButton(document.getElementById("signin"),{width:Math.min(320,slot.clientWidth),theme:"outline",size:"large",shape:"pill",locale:"${lang}"})}catch{error()}};document.head.append(s)}
</script></html>`,
    {
      headers: {
        "Content-Type": "text/html;charset=utf-8",
        "Cache-Control": "private,no-store",
        "Set-Cookie": cookie(nonce, 600),
        "X-Frame-Options": "DENY",
        "Referrer-Policy": "strict-origin",
      },
    },
  );
}
