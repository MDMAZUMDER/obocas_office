"use client";
import Customers from "./customers";
import GuideEditor from "./guide-editor";
import { useState, useEffect } from "react";
import { useLocale } from "next-intl";
import { member, type Shelf } from "@/lib/member";
import { Bar, defaults, useCopy, type Settings } from "../shop";
import { useTitles } from "../extras";

export default function Admin() {
  const w = useCopy(),
    lang = useLocale(),
    titles = useTitles();
  const [key, unlock] = useState(""),
    [config, set] = useState(defaults),
    [counts, count] = useState<Record<string, number>>({}),
    [box, inbox] = useState<Shelf>({ tickets: [], gifts: [] }),
    [status, say] = useState(""),
    [busy, wait] = useState(false),
    [tab, select] = useState(0),
    [dirty, mark] = useState(false);
  const [sessions, list] = useState<
    { id: string; name: string; expires: number }[]
  >([]);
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
    w("Tickets", "টিকিট", "التذاكر"),
    w("Reviews", "রিভিউ", "المراجعات"),
    w("Sessions", "সেশন", "الجلسات"),
    w("Home sections", "হোমপেজ সেকশন", "أقسام الرئيسية"),
    w("Customers", "গ্রাহক", "العملاء"),
  ];
  const stats: Record<string, string> = {
    members: w("Accounts", "অ্যাকাউন্ট", "الحسابات"),
    saved: w("Bookmarks", "সেভ করা", "المحفوظات"),
    pending: w("Open tickets", "খোলা টিকিট", "التذاكر المفتوحة"),
    reviews: w("Pending reviews", "অপেক্ষমাণ রিভিউ", "مراجعات معلقة"),
    sessions: w("Sessions", "সেশন", "الجلسات"),
  };
  useEffect(() => {
    if (!key) return;
    let timer: ReturnType<typeof setTimeout>;
    const reset = () => {
      clearTimeout(timer);
      timer = setTimeout(() => location.reload(), 15 * 60 * 1000);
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
    unlock("");
    list([]);
    inbox({ tickets: [], gifts: [] });
    count({});
    set(defaults);
    mark(false);
    select(0);
    say("");
  }
  useEffect(() => {
    const reset = (e: PageTransitionEvent) => {
      if (e.persisted) location.reload();
    };
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);
  async function manage(
    secret: string,
    action = "overview",
    item = "",
    answer = "",
  ) {
    if (busy) return;
    wait(true);
    say("");
    try {
      const moderate = ["reply", "approve", "reject"].includes(action);
      if (moderate || !key)
        inbox(await member(secret, moderate ? action : "inbox", item, answer));
      const res = await fetch("/api/shop", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Obocas": secret },
        body: JSON.stringify(
          action === "save"
            ? { ...config, action }
            : action === "revoke"
              ? { action, item }
              : { action: "overview" },
        ),
      });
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
      count(result.stats);
      list(result.sessions || []);
      if (!moderate && action !== "revoke") {
        set({ ...defaults, ...result.settings });
        mark(false);
      }
      unlock(secret);
      if (action !== "overview") say(w("Saved", "সেভ হয়েছে", "تم الحفظ"));
    } catch {
      say(failed);
    } finally {
      wait(false);
    }
  }
  function edit(value: Partial<Settings>) {
    set({ ...config, ...value });
    mark(true);
    say("");
  }
  function field(
    id: Exclude<
      keyof Settings,
      "guides" | "copy" | "hidden" | "paused" | "version" | "featured"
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
          required={id === "email" || id === "phone"}
          pattern={id === "phone" ? "[0-9]{8,15}" : undefined}
          value={config[id]}
          onChange={(e) => edit({ [id]: e.target.value })}
        />
      </label>
    );
  }
  return (
    <div className="studio">
      <Bar route="admin/" />
      <div className="room admin">
        <h1>{w("Store manager", "সাইট পরিচালনা", "إدارة المتجر")}</h1>
        {!key ? (
          <form
            className="sheet unlock"
            onSubmit={(e) => {
              e.preventDefault();
              const form = e.currentTarget;
              const secret = String(new FormData(form).get("secret")).trim();
              form.reset();
              manage(secret);
            }}
          >
            <label>
              {w("Admin key", "অ্যাডমিন কী", "مفتاح الإدارة")}
              <input
                type="password"
                autoComplete="off"
                required
                name="secret"
              />
            </label>
            <button disabled={busy}>
              {w("Open panel", "প্যানেল খুলুন", "فتح اللوحة")}
            </button>
          </form>
        ) : (
          <>
            <div className="summary">
              {Object.entries(counts).map(([k, n]) => (
                <div key={k}>
                  <strong>{n}</strong>
                  {stats[k]}
                </div>
              ))}
            </div>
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
                onClick={() => {
                  if (
                    !dirty ||
                    confirm(
                      w(
                        "Discard edits?",
                        "পরিবর্তন বাদ দেবেন?",
                        "إلغاء التغييرات؟",
                      ),
                    )
                  )
                    location.reload();
                }}
              >
                {w("Refresh", "রিফ্রেশ", "تحديث")}
              </button>
            </div>
            <div className="sections">
              {tabs.map((label, i) => (
                <button
                  className="plain"
                  key={i}
                  aria-pressed={tab === i}
                  onClick={() => {
                    select(i);
                    say("");
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
            {tab < 3 || tab === 6 ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  manage(key, "save");
                }}
              >
                <fieldset className="sheet" disabled={busy}>
                  {tab === 6 && (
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
                          onChange={(e) => edit({ paused: e.target.checked })}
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
                        {w("Visible themes", "দৃশ্যমান থিম", "القوالب الظاهرة")}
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
                      {field(
                        "brand",
                        w("Business name", "ব্যবসার নাম", "اسم النشاط"),
                      )}
                      {field("address", w("Address", "ঠিকানা", "العنوان"))}
                      {field(
                        "registration",
                        w(
                          "Trade licence / DBID",
                          "ট্রেড লাইসেন্স / DBID",
                          "الرخصة / DBID",
                        ),
                      )}
                      {field(
                        "email",
                        w("Support email", "সাপোর্ট ইমেইল", "بريد الدعم"),
                      )}
                      {field("phone", "WhatsApp (966…)")}
                      <h2>{w("About", "আমাদের কথা", "نبذة")}</h2>
                      {field("aboutBn", "বাংলা")}
                      {field("aboutEn", "English")}
                      {field("aboutAr", "العربية")}
                      {translations(true)}
                    </>
                  )}
                  <button disabled={!dirty}>
                    {w("Publish changes", "প্রকাশ করুন", "نشر التغييرات")}
                  </button>
                </fieldset>
              </form>
            ) : tab === 7 ? (
              <Customers secret={key} />
            ) : tab === 5 ? (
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
                      onClick={() =>
                        confirm(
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
            ) : tab === 3 ? (
              box.tickets.map((t) => (
                <div className="sheet" key={t.id}>
                  <small>
                    {new Date(t.created * 1000).toLocaleString(lang, {
                      timeZone: "Asia/Dhaka",
                    })}{" "}
                    · Dhaka
                  </small>
                  <p dir="auto">{t.question}</p>
                  {t.answer ? (
                    <blockquote>{t.answer}</blockquote>
                  ) : (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        manage(
                          key,
                          "reply",
                          t.id,
                          String(new FormData(e.currentTarget).get("answer")),
                        );
                      }}
                    >
                      <textarea
                        aria-label={tabs[3]}
                        required
                        maxLength={1000}
                        name="answer"
                      />
                      <button disabled={busy}>
                        {w("Reply", "উত্তর দিন", "رد")}
                      </button>
                    </form>
                  )}
                </div>
              ))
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
                      onClick={() =>
                        confirm(
                          w("Remove review?", "রিভিউ সরাবেন?", "حذف المراجعة؟"),
                        ) && manage(key, "reject", r.id)
                      }
                    >
                      {w("Remove", "সরান", "حذف")}
                    </button>
                  </div>
                </div>
              ))
            )}
            {((tab === 3 && !box.tickets.length) ||
              (tab === 4 && !box.reviews?.length)) && (
              <p>{w("Nothing here yet", "এখনও কিছু নেই", "لا يوجد شيء بعد")}</p>
            )}
          </>
        )}
        <p role="status">{busy ? "…" : status}</p>
      </div>
    </div>
  );
}
