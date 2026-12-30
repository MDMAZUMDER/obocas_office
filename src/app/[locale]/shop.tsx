"use client";
import { createContext, useContext, useEffect, useState, useRef } from "react";
import { Policies } from "./policies";
import { useLocale } from "next-intl";
export function useCopy() {
  const lang = useLocale();
  return (en: string, bn: string, ar: string) =>
    lang === "bn" ? bn : lang === "ar" ? ar : en;
}
export type Field=import("@/lib/templateSchema.mjs").SchemaField;
export type Template = {
  fields?:Field[];
  slug?:string;
  names?:{bn:string,en:string,ar:string};
  descriptions?:{bn:string,en:string,ar:string};
  category?:string;
  sections?:import("@/lib/templateSchema.mjs").SchemaSection[];
  versions?:string[];
  html?: string;
  id: string;
  theme: number;
  title: string;
  intro: string;
  note: string;
  color: string;
  live: boolean;
};
export type Look = {
  animation?: number;
  art?: number;
  color?: string;
  ink?: string;
  intro?: string;
  note?: string;
  image?: string;
  motion?: "still" | "float" | "swing" | "pulse";
};
export function paperStyle(d?: Look) {
  return d
    ? {
        background: d.color
          ? "linear-gradient(145deg," + d.color + ",#fff 105%)"
          : undefined,
        color: d.ink,
      }
    : undefined;
}
export const defaults = {
  designs: {} as Record<string, Look>,
  templates: [] as Template[],
  payment: {
    coupon:null as null|{code:string,discount:number,until:number},
    accounts: [] as { provider: "bkash" | "nagad"; number: string }[],
    prices: {} as Record<string, number>,
    enabled: false,
    price: 0,
    bkash: "",
    nagad: "",
  },
  version: 0,
  guides: {} as Record<string, import("./guide").Block[]>,
  copy: {} as Record<string, string>,
  brand: "",
  address: "",
  registration: "",
  email:"", phone:"", telephone:"", addressEn:"", addressAr:"",
  dbid:"", tin:"", vat:"", facebook:"", instagram:"", youtube:"", tiktok:"",
  featured: 0,
  homeTheme: "classic" as "classic" | "ribbon",
  heroes: {} as Partial<Record<"classic" | "ribbon", Record<string, string>>>,
  hidden: [] as number[],
  paused: false,
  bn: "",
  en: "",
  ar: "",
  aboutEn: "",
  aboutBn: "",
  aboutAr: "",
};
export type Settings = typeof defaults;
export const Context = createContext({ ...defaults, loaded: false });
export const useShop = () => useContext(Context);
export function Store({ children }: { children: React.ReactNode }) {
  const [value, set] = useState({ ...defaults, loaded: false });
  useEffect(() => {
    const page = window as Window & {shopRequest?: Promise<Response | null>};
    const request = page.shopRequest ?? fetch("/api/shop", {cache:"no-store"});
    delete page.shopRequest;
    const restore = (event: PageTransitionEvent) => {
      if (event.persisted) location.reload();
    };
    window.addEventListener("pageshow", restore);
    request
      .then((r) => (r?.ok ? r.json() : {}))
      .then((v) => set({ ...defaults, ...v, loaded: true }))
      .catch(() => set({ ...defaults, loaded: true }));
    return () => window.removeEventListener("pageshow", restore);
  }, []);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function Mark() {
  return (
    <span className="wordmark" dir="ltr" aria-label="obocas.com">
      {Array.from("obocas").map((c, i) => (
        <b key={i}>{c}</b>
      ))}
      <i>.com</i>
    </span>
  );
}
export function Bar({
  route = "",
  fragment = "",
}: {
  route?: string;
  fragment?: string;
}) {
  const l = useLocale(),
    w = useCopy(),
    base = "/" + l + "/",
    menu = useRef<HTMLDialogElement>(null);
  const links = [
    ["profile", w("Profile", "প্রোফাইল", "الملف الشخصي")],
    ["gifts", w("My Gifts", "আমার গিফট", "هداياي")],
    ["support", w("Support", "সাপোর্ট", "الدعم")],
  ];
  const langLinks = (
    <div className="langs">
      {["bn", "en", "ar"].map((v, i) => (
        <a
          key={v}
          href={"/" + v + "/" + route + (fragment ? "#" + fragment : "")}
          lang={v}
          aria-current={v === l ? "page" : undefined}
        >
          {["বাংলা", "EN", "العربية"][i]}
        </a>
      ))}
    </div>
  );
  const items = links.map(([url, title]) => (
    <a
      key={url}
      href={base + url + "/"}
      aria-current={route === url + "/" ? "page" : undefined}
    >
      {title}
    </a>
  ));
  return (
    <div className="shopbar">
      <a href={base}>
        <Mark />
      </a>
      <div className="desktop-links">
        {items}
        {langLinks}
      </div>
      <button
        className="plain drawer-toggle"
        aria-label={w("Menu", "মেনু", "القائمة")}
        aria-haspopup="dialog"
        onClick={() => menu.current?.showModal()}
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <path d="M3 6h18M3 12h18M9 18h12" />
        </svg>
      </button>
      <dialog
        className="drawer"
        ref={menu}
        aria-label={w("Menu", "মেনু", "القائمة")}
        onClick={(e) => {
          if (e.target === e.currentTarget) menu.current?.close();
        }}
      >
        <div>
          <div className="drawer-top">
            <Mark />
            <button
              className="plain"
              aria-label={w("Close", "বন্ধ", "إغلاق")}
              onClick={() => menu.current?.close()}
            >
              ×
            </button>
          </div>
          <a href={base} onClick={() => menu.current?.close()}>
            {w("Home", "হোম", "الرئيسية")}
          </a>
          {items}
          <small>{w("Language", "ভাষা", "اللغة")}</small>
          {langLinks}
        </div>
      </dialog>
    </div>
  );
}
const routes=["about","privacy","terms","shipping","complaints","refund","ideas"];
function usePages(){
  const w=useCopy(),s=useShop();
  const pages = [
    [
      w("About obocas.com", "আমাদের কথা", "عن obocas.com"),
      w(s.aboutEn, s.aboutBn, s.aboutAr) ||
        w(
          "Create a digital gift with photos, a song and a personal note. Share it by link or QR code.",
          "ছবি, গান ও নিজের লেখা দিয়ে গিফট বানান। লিংক বা কিউআর কোডে পাঠান।",
          "أنشئ هدية بالصور والموسيقى ورسالتك وشاركها برابط أو رمز QR.",
        ),
    ],
    [
      w("Privacy", "গোপনীয়তা", "الخصوصية"),
      "",
    ],
    [w("Terms of use","ব্যবহারের শর্ত","شروط الاستخدام"),""],
    [w("Digital delivery","ডিজিটাল ডেলিভারি","التسليم الرقمي"),""],
    [w("Complaints","অভিযোগ","الشكاوى"),""],
    [w("Refunds & cancellation","ফেরত ও বাতিল","الاسترداد والإلغاء"),""],
    [w("Gift ideas","গিফট আইডিয়া","أفكار الهدايا"),
     w("Choose an occasion for a note you can write yourself. Only the anniversary template is available now.",
       "উপলক্ষ বেছে নিয়ে নিজের ভাষায় বার্তা লিখুন। এখন শুধু বিবাহবার্ষিকীর টেমপ্লেট পাওয়া যাচ্ছে।",
       "اختر المناسبة واكتب رسالة بأسلوبك. قالب ذكرى الزواج هو القالب الوحيد المتاح حالياً.")],
  ];
  return pages;
}
export function Information({route}:{route:string}){
  const w=useCopy(), l=useLocale(),s=useShop(),pages=usePages(),i=routes.indexOf(route);
  const gift=s.templates.find(t=>t.live&&t.slug==="anniversary-surprise"&&s.payment.prices[t.id]>0);
  return <article className="gift-info"><h1>{pages[i][0]}</h1>
    {pages[i][1]&&<p>{pages[i][1]}</p>}
    {i<6&&<Policies route={route} locale={l}/>}
    {i>0&&i<5&&s.copy[l+"-policy-"+i]&&<p>{s.copy[l+"-policy-"+i]}</p>}
    {route==="complaints"&&s.email&&<p><a href={"mailto:"+s.email+"?subject="+encodeURIComponent(pages[i][0])}>{w("Email a complaint","ইমেইলে অভিযোগ পাঠান","أرسل شكوى بالبريد")}</a></p>}
    {i<6&&<Business/>}
    {route==="ideas"&&<>
      <h2>{w("Wedding anniversary","বিবাহবার্ষিকী","ذكرى الزواج")}</h2>
      <p>{w("Pair an early photo with one from this year. Under each, write one detail only the two of you remember.",
        "প্রথম দিকের একটি ছবি আর এ বছরের একটি ছবি রাখুন। নিচে লিখুন এমন কোনো স্মৃতি যা শুধু দুজনেরই জানা।",
        "اجمع صورة من بداية علاقتكما وأخرى من هذا العام. اكتب تحت كل واحدة تفصيلاً لا يتذكره سواكما.")}</p>
      <a href={gift?`/${l}/templates/${gift.slug}/`:`/${l}/templates/`}>{gift
        ?w("Preview the anniversary gift","বিবাহবার্ষিকীর গিফট দেখুন","عاين هدية ذكرى الزواج")
        :w("Browse gift templates","গিফট টেমপ্লেট দেখুন","تصفّح قوالب الهدايا")}</a>
      <h2>{w("Notes for other occasions","অন্যান্য উপলক্ষের বার্তা","رسائل لمناسبات أخرى")}</h2>
      <p><strong>{w("Birthday","জন্মদিন","عيد الميلاد")}</strong> — {w("Share a favourite memory from their past year and a wish for the next.","গত বছরের একটি প্রিয় স্মৃতি আর আগামী বছরের জন্য একটি শুভকামনা লিখুন।","اكتب ذكرى جميلة من عامه الماضي وأمنية للعام المقبل.")}</p>
      <p><strong>{w("Eid","ঈদ","العيد")}</strong> — {w("Send a family photo and name the dish you wish you could share.","পরিবারের ছবি পাঠিয়ে লিখুন কোন খাবারটা একসঙ্গে খেতে ইচ্ছে করছে।","أرسل صورة عائلية واذكر طبقاً تتمنى أن تتشاركوه في العيد.")}</p>
      <p><strong>{w("Love","ভালোবাসা","الحب")}</strong> — {w("Describe a small thing they do that makes you feel loved.","তাঁর কোন ছোট্ট কাজে ভালোবাসা অনুভব করেন তা লিখুন।","صف لفتة بسيطة تشعرك بأنك محبوب.")}</p>
      <p><strong>{w("Thank you","ধন্যবাদ","الشكر")}</strong> — {w("Tell them exactly how their help changed your day.","তাঁর সাহায্যে আপনার দিনটা কীভাবে বদলে গেল তা বলুন।","اشرح كيف غيّرت مساعدته يومك.")}</p>
      <p><strong>{w("Congratulations","অভিনন্দন","التهنئة")}</strong> — {w("Recall a moment when you saw how hard they worked for this.","এই সাফল্যের পেছনে তাঁর পরিশ্রমের একটি মুহূর্ত মনে করিয়ে দিন।","اذكر موقفاً رأيت فيه الجهد الذي بذله لتحقيق هذا النجاح.")}</p>
      <p><strong>{w("New Year","নববর্ষ","رأس السنة")}</strong> — {w("Suggest one thing to try together and pick a date.","নতুন বছরে একসঙ্গে নতুন কিছু করার প্রস্তাব দিন আর দিন ঠিক করুন।","اقترح تجربة جديدة تجمعكما وحدد لها موعداً.")}</p>
    </>}
    <p><a href={`/${l}/support/`}>{w("Support","সহায়তা","الدعم")}</a></p>
  </article>
}
export function hasWhatsApp(phone: string) {
  return /^[1-9]\d{7,14}$/.test(phone)&&!/^(?:880160{8}|966551829436)$/.test(phone);
}

export function Foot(){
  const w=useCopy(),l=useLocale(),s=useShop(),base="/"+l+"/",pages=usePages();
  if(!s.loaded)return null;
  const policy=(i:number)=><a key={i} href={base+routes[i]+"/"}>{pages[i][0]}</a>;
  return (
    <div className="store-foot" role="contentinfo">
      <div className="foot-grid">
        <div>
          <a href={base}>
            <Mark />
          </a>
          <p>{w("Turn your memories into a gift, one link at a time.","স্মৃতিগুলো সাজিয়ে প্রিয়জনকে দিন এক লিংকে।","حوّل ذكرياتك إلى هدية تشاركها برابط واحد.")}</p>
          <div className="payment-strip">
            <span>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 2 3 6v5q0 7 9 11 9-4 9-11V6Z M8 12l3 3 5-6"/>
              </svg>
              {w("Secure payment","নিরাপদ পেমেন্ট","دفع آمن")}
            </span>
            <div className="wallet-tags" dir="ltr">
              {["bKash","Nagad"].map(name => <b key={name}>
                <svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
                  <path d="M2 6V5q0-2 2-2h11v3M2 5q0 1 2 1h14v11H4q-2 0-2-2V5ZM18 10h-4a2 2 0 0 0 0 4h4"/>
                </svg>{name}
              </b>)}
            </div>
          </div>
        </div>
        <div>
          <strong>{w("Explore", "ঘুরে দেখুন", "استكشف")}</strong>
          {policy(0)}{policy(6)}
          <a href={base + "templates/"}>{w("Themes", "থিম", "القوالب")}</a>
          <a href={base + "gifts/"}>{w("My Gifts", "আমার গিফট", "هداياي")}</a>
          {s.guides[l]?.find((x) => x.kind === "faq")?.visible !== false && (
            <a href={base + "#faq"}>{w("FAQ","সাধারণ প্রশ্ন","الأسئلة الشائعة")}</a>
          )}
        </div>
        <div>
          <strong>{w("Policies", "নীতিমালা", "السياسات")}</strong>
          {[1, 2, 3, 5, 4].map(policy)}
        </div>
        <div>
          <strong>{w("Contact", "যোগাযোগ", "التواصل")}</strong>
          <a href={base + "support/"}>{w("Support", "সাপোর্ট", "الدعم")}</a>
          <Business compact/>
        </div>
      </div>
      <small dir={l==="ar"?"rtl":"ltr"}>
        <bdi dir="ltr">© {new Date().getFullYear().toLocaleString(l,{useGrouping:false})} obocas.com</bdi>
        <span>{w("Bangladesh · BDT (৳)","বাংলাদেশ · টাকা (৳)","بنغلاديش · تاكا بنغلاديشية (৳)")}</span>
      </small>
    </div>
  );
}

const icons = [
  ["facebook","Facebook","M14 22V13H17L18 9H14V7Q14 5 16 5H18V2H15Q10 2 10 7V9H7V13H10V22Z"],
  ["instagram","Instagram","M8 3H16Q21 3 21 8V16Q21 21 16 21H8Q3 21 3 16V8Q3 3 8 3ZM16 12A4 4 0 1 1 8 12A4 4 0 1 1 16 12M17 7h.1"],
  ["youtube","YouTube","M4 5Q1 5 1 12T4 19H20Q23 19 23 12T20 5ZM10 9L15 12L10 15Z"],
  ["tiktok","TikTok","M14 2H17Q17 6 22 7V11L17 9V16A7 7 0 1 1 10 9V13A3 3 0 1 0 13 16V2Z"]
] as const;
export function Business({compact=false}:{compact?:boolean}){
  const s=useShop(),w=useCopy();
  const address=w(s.addressEn,s.address,s.addressAr)||s.address||s.addressEn||s.addressAr;
  const ids=[
    [w("Trade licence","ট্রেড লাইসেন্স","الرخصة التجارية"),s.registration],
    ["DBID / UBID",s.dbid],["TIN",s.tin],["VAT / BIN",s.vat]
  ].filter(([,v])=>v?.trim());
  const links=icons.filter(([key])=>s[key]);
  if(![s.brand,address,s.telephone,s.phone,s.email].some(v=>v?.trim())&&!ids.length&&!links.length)return null;
  return <div className="business-contact">
    {!compact&&<h2>{w("Business & contact","ব্যবসার পরিচয় ও যোগাযোগ","بيانات النشاط والتواصل")}</h2>}
    {s.brand&&<b dir="auto">{s.brand}</b>}
    {address&&<span dir="auto">{address}</span>}
    {s.email&&<a dir="ltr" href={"mailto:"+s.email}>{s.email}</a>}
    {s.telephone&&<a dir="ltr" href={"tel:"+s.telephone}>{s.telephone}</a>}
    {hasWhatsApp(s.phone)&&<a href={"https://wa.me/"+s.phone}>{w("WhatsApp","হোয়াটসঅ্যাপ","واتساب")} ↗</a>}
    {ids.map(([label,v])=><span key={label}><bdi>{label}</bdi> · <bdi>{v}</bdi></span>)}
    {!!links.length&&<div className="social-links">{links.map(([key,name,path])=>
      <a key={key} href={s[key]} aria-label={name} rel="noopener noreferrer" target="_blank">
        <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d={path} fillRule="evenodd" fill={key==="instagram"?"none":"currentColor"} stroke={key==="instagram"?"currentColor":"none"} strokeWidth="2" strokeLinecap="round"/></svg>
      </a>)}</div>}
  </div>
}
