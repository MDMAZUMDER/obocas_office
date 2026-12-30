"use client";
import { useFeedback } from "../feedback";
import {ask} from "../ask";
import HeroEditor from "./hero-editor";
import SlipPanel from "./slips";
import "./panel.css";
import PasswordField from "./password";
import { TemplateBuilder } from "../templates";
import { PaymentAdmin } from "../payments";
import Catalog from "./catalog";
import Business from "./business";
import Team from "./team";
import Customers from "./customers";
import GuideEditor from "./guide-editor";
import { useState, useEffect } from "react";
import { useLocale } from "next-intl";
import { member, type Shelf } from "@/lib/member";
import { Bar, defaults, useCopy, type Settings } from "../shop";
import { useTitles } from "../extras";

function Icon({ index }: { index: number }) {
  const paths = [
    "M3 10 12 3l9 7v11h-6v-7H9v7H3Z",
    "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
    "M3 7h18v14H3zM8 7V3h8v4M3 12h18M11 12v2h2v-2",
    "M3 4h18v13H9l-6 4zM7 9h10M7 13h6",
    "M12 2a10 10 0 1 0 .01 0M12 6v6l4 2",
    "M3 4h18v16H3zM3 10h18M10 10v10",
    "M9 4a4 4 0 1 0 .01 0M2 21a7 7 0 0 1 14 0M16 4a4 4 0 0 1 0 8M17 15q5 1 5 6",
    "M5 3h14v18l-7-5-7 5z",
    "M2 5h20v14H2zM2 10h20M6 15h4",
    "M2 7h20v5H2zM4 12v9h16v-9M12 7v14M12 7C1 7 6 -4 12 7C18 -4 23 7 12 7",
    "M12 2 3 6v6q1 7 9 10 8-3 9-10V6zM8 12l3 3 5-6",
  ];
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path d={paths[index]} />
    </svg>
  );
}
export default function Admin() {
  const w = useCopy(),
    lang = useLocale(),
    titles = useTitles();
  const [rights,grant]=useState<number[]>([]);
  const [role,setRole] = useState("");
  const can=(i:number)=>role==="super"||rights.includes(i);
  const [setup, setSetup] = useState(false);
  const [pending,setPending]=useState<string[]|null>(null);
  useEffect(()=>{
    const hash=location.hash.slice(1);
    if(!hash.startsWith("slip"))return;
    history.replaceState(history.state,"",location.pathname+location.search);
    try{const parts=/^slip=([A-Z0-9]{6,32}),([1-9][0-9]{0,4}),(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2})$/.exec(decodeURIComponent(hash));
      if(parts)setPending(parts.slice(1));}catch{}
  },[]);
  const [key, unlock] = useState(""),
    [config, set] = useState(defaults),
    [counts, count] = useState<Record<string, number>>({}),
    [box, inbox] = useState<Shelf>({ gifts: [] }),
    [feedback, say, confirmSave] = useFeedback(),
    [busy, wait] = useState(false),
    [tab, select] = useState(-2),
    [dirty, mark] = useState(false);
  const [sessions, list] = useState<
    { id: string; name: string; expires: number }[]
  >([]);
  const [revision, refresh] = useState(0);
  const [language, langEdit] = useState(lang);
  function translations(policy: boolean) {
    const rows = policy
      ? [
          w("Privacy", "গোপনীয়তা", "الخصوصية"),
          w("Terms", "শর্ত", "الشروط"),
          w("Delivery & refunds", "ডেলিভারি ও রিফান্ড", "التسليم والاسترجاع"),
          w("Complaints", "অভিযোগ", "الشكاوى"),
        ]
      : titles;
    return (
      <details>
        <summary>
          {policy
            ? w("Policy text", "নীতিমালার লেখা", "نص السياسات")
            : w("Theme names", "থিমের নাম", "أسماء القوالب")}
        </summary>
        <select
          aria-label="Language"
          value={language}
          onChange={(e) => langEdit(e.target.value)}
        >
          <option value="bn">বাংলা</option>
          <option value="en">English</option>
          <option value="ar">العربية</option>
        </select>
        {rows.map((t, i) => {
          const id = language + (policy ? "-policy-" + (i + 1) : "-theme-" + i);
          return (
            <label key={id}>
              {t}
              <input
                dir="auto"
                maxLength={policy ? 900 : 42}
                placeholder={w("Default", "ডিফল্ট", "افتراضي")}
                value={config.copy[id] || ""}
                onChange={(e) =>
                  edit({ copy: { ...config.copy, [id]: e.target.value } })
                }
              />
            </label>
          );
        })}
      </details>
    );
  }
  const tabs = [
    w("Store", "সাইট", "المتجر"),
    w("Themes", "থিম", "القوالب"),
    w("Business", "ব্যবসা", "النشاط"),
    w("Reviews", "রিভিউ", "المراجعات"),
    w("Sessions", "সেশন", "الجلسات"),
    w("Home sections", "হোমপেজ সেকশন", "أقسام الرئيسية"),
    w("Customers", "গ্রাহক", "العملاء"),
    w("Templates", "টেমপ্লেট", "تصاميم"),
    w("Payments", "পেমেন্ট", "المدفوعات"),
    w("Digital gifts", "ডিজিটাল গিফট", "الهدايا الرقمية"),
    w("Admin team","অ্যাডমিন টিম","فريق الإدارة"),
  ];
  const dashboard=w("Dashboard","ড্যাশবোর্ড","لوحة التحكم");
  const groups=[
    {label:dashboard, ids:role==="super"?[-2]:[],icon:1},
    {label:tabs[7],ids:[7,9],icon:9},
    {label:w("Orders & payments","অর্ডার ও পেমেন্ট","الطلبات والمدفوعات"),ids:[8],icon:8},
    {label:tabs[6],ids:[6,3],icon:6},
    {label:w("Home & content","হোমপেজ ও কনটেন্ট","الرئيسية والمحتوى"),ids:[1,5],icon:0},
    {label:w("Settings","সেটিংস","الإعدادات"),ids:[0,2,4,10],icon:10},
  ].map(g=>({...g,ids:g.ids.filter(i=>can(i)&&(i!==10||role==="super"))})).filter(g=>g.ids.length);
  const active=groups.find(g=>g.ids.includes(tab));
  function navigate(i:number){select(i);say("");window.scrollTo(0,0)}
  const stats: Record<string, string> = {
    members: w("Accounts", "অ্যাকাউন্ট", "الحسابات"),
    saved: w("Bookmarks", "সেভ করা", "المحفوظات"),
    reviews: w("Pending reviews", "অপেক্ষমাণ রিভিউ", "مراجعات معلقة"),
    sessions: w("Sessions", "সেশন", "الجلسات"),
  };
  useEffect(() => {
    if (!key) return;
    let timer: ReturnType<typeof setTimeout>;
    const reset = () => {
      clearTimeout(timer);
      timer = setTimeout(() => lock(), 15 * 60 * 1000);
    };
    reset();
    window.addEventListener("pointerdown", reset);
    window.addEventListener("keydown", reset);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("pointerdown", reset);
      window.removeEventListener("keydown", reset);
    };
  }, [key]);
  const failed = w(
    "Check access and try again.",
    "অ্যাক্সেস যাচাই করে আবার চেষ্টা করুন।",
    "تحقق من الصلاحية وأعد المحاولة.",
  );
  function lock() {
    void fetch("/api/admin/logout",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"logout"})}).catch(()=>{});
    unlock("");
    setPending(null);
    list([]);
    inbox({ gifts: [] });
    count({});
    set(defaults);
    mark(false);
    select(-2);
    say("");
  }
  useEffect(() => {
    const reset = (e: PageTransitionEvent) => {
      if (e.persisted) location.reload();
    };
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);
  async function manage(secret: string, action = "overview", item = "", upload?: Settings["templates"]) {
    if (busy) return;
    wait(true);
    say("");
    try {
      const moderate = ["approve", "reject"].includes(action);
      if (moderate)
        inbox(await member(secret, moderate ? action : "inbox", item));
      const res = await fetch("/api/shop", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Obocas": secret },
        body: JSON.stringify(
          action === "save"
            ? { ...config, templates: upload ?? config.templates, action }
            : action === "revoke"
              ? { action, item }
              : { action: "overview" },
        ),
      });
      if(res.status===429)throw Error("429");
      if (res.status === 409) {
        say(
          w(
            "Settings changed. Refresh before saving.",
            "অন্য পরিবর্তন হয়েছে। রিফ্রেশ করুন।",
            "تغيرت الإعدادات. حدّث الصفحة.",
          ),
        );
        return;
      }
      if (!res.ok) throw Error();
      const result = await res.json();
      setRole(result.role || "super");
      if(!result.role && pending)select(8);
      const allowed:number[]=result.permissions??[];
      grant(allowed);
      if(result.role && !allowed.includes(tab))select(allowed.find(i=>i<10)??-1);
      if(!result.role || allowed.includes(3)){
        if(action==="overview")inbox(await member(secret,"inbox"));
      }else inbox({gifts:[]});
      count(result.stats);
      list(result.sessions || []);
      if (!moderate && action !== "revoke") {
        set({ ...defaults, ...result.settings });
        mark(false);
      }
      refresh((n) => n + 1);
      unlock(secret);
      if (action !== "overview") confirmSave(w("Saved", "সেভ হয়েছে", "تم الحفظ"));
      return true;
    } catch(e) {
      say(e instanceof Error&&e.message==="429"?w("Too many attempts. Wait before retrying.","অনেকবার চেষ্টা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।","محاولات كثيرة، انتظر قليلاً."):failed);
    } finally {
      wait(false);
    }
  }
  function edit(value: Partial<Settings>) {
    set(current=>({ ...current, ...value }));
    mark(true);
    say("");
  }
  function field(
    id: Exclude<
      keyof Settings,
      | "designs"
      | "payment"
      | "templates"
      | "guides"
      | "copy"
      | "hidden"
      | "paused"
      | "version"
      | "featured"
      | "homeTheme"
      | "heroes"
    >,
    label: string,
  ) {
    return (
      <label key={id}>
        {label}
        <input
          dir="auto"
          type={id === "email" ? "email" : "text"}
          maxLength={id.startsWith("about") ? 500 : 160}
          pattern={id === "phone" ? "[0-9]{8,15}" : undefined}
          value={config[id] ?? ""}
          onChange={(e) => edit({ [id]: e.target.value })}
        />
      </label>
    );
  }
  return (
    <div className="studio">
      <Bar route="admin/" />
      <div className="room admin">
        <div className="panel-heading">
          <h1>{!key?w("Store manager","সাইট পরিচালনা","إدارة المتجر"):role==="super"?w("Super Admin","সুপার অ্যাডমিন","المشرف الرئيسي"):w("Admin","অ্যাডমিন","المشرف")}</h1>
          {key && (
            <div className="actions">
              <button
                disabled={busy}
                onClick={() => {
                  lock();
                }}
                className="plain"
              >
                {w("Lock panel", "লক করুন", "قفل اللوحة")}
              </button>
              <button
                disabled={busy}
                className="plain"
                onClick={async () => {
                  if (
                    !dirty ||
                    await ask(
                      w(
                        "Discard edits?",
                        "পরিবর্তন বাদ দেবেন?",
                        "إلغاء التغييرات؟",
                      ),
                    )
                  )
                    manage(key);
                }}
              >
                {w("Refresh", "রিফ্রেশ", "تحديث")}
              </button>
            </div>
          )}
        </div>
        {!key ? (
          <form
            className="sheet unlock"
            key={String(setup)}
            onSubmit={async e => {
              e.preventDefault();
              const form=e.currentTarget;
              const data=Object.fromEntries(new FormData(form));
              if(setup && data.password!==data.confirm){
                say(w("Passwords do not match","পাসওয়ার্ড মেলেনি","كلمتا المرور غير متطابقتين"));
                return;
              }
              wait(true);
              say("");
              try{
                const res=await fetch("/api/admin/login",{
                  method:"POST",headers:{"Content-Type":"application/json"},
                  body:JSON.stringify({action:setup?"setup":"login",id:data.id,password:data.password,key:data.recovery})
                });
                if(res.status===429){
                  say(w("Try again in","আবার চেষ্টা করুন","حاول بعد")+" "+Math.ceil(Number(res.headers.get("Retry-After"))/60)+w(" min"," মিনিট পরে"," دقيقة"));
                  return;
                }
                if(!res.ok)throw Error();
                const {key:session}=await res.json();
                form.reset();
                setSetup(false);
                await manage(session);
              }catch{say(failed)}finally{wait(false)}
            }}
          >
            <label>{w("Admin ID","অ্যাডমিন আইডি","معرف المسؤول")}
              <input name="id" autoComplete="username" dir="ltr" defaultValue="admin" required pattern="[A-Za-z0-9_.@\-]{3,80}" />
            </label>
            {setup && <PasswordField label={w("Original admin key","আগের অ্যাডমিন কী","مفتاح الإدارة الأصلي")} name="recovery" autoComplete="off"/>}
            <PasswordField label={setup?w("New password · 8–12 characters","নতুন পাসওয়ার্ড · ৮–১২ অক্ষর","كلمة مرور جديدة · ٨–١٢ حرفًا"):w("Password","পাসওয়ার্ড","كلمة المرور")}
              autoComplete={setup?"new-password":"current-password"} name="password" pattern={setup?".{8,12}":undefined} maxLength={setup?undefined:128}/>
            {setup && <PasswordField label={w("Confirm password","পাসওয়ার্ড আবার লিখুন","تأكيد كلمة المرور")} name="confirm" pattern=".{8,12}" autoComplete="new-password"/>}
            <button disabled={busy}>
              {setup?w("Save and sign in","সেভ করে লগইন করুন","حفظ ودخول"):w("Sign in","লগইন","دخول")}
            </button>
            <button type="button" className="plain" disabled={busy} onClick={()=>{setSetup(!setup);say("")}}>
              {setup?w("Back to login","লগইনে ফিরুন","رجوع"):w("Set or reset password","পাসওয়ার্ড সেট বা পরিবর্তন","تعيين أو تغيير كلمة المرور")}
            </button>
          </form>
        ) : (
          <>
            <div className="panel-body">
              <nav className="sections" aria-label={w("Management","পরিচালনা","الإدارة")}>
                {groups.map(g=><button key={g.icon} className="plain" disabled={busy}
                  aria-pressed={active===g} onClick={()=>navigate(active===g?tab:g.ids[0])}>
                  <Icon index={g.icon}/>{g.label}
                </button>)}
              </nav>
              <div className="panel-content">
                <h2>{active?.label??w("No tasks assigned","এখনও কোনো কাজ দেওয়া হয়নি","لم يتم تعيين مهام")}</h2>
                {active && active.ids.length>1 && <div className="subnav">
                  {active.ids.map(i=><button className="plain" key={i} disabled={busy}
                    aria-pressed={tab===i} onClick={()=>navigate(i)}>{tabs[i]}</button>)}
                </div>}
                {tab===-2 && <>
            <div className="summary">
              {Object.entries(counts).map(([k, n]) => (
                <div key={k}>
                  <Icon
                    index={
                      (
                        {
                          members: 6,
                          saved: 7,
                          reviews: 3,
                          sessions: 4,
                        } as Record<string, number>
                      )[k] ?? 0
                    }
                  />
                  <strong>{n.toLocaleString(lang)}</strong>
                  {stats[k]}
                </div>
              ))}
            </div>
                  <h3>{w("Quick actions","দ্রুত কাজ","إجراءات سريعة")}</h3>
                  <div className="shortcuts">
                    {[[7,w("Manage templates","টেমপ্লেট পরিচালনা","إدارة القوالب")],
                      [8,w("Check payments","পেমেন্ট দেখুন","مراجعة المدفوعات")],
                      [3,w("Moderate reviews","রিভিউ যাচাই","مراجعة التقييمات")],
                      [1,w("Edit homepage","হোমপেজ সম্পাদনা","تعديل الرئيسية")]].map(([i,label])=>
                      <button key={i} className="plain" disabled={busy} onClick={()=>navigate(Number(i))}>
                        <Icon index={Number(i)}/>{label}<span>{lang==="ar"?"←":"→"}</span>
                      </button>)}
                  </div>
                </>}
                {tab===0&&role==="super"&&<button type="button" className="plain" onClick={async()=>{
                  try{
                    const files:Record<string,string>={};
                    for(const t of config.templates)for(const ref of [t.html,...(t.versions||[])]){
                      if(!ref?.startsWith("zip:")||files[ref])continue;
                      const res=await fetch("/api/shop?archive="+ref.slice(4));
                      const data=await res.json();
                      if(!res.ok||!data.zip)throw Error();
                      files[ref]=data.zip;
                    }
                    const a=document.createElement("a");
                    a.href=URL.createObjectURL(new Blob([JSON.stringify({settings:config,files})],{type:"application/json"}));
                    a.download="obocas-settings-"+config.version+".json";a.click();
                    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
                  }catch{say(w("Export failed","এক্সপোর্ট ব্যর্থ","تعذر التصدير"))}
                }}>{w("Export settings & templates · keep private","সেটিংস ও টেমপ্লেট ডাউনলোড · গোপন রাখুন","تصدير الإعدادات والقوالب · احفظ الملف بسرية")}</button>}
                {tab === 2 && (
                  <Business
                    secret={key}
                    revision={revision}
                    tabs={tabs.map((t,i)=>can(i)?t:"")}
                    select={select}
                  />
                )}
                {tab<0 || (tab===2 && role!=="super") ? null : tab < 3 || tab === 5 || tab === 7 || tab === 8 || tab === 9 ? (
                  <><form
                    onSubmit={(e) => {
                      e.preventDefault();
                      manage(key, "save");
                    }}
                  >
                    <fieldset className="sheet" disabled={busy}>
                      {can(7) && tab===7 && (
                        <TemplateBuilder
                          prices={config.payment.prices}
                          setPrice={can(13)?(id,value)=>{
                            const prices={...config.payment.prices};
                            if(value)prices[id]=value;else delete prices[id];
                            edit({payment:{...config.payment,prices}});
                          }:undefined}
                          uploadOnly={tab!==7}
                          storeZip={async file=>{
                            const {encode}=await import("@/lib/templateZip");
                            const res=await fetch("/api/shop?archive=new",{
                              method:"POST",headers:{"Content-Type":"application/json","X-Obocas":key},
                              body:JSON.stringify({zip:encode(new Uint8Array(await file.arrayBuffer()))})
                            });
                            if(!res.ok) throw Error();
                            const {id}=await res.json();
                            if(!/^[a-f0-9]{64}$/.test(id)) throw Error();
                            return id;
                          }}
                          upload={async items=>{if(!await manage(key,"save","",items))throw Error()}}
                          dirty={dirty}
                          items={config.templates}
                          hidden={config.hidden}
                          titles={titles}
                          change={(templates) => edit({ templates })}
                        />
                      )}
                      {tab === 9 && (
                        <Catalog canPrice={can(13)} config={config} edit={edit} titles={titles} />
                      )}
                      {tab === 8 && (
                        <PaymentAdmin owner={role==="super"}
                          secret={key}
                          config={config.payment}
                          items={[
                            ...titles.map((title, i) => ({
                              id: String(i),
                              title,
                            })),
                            ...config.templates,
                          ]}
                          change={(payment) => edit({ payment })}
                          revision={revision}
                        />
                      )}
                      {tab === 5 && (
                        <GuideEditor
                          guides={config.guides}
                          change={(guides) => edit({ guides })}
                        />
                      )}
                      {tab === 0 && (
                        <>
                          <label>
                            <input
                              type="checkbox"
                              checked={config.paused}
                              onChange={(e) =>
                                edit({ paused: e.target.checked })
                              }
                            />
                            {w(
                              "Pause new gifts",
                              "নতুন গিফট তৈরি বন্ধ রাখুন",
                              "إيقاف إنشاء الهدايا",
                            )}
                          </label>
                          <h2>{w("Announcement", "ঘোষণা", "الإعلان")}</h2>
                          {field("bn", "বাংলা")}
                          {field("en", "English")}
                          {field("ar", "العربية")}
                        </>
                      )}
                      {tab === 1 && (
                        <>
                          <label>
                            {w("Homepage design", "হোমপেজের ডিজাইন", "تصميم الصفحة الرئيسية")}
                            <select
                              value={config.homeTheme}
                              onChange={(e) => edit({ homeTheme: e.target.value === "ribbon" ? "ribbon" : "classic" })}
                            >
                              <option value="classic">{w("Classic pink", "আগের গোলাপি", "الوردي الكلاسيكي")}</option>
                              <option value="ribbon">{w("Ribbon", "নতুন রিবন", "الشريط")}</option>
                            </select>
                          </label>
                          <a href={`/${lang}/?theme=${config.homeTheme}`} target="_blank" rel="noopener">
                            {w("Preview in a new tab", "নতুন ট্যাবে প্রিভিউ দেখুন", "معاينة في علامة تبويب جديدة")} ↗
                          </a>
                          <HeroEditor config={config} edit={edit} wait={wait} />
                          <label>
                            {w("Featured theme", "প্রথম থিম", "القالب المميز")}
                            <select
                              value={config.featured}
                              onChange={(e) =>
                                edit({ featured: Number(e.target.value) })
                              }
                            >
                              {titles.map((t, i) => (
                                <option
                                  disabled={config.hidden.includes(i)}
                                  key={i}
                                  value={i}
                                >
                                  {t}
                                </option>
                              ))}
                            </select>
                          </label>
                          <h2>
                            {w(
                              "Visible themes",
                              "দৃশ্যমান থিম",
                              "القوالب الظاهرة",
                            )}
                          </h2>
                          <div className="checks">
                            {titles.map((t, i) => (
                              <label key={i}>
                                <input
                                  type="checkbox"
                                  checked={!config.hidden.includes(i)}
                                  disabled={config.featured === i}
                                  onChange={(e) =>
                                    edit({
                                      hidden: e.target.checked
                                        ? config.hidden.filter((n) => n !== i)
                                        : [...config.hidden, i],
                                    })
                                  }
                                />
                                {t}
                              </label>
                            ))}
                          </div>
                        </>
                      )}
                      {tab === 1 && translations(false)}
                      {tab === 2 && (
                        <>
                          <h2>
                            {w(
                              "Business details",
                              "ব্যবসার পরিচয়",
                              "بيانات النشاط",
                            )}
                          </h2>
                          <div className="business-fields">
                            {field(
                              "brand",
                              w("Business name", "ব্যবসার নাম", "اسم النشاط"),
                            )}
                            {field(
                              "address",
                              "ঠিকানা · বাংলা",
                            )}
                            {field(
                              "registration",
                              w(
                                "Trade licence",
                                "ট্রেড লাইসেন্স",
                                "الرخصة",
                              ),
                            )}
                            {field(
                              "email",
                              w("Support email", "সাপোর্ট ইমেইল", "بريد الدعم"),
                            )}
                            {field("addressEn","Address · English")}
                            {field("addressAr","العنوان · العربية")}
                            {field("telephone",w("Phone","ফোন","الهاتف"))}
                            {field("phone",w("WhatsApp · country code, digits only","হোয়াটসঅ্যাপ · দেশ কোডসহ শুধু সংখ্যা","واتساب · أرقام مع رمز الدولة"))}
                            {field("dbid","DBID / UBID")}
                            {field("tin","TIN")}
                            {field("vat","VAT / BIN")}
                            {field("facebook","Facebook · https://www.facebook.com/…")}
                            {field("instagram","Instagram · https://www.instagram.com/…")}
                            {field("youtube","YouTube · https://www.youtube.com/…")}
                            {field("tiktok","TikTok · https://www.tiktok.com/…")}
                          </div>
                          <label>
                            <input
                              type="checkbox"
                              checked={config.paused}
                              onChange={(e) =>
                                edit({ paused: e.target.checked })
                              }
                            />
                            {w(
                              "Pause new gifts",
                              "নতুন গিফট তৈরি বন্ধ রাখুন",
                              "إيقاف إنشاء الهدايا",
                            )}
                          </label>
                          <h2>{w("About", "আমাদের কথা", "نبذة")}</h2>
                          {field("aboutBn", "বাংলা")}
                          {field("aboutEn", "English")}
                          {field("aboutAr", "العربية")}
                          {translations(true)}
                          <label>{w("Homepage SEO description","হোমপেজের SEO বিবরণ","وصف الصفحة الرئيسية لمحركات البحث")} · {language}
                          <textarea maxLength={160} value={config.copy[language+"-seo"]||""} onChange={e=>edit({copy:{...config.copy,[language+"-seo"]:e.target.value}})}/></label>
                        </>
                      )}
                      <button hidden={tab===8 && (role!=="super" || !dirty)}
                        disabled={
                          !dirty ||
                          config.templates.some((t) => !t.title.trim())
                        }
                      >
                        {tab === 7
                          ? w(
                              "Save template changes",
                              "টেমপ্লেট সংরক্ষণ করুন",
                              "حفظ التصاميم",
                            )
                          : w("Publish changes", "প্রকাশ করুন", "نشر التغييرات")}
                      </button>
                    </fieldset>
                  </form>
                {tab===8 && role==="super" && <SlipPanel secret={key} pending={pending} clear={()=>setPending(null)}/> }
                </>
                ) : tab === 6 ? (
                  <Customers controlAllowed={can(11)} secret={key} revision={revision} finance={role==="super"} />
                ) : tab===10 && role==="super" ? (
                  <Team secret={key} tabs={tabs} />
                ) : tab === 4 ? (
                  sessions.length ? (
                    sessions.map((s) => (
                      <div key={s.id} className="sheet">
                        <strong dir="auto">{s.name}</strong>
                        <small>
                          {w("Expires", "মেয়াদ", "الانتهاء")} ·{" "}
                          {new Date(s.expires * 1000).toLocaleString(lang, {
                            timeZone: "Asia/Dhaka",
                          })}{" "}
                          (Dhaka)
                        </small>
                        <button
                          className="plain"
                          disabled={busy}
                          onClick={async () =>
                            await ask(
                              w(
                                "End this session?",
                                "এই সেশন বন্ধ করবেন?",
                                "إنهاء الجلسة؟",
                              ),
                            ) && manage(key, "revoke", s.id)
                          }
                        >
                          {w("End session", "সেশন বন্ধ করুন", "إنهاء الجلسة")}
                        </button>
                      </div>
                    ))
                  ) : (
                    <p>
                      {w(
                        "No other active sessions",
                        "অন্য সক্রিয় সেশন নেই",
                        "لا توجد جلسات أخرى",
                      )}
                    </p>
                  )
                ) : (
                  box.reviews?.map((r) => (
                    <div className="sheet" key={r.id}>
                      <strong>{"★".repeat(r.stars)}</strong>
                      <p dir="auto">{r.message}</p>
                      <div className="actions">
                        {!r.approved && (
                          <button
                            disabled={busy}
                            onClick={() => manage(key, "approve", r.id)}
                          >
                            {w("Publish", "প্রকাশ", "نشر")}
                          </button>
                        )}
                        <button
                          disabled={busy}
                          className="plain"
                          onClick={async () =>
                            await ask(
                              w(
                                "Remove review?",
                                "রিভিউ সরাবেন?",
                                "حذف المراجعة؟",
                              ),
                            ) && manage(key, "reject", r.id)
                          }
                        >
                          {w("Remove", "সরান", "حذف")}
                        </button>
                      </div>
                    </div>
                  ))
                )}
                {tab === 3 && !box.reviews?.length && (
                  <p>
                    {w("Nothing here yet", "এখনও কিছু নেই", "لا يوجد شيء بعد")}
                  </p>
                )}
              </div>
            </div>
          </>
        )}
        {busy ? <span role="status">…</span> : feedback}
      </div>
    </div>
  );
}
