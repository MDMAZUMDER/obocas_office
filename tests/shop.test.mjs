import { test } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { createHash, randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
import worker from "../worker/index.mjs";
const hash = (x) => createHash("sha256").update(x).digest("hex");
const secret = () => randomBytes(32).toString("hex");
const origin = "https://obocas.test";
function setup(t) {
  const db = new DatabaseSync(":memory:");
  t.after(() => db.close());
  for (const f of [
    "0000_cards",
    "0001_members",
    "0002_sessions",
    "0003_shop",
    "0004_controls",
    "0005_login",
    "0006_google_identity",
    "0007_payments",
    "0010_payment_item",
    "0011_abuse_limits",
    "0018_selected_slips",
    "0019_heart_tree",
  ])
    db.exec(readFileSync("drizzle/" + f + ".sql", "utf8"));
  const staff = secret(),
    sid = secret(),
    other = secret();
  const env = {
    GOOGLE_CLIENT_ID: "test.apps.googleusercontent.com",
    GOOGLE_VAULT_SECRET: secret(),
    SUPPORT_DIGEST: hash(staff),
    DB: {
      prepare(sql) {
        const s = db.prepare(sql);
        return {
          first: () => s.get(),
          all: () => ({ results: s.all() }),
          bind: (...a) => ({
            first: () => s.get(...a),
            all: () => ({ results: s.all(...a) }),
            run: () => ({ meta: s.run(...a) }),
          }),
        };
      },
    },
  };
  for (const id of [sid, other])
    db.prepare(
      "INSERT INTO google_sessions(token,subject,display_name,expires) VALUES(?,?,?,unixepoch()+3600)",
    ).run(hash(id), secret(), "User");
  function call(path, data, key = staff, session = sid, site = origin) {
    const body = JSON.stringify(data);
    return worker.fetch(
      new Request(origin + path, {
        method: body ? "POST" : "GET",
        headers: {
          origin: site,
          cookie: "__Host-obocas=" + session,
          "X-Obocas": key,
          "Content-Type": "application/json",
          "Content-Length": String(Buffer.byteLength(body || "")),
        },
        body,
      }),
      env,
    );
  }
  return { db, call, staff, sid, other, env };
}
test("admin requires both session and staff access, settings validate and conflicts preserve data", async (t) => {
  const { call, staff, other, sid } = setup(t);
  const value = {
    version: 0,
    action: "save",
    brand: "Demo",
    address: "Dhaka",
    registration: "Demo",
    email: "help@example.org",
    phone: "8801700000000",
    featured: 5,
    homeTheme: "ribbon",
    hidden: [0, 1],
    en: "Test",
    bn: "",
    ar: "",
    aboutEn: "",
    aboutBn: "",
    aboutAr: "",
    paused: true,
    copy: { "bn-policy-2": "শর্ত", "bn-theme-2": "ফুল" },
  };
  assert.equal((await call("/api/shop", value, secret())).status, 403);
  assert.equal((await call("/api/shop", value, staff, secret())).status, 401);
  assert.equal(
    (await call("/api/shop", value, staff, sid, "https://elsewhere.test"))
      .status,
    403,
  );
  const preset = {
    id: "t1234567890abcdef",
    title: "Test",
    intro: "Hello",
    note: "Test",
    theme: 2,
    color: "#af3366",
    live: true,
  };
  value.templates = [
    preset,
    { ...preset, id: "t01234567890abcde", live: false },
  ];
  for (const change of [
    { homeTheme: "unknown" },
    { heroes: { classic: { action: "javascript:void(0)" } } },
    { heroes: { ribbon: { image0: "https://example.org/" } } },
    { heroes: { classic: { "bn-title": "x".repeat(53) } } },
    { templates: [preset, preset] },
    { templates: [{ ...preset, color: "url(example)" }] },
    { templates: [{ ...preset, theme: 21 }] },
    { hidden: [5] },
    { facebook:"https://facebook.com.example.org/demo" },
    { instagram:"javascript:alert(1)" },
    { telephone:"call" },
    { phone: "tel:1" },
    { email: "broken" },
    { copy: { bad: "x" } },
    { guides: { en: [] } },
    { guides: { bn: [null, null, null, null] } },
  ])
    assert.equal(
      (await call("/api/shop", { ...value, ...change })).status,
      400,
    );
  assert.equal((await call("/api/shop", value)).status,400,"public template requires an explicit price");
  value.payment={enabled:true,price:600,bkash:"01700000000",nagad:"",prices:{[preset.id]:299}};
  Object.assign(value,{telephone:"+8801700000000",addressEn:"Sample",phone:"",youtube:"https://www.youtube.com/@demo"});
  const saved = await (await call("/api/shop", value)).json();
  assert.equal(saved.settings.youtube,value.youtube);
  assert.equal(saved.settings.phone,"");
  assert.equal(saved.settings.version, 1);
  assert.equal(saved.sessions.length, 1);
  assert.equal(saved.sessions[0].id, hash(other));
  assert.equal((await call("/api/shop", value)).status, 409);
  const data = await (await call("/api/shop", undefined, "", secret())).json();
  assert.equal(data.homeTheme, "ribbon");
  assert.deepEqual(data.templates, [{...preset,slug:preset.id,category:"gift"}]);
  assert.equal(data.copy["bn-theme-2"], "ফুল");
  assert(!data.sessions && !data.stats);
  assert.equal((await call("/api/cards/" + secret(), {})).status, 503);
  assert.equal((await call("/api/boxes/" + secret(), {})).status, 503);
  assert.equal(
    (await call("/api/shop", { ...value, version: 1, paused: false, homeTheme: "classic" })).status,
    200,
  );
  assert.equal((await (await call("/api/shop")).json()).homeTheme, "classic");
  assert.equal(
    (await call("/api/shop", { action: "revoke", item: hash(other) })).status,
    200,
  );
  assert.equal(
    (await call("/api/session", undefined, staff, other)).status,
    401,
  );
  assert.equal((await call("/api/session")).status, 200);
});
test("personalization is isolated by signed-in account", async (t) => {
  const { call, staff, other } = setup(t);
  const data = {
    age: 29,
    name: "Mira",
    signature: "M",
    avatar: 4,
    favorites: [2, 3],
  };
  assert.equal((await call("/api/profile", data, staff, secret())).status, 401);
  assert.equal(
    (await call("/api/profile", { ...data, favorites: [30] })).status,
    400,
  );
  assert.equal((await call("/api/profile", data)).status, 200);
  const { created, last_login, email, google_name, ...saved } = await (
    await call("/api/profile")
  ).json();
  assert.deepEqual(saved, data);
  assert.ok(created > 0);
  assert.equal(last_login, null);
  const directory = await (
    await call("/api/shop", { action: "customers", page: 0, query: "Mira" })
  ).json();
  assert.equal(directory.rows[0].age, 29);
  for (const age of [0, 121, 2.5, "20"])
    assert.equal((await call("/api/profile", { ...data, age })).status, 400);
  await call("/api/profile", { ...data, age: null });
  assert.equal((await (await call("/api/profile")).json()).age, null);
  assert.equal(
    (await (await call("/api/profile", undefined, staff, other)).json())
      .signature,
    "",
  );
  for (const path of ["/bn/profile/", "/en/gifts/"])
    assert.match(
      await (await call(path, undefined, "", secret())).text(),
      /id="signin"/,
    );
});
test("customer list is staff-only, searchable, paginated and excludes private fields", async (t) => {
  const { call, db, staff } = setup(t);
  const body = { action: "customers", query: "", page: 0 };
  assert.equal((await call("/api/shop", body, secret())).status, 403);
  assert.equal((await call("/api/shop", body, staff, secret())).status, 401);
  await call("/api/session");
  for (let i = 0; i < 21; i++)
    db.prepare("insert into members(id) values(?)").run(secret());
  const list = async (overrides) =>
    (await call("/api/shop", { ...body, ...overrides })).json();
  assert.equal((await list({})).more, true);
  assert.equal((await list({ page: 1 })).rows.length, 2);
  const { rows } = await list({ query: "user" });
  assert.equal(rows.length, 1);
  assert.deepEqual(Object.keys(rows[0]).sort(), [
    "age",
    "created",
    "email",
    "gifts",
    "google_name",
    "last_login",
    "name",
    "ref",
    "self",
    "suspended",
  ]);
  assert.equal(rows[0].ref.length, 12);
  assert.equal((await list({ query: rows[0].ref })).rows.length, 1);
});
test("customer suspension, restore, forced logout and self protection", async (t) => {
  const { call, staff, other, db } = setup(t);
  const login = () => call("/api/session", undefined, staff, other);
  await call("/api/session");
  await login();
  const { rows } = await (
    await call("/api/shop", { action: "customers", query: "", page: 0 })
  ).json();
  const self = rows.find((r) => r.self),
    target = rows.find((r) => !r.self);
  const change = (action, ref = target.ref) =>
    call("/api/shop", { action, ref });
  for (const action of ["suspend", "restore", "signout"])
    assert.equal((await change(action, self.ref)).status, 403);
  assert.equal(
    (await call("/api/shop", { action: "suspend", ref: target.ref }, secret()))
      .status,
    403,
  );
  const subject = db
    .prepare("SELECT subject FROM google_sessions WHERE token=?")
    .get(hash(other)).subject;
  const newSession = (v) =>
    db
      .prepare("INSERT INTO google_sessions VALUES(?,?,?,unixepoch()+300,?)")
      .run(hash(other), subject, "User", v);
  assert.equal((await change("signout")).status, 200);
  assert.equal((await login()).status, 401);
  newSession(1);
  assert.equal((await login()).status, 200);
  assert.equal((await change("suspend")).status, 200);
  assert.equal((await login()).status, 401);
  newSession(2);
  assert.equal((await login()).status, 401);
  assert.equal((await change("restore")).status, 200);
  newSession(1);
  assert.equal((await login()).status, 401);
  newSession(2);
  assert.equal((await login()).status, 200);
});

test("staff report respects Dhaka midnight and excludes private fields", async (t) => {
  const { db, call } = setup(t);
  const request = { action: "report", days: 7 };
  assert.equal((await call("/api/shop", request, secret())).status, 403);
  assert.equal(
    (await call("/api/shop", { ...request, days: 200 })).status,
    400,
  );
  const today = Math.floor((Date.now() / 1000 + 21600) / 86400);
  const start = (today - 6) * 86400 - 21600;
  const id = secret();
  db.prepare("INSERT INTO members(id,created) VALUES(?,?),(?,?)").run(
    id,
    start,
    secret(),
    start - 1,
  );
  db.prepare(
    "INSERT INTO reviews(owner,id,stars,message,approved,created) VALUES(?,?,4,'private',1,?)",
  ).run(id, secret(), start);
  db.prepare(
    "INSERT INTO bookmarks(owner,item,payload,created) VALUES(?,?,?,?)",
  ).run(id, secret(), secret(), start);
  const result = await (await call("/api/shop", request)).json();
  assert.deepEqual(result.rows[0], {
    day: today - 6,
    accounts: 1,
    saved: 1,
    reviews: 1,
    approved: 1,
    stars: 4,
  });
});

test("wallet credits match provider, time, receiver, sender, amount and TrxID only once", async (t) => {
  const { call, db, sid, other, env } = setup(t);
  const payment = {
    enabled: true,
    bkash: "01700000000",
    nagad: "01800000000",
    price: 55,
    prices: { 1: 125, 2: 245 },
  };
  db.prepare("INSERT INTO shop_settings VALUES(1,1,?)").run(
    JSON.stringify({ payment }),
  );
  const wallet = async (data, session = sid) =>
    (await call("/api/payments", data, "", session)).json();
  const { key } = await (await call("/api/shop", { action: "device" })).json();
  const { receipt, publish } = await import("../worker/payments.mjs");
  const { shop } = await import("../worker/shop.mjs");
  const report = (r, k = key) => {
    const body = JSON.stringify(r);
    return receipt(
      new Request(origin + "/api/payments/receipt", {
        method: "POST",
        headers: {
          Authorization: "Bearer " + k,
          "Content-Type": "application/json",
          "Content-Length": String(body.length),
        },
        body,
      }),
      env.DB,
    );
  };
  for (const provider of ["bkash", "nagad"]) {
    const testCredit = {
      provider, sender: "01900000000", tx: "TEST1234", amount: 1,
      direction: "credit", received: Math.floor(Date.now() / 1000),
    };
    for (let attempt = 0; attempt < 2; attempt++) {
      assert.deepEqual(await (await report(testCredit)).json(), { accepted: true, matched: false });
    }
    assert.equal((await report({ ...testCredit, amount: 2 })).status, 409);
    const unmatched = await (await call("/api/shop", {
      action: "payments", provider, query: testCredit.tx, match: "unmatched",
    })).json();
    assert.deepEqual(unmatched.receipts.map(r => [r.tx, r.amount]), [[testCredit.tx, 1]]);
    // Simulate separate checkout windows for the two full abuse scenarios.
    db.exec("UPDATE abuse_limits SET expires=0");
    const item = provider === "bkash" ? "1" : "2",
      amount = payment.prices[item];
    const { order } = await wallet({
      action: "start",
      provider,
      item,
      amount: 1,
    });
    assert.equal(order.amount, amount);
    assert.equal((await wallet({ action: "status", item: "3" })).order, null);
    const sender = "01900000000",
      tx = provider.toUpperCase() + "1234";
    const credit = {
      provider,
      receiver: payment[provider],
      sender,
      tx,
      direction: "credit",
      amount,
      received: order.created,
    };
    const claim = { action: "claim", id: order.id, tx, sender, item, amount };
    assert.equal(
      (await call("/api/payments", { ...claim, amount: 1 })).status,
      409,
    );
    assert.equal(
      (await call("/api/payments", { ...claim, item: "3" })).status,
      409,
    );
    assert.equal((await report(credit, secret())).status, 403);
    assert.equal((await report({ ...credit, direction: "debit" })).status, 400);
    assert.equal((await wallet(claim)).order.paid, null);
    for (const change of [
      { received: order.created - 1 },
      { amount: 56 },
      { receiver: sender },
      { sender: payment[provider] },
    ]) {
      const fake = {
        ...credit,
        ...change,
        tx: secret().slice(0, 12).toUpperCase(),
      };
      assert.equal((await report(fake)).status, 200);
      assert.equal((await wallet({ ...claim, tx: fake.tx })).order.paid, null);
    }
    assert.equal((await (await report({provider,direction:"check"})).json()).active,true);
    if (provider === "nagad") await wallet(claim);
    for (const days of [181,2191,2193]) {
      db.prepare("INSERT INTO payment_receipts VALUES(?,?,?,?,?,?)")
        .run(provider,"OLD"+days,sender,payment[provider],amount,order.created-days*86400);
    }
    delete credit.receiver;
    assert.deepEqual(await (await report(credit)).json(), { accepted: true, matched: provider === "nagad" });
    assert.deepEqual(await (await report(credit)).json(), { accepted: true, matched: provider === "nagad" });
    assert.ok(
      (await wallet(provider === "nagad" ? { action: "status", item } : claim))
        .order.paid,
    );
    const second = await wallet({ action: "start", provider, item }, other);
    assert.equal(
      (await wallet({ ...claim, id: second.order.id }, other)).order.paid,
      null,
    );
    const owner = db
      .prepare("SELECT owner FROM payment_orders WHERE id=?")
      .get(order.id).owner;
    const history=await (await call("/api/shop",{action:"payments",ref:owner.slice(0,12)})).json();
    assert.deepEqual(history.receipts,[]);
    const older=await (await call("/api/shop",{action:"payments",provider,query:"old",match:"unmatched"})).json();
    assert.deepEqual(older.receipts.map(r=>r.tx),["OLD181","OLD2191"]);
    const ledger=await (await call("/api/shop",{action:"payments",query:credit.sender,provider,match:"matched"})).json();
    assert.ok(ledger.receipts.some(r=>r.orderId===order.id && r.matched && r.tx===credit.tx && r.received===credit.received));
    assert.ok(ledger.rows.some(r=>r.id===order.id));
    assert.ok(ledger.totals.today>=order.amount);
    assert.ok(history.rows.some(r=>r.id===order.id&&r.paid));
    assert.ok(history.rows.every(r=>r.ref===owner.slice(0,12)));
    const use = (who, sku = item) =>
      publish(
        new Request(origin, {
          headers: { "X-Order": order.id, "X-Gift-Item": sku },
        }),
        env,
        who,
        shop,
      );
    assert.equal((await use("another")).status, 402);
    assert.equal((await use(owner, "3")).status, 402);
    const rollback = await use(owner);
    assert.equal(typeof rollback, "function");
    await rollback();
    assert.equal(typeof (await use(owner)), "function");
    assert.equal((await use(owner)).status, 402);
  }
  db.prepare("UPDATE shop_settings SET value=?").run(JSON.stringify({payment:{...payment,bkash:"01600000000"}}));
  assert.equal((await (await report({provider:"bkash",direction:"check"})).json()).active,undefined);
  await call("/api/shop", { action: "device", disable: true });
  assert.equal((await report({})).status, 403);
});

test("manual approval is forbidden even with an exact claim and a separate account", async (t) => {
  const { call, db, staff, other } = setup(t);
  db.prepare("INSERT INTO shop_settings VALUES(1,1,?)").run(
    JSON.stringify({
      payment: { enabled: true, bkash: "01700000000", nagad: "", price: 50 },
    }),
  );
  const { order } = await (
    await call("/api/payments", {
      action: "start",
      provider: "bkash",
      item: "0",
    })
  ).json();
  const fields = { id: order.id, tx: "EXAMPLE012", sender: "01800000000" };
  await call("/api/payments", {
    ...fields,
    action: "claim",
    item: "0",
    amount: 50,
  });
  const approve = { ...fields, action: "verify", amount: 50 };
  assert.equal((await call("/api/shop", approve)).status,403);
  assert.equal((await call("/api/shop", approve, staff, other)).status,403);
  assert.equal(db.prepare("SELECT paid FROM payment_orders WHERE id=?").get(order.id).paid,null);
});

test("template prices, defaults and invalid overrides", async t => {
  const {call,db}=setup(t);
  const {validPay}=await import("../worker/payments.mjs");
  const item="t1234567890abcdef";
  const payment={enabled:true,bkash:"01700000000",nagad:"",price:600,prices:{[item]:350}};
  assert.ok(validPay(payment));
  for(const prices of [{"1":0},{"21":90},{"1":12.5},{"2":"500"}])assert.equal(validPay({...payment,prices}),false);
  db.prepare("INSERT INTO shop_settings VALUES(1,1,?)").run(JSON.stringify({payment,templates:[{id:item,theme:1,live:true}]}));
  const start=id=>call("/api/payments",{action:"start",provider:"bkash",item:id});
  assert.equal((await (await start(item)).json()).order.amount,350);
  assert.equal((await (await start("1")).json()).order.amount,600);
  assert.equal((await start("t1234567890abcdee")).status,400);
});

test("delegated saves preserve other sections and sensitive settings",async t=>{
 const {env,db}=setup(t);
 const {manage,shop}=await import("../worker/shop.mjs");
 const {memberEndpoint}=await import("../worker/members.mjs");
 const request=body=>new Request(origin+"/api/shop",{method:"POST",headers:{origin,"Content-Type":"application/json","Content-Length":"1024","X-Obocas":secret()},body:JSON.stringify(body)});
 const send=(rights,body)=>manage(request(body),env,"store-admin",rights);
 const original={action:"save",version:0,brand:"Owner",address:"",registration:"",phone:"8801700000000",email:"help@example.org",en:"Start",bn:"",ar:"",aboutEn:"",aboutBn:"",aboutAr:"",paused:false,featured:0,hidden:[],payment:{enabled:true,bkash:"01700000000",nagad:"",price:600},copy:{"bn-policy-1":"Private"}};
 assert.equal((await send(true,original)).status,200);
 const forged={...original,version:1,heroes:{classic:{"bn-title":"Test"}},homeTheme:"ribbon",brand:"Other",en:"New",hidden:[1],payment:{...original.payment,bkash:"01800000000",prices:{"2":222}}};
 const res=await send([0],forged);
 assert.equal(res.status,200);
 const overview=await res.json();
 assert.deepEqual(overview.permissions,[0]);
 assert.equal(overview.settings.payment,undefined);
 assert.deepEqual(overview.sessions,[]);
 const updated=await shop(env.DB);
 assert.equal(updated.en,"New");
 assert.equal(updated.homeTheme,"classic");
 assert.deepEqual(updated.heroes,{});
 assert.equal(updated.brand,"Owner");
 assert.deepEqual(updated.hidden,[]);
 assert.deepEqual(updated.payment,original.payment);
 assert.equal((await send([0],forged)).status,409);
 assert.equal((await send([9],{...forged,version:2,copy:{"bn-policy-1":"Other","en-theme-1":"Gift"}})).status,200);
 const after=await shop(env.DB);
 assert.equal(after.payment.bkash,original.payment.bkash);
 assert.equal(after.payment.prices,undefined);
 assert.equal((await send([9,13],{...forged,version:3})).status,200);
 const priced=await shop(env.DB);
 assert.equal(priced.payment.prices["2"],222);
 assert.equal(priced.payment.bkash,original.payment.bkash);
 assert.equal(priced.homeTheme,"classic");
 const themed=await send([1],{action:"save",version:4,homeTheme:"ribbon"});
 assert.equal((await themed.json()).settings.homeTheme,"ribbon");
 assert.equal((await shop(env.DB)).homeTheme,"ribbon");
 assert.equal(after.copy["bn-policy-1"],"Private");
 assert.equal(after.copy["en-theme-1"],"Gift");
 assert.equal((await memberEndpoint(request({action:"inbox"}),env,"store-admin",[0])).status,403);
 assert.equal((await memberEndpoint(request({action:"inbox"}),env,"store-admin",[3])).status,200);
});

test("ledger filters by wallet, confirmation source, Dhaka day and ID across pages",async t=>{
  const {db,call}=setup(t);
  const put=db.prepare("INSERT INTO payment_orders(id,owner,provider,amount,receiver,created,tx,paid,source) VALUES(?,?,?,?,?,?,?,?,?)");
  const created=Date.parse("2026-01-02T18:01:00Z")/1000;
  for(let i=0;i<23;i++)put.run("demo"+i,"demo","bkash",200,"01700000000",created+i,"BKTEST"+i,created+i,"app");
  put.run("manual","demo","nagad",300,"01800000000",created-120,"NAGDEMO",created,"admin");
  const list=async filters=>(await call("/api/shop",{action:"payments",...filters})).json();
  const first=await list({provider:"bkash",day:"2026-01-03",state:"automatic"});
  assert.equal(first.more,true);
  assert.equal(first.rows.length,20);
  assert.equal((await list({provider:"bkash",page:1})).rows.length,3);
  assert.equal((await list({day:"2026-01-02",query:"nag",state:"manual"})).rows[0].id,"manual");
  assert.equal((await list({provider:"nagad",state:"automatic"})).rows.length,0);
  assert.equal((await call("/api/shop",{action:"payments",state:"unknown"})).status,400);
});

test("selected slips suggest matches once without granting payment",async t=>{
 const {env,db,call}=setup(t);
 const {slips}=await import("../worker/slips.mjs");
 const send=body=>slips(env.DB,body);
 assert.equal((await call("/api/shop",{action:"slips",op:"list"})).status,403);
 const {senders:[{id}]}=await (await send({op:"add",provider:"bkash",label:"bKash"})).json();
 const entry={op:"import",tx:"ABC1234",id,amount:600,occurred:1700000000};
 db.exec("INSERT INTO payment_orders(id,owner,provider,receiver,amount,created,tx) VALUES('1','a','bkash','b',600,1699999900,'ABC1234')");
 assert.equal((await (await send(entry)).json()).rows[0].matches,1);
 assert.equal(db.prepare("SELECT paid FROM payment_orders").get().paid,null);
 assert.equal((await send(entry)).status,409);
 for(const field of ["amount=601","created=1699990000","provider='nagad'"]){
  db.exec("UPDATE payment_orders SET amount=600,created=1699999900,provider='bkash'");
  db.exec("UPDATE payment_orders SET "+field);
  assert.equal((await (await send({op:"list"})).json()).rows[0].matches,0);
 }
 await send({op:"toggle",id});
 assert.equal((await send({...entry,tx:"XYZ9999"})).status,409);
});

test("Receiver readiness checks are independent and never credit an order",async t=>{
 const {call,db,env}=setup(t);
 const payment={enabled:true,bkash:"01700000000",nagad:"01800000000",price:50};
 db.prepare("INSERT INTO shop_settings VALUES(1,1,?)").run(JSON.stringify({payment}));
 const {key}=await (await call("/api/shop",{action:"device"})).json();
 const probe=async(provider,token=key)=>{
   const body=JSON.stringify({direction:"check",provider});
   return worker.fetch(new Request(origin+"/api/payments/receipt",{method:"POST",headers:{
     "Content-Type":"application/json","Content-Length":String(body.length),Authorization:"Bearer "+token
   },body}),env);
 };
 assert.equal((await probe("bkash",secret())).status,403);
 for(const w of ["bkash","nagad"])assert.equal((await (await probe(w)).json()).active,true);
 const change=()=>db.prepare("UPDATE shop_settings SET value=?").run(JSON.stringify({payment}));
 payment.nagad="01800000001";change();
 assert.equal((await (await probe("nagad")).json()).accepted,false);
 assert.equal((await (await probe("bkash")).json()).active,true);
 payment.enabled=false;change();
 assert.equal((await (await probe("bkash")).json()).accepted,false);
 for(const table of ["payment_orders","payment_receipts"])
   assert.equal(db.prepare("SELECT count(*) n FROM "+table).get().n,0);
});

test("Receiver history without a credit stays unpaid and scoped to the paired wallet",async t=>{
 const {call,db,env}=setup(t);
 const payment={enabled:true,bkash:"01700000000",nagad:"01800000000",price:50};
 db.prepare("INSERT INTO shop_settings VALUES(1,1,?)").run(JSON.stringify({payment}));
 const {key}=await (await call("/api/shop",{action:"device"})).json();
 async function find(provider="bkash",tx="OLD123456",token=key){
   const body=JSON.stringify({direction:"lookup",provider,tx});
   const response=await worker.fetch(new Request(origin+"/api/payments/receipt",{method:"POST",headers:{
     "Content-Type":"application/json","Content-Length":String(body.length),Authorization:"Bearer "+token
   },body}),env);
   return response.ok?response.json():response.status;
 }
 db.exec("INSERT INTO payment_orders(id,owner,provider,receiver,amount,tx) VALUES('a','user','bkash','01700000000',50,'OLD123456')");
 assert.equal(await find("bkash","OLD123456",secret()),403);
 assert.deepEqual(await find(),{status:"pending"});
 assert.deepEqual(await find("nagad"),{status:"missing"});
 assert.deepEqual(await find("bkash","OLD123"),{status:"missing"});
 db.exec("UPDATE payment_orders SET created=unixepoch()-100000");
 assert.deepEqual(await find(),{status:"expired"});
 db.exec("UPDATE payment_orders SET paid=unixepoch()-99999");
 assert.deepEqual(await find(),{status:"paid"});
 db.exec("UPDATE payment_orders SET used='gift'; INSERT INTO payment_orders(id,owner,provider,receiver,amount,tx) VALUES('b','other','bkash','01700000000',50,'OLD123456')");
 assert.deepEqual(await find(),{status:"used"});
 db.exec("UPDATE payment_orders SET receiver='01900000000'");
 assert.deepEqual(await find(),{status:"missing"});
 assert.equal(db.prepare("SELECT count(*) n FROM payment_receipts").get().n,0);
});

for (const provider of ["bkash", "nagad"]) {
  test(provider + " Receiver lookup retries only the specified authenticated credit once", async t => {
    const {call,db,env}=setup(t);
    const payment={enabled:true,bkash:"01700000000",nagad:"01800000000",price:600};
    const receiver=payment[provider], sender="01912345678";
    db.prepare("INSERT INTO shop_settings VALUES(1,1,?)").run(JSON.stringify({payment}));
    const {key}=await (await call("/api/shop",{action:"device"})).json();
    async function lookup(tx){
      const body=JSON.stringify({direction:"lookup",provider,tx});
      const response=await worker.fetch(new Request(origin+"/api/payments/receipt",{method:"POST",headers:{
        "Content-Type":"application/json","Content-Length":String(body.length),Authorization:"Bearer "+key
      },body}),env);
      assert.equal(response.status,200);
      return (await response.json()).status;
    }
    const add=db.prepare("INSERT INTO payment_orders(id,owner,provider,receiver,amount,tx,sender,created) VALUES(?,?,?,?,600,?,?,unixepoch()-100)");
    const credit=db.prepare("INSERT INTO payment_receipts(provider,tx,sender,receiver,amount,received) VALUES(?,?,?,?,?,unixepoch()+?)");
    for(const [tx,from,sum,time] of [["WRONG123","01912345679",600,-1],["SHORT123",sender,599,-1],["EARLY123",sender,600,-200],["RIGHT123",sender,600,-1],["OTHER123",sender,600,-1]]){
      add.run(tx,"customer",provider,receiver,tx,sender);
      credit.run(provider,tx,from,receiver,sum,time);
    }
    add.run("duplicate","another",provider,receiver,"RIGHT123",sender);
    for(const tx of ["WRONG123","SHORT123","EARLY123"])assert.equal(await lookup(tx),"pending");
    assert.equal(await lookup("RIGHT123"),"paid");
    db.exec("UPDATE payment_orders SET used='gift' WHERE id='RIGHT123'");
    assert.equal(await lookup("RIGHT123"),"used");
    const rows=db.prepare("SELECT id,source FROM payment_orders WHERE paid IS NOT NULL").all();
    assert.equal(rows.length,1);
    assert.equal(rows[0].id,"RIGHT123");
    assert.equal(rows[0].source,"app");
  });
}

test("coupon is private, server priced, time bounded and never zero",async t=>{
 const {call,db}=setup(t);
 const item="t1234567890abcdef";
 const payment={enabled:true,bkash:"01700000000",nagad:"",price:600,prices:{[item]:299}};
 const save=(discount,until=2e9)=>db.prepare("INSERT OR REPLACE INTO shop_settings VALUES(1,1,?)").run(JSON.stringify({payment:{...payment,coupon:{code:"TEST",discount,until}},hidden:[],templates:[{id:item,theme:1,live:true}]}));
 const start=coupon=>call("/api/payments",{action:"start",provider:"bkash",item,coupon,amount:1});
 save(50);
 assert.equal((await (await call("/api/shop")).json()).payment.coupon,undefined);
 assert.equal((await start("BAD")).status,400);
 const {order}=await (await start("TEST")).json();
 assert.equal(order.amount,249);
 assert.equal((await (await call("/api/payments",{action:"status",item,id:order.id})).json()).order.amount,249);
 save(299);
 assert.equal((await start("TEST")).status,400);
 save(50,1);
 assert.equal((await start("TEST")).status,400);
});

test("Owner outgoing SMS appears once as an unmatched merchant payment", async t => {
  const {call,db}=setup(t);
  const migration=readFileSync("drizzle/0024_owner_sms.sql","utf8");
  db.exec(migration);
  assert.equal(db.prepare("SELECT receiver FROM payment_receipts").get().receiver,"");
  db.exec("DELETE FROM payment_receipts");
  db.prepare("INSERT INTO shop_settings VALUES(1,1,?)").run(JSON.stringify({payment:{bkash:"01700000000"}}));
  db.exec(migration);
  db.exec(migration);
  const {receipts}=await (await call("/api/shop",{action:"payments",match:"unmatched"})).json();
  assert.deepEqual(receipts.map(r=>[r.provider,r.tx,r.sender,r.receiver,r.amount,r.received,r.matched,r.orderId]),
    [["bkash","DIQ5WPNRTJ","LINK 3 TECHNOLOGIES","01700000000",30,1790436852,0,null]]);
});
