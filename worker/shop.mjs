import {slips} from "./slips.mjs";
import {team} from "./admin.mjs";
import {staffGate} from "./limits.mjs";
import { validPay, staffPay } from "./payments.mjs";
const reply = (data, status = 200) =>
  Response.json(data, {
    status,
    headers: {
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
const theme = (n) => Number.isInteger(n) && n >= 0 && n < 21;
const str = (s, max) =>
  typeof s === "string" && s.length <= max && !/[\x00-\x1f]/.test(s);
const safe = (req, max = 65536) =>
  req.method === "POST" &&
  req.headers.get("Origin") === new URL(req.url).origin &&
  req.headers.get("Content-Type") === "application/json" &&
  Number(req.headers.get("Content-Length") ?? Infinity) <= max;
function validHeroes(heroes) {
  const record = v => v && typeof v === "object" && !Array.isArray(v);
  return record(heroes) && Object.entries(heroes).every(([theme, fields]) =>
    ["classic","ribbon"].includes(theme) && record(fields) &&
    Object.entries(fields).every(([key, value]) => {
      if (key === "action") return ["create","collection","support"].includes(value);
      if (/^(mini|image[012])$/.test(key))
        return typeof value === "string" && value.length <= 32000 &&
          /^data:image\/jpeg;base64,\/9j\/[a-zA-Z0-9+/]+=*$/.test(value);
      const match = /^(bn|en|ar)-(title|accent|description|tag|feature[0-3]|cta|brand|intro[012]|message[012]|next[012]|back[012])$/.exec(key);
      if (!match) return false;
      const limits = { title:52, accent:38, description:180, tag:50, brand:40, intro:50, message:90, next:20, back:20 };
      return str(value, limits[match[2].replace(/\d$/, "")] ?? 32);
    }));
}
const networks = {facebook:"facebook.com",instagram:"instagram.com",youtube:"youtube.com",tiktok:"tiktok.com"};
function profileLink(key, value) {
  if (!value) return true;
  try {
    const u = new URL(value);
    return u.protocol==="https:" && !u.username && !u.password && !u.port &&
      [networks[key],"www."+networks[key]].includes(u.hostname) &&
      /^\/@?[\w.-]+(?:\/[\w.-]+)?\/?$/.test(u.pathname) && !u.search && !u.hash;
  } catch { return false; }
}
export async function shop(db) {
  const row = await db
    .prepare("SELECT version,value FROM shop_settings WHERE id=?")
    .bind(1)
    .first();
  if (!row) return { version: 0 };
  const settings = JSON.parse(row.value);
  // Legacy demo identity was never confirmed by the owner.
  if (!settings.identityVerified) Object.assign(settings,{brand:"",address:"",registration:"",phone:""});
  // Previously saved guides included a benefits strip.
  for (const [lang, blocks] of Object.entries(settings.guides ?? {})) {
    settings.guides[lang] = blocks.filter((b) => b.kind !== "trust");
  }
  // New template system migration: package identity for pre-rebuild records.
  for(const t of settings.templates??[]){
    if(t.id==="tfb9e6856d4d443a1"){
      t.slug??="anniversary-surprise"; t.category??="anniversary";
      t.names??={bn:"অ্যানিভার্সারি সারপ্রাইজ",en:"Anniversary Surprise",ar:"مفاجأة ذكرى الزواج"};
    }
    t.slug??=t.id; t.category??="gift";
  }
  return { ...settings, version: row.version };
}
export async function manage(req, env, actor, staff=false) {
  const db = env.DB;
  const archive = new URL(req.url).searchParams.get("archive");
  if (req.method === "GET") {
    if (archive !== null) {
      if (!/^[a-f0-9]{64}$/.test(archive)) return reply({},400);
      const object = await env.BUCKET.get(archive);
      if (!object) {
        const bundled = await db.prepare("SELECT zip FROM template_archives WHERE id=?").bind(archive).first();
        return bundled ? reply({zip:bundled.zip}) : reply({},404);
      }
      const body = await new Response(object.body).text();
      return body.startsWith("z1.") ? reply({zip:body.slice(3)}) : reply({},404);
    }
    const settings = await shop(db);
    if (settings.templates)
      settings.templates = settings.templates.filter(
        (t) => t.live && settings.payment?.prices?.[t.id]>0,
      );
    for(const t of settings.templates??[])delete t.versions;
    if (!settings.payment?.enabled) delete settings.payment;
    if(settings.payment){delete settings.payment.accounts;delete settings.payment.coupon;}
    return reply(settings);
  }
  if (!safe(req, archive === "new" ? 11200000 : 1400000) || !env.SUPPORT_DIGEST) return reply({}, 403);
  const key = req.headers.get("X-Obocas") || "";
  if (!/^[0-9a-f]{64}$/.test(key)) return reply({}, 403);
  const hash = Array.from(
    new Uint8Array(
      await crypto.subtle.digest("SHA-256", new TextEncoder().encode(key)),
    ),
    (n) => n.toString(16).padStart(2, "0"),
  ).join("");
  const blocked=await staffGate(db,actor,staff||hash===env.SUPPORT_DIGEST);
  if(blocked)return blocked;
  if (!staff && hash !== env.SUPPORT_DIGEST) return reply({}, 403);
  let input = await req.json().catch(() => null);
  if(input?.action==="slips")return staff===true?slips(db,input):reply({},403);
  if(input?.team===true)return staff===true?team(input,env):reply({},403);
  const limited=Array.isArray(staff);
  const can=n=>!limited||staff.includes(n);
  if (archive === "new") {
    if (!can(7)) return reply({},403);
    const zip = input?.zip;
    if (typeof zip !== "string" || zip.length > 11184812 || !zip.startsWith("UEsDB") ||
        /[^a-zA-Z0-9+/=]/.test(zip)) return reply({},400);
    const id = (crypto.randomUUID()+crypto.randomUUID()).replaceAll("-","");
    const saved = await env.BUCKET.put(id,"z1."+zip,{
      onlyIf:{etagDoesNotMatch:"*"},customMetadata:{kind:"template"}
    });
    return saved ? reply({id}) : reply({},409);
  }
  if(limited){
    const action=input?.action;
    const rights=new Map([["report",2],["customers",6],["suspend",11],["restore",11],["signout",11],
      ["revoke",4],["payments",8]]);
    if(action==="save"){
      if(![0,1,5,7,9].some(can))return reply({},403);
      const old=await shop(db);
      if(input.version!==old.version)return reply({},409);
      const next={...old,action};
      const copyFields=(fields)=>{for(const k of fields)if(Object.hasOwn(input,k))next[k]=input[k]};
      if(can(0))copyFields(["paused","en","bn","ar"]);
      if(can(1))copyFields(["featured","homeTheme","heroes"]);
      if(can(1)||can(9)){
        copyFields(["hidden"]);
        next.copy={...old.copy};
        for(const [key,value] of Object.entries(input.copy??{}))
          if(/^(bn|en|ar)-theme-/.test(key))next.copy[key]=value;
      }
      if(can(5))copyFields(["guides"]);
      if(can(7)||can(9))copyFields(["templates"]);
      if(can(9)){
        copyFields(["designs"]);
        if(can(13) && old.payment && input.payment?.prices)next.payment={...old.payment,prices:input.payment.prices};
      }
      input=next;
    }else if(action!=="overview" && (!rights.has(action)||!can(rights.get(action))))return reply({},403);
  }
  if(input?.action==="verify")return reply({},403);
  if (["payments", "device"].includes(input?.action))
    return staffPay(db, input, actor);
  if (["suspend", "restore", "signout"].includes(input?.action)) {
    const { ref, action } = input;
    if (!actor) return reply({}, 403);
    if (typeof ref !== "string" || !/^[a-f0-9]{12}$/.test(ref))
      return reply({}, 400);
    const { results } = await db
      .prepare("SELECT id FROM members WHERE substr(id,1,12)=? LIMIT 2")
      .bind(ref)
      .all();
    if (results.length !== 1) return reply({}, 409);
    const id = results[0].id;
    if (actor === id) return reply({}, 403);
    const statement =
      action === "restore"
        ? "UPDATE members SET suspended=0 WHERE id=? AND suspended=1"
        : action === "suspend"
          ? "UPDATE members SET suspended=1,session_version=session_version+1 WHERE id=? AND suspended=0"
          : "UPDATE members SET session_version=session_version+1 WHERE id=? AND suspended=0";
    const result = await db.prepare(statement).bind(id).run();
    return reply({}, result.meta.changes ? 200 : 409);
  }
  if (input?.action === "report") {
    const { days } = input;
    if (![7, 30, 90].includes(days)) return reply({}, 400);
    // Dhaka calendar days. Group each table before combining daily totals.
    const today = Math.floor((Date.now() / 1000 + 21600) / 86400);
    const start = (today - days + 1) * 86400 - 21600;
    const { results } = await db
      .prepare(
        `
      SELECT day, sum(accounts) accounts, sum(saved) saved, sum(reviews) reviews,
             sum(stars) stars, sum(approved) approved FROM (
        SELECT (created+21600)/86400 day, count(*) accounts, 0 saved, 0 reviews, 0 stars, 0 approved FROM members WHERE created>=? GROUP BY day
        UNION ALL SELECT (created+21600)/86400 day, 0,count(*),0,0,0 FROM bookmarks WHERE created>=? GROUP BY day
        UNION ALL SELECT (created+21600)/86400 day, 0,0,count(*),sum(stars),sum(approved) FROM reviews WHERE created>=? GROUP BY day
      ) GROUP BY day ORDER BY day`,
      )
      .bind(start, start, start)
      .all();
    return reply({ today, rows: results });
  }
  if (input?.action === "customers") {
    const { query, page, filter = "all" } = input;
    if (!["all", "active", "suspended"].includes(filter)) return reply({}, 400);
    if (
      !str(query, 320) ||
      !Number.isSafeInteger(page) ||
      page < 0 ||
      page > 1000000
    )
      return reply({}, 400);
    const state = filter === "all" ? -1 : Number(filter === "suspended");
    const { results } = await db
      .prepare(
        `
      WITH directory AS (
        SELECT m.id,m.suspended, substr(m.id,1,12) AS ref, m.created,m.last_login,m.email,m.google_name,json_extract(p.value,'$.age') AS age, json_extract(p.value,'$.name') AS name
        FROM members m LEFT JOIN gift_profiles p ON p.owner=m.id
      )
      SELECT ref,created,last_login,email,google_name,age,name,suspended,id=? AS self,
        (SELECT count(*) FROM bookmarks WHERE owner=d.id) AS gifts
      FROM directory d WHERE (? = -1 OR suspended = ?) AND instr(lower(coalesce(name,'')||' '||coalesce(google_name,'')||' '||coalesce(email,'')||' '||ref),lower(?))>0
      ORDER BY created DESC,id LIMIT 21 OFFSET ?
    `,
      )
      .bind(actor || "", state, state, query.trim(), page * 20)
      .all();
    return reply({ rows: results.slice(0, 20), more: results.length > 20 });
  }
  if (input?.action === "revoke") {
    if (!/^[a-f0-9]{64}$/.test(input.item)) return reply({}, 400);
    await db
      .prepare("DELETE FROM google_sessions WHERE token=?")
      .bind(input.item)
      .run();
  } else if (input?.action === "save") {
    const identity = {};
    for (const key of ["addressEn","addressAr","telephone","dbid","tin","vat",...Object.keys(networks)]) {
      const v = input[key] ?? "";
      if (!str(v,160) || (Object.hasOwn(networks,key) && !profileLink(key,v)) ||
          (key==="telephone" && v && !/^\+?\d{8,15}$/.test(v)) ||
          (["tin","vat","dbid"].includes(key) && v && !/^[\p{L}\p{M}\p{N} .()_/-]{1,64}$/u.test(v)))
        return reply({},400);
      identity[key]=v.trim();
    }
    const designs = input.designs ?? {};
    if (
      typeof designs !== "object" ||
      Array.isArray(designs) ||
      Object.entries(designs).some(
        ([key, d]) =>
          !/^(?:[0-9]|1[0-9]|20)$/.test(key) ||
          !d ||
          typeof d !== "object" ||
          Array.isArray(d) ||
          Object.entries(d).some(([k, v]) => {
            if (k === "animation" || k === "art") return !theme(v);
            if (k === "color" || k === "ink")
              return typeof v !== "string" || !/^#[a-f0-9]{6}$/i.test(v);
            if (k === "motion")
              return !["still", "float", "swing", "pulse"].includes(v);
            if (k === "image")
              return (
                typeof v !== "string" ||
                v.length > 32000 ||
                !/^data:image\/jpeg;base64,\/9j\/[a-zA-Z0-9+/]+=*$/.test(v)
              );
            if (k === "note") return typeof v !== "string" || v.length > 240;
            return k !== "intro" || !str(v, 90);
          }),
      )
    )
      return reply({}, 400);
    const guides = input.guides === undefined ? {} : input.guides;
    if (!validGuides(guides)) return reply({}, 400);
    const copy = input.copy || {};
    if (
      typeof copy !== "object" ||
      Array.isArray(copy) ||
      Object.entries(copy).some(
        ([k, v]) =>
          !/^(en|ar|bn)-(theme-([0-9]|1[0-9]|20)|policy-[1-4]|seo)$/.test(k) ||
          !str(v, k.includes("-theme-") ? 42 : k.endsWith("-seo") ? 160 : 900),
      )
    )
      return reply({}, 400);

    const {
      version,
      brand,
      address,
      registration,
      email,
      phone,
      hidden,
      featured,
      homeTheme = (await shop(db)).homeTheme ?? "classic",
      heroes = (await shop(db)).heroes ?? {},
      paused,
      en,
      bn,
      ar,
      aboutEn,
      aboutBn,
      aboutAr,
    } = input;
    if (
      !Number.isSafeInteger(version) ||
      ![brand, address, registration, en, bn, ar].every((v) => str(v, 160)) ||
      ![aboutEn, aboutBn, aboutAr].every((v) => str(v, 500)) ||
      !str(email, 120) ||
      email && !/^[-+.\w]+@[\w.-]+\.[a-z]{2,}$/i.test(email) ||
      !str(phone, 15) ||
      (phone && (!/^[1-9]\d{7,14}$/.test(phone) || /^(?:880160{8}|966551829436)$/.test(phone))) ||
      !theme(featured) ||
      !validHeroes(heroes) ||
      (homeTheme !== undefined && !["classic","ribbon"].includes(homeTheme)) ||
      !Array.isArray(hidden) ||
      hidden.length > 20 ||
      !hidden.every(theme) ||
      hidden.includes(featured) ||
      typeof paused !== "boolean"
    )
      return reply({}, 400);
    const templates = input.templates ?? (await shop(db)).templates ?? [];
    if (
      !Array.isArray(templates) ||
      templates.length > 32 ||
      !templates.every(
        (t) =>
          t &&
          typeof t.id === "string" &&
          /^t[a-f0-9]{16}$/.test(t.id) &&
          typeof t.live === "boolean" &&
          theme(t.theme) &&
          str(t.title, 60) &&
          t.title.trim() &&
          str(t.intro, 90) &&
          typeof t.note === "string" &&
          t.note.length <= 600 &&
          str(t.note.replace(/\n/g, ""), 600) &&
          typeof t.color === "string" &&
          /^#[a-f0-9]{6}$/i.test(t.color) &&
          Object.keys(t).every(k=>["id","live","theme","title","intro","note","color","html","versions","slug","names","descriptions","category","sections","fields"].includes(k)) &&
          (t.slug===undefined||/^[a-z0-9][a-z0-9-]{0,63}$/.test(t.slug)) &&
          (t.category===undefined||/^[a-z0-9][a-z0-9-]{0,39}$/.test(t.category)) &&
          [t.names,t.descriptions].every(v=>v===undefined||(v&&typeof v==="object"&&Object.entries(v).every(([k,x])=>["bn","en","ar"].includes(k)&&str(x,1200)))) &&
          (t.sections===undefined||(Array.isArray(t.sections)&&t.sections.length<=12&&JSON.stringify(t.sections).length<=60000)) &&
          (t.fields===undefined||(Array.isArray(t.fields)&&t.fields.length<=40&&JSON.stringify(t.fields).length<=60000)) &&
          (!("versions" in t) || (Array.isArray(t.versions)&&t.versions.length<=10&&t.versions.every(v=>typeof v==="string"&&/^zip:[a-f0-9]{64}$/.test(v)))) &&
          (!("html" in t) || (typeof t.html==="string" && t.html.length>0 && t.html.length<=350000)),
      ) ||
      new Set(templates.map((t) => t.id)).size !== templates.length || new Set(templates.map(t=>t.slug).filter(Boolean)).size !== templates.filter(t=>t.slug).length
    )
      return reply({}, 400);
    const payment = input.payment ?? (await shop(db)).payment;
    if (templates.some(t=>t.live && !(payment?.prices?.[t.id]>0))) return reply({error:"price"},400);
    if (payment !== undefined && !validPay(payment)) return reply({}, 400);
    const value = JSON.stringify({
      ...identity,
      identityVerified:true,
      designs,
      payment,
      templates,
      guides,
      copy,
      brand,
      address,
      registration,
      email,
      phone,
      hidden,
      featured,
      homeTheme,
      heroes,
      paused,
      en,
      bn,
      ar,
      aboutEn,
      aboutBn,
      aboutAr,
    });
    const result = await (
      version === 0
        ? db
            .prepare(
              "INSERT OR IGNORE INTO shop_settings(id,version,value) VALUES(1,1,?)",
            )
            .bind(value)
        : db
            .prepare(
              "UPDATE shop_settings SET value=?,version=version+1 WHERE id=1 AND version=?",
            )
            .bind(value, version)
    ).run();
    if (!result.meta.changes) return reply({}, 409);
  } else if (input?.action !== "overview") return reply({}, 400);
  const stats = await db
    .prepare(
      "SELECT (SELECT count(*) FROM members) AS members,(SELECT count(*) FROM bookmarks) AS saved,(SELECT count(*) FROM reviews WHERE approved=0) AS reviews,(SELECT count(*) FROM google_sessions WHERE expires>unixepoch()) AS sessions",
    )
    .first();
  const current = req.headers
    .get("cookie")
    ?.match(/(?:^|;\s*)__Host-obocas=([a-f0-9]{64})(?:;|$)/)?.[1];
  const own = current
    ? Array.from(
        new Uint8Array(
          await crypto.subtle.digest(
            "SHA-256",
            new TextEncoder().encode(current),
          ),
        ),
        (b) => b.toString(16).padStart(2, "0"),
      ).join("")
    : "";
  const sessions = !can(4)?[]:(
    await db
      .prepare(
        "SELECT token AS id, display_name AS name, expires FROM google_sessions WHERE expires>unixepoch() AND token<>? ORDER BY expires DESC LIMIT 100",
      )
      .bind(own)
      .all()
  ).results;
  const settings=await shop(db);
  if(limited){
    const visible={version:settings.version};
    if(can(0))for(const k of ["paused","en","bn","ar"])visible[k]=settings[k];
    if(can(1)||can(7)||can(9)){
      visible.hidden=settings.hidden;
      visible.featured=settings.featured;
      if(can(1)){visible.homeTheme=settings.homeTheme;visible.heroes=settings.heroes;}
      visible.copy=Object.fromEntries(Object.entries(settings.copy||{}).filter(([k])=>k.includes("-theme-")));
    }
    if(can(5))visible.guides=settings.guides;
    if(can(7)||can(8)||can(9))visible.templates=settings.templates??[];
    if(can(9)){
      visible.designs=settings.designs??{};
      if(settings.payment)visible.payment={price:settings.payment.price,prices:settings.payment.prices??{}};
    }
    for(const [k,n] of Object.entries({members:6,saved:2,reviews:3,sessions:4}))if(!can(n))delete stats[k];
    return reply({role:"admin",permissions:staff,settings:visible,stats,sessions});
  }
  return reply({ stats, sessions, settings });
}
export async function profile(req, db, owner, name) {
  const dates = await db
    .prepare(
      "SELECT created,last_login,email,google_name FROM members WHERE id=?",
    )
    .bind(owner)
    .first();
  if (req.method === "GET") {
    const row = await db
      .prepare("SELECT value FROM gift_profiles WHERE owner=?")
      .bind(owner)
      .first();
    const data = row
      ? JSON.parse(row.value)
      : { name: name.slice(0, 40), avatar: 0, favorites: [], signature: "" };
    return reply({ age: null, ...data, ...dates });
  }
  if (!safe(req)) return reply({}, 403);
  const body = await req.json().catch(() => null);
  const { age = null, name: label, signature, avatar, favorites } = body || {};
  if (
    (age !== null && (!Number.isInteger(age) || age < 1 || age > 120)) ||
    !str(label, 40) ||
    !label.trim() ||
    !str(signature, 40) ||
    !Number.isInteger(avatar) ||
    avatar < 0 ||
    avatar > 5 ||
    !Array.isArray(favorites) ||
    favorites.length > 21 ||
    !favorites.every(theme)
  )
    return reply({}, 400);
  const data = {
    age,
    name: label.trim(),
    signature: signature.trim(),
    avatar,
    favorites: [...new Set(favorites)],
  };
  await db
    .prepare(
      "INSERT INTO gift_profiles(owner,value) VALUES(?,?) ON CONFLICT(owner) DO UPDATE SET value=excluded.value",
    )
    .bind(owner, JSON.stringify(data))
    .run();
  return reply({ ...data, ...dates });
}

function validGuides(guides) {
  if (!guides || typeof guides !== "object" || Array.isArray(guides))
    return false;
  return Object.entries(guides).every(([lang, blocks]) => {
    if (
      !["bn", "en", "ar"].includes(lang) ||
      !Array.isArray(blocks) ||
      blocks.length !== 3 ||
      new Set(blocks.map((b) => b?.kind)).size !== 3
    )
      return false;
    return blocks.every(
      (b) =>
        b &&
        ["how", "faq", "reviews"].includes(b.kind) &&
        Object.keys(b).length === 9 &&
        typeof b.visible === "boolean" &&
        [b.title, b.label, b.liveTitle, b.liveLabel].every((v) =>
          str(v, 100),
        ) &&
        ["auto", "approved", "samples"].includes(b.mode) &&
        Number.isInteger(b.limit) &&
        b.limit >= 1 &&
        b.limit <= 12 &&
        Array.isArray(b.rows) &&
        b.rows.length >= 1 &&
        b.rows.length <= (b.kind === "faq" ? 20 : 9) &&
        b.rows.every(
          (r) =>
            r &&
            Object.keys(r).length === 4 &&
            str(r.title, 160) &&
            r.title.trim() &&
            str(r.icon, 8) &&
            theme(r.art) &&
            typeof r.body === "string" &&
            r.body.length <= 900 &&
            str(r.body.replace(/\n/g, ""), 900) &&
            r.body.trim(),
        ),
    );
  });
}
