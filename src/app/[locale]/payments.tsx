import {ask} from "./ask";
import { useState, useEffect, useRef } from "react";
import { type Settings, useShop, useCopy } from "./shop";
type Wallet = "bkash" | "nagad";
type Order = {
  ref: string;
  item: string;
  id: string;
  provider: Wallet;
  receiver: string;
  amount: number;
  created: number;
  sender: string;
  tx: string;
  paid: number;
  used: number;
  method: string;
  self: number;
};
const names = { bkash: "bKash", nagad: "Nagad" };
const wallets = ["bkash", "nagad"] as const;
async function post(data: object, secret?: string) {
  const r = await fetch(secret ? "/api/shop" : "/api/payments", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(secret ? { "X-Obocas": secret } : {}),
    },
    body: JSON.stringify(data),
  });
  if (r.status===429) throw new Error("429:"+r.headers.get("Retry-After"));
  if (!secret && r.status===400 && (await r.json()).error==="coupon")throw Error("coupon");
  if (!r.ok) throw Error();
  return r.json();
}
export function Checkout({
  ready,
  item,
}: {
  item: string;
  ready: (id: string) => void;
}) {
  const w = useCopy(),
    config = useShop().payment;
  const [order, set] = useState<Order | null>(null),
    [tx, code] = useState(""),
    [sent, enter] = useState(""),
    [sender, phone] = useState(""),
    [busy, wait] = useState(false),
    [error, fail] = useState(false);
  const [copied, copy] = useState("");
  const [stamp, tick] = useState(Date.now);
  const [resume,delay]=useState(0);
  useEffect(()=>{
    if(!resume)return;
    const timer=setTimeout(()=>delay(0),Math.max(0,resume-Date.now()));
    return ()=>clearTimeout(timer)
  },[resume])
  const [invalidCoupon,invalid]=useState(false);
  const [coupon,setCoupon]=useState("");
  const seq = useRef(0);
  async function run(action: string, provider?: Wallet) {
    if(resume>Date.now())return;
    invalid(false);
    const current = ++seq.current;
    if (action !== "status") wait(true);
    try {
      const { order: o } = await post({
        action,
        coupon:coupon.trim().toUpperCase(),
        item,
        amount: Number(sent),
        provider,
        id: action === "start" ? undefined : order?.id,
        tx,
        sender,
      });
      if (seq.current !== current) return;
      set(o);
      ready(o?.paid ? o.id : "");
      fail(false);
      if (!order || o?.id !== order.id) {
        enter(o?.tx ? String(o.amount) : "");
        code(o?.tx || "");
        phone(o?.sender || "");
      }
    } catch(e) {
      if(current===seq.current && e instanceof Error && e.message==="coupon"){invalid(true);fail(false);return}
      if(current===seq.current && e instanceof Error && e.message.startsWith("429:")){
        delay(Date.now()+1000*(Number(e.message.slice(4))||60));
      }
      if (current === seq.current) fail(true);
    } finally {
      if (current === seq.current) wait(false);
    }
  }
  useEffect(() => {
    ready("");
    void run("status");
    return () => {
      seq.current++;
      ready("");
    };
  }, []);
  useEffect(() => {
    if (!order?.tx || order.paid || busy || resume) return;
    const timer = setTimeout(() => void run("status"), 6000);
    return () => clearTimeout(timer);
  }, [order, busy, error,resume]);
  useEffect(() => {
    if (!order || order.paid || order.tx) return;
    const timer = setInterval(() => tick(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [order]);
  const remaining = order
    ? Math.max(0, order.created + 3600 - Math.floor(stamp / 1000))
    : 0;
  const expired = remaining === 0;
  const countdown = [Math.floor(remaining / 60), remaining % 60]
    .map((v) => String(v).padStart(2, "0"))
    .join(":");
  return (
    <div className="pay-block">
      {!order && <details><summary>{w("Coupon","কুপন","قسيمة")}</summary><input aria-label={w("Coupon","কুপন","قسيمة")} value={coupon} maxLength={24} onChange={e=>setCoupon(e.target.value)}/><small>{w("Choose a wallet to apply. Check the new total before transferring.","কুপন প্রয়োগ করতে মাধ্যম বাছুন। পাঠানোর আগে মোট টাকা দেখুন।","اختر المحفظة لتطبيق الخصم وتحقق من المجموع قبل التحويل.")}</small></details>}
      <div className="pay-top">
        <strong>
          {order?.paid
            ? w("Paid", "পরিশোধিত", "المدفوع")
            : w("Total due", "মোট পরিশোধযোগ্য", "المبلغ المطلوب")}
        </strong>
        <b>৳{order?.amount ?? config.prices?.[item] ?? config.price}</b>
      </div>
      {order?.paid ? (
        <p role="status" className="pay-confirmed">
          ✓{" "}
          {w(
            "Payment successful. Get your link below.",
            "পেমেন্ট সফল। নিচের বোতামে চাপ দিয়ে লিংক নিন।",
            "تم الدفع. احصل على الرابط أدناه.",
          )}
        </p>
      ) : (
        <>
          <strong>
            {w("Choose a wallet", "পেমেন্ট পদ্ধতি বাছুন", "اختر المحفظة")}
          </strong>
          <div className="wallets">
            {wallets.map(
              (k) =>
                config[k] && (
                  <button
                    type="button"
                    className="plain"
                    key={k}
                    data-wallet={k}
                    disabled={busy || !!order?.tx}
                    aria-pressed={order?.provider === k}
                    onClick={() => run("start", k)}
                  >
                    <span aria-hidden="true" className="wallet-mark" />
                    {names[k]}
                  </button>
                ),
            )}
          </div>
          {order && (
            <>
              {!order.tx && (
                <p>
                  {expired
                    ? w(
                        "Time expired. If already sent, enter your ID or contact support. Do not pay twice.",
                        "সময় শেষ। টাকা পাঠিয়ে থাকলে আইডি দিন বা সাপোর্টে জানান। দ্বিতীয়বার পাঠাবেন না।",
                        "انتهت المهلة. لا تدفع مرتين. تواصل مع الدعم.",
                      )
                    : w(
                        "Send once within one hour to this personal wallet.",
                        "এক ঘণ্টার মধ্যে এই পার্সোনাল নম্বরে একবার Send Money করুন।",
                        "حوّل مرة واحدة خلال ساعة إلى هذه المحفظة الشخصية.",
                      )}
                </p>
              )}
              <div className="pay-address">
                <div>
                  <small>{names[order.provider]} · Send Money</small>
                  <strong dir="ltr">{order.receiver}</strong>
                </div>
                {!order.tx && !expired && (
                  <button
                    type="button"
                    className="plain"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(order.receiver);
                        copy(order.receiver);
                      } catch {
                        copy("failed");
                      }
                    }}
                  >
                    {copied === order.receiver
                      ? w("Copied", "কপি হয়েছে", "تم النسخ")
                      : w("Copy", "কপি করুন", "نسخ")}
                  </button>
                )}
              </div>
              {copied === "failed" && (
                <small>
                  {w(
                    "Select the number to copy it.",
                    "নম্বরটি চেপে ধরে কপি করুন।",
                    "اضغط مطولاً لنسخ الرقم.",
                  )}
                </small>
              )}
              {!order.tx && !expired && (
                <div className="pay-clock">
                  {w("Time to send", "পাঠানোর সময় বাকি", "الوقت المتبقي")}{" "}
                  <bdi dir="ltr">{countdown}</bdi>
                </div>
              )}
              <label>
                {w("Sender number", "যে নম্বর থেকে পাঠিয়েছেন", "رقم المرسل")}
                <input
                  inputMode="tel"
                  dir="ltr"
                  maxLength={11}
                  value={sender}
                  placeholder="01XXXXXXXXX"
                  onChange={(e) =>
                    phone(
                      e.target.value
                        .trim()
                        .replace(/[০-৯]/g, (d) =>
                          String(d.charCodeAt(0) - 2534),
                        ),
                    )
                  }
                />
              </label>
              <label>
                {w(
                  "Amount sent (BDT)",
                  "পাঠানো টাকার পরিমাণ (৳)",
                  "المبلغ المرسل",
                )}
                <input
                  name="amount"
                  dir="ltr"
                  inputMode="numeric"
                  maxLength={5}
                  placeholder={String(order.amount)}
                  value={sent}
                  onChange={(e) =>
                    enter(
                      e.target.value
                        .trim()
                        .replace(/[০-৯]/g, (d) =>
                          String(d.charCodeAt(0) - 2534),
                        )
                        .replace(/[^0-9]/g, ""),
                    )
                  }
                />
              </label>
              {sent && Number(sent) !== order.amount && (
                <small role="alert">
                  {w(
                    "Amount differs. Contact support before sending any more money.",
                    "টাকার পরিমাণ মিলছে না। আবার টাকা না পাঠিয়ে সাপোর্টে জানান।",
                    "المبلغ مختلف. تواصل مع الدعم قبل أي تحويل آخر.",
                  )}
                </small>
              )}
              <label>
                {w("Transaction ID", "ট্রানজেকশন আইডি", "رقم المعاملة")} (TrxID)
                <input
                  dir="ltr"
                  placeholder="TrxID"
                  autoComplete="off"
                  spellCheck={false}
                  maxLength={32}
                  value={tx}
                  onChange={(e) => code(e.target.value.trim().toUpperCase())}
                />
              </label>
              <small>
                {w(
                  "We store the sender number and ID to verify payment. Never enter a PIN or OTP.",
                  "যাচাইয়ের জন্য প্রেরকের নম্বর ও আইডি সংরক্ষণ করি। PIN বা OTP দেবেন না।",
                  "نحفظ رقم المرسل ومعرّف العملية للتحقق. لا تدخل أي رمز سري.",
                )}
              </small>
              <button
                type="button"
                disabled={
                  busy ||
                  Number(sent) !== order.amount ||
                  (order.tx === tx && order.sender === sender) ||
                  !/^01[3-9][0-9]{8}$/.test(sender) ||
                  !/^[A-Z0-9]{6,32}$/.test(tx)
                }
                onClick={() => run("claim")}
              >
                {w("Verify payment", "পেমেন্ট যাচাই করুন", "تحقق من الدفع")}
              </button>
              {order.tx && (
                <p role="status">
                  {w(
                    "Awaiting confirmation. Do not resend money.",
                    "যাচাই চলছে। আবার টাকা পাঠাবেন না।",
                    "بانتظار التحقق. لا تدفع مرة أخرى.",
                  )}
                </p>
              )}
            </>
          )}
        </>
      )}
      {resume>0 && <p role="alert">{w("Retry after","আবার চেষ্টা করুন এই সময়ের পরে","حاول بعد")} {new Date(resume).toLocaleTimeString()} · {w("Do not pay again","আবার টাকা পাঠাবেন না","لا تدفع مرة أخرى")}</p>}
      {invalidCoupon&&<p role="alert">{w("Coupon unavailable. Check or remove the code.","কুপন প্রযোজ্য নয়। কোড দেখুন বা মুছুন।","القسيمة غير متاحة. تحقق من الرمز أو احذفه.")}</p>}
      {!resume && error && (
        <button type="button" className="plain" onClick={() => run("status")}>
          {w(
            "Could not verify. Retry",
            "যাচাই হয়নি। আবার দেখুন",
            "تعذر التحقق. أعد المحاولة",
          )}
        </button>
      )}
    </div>
  );
}
type Config = Settings["payment"];
export function PaymentAdmin({owner,
  items,
  config,
  change,
  revision,
  secret,
}: {
  items: { id: string; title: string }[];
  owner:boolean;
  config: Config;
  change: (v: Config) => void;
  revision: number;
  secret: string;
}) {
  const w = useCopy(),
    [key, show] = useState(""),
    [error, fail] = useState(false),
    [busy, wait] = useState(false);
  const initial = {provider:"",state:"",receiptPage:0,match:"",query:"",page:0};
  const [filters,filter]=useState(initial);
  const [stamp,updated]=useState("");
  const serial=useRef(0);
  const [data, set] = useState<{
    rows: Order[];
    receipts: (Pick<Order,"sender"|"receiver"|"tx"|"amount"|"provider"|"item"|"paid"> & {received:number;matched:number;orderId:string|null})[];
    receiptMore:boolean;
    totals: {today:number;pending:number;started:number;claimed:number;issued:number; count: number; total: number };
    paired: boolean;
    more: boolean;
  }>();
  async function load(action = "payments", extra = {}, silent=false) {
    const request=++serial.current;
    if(!silent)wait(true);
    fail(false);
    try {
      if (action !== "payments") {
        const r = await post({ action, ...extra }, secret);
        if (action === "device") show(r.key);
      }
      const result=await post({ action: "payments",...filters }, secret);
      if(request===serial.current){
        set(result);
        updated(new Date().toLocaleTimeString("en-GB",{timeZone:"Asia/Dhaka"}));
      }
    } catch {
      if(request===serial.current){fail(true);set(undefined)}
    } finally {
      if(request===serial.current)wait(false);
    }
  }
  useEffect(() => {
    const timer=setTimeout(()=>void load(),filters.query?350:0);
    return ()=>{clearTimeout(timer);serial.current++};
  }, [revision,filters]);
  useEffect(()=>{
    if(busy||error||!data)return;
    const timer=setTimeout(()=>{if(!document.hidden)void load("payments",{},true)},15000);
    const refresh=()=>{if(!document.hidden)void load("payments",{},true)};
    document.addEventListener("visibilitychange",refresh);
    return ()=>{clearTimeout(timer);document.removeEventListener("visibilitychange",refresh)};
  },[data,busy,error,filters]);
  const changeFilter=(key:string,value:string)=>{
    filter(old=>({...old,page:0,receiptPage:0,[key]:value}));
  };
  const [copied,copy]=useState("");
  const totals=data?.totals;
  const money=(n:number)=>"৳"+n.toLocaleString("en-IN");
  const time=(sec:number,full=false)=>new Date(sec*1000).toLocaleString(w("en-GB","bn-BD","ar"),{
    timeZone:"Asia/Dhaka",day:"numeric",month:"short",hour:"numeric",minute:"2-digit",hour12:true,
    ...(full?{year:"numeric",second:"2-digit"} as const:{})
  });
  const sender=w("Sender","প্রেরক","المرسل");
  const receiver=w("Recipient","প্রাপক","المستلم");
  const paid=w("Paid","পরিশোধিত","مدفوع");
  const pending=w("Pending","অপেক্ষমাণ","معلق");
  const expired=w("Expired","মেয়াদ শেষ","منتهي");
  const matched=w("Matched","মিলেছে","مطابق");
  const unmatched=w("Unmatched","মেলেনি","غير مطابق");
  const search=w("TrxID or phone number","TrxID বা মোবাইল নম্বর","رقم العملية أو الهاتف");
  function ledger(sms:boolean){
    const pageKey=sms?"receiptPage":"page";
    const page=filters[pageKey];
    const more=sms?data?.receiptMore:data?.more;
    const rows=sms?data?.receipts:data?.rows;
    const title=sms?w("Incoming payments","টাকা আসার রেকর্ড","الأموال الواردة"):w("Transactions","লেনদেন","المعاملات");
    const status=sms?"match":"state";
    return <section className="book" aria-label={title}>
      <div className="book-title"><strong>{title}</strong>
        <select aria-label={title} value={filters[status]} onChange={e=>changeFilter(status,e.target.value)}>
          <option value="">{w("All statuses","সব অবস্থা","كل الحالات")}</option>
          {(sms?[["matched",matched],["unmatched",unmatched]]:[["paid",paid],["pending",pending],["expired",expired]]).map(([v,l])=><option key={v} value={v}>{l}</option>)}
        </select>
      </div>
      <div className="entry headings"><span>{sms?w("Sender / merchant","প্রেরক / ব্যবসায়ী","المرسل / التاجر"):sender}</span><span>TrxID</span><span>{w("Amount","পরিমাণ","المبلغ")}</span><span>{sms?w("SMS time","এসএমএসের সময়","وقت الرسالة"):w("Paid / created","পরিশোধ / শুরু","الدفع / الإنشاء")}</span><span>{w("Status","অবস্থা","الحالة")}</span></div>
      {rows?.map(o=>{
        const receipt="received" in o;
        const outgoing=receipt && o.provider==="bkash" && o.tx==="DIQ5WPNRTJ" && o.sender==="LINK 3 TECHNOLOGIES";
        const ok=receipt?o.matched:o.paid;
        const label=receipt?(ok?matched:unmatched):ok?paid:o.created<Date.now()/1000-86400?expired:pending;
        const id=receipt?o.orderId:o.id;
        const item=items.find(i=>i.id===o.item)?.title||o.item;
        const token=String(sms)+o.provider+o.tx+id;
        return <details key={token}>
            <summary className="entry">
              <span><bdi dir="ltr">{o.sender||"—"}</bdi><small>{names[o.provider]}</small>{outgoing&&<strong>{w("Outgoing · test","টাকা পাঠানো · পরীক্ষা","دفع صادر · اختبار")}</strong>}</span>
              <span dir="ltr">{o.tx}<button type="button" className="duplicate" aria-label={w("Copy","কপি","نسخ")+" TrxID "+o.tx} onClick={async e=>{e.preventDefault();
            try{await navigator.clipboard.writeText(o.tx);copy(token);setTimeout(()=>copy(""),1700)}
            catch{window.prompt("TrxID",o.tx)}
          }}>{copied===token?"✓":<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V4H4v12h1"/></svg>}</button></span>
              <b dir="ltr">{money(o.amount)}</b>
              <time>{time(receipt?o.received:o.paid||o.created)}{item&&<small>{item}</small>}</time>
              <span className={ok?"confirmed":"unconfirmed"}>{label}</span>
            </summary>
            <div className="audit">
              <span>{outgoing?w("Merchant","ব্যবসায়ী","التاجر"):sender} <bdi>{o.sender}</bdi></span><span>{outgoing?w("Shop wallet","দোকানের ওয়ালেট","محفظة المتجر"):receiver} <bdi>{o.receiver||"—"}</bdi></span>
              <span>TrxID <bdi>{o.tx}</bdi></span>
              <span>{outgoing?w("Sent","পাঠানো হয়েছে","تم الإرسال"):receipt?w("Received","প্রাপ্তি","الاستلام"):w("Created","অর্ডার শুরু","الإنشاء")} {time(receipt?o.received:o.created,true)}</span>
              {!!o.paid&&<span>{paid} · {time(o.paid,true)}</span>}
              {item&&<span>{item}</span>}
              {id&&<span>{w("Order","অর্ডার","الطلب")} <bdi>{id}</bdi></span>}
              {!receipt&&<span>{w("Customer","ক্রেতা","العميل")} <bdi>{o.ref}</bdi></span>}
            </div>
          </details>
      })}
      {!rows?.length&&<div className="empty">{error?w("Refresh to retry","আবার রিফ্রেশ করুন","أعد التحديث"):!data?"…":w("No records found","কোনো রেকর্ড পাওয়া যায়নি","لا توجد سجلات")}</div>}
      {(page>0||more)&&<div className="book-pages">
        <button type="button" disabled={!page||busy} onClick={()=>filter({...filters,[pageKey]:page-1})}>{w("Previous","আগের","السابق")}</button>
        {page+1}
        <button type="button" disabled={!more||busy} onClick={()=>filter({...filters,[pageKey]:page+1})}>{w("Next","পরের","التالي")}</button>
      </div>}
    </section>
  }
  return <div className="cash">
    <div className="metrics">
      {[
        [w("Today’s income","আজকের আয়","دخل اليوم"),totals?money(totals.today):"—"],
        [w("Paid orders","পরিশোধিত অর্ডার","الطلبات المدفوعة"),totals?.count??"—"],
        [w("Pending claims","অপেক্ষমাণ দাবি","طلبات معلقة"),totals?.pending??"—"],
        [w("Receiver key","রিসিভার কী","مفتاح الاستقبال"),!data?"—":data.paired?w("Paired","সংযুক্ত","مرتبط"):w("Unpaired","বিচ্ছিন্ন","غير مرتبط")]
      ].map(([label,value])=><div key={label}>{label}<strong>{value}</strong></div>)}
    </div>
    <div className="lookup">
      <input type="search" aria-label={search} placeholder={search} maxLength={64} value={filters.query} onKeyDown={e=>{if(e.key==="Enter")e.preventDefault()}} onChange={e=>changeFilter("query",e.target.value)}/>
      <select aria-label={w("Wallet","মাধ্যম","المحفظة")} value={filters.provider} onChange={e=>changeFilter("provider",e.target.value)}>
        <option value="">{w("All wallets","সব মাধ্যম","كل المحافظ")}</option>
        {wallets.map(v=><option key={v} value={v}>{names[v]}</option>)}
      </select>
      <button type="button" disabled={busy} onClick={()=>load()}>↻ {w("Refresh","রিফ্রেশ","تحديث")}</button>
    </div>
    <small>{w("Dhaka time","ঢাকা সময়","توقيت دكا")} · {stamp}</small>
    {ledger(false)}
    {ledger(true)}
    {owner&&<details className="preferences">
      <summary>{w("Payment settings","পেমেন্ট সেটিংস","إعدادات الدفع")}</summary>
      <div className="settings-body">
      <label>
        <input
          type="checkbox"
          checked={config.enabled}
          onChange={(e) => change({ ...config, enabled: e.target.checked })}
        />
        {w("Charge per gift", "প্রতি গিফটে পেমেন্ট চালু করুন", "الدفع لكل هدية")}
      </label>
      <label>
        {w("Gift price (BDT)", "প্রতি গিফটের মূল্য (৳)", "السعر بالتاكا")}
        <input
          type="number"
          min={config.enabled ? 1 : 0}
          max={25000}
          required={config.enabled}
          value={config.price || ""}
          onChange={(e) => change({ ...config, price: Number(e.target.value) })}
        />
      </label>
      <details className="item-prices">
        <summary>
          {w("Prices by gift", "গিফটভিত্তিক মূল্য", "سعر كل هدية")}
        </summary>
        <p>
          {w(
            "Each public custom template needs a price.",
            "প্রতিটি প্রকাশ্য কাস্টম টেমপ্লেটের দাম দিন।",
            "حدد سعر كل تصميم مخصص عام.",
          )}
        </p>
        <div className="business-fields">
          {items.map(({ id, title }) => (
            <label key={id}>
              {title}
              <input
                data-price={id}
                type="number"
                min={1}
                max={25000}
                placeholder={id.startsWith("t")?"৳":"৳" + config.price}
                value={config.prices?.[id] ?? ""}
                onChange={(e) => {
                  const prices = { ...config.prices };
                  if (e.target.value === "") delete prices[id];
                  else prices[id] = Number(e.target.value);
                  change({ ...config, prices });
                }}
              />
            </label>
          ))}
        </div>
      </details>
      <h3>
        {w("Active receiving accounts", "সক্রিয় হিসাব", "حسابات الاستلام")}
      </h3>
      <small>
        {w(
          "Save numbers, then activate one per wallet. Pair again after switching phones or numbers.",
          "নম্বর তালিকায় রাখুন। প্রতি সেবায় একটি নম্বর সক্রিয় করুন। নম্বর বা ফোন বদলালে প্রকাশ করে নতুন কী দিয়ে সংযোগ দিন।",
          "احفظ الأرقام وفعّل رقماً لكل محفظة وأعد الربط بعد التغيير.",
        )}
      </small>
      <div className="business-fields">
        {wallets.map((k) => (
          <div key={k}>
            <label>
              {names[k]}
              <input
                type="tel"
                placeholder="01XXXXXXXXX"
                dir="ltr"
                pattern="01[3-9][0-9]{8}"
                required={
                  config.enabled && !config[k === "bkash" ? "nagad" : "bkash"]
                }
                maxLength={11}
                value={config[k]}
                onChange={(e) =>
                  change({ ...config, [k]: e.target.value.trim() })
                }
              />
            </label>
            <button
              type="button"
              className="plain"
              disabled={
                !/^01[3-9][0-9]{8}$/.test(config[k]) ||
                (config.accounts || []).length >= 40 ||
                config.accounts?.some(
                  (a) => a.provider === k && a.number === config[k],
                )
              }
              onClick={() =>
                change({
                  ...config,
                  accounts: [
                    ...(config.accounts || []),
                    { provider: k, number: config[k] },
                  ],
                })
              }
            >
              {w("Save to list", "তালিকায় রাখুন", "حفظ الرقم")}
            </button>
            {config[k] && (
              <button
                type="button"
                className="plain"
                onClick={() => change({ ...config, [k]: "" })}
              >
                {w("Disable", "নিষ্ক্রিয় করুন", "إيقاف")}
              </button>
            )}
            {config.accounts
              ?.filter((a) => a.provider === k)
              .map((a) => (
                <span className="wallet-entry" key={a.number}>
                  <button
                    type="button"
                    disabled={config[k] === a.number}
                    onClick={() => change({ ...config, [k]: a.number })}
                  >
                    {config[k] === a.number
                      ? "✓ "
                      : w("Activate ", "সক্রিয় করুন ", "تفعيل ")}
                    {a.number}
                  </button>
                  <button
                    type="button"
                    className="plain"
                    aria-label={w(
                      "Remove saved number",
                      "তালিকা থেকে সরান",
                      "حذف الرقم",
                    )}
                    onClick={() =>
                      change({
                        ...config,
                        accounts: config.accounts.filter((b) => a !== b),
                      })
                    }
                  >
                    ×
                  </button>
                </span>
              ))}
          </div>
        ))}
      </div>
      <small>
        {w(
          "Only use accounts authorized to receive business payments. Check both numbers before publishing.",
          "ব্যবসায়িক লেনদেনের অনুমতি থাকা নম্বরই দিন। প্রকাশের আগে নম্বর মিলিয়ে নিন।",
          "استخدم حسابات مصرحاً بها للمدفوعات التجارية فقط.",
        )}
      </small>
      <details>
        <summary>
          {w("Connect receiver app", "রিসিভার অ্যাপ সংযোগ", "ربط التطبيق")}{" "}
          {data?.paired ? "✓" : ""}
        </summary>
        <p>
          {w(
            "The app key can confirm payments. Only share it with your own trusted device.",
            "এই কী দিয়ে পেমেন্ট অনুমোদন সম্ভব। শুধু নিজের বিশ্বস্ত ডিভাইসে দিন।",
            "يمكن لهذا المفتاح تأكيد المدفوعات. استخدم جهازاً موثوقاً فقط.",
          )}
        </p>
        <button
          type="button"
          disabled={busy}
          onClick={async () => {
            if (
              await ask(
                w(
                  "Replace the app key?",
                  "নতুন কী তৈরি করবেন? আগেরটি বাতিল হবে।",
                  "تغيير المفتاح؟",
                ),
              )
            )
              load("device");
          }}
        >
          {w("Generate key", "অ্যাপ কী তৈরি", "إنشاء مفتاح")}
        </button>
        {key && <textarea readOnly dir="ltr" value={key} />}
        {data?.paired && (
          <button
            type="button"
            className="plain"
            onClick={async () => {
              if (
                await ask(
                  w("Disconnect app?", "সংযোগ বাতিল করবেন?", "قطع الاتصال؟"),
                )
              )
                load("device", { disable: true });
            }}
          >
            {w("Disconnect", "সংযোগ বাতিল", "قطع الاتصال")}
          </button>
        )}
      </details>
      <fieldset><legend>{w("Store coupon · reusable","কুপন · বারবার ব্যবহারযোগ্য","قسيمة متعددة الاستخدام")}</legend>
      <label><input type="checkbox" checked={!!config.coupon} onChange={e=>change({...config,coupon:e.target.checked?{code:"",discount:1,until:0}:null})}/>{w("Enable","চালু","تفعيل")}</label>
      {config.coupon&&<>
      <label>{w("Code","কোড","الرمز")}<input required pattern="[A-Z0-9_\-]{3,24}" value={config.coupon.code} onChange={e=>change({...config,coupon:{...config.coupon!,code:e.target.value.toUpperCase()}})}/></label>
      <label>{w("Discount","ছাড়","الخصم")} ৳<input required type="number" min="1" max="24999" value={config.coupon.discount||""} onChange={e=>change({...config,coupon:{...config.coupon!,discount:Number(e.target.value)}})}/></label>
      <label>{w("Last day","শেষ দিন","آخر يوم")} UTC<input required type="date" value={config.coupon.until?new Date(config.coupon.until*1000-1).toISOString().slice(0,10):""} onChange={e=>change({...config,coupon:{...config.coupon!,until:e.target.valueAsNumber/1000+86400||0}})}/></label></>}
      </fieldset>
      </div>
    </details>}
  </div>
}

function Transactions({
  rows,
  busy,
  items,
}: {
  rows: Order[];
  busy: boolean;
  items: { id: string; title: string }[];
}) {
  const w = useCopy();
  return (
    <>
      {" "}
      {rows.map((o) => (
        <details key={o.id} className={o.paid?"settled":"waiting"}>
          <summary>
            {names[o.provider]} · ৳{o.amount} · {o.tx} ·{" "}
            {o.paid
              ? w("Paid", "পরিশোধিত", "مدفوع")
              : Date.now() / 1000 > o.created + 86400
                ? w("Expired", "মেয়াদ শেষ", "منتهي")
                : o.tx
                  ? w("Pending", "পেন্ডিং", "معلق")
                  : w("Awaiting ID", "আইডি বাকি", "بانتظار المعرف")}
          </summary>
          <small>
            #{o.ref} · {o.id.slice(0, 8)}
          </small>
          <strong>{items.find((i) => i.id === o.item)?.title}</strong>
          <p dir="ltr">
            {o.sender} → {o.receiver}
          </p>
          <small>
            {new Date(o.created * 1000).toLocaleString("en-GB", {
              timeZone: "Asia/Dhaka",
            })}{" "}
            · Dhaka
          </small>
          {o.paid ? (
            <p>
              {o.method==="app"?w("Receiver verified","রিসিভারে যাচাই","تأكيد التطبيق"):w("Admin verified","অ্যাডমিন যাচাই","تأكيد المشرف")} ·{" "}
              {o.used
                ? w("Used", "ব্যবহৃত", "مستخدم")
                : w("Paid", "পরিশোধিত", "مدفوع")}
            </p>
          ) : null}
        </details>
      ))}
    </>
  );
}
export function History({
  secret,
  customer,
}: {
  secret: string;
  customer: string;
}) {
  const w = useCopy(),
    [rows, set] = useState<Order[]>(),
    [busy, wait] = useState(false),
    [page, go] = useState(0),
    [error, fail] = useState(false);
  async function load(n: number) {
    wait(true);
    fail(false);
    try {
      const r = await post(
        { action: "payments", ref: customer, page: n },
        secret,
      );
      set(r.rows);
      go(n);
    } catch {
      fail(true);
    } finally {
      wait(false);
    }
  }
  return (
    <div className="pay-block">
      <button
        type="button"
        className="plain"
        disabled={busy}
        onClick={() => load(0)}
      >
        {w("Transaction history", "লেনদেনের ইতিহাস", "سجل المعاملات")}
      </button>
      {error && (
        <small role="alert">
          {w("Check and refresh", "মিলিয়ে আবার দেখুন", "حاول ثانية")}
        </small>
      )}
      {rows?.length === 0 && (
        <small>{w("No records", "লেনদেন নেই", "لا سجلات")}</small>
      )}
      <Transactions
        rows={rows || []}
        busy={busy}
        items={[]}

      />
      {page > 0 && (
        <button type="button" disabled={busy} onClick={() => load(page - 1)}>
          ←
        </button>
      )}
      {rows?.length === 100 && (
        <button type="button" disabled={busy} onClick={() => load(page + 1)}>
          →
        </button>
      )}
    </div>
  );
}
