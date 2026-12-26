"use client";
import { createContext, useContext, useEffect, useState, useRef } from "react";
import { useLocale } from "next-intl";
export function useCopy() {
  const lang = useLocale();
  return (en: string, bn: string, ar: string) =>
    lang === "bn" ? bn : lang === "ar" ? ar : en;
}
export type Template = {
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
  email: "support@obocas.com",
  phone: "966551829436",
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
    fetch("/api/shop")
      .then((r) => (r.ok ? r.json() : {}))
      .then((v) => set({ ...defaults, ...v, loaded: true }))
      .catch(() => set({ ...defaults, loaded: true }));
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
          <a href={base + "#collection"} onClick={() => menu.current?.close()}>
            {w("Themes", "থিম", "القوالب")}
          </a>
          <small>{w("Language", "ভাষা", "اللغة")}</small>
          {langLinks}
        </div>
      </dialog>
    </div>
  );
}
export function Foot() {
  const w = useCopy(),
    l = useLocale(),
    s = useShop(),
    base = "/" + l + "/",
    ref = useRef<HTMLDialogElement>(null),
    [page, pick] = useState(0);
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
      w(
        "We use Google sign-in, a session cookie and your saved profile to manage your account. Admins can see your Google name, email and optional age. Gift content is encrypted. Keep your link and password private. Anyone with the link can open an unprotected gift. Contact support for data requests.",
        "অ্যাকাউন্টের জন্য Google লগইন, সেশন কুকি ও প্রোফাইলের তথ্য ব্যবহার করি। অ্যাডমিন আপনার Google নাম, ইমেইল ও ঐচ্ছিক বয়স দেখতে পাবেন। গিফটের তথ্য এনক্রিপ্ট করা থাকে। পাসওয়ার্ড না দিলে লিংক যার কাছে থাকবে তিনিই খুলতে পারবেন। তথ্য মুছতে সাপোর্টে লিখুন।",
        "نستخدم تسجيل Google وملفات الجلسة وبيانات ملفك لإدارة الحساب. يمكن للمشرف رؤية اسم Google والبريد والعمر الاختياري. محتوى الهدية مشفر. احتفظ بالرابط وكلمة المرور لنفسك. تواصل معنا لطلبات حذف البيانات.",
      ),
    ],
    [
      w("Terms of use", "ব্যবহারের শর্ত", "شروط الاستخدام"),
      w(
        "Share only material you have permission to use. No harassment or impersonation. Report misuse to support without sharing private codes.",
        "অনুমতি আছে এমন ছবি ও গান ব্যবহার করুন। হয়রানি বা অন্যের পরিচয় ব্যবহার করা যাবে না। অপব্যবহারের অভিযোগে গোপন কোড দেবেন না।",
        "استخدم مواد مصرحًا بها فقط. يُمنع الإزعاج وانتحال الهوية. أبلغ الدعم دون إرسال رموز خاصة.",
      ),
    ],
    [
      w("Delivery & refunds", "ডেলিভারি ও রিফান্ড", "التسليم والاسترجاع"),
      s.payment.enabled
        ? w(
            "Pay the displayed amount once. Share the link or QR after verification. Contact support for payment or refund issues.",
            "দেখানো টাকা একবার পাঠান। যাচাই হলে লিংক বা কিউআর শেয়ার করুন। পেমেন্ট বা রিফান্ডের জন্য সাপোর্টে যোগাযোগ করুন।",
            "ادفع المبلغ مرة واحدة وشارك الرابط بعد التحقق. تواصل مع الدعم للاسترداد.",
          )
        : w(
            "Digital delivery only. Once created, share the link or QR yourself. All gifts are free (৳0). No payment or refund applies. Removing a bookmark does not disable the link.",
            "গিফট তৈরির পর নিজেই লিংক বা কিউআর পাঠান। কুরিয়ার নেই। সব গিফট ফ্রি (৳০), তাই পেমেন্ট বা রিফান্ড প্রযোজ্য নয়। তালিকা থেকে সরালেও লিংক সচল থাকে।",
            "التسليم رقمي فقط. أرسل الرابط أو رمز QR بنفسك. الخدمة مجانية ولا توجد مدفوعات أو مبالغ للاسترداد. إزالة الإشارة لا تعطل الرابط.",
          ),
    ],
    [
      w("Complaints", "অভিযোগ", "الشكاوى"),
      w(
        "Tell us what happened and when. Contact us by email or WhatsApp. For consumer complaints in Bangladesh, call 16121.",
        "সমস্যা ও ঘটনার সময় জানিয়ে ইমেইল বা WhatsApp করুন। বাংলাদেশে ভোক্তা অধিকার হটলাইন ১৬১২১।",
        "أرسل تفاصيل المشكلة ووقتها عبر واتساب أو البريد الإلكتروني. خط حماية المستهلك في بنغلاديش 16121.",
      ),
    ],
  ];
  const policy = (i: number) => (
    <button
      key={i}
      className="plain"
      onClick={() => {
        pick(i);
        ref.current?.showModal();
      }}
    >
      {pages[i][0]}
    </button>
  );
  return (
    <div className="store-foot" role="contentinfo">
      <div className="foot-grid">
        <div>
          <a href={base}>
            <Mark />
          </a>
          <p>
            {w(
              "Digital gifts · Bangladesh",
              "ডিজিটাল গিফট · বাংলাদেশ",
              "هدايا رقمية · بنغلاديش",
            )}
          </p>
          <p>
            {s.brand || w("Demo business", "ডেমো ব্যবসা", "نشاط تجريبي")} ·{" "}
            {s.address || w("Address (demo)", "ঠিকানা (ডেমো)", "عنوان تجريبي")}
          </p>
          <p>
            {s.registration ||
              w(
                "Trade licence / DBID (demo)",
                "ট্রেড লাইসেন্স / DBID (ডেমো)",
                "رخصة تجارية / DBID (تجريبي)",
              )}
          </p>
        </div>
        <div>
          <strong>{w("Explore", "ঘুরে দেখুন", "استكشف")}</strong>
          {policy(0)}
          <a href={base + "#collection"}>{w("Themes", "থিম", "القوالب")}</a>
          <a href={base + "gifts/"}>{w("My Gifts", "আমার গিফট", "هداياي")}</a>
          {s.guides[l]?.find((x) => x.kind === "how")?.visible !== false && (
            <a href={base + "#how"}>
              {w("How it works", "কীভাবে বানাবেন", "كيف تعمل؟")}
            </a>
          )}
          {s.guides[l]?.find((x) => x.kind === "faq")?.visible !== false && (
            <a href={base + "#faq"}>FAQ</a>
          )}
        </div>
        <div>
          <strong>{w("Policies", "নীতিমালা", "السياسات")}</strong>
          {[1, 2, 3, 4].map(policy)}
        </div>
        <div>
          <strong>{w("Contact", "যোগাযোগ", "التواصل")}</strong>
          <a href={base + "support/"}>{w("Support", "সাপোর্ট", "الدعم")}</a>
          <a dir="ltr" href={"mailto:" + s.email}>
            {s.email}
          </a>
          <a href={"https://wa.me/" + s.phone}>WhatsApp ↗</a>
        </div>
      </div>
      <small>
        © {new Date().getFullYear()} obocas.com · Bangladesh · BDT (৳)
      </small>
      <dialog ref={ref} aria-labelledby="policy-heading">
        <button
          className="plain"
          onClick={() => ref.current?.close()}
          aria-label={w("Close", "বন্ধ", "إغلاق")}
        >
          ×
        </button>
        <h2 id="policy-heading">{pages[page][0]}</h2>
        <p>{s.copy[l + "-policy-" + page] || pages[page][1]}</p>
        <a href={base + "support/"}>{s.email}</a>
      </dialog>
    </div>
  );
}
