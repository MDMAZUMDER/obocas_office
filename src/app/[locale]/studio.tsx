"use client";
import { Checkout } from "./payments";
import { paperStyle, Bar, Foot, useShop, type Template } from "./shop";
import { Drawing } from "./illustrations";
import { Opening } from "./opening";
import { Banner, jump } from "./home";
import { Film, Cover } from "./cinema";
import { Art } from "./atelier";
import { Bear, Birthday } from "./birthday";
import { Account } from "./account";
import { useEffect, useState, useRef } from "react";
import { useLocale, useTranslations } from "next-intl";
import { QRCodeCanvas } from "qrcode.react";
import {
  Story,
  Editor,
  Library,
  PinkLibrary,
  useTitles,
  useLegacyTitles,
  useWords,
  historyLinks,
} from "./extras";
import { Card, loadGift, prepareGift, publishGift } from "@/lib/card";

function Parcel() {
  return (
    <svg aria-hidden="true" viewBox="0 0 320 240" width="240">
      <ellipse cx="160" cy="217" rx="110" ry="12" fill="#22082a22" />
      <g fill="none" stroke="var(--ribbon)" strokeWidth="16">
        <path d="M160 83C30 78 101 -38 160 83C219 -38 290 78 160 83Z" />
      </g>
      <path fill="#fff2cf" d="M65 97h190v108q0 12-12 12H77q-12 0-12-12Z" />
      <path fill="#33152222" d="M65 98h190v27H65z" />
      <rect x="51" y="78" rx="8" width="218" height="37" fill="#fff9e8" />
      <path fill="var(--ribbon)" d="M141 78h38v139h-38z" />
      <g fill="#fff9dd">
        <path
          id="star"
          d="M40 22q1 18 17 19-16 1-17 19-1-18-17-19 16-1 17-19"
        />
        <use href="#star" x="238" y="6" />
        <use href="#star" x="-14" y="122" />
        <use href="#star" x="248" y="91" />
      </g>
    </svg>
  );
}
export default function Studio({
  pink = false,
  recipientOnly = false,
}: {
  pink?: boolean;
  recipientOnly?: boolean;
}) {
  const shop = useShop();
  const Gallery = pink ? PinkLibrary : Library;
  const t = useTranslations("Gift"),
    locale = useLocale();
  const [draft, stage] = useState<Awaited<
    ReturnType<typeof prepareGift>
  > | null>(null);
  const [item, setItem] = useState("0");
  const [order, setOrder] = useState("");
  const [card, set] = useState<Card>({ theme: 0, from: "", to: "", note: "" });
  const [lock, chooseLock] = useState("none");
  const [fragment, hash] = useState(""),
    [password, pass] = useState(""),
    [url, share] = useState("");
  const [unlocked, unlock] = useState(false);
  const editScroll = useRef(0);
  const qr = useRef<HTMLCanvasElement>(null);
  const [phone, seePhone] = useState(false);
  const [testing, preview] = useState(false);
  const [error, fail] = useState(""),
    [busy, wait] = useState(false),
    [opened, open] = useState(false),
    [copied, copy] = useState(false);
  useEffect(() => {
    function sync() {
      if (recipientOnly && !location.hash) {
        location.replace("/" + locale + "/");
        return;
      }
      const anchor = location.hash.slice(1);
      const section =
        !recipientOnly &&
        (anchor === "collection" || anchor === "faq" || anchor === "how");
      if (!anchor || section)
        document.documentElement.removeAttribute("data-gift-link");
      stage(null);
      hash(section ? "" : anchor);
      if (section) {
        showLibrary(true);
        requestAnimationFrame(() =>
          document.getElementById(anchor)?.scrollIntoView(),
        );
      }
      open(false);
      unlock(false);
      preview(false);
      wait(false);
      fail("");
      pass("");
      chooseLock("none");
      share("");
      set({ theme: 0, from: "", to: "", note: "" });
    }
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  const legacyTitles = useLegacyTitles();
  const titles = useTitles(),
    w = useWords();
  const title =
    card.design?.title ||
    (card.edition === 2 ? titles[card.theme] : legacyTitles[card.theme]);
  const paper = card.design
    ? {
        background:
          "linear-gradient(145deg," + card.design.color + "44,#fff 78%)",
        borderColor: card.design.color,
      }
    : paperStyle(shop.designs[card.theme]);
  const pin = fragment ? fragment.startsWith("n") : lock === "pin";
  const needsPassword =
    fragment.startsWith("p1.") || fragment.startsWith("k") || pin;
  const invalidPin = pin && !/^[0-9]{5}$/.test(password);
  const hint = pin
    ? w(
        "Send the PIN separately. It cannot be recovered.",
        "PIN আলাদাভাবে পাঠান। হারালে ফেরত পাওয়া যাবে না।",
        "أرسل الرمز بشكل منفصل. لا يمكن استعادته.",
      )
    : password
      ? t("separate")
      : t("privacy");
  useEffect(() => {
    if (!fragment || needsPassword) return;
    let current = true;
    wait(true);
    loadGift(fragment, "")
      .then((next) => {
        if (current) {
          set(next);
          unlock(true);
        }
      })
      .catch((e) => {
        if (current)
          fail(
            e.message === "expired"
              ? w(
                  "This gift has expired.",
                  "গিফটের মেয়াদ শেষ হয়েছে।",
                  "انتهت صلاحية الهدية.",
                )
              : t("invalid"),
          );
      })
      .finally(() => {
        if (current) wait(false);
      });
    return () => {
      current = false;
    };
  }, [fragment, needsPassword]);

  const [limited, limit] = useState(false);
  const [browse, showLibrary] = useState(true),
    [remembered, remember] = useState(false);
  function editTheme(theme: number, template?: Template) {
    if(theme===1 && !template && lock==="none") chooseLock("pin");
    setItem(template?.id ?? String(theme));
    seePhone(false);
    set((prev) => ({
      ...prev,
      theme,
      edition: 2,
      moon: theme === 0 && !template,
      party: theme === 1 && !template,
      audience: theme >= 18 ? prev.audience : undefined,
      design: template
        ? {
            title: template.title,
            html: template.html,
            intro: template.intro,
            color: template.color,
          }
        : undefined,
      note:
        prev.note ||
        template?.note ||
        (!template && shop.designs[theme]?.note) ||
        "",
    }));
    fetch("/api/profile")
      .then((r) => (r.ok ? r.json() : null))
      .then((p) => {
        if (p?.signature)
          set((prev) =>
            prev.theme === theme && !prev.from
              ? { ...prev, from: p.signature }
              : prev,
          );
      })
      .catch(() => {});
    showLibrary(false);
    window.scrollTo(0, 0);
  }
  useEffect(() => {
    if (!shop.loaded) return;
    const query = new URLSearchParams(location.search);
    const theme = query.get("create");
    if (!location.hash && theme?.startsWith("t")) {
      const preset = shop.templates.find((t) => t.id === theme);
      if (preset && !shop.paused) editTheme(preset.theme, preset);
      history.replaceState(null, "", location.pathname);
    }
    if (
      !location.hash &&
      theme !== null &&
      /^(?:[0-9]|1[0-9]|20)$/.test(theme)
    ) {
      if (!shop.hidden.includes(Number(theme)) && !shop.paused)
        editTheme(Number(theme));
      history.replaceState(null, "", location.pathname);
    }
  }, [shop.loaded]);
  async function chooseTheme(theme: number, template?: Template) {
    if (shop.paused || shop.hidden.includes(theme)) {
      window.alert(
        w("Creation is paused.", "আপাতত গিফট তৈরি বন্ধ।", "الإنشاء متوقف مؤقتاً"),
      );
      return;
    }
    try {
      const response = await fetch("/api/session", { cache: "no-store" });
      if (response.status === 401) {
        location.assign(
          location.pathname + "?create=" + (template?.id ?? theme),
        );
        return;
      }
      if (!response.ok) throw Error();
      editTheme(theme, template);
    } catch {
      window.alert(w("Please retry.", "আবার চেষ্টা করুন।", "حاول مجددًا."));
    }
  }
  function switchStep(next: typeof draft) {
    stage(next);
    setOrder("");
    fail("");
    preview(false);
    seePhone(false);
    requestAnimationFrame(() =>
      document
        .querySelector(".composer")
        ?.scrollIntoView({ behavior: "instant" }),
    );
  }
  async function submit() {
    if (busy || (draft && !order)) return;
    wait(true);
    fail("");
    try {
      if (fragment) {
        const result = await loadGift(fragment, password);
        if (location.hash.slice(1) !== fragment) return;
        set(result);
        unlock(true);
        pass("");
      } else {
        const prepared =
          draft ??
          (await prepareGift(
            {
              ...card,
              to: card.to.trim(),
              from: card.from.trim(),
              note: card.note.trim(),
            },
            password,
            limited,
            pin,
          ));
        if (shop.payment.enabled && !draft) {
          switchStep(prepared);
          return;
        }
        const link =
          location.origin +
          "/" +
          locale +
          "/#" +
          (await publishGift(
            prepared,
            shop.payment.enabled ? order : undefined,
            item,
          ));
        stage(null);
        if (link.length > 2300) throw Error();
        setOrder("");
        share(link);
        remember(false);
        copy(false);
      }
    } catch (error) {
      fail(
        error instanceof Error && error.message === "expired"
          ? w(
              "This gift has expired.",
              "গিফটের মেয়াদ শেষ হয়েছে।",
              "انتهت صلاحية الهدية.",
            )
          : fragment && pin
            ? w(
                "Check the PIN and gift link.",
                "PIN ও গিফট লিংক যাচাই করুন।",
                "تحقق من الرمز ورابط الهدية.",
              )
            : t(fragment ? "invalid" : "failed"),
      );
    } finally {
      wait(false);
    }
  }
  if (recipientOnly && !fragment) return null;
  const editing = !fragment && !url && !browse;
  const gift =
    browse && !fragment ? null : (fragment && unlocked && !opened) ||
      testing ? (
      card.edition === 2 ? (
        <Film
          card={card}
          title={title}
          finish={() => (testing ? preview(false) : open(true))}
        />
      ) : (
        <section
          style={paper}
          key="opening"
          className={"art experience theme" + card.theme}
        >
          <Opening
            id={card.theme}
            intro={card.design?.intro}
            recipient={card.to}
            onReveal={() => {
              if (testing) preview(false);
              else open(true);
            }}
          />
          {testing && !editing && (
            <button className="plain repeat" onClick={() => preview(false)}>
              {w("Back to card", "কার্ডে ফিরুন", "العودة للبطاقة")}
            </button>
          )}
        </section>
      )
    ) : (
      <section
        style={paper}
        key="keepsake"
        className={"art theme" + card.theme}
      >
        {fragment && !opened ? (
          <Parcel />
        ) : card.edition === 2 ? (
          <Cover id={card.theme} />
        ) : card.theme === 0 && !shop.designs[0] ? (
          <Bear party={opened} />
        ) : (
          <Drawing id={card.theme} />
        )}
        {fragment && !opened ? (
          <h1>{t("waiting")}</h1>
        ) : (
          <article
            className={"font" + (card.font || 0)}
            key={"message-" + card.theme}
          >
            <small>{card.to || t("to")}</small>
            {card.edition === 2 && card.theme >= 18 && card.audience && (
              <div>
                <b>
                  {card.audience.toLocaleString(locale)}{" "}
                  {card.theme === 19
                    ? w("Subscribers", "সাবস্ক্রাইবার", "مشترك")
                    : w("Followers", "অনুসারী", "متابع")}
                </b>
              </div>
            )}
            <h2
              style={{
                color: card.design ? undefined : shop.designs[card.theme]?.ink,
              }}
            >
              {title}
            </h2>
            <p
              style={{
                color: card.design ? undefined : shop.designs[card.theme]?.ink,
              }}
              className="letter"
              dir="auto"
            >
              {card.note || t("placeholder")}
            </p>
            <strong>
              {t("from")} · <bdi>{card.from || "…"}</bdi>
            </strong>
          </article>
        )}
        {(!fragment || opened) && (
          <Story key={"story-" + card.theme} card={card} />
        )}
        {opened && (
          <button
            className="plain repeat"
            type="button"
            onClick={() => {
              open(false);
              window.scrollTo(0, 0);
            }}
          >
            {w("Open again", "আবার খোলো", "افتح من جديد")}
          </button>
        )}
      </section>
    );
  return (
    <div
      className={
        fragment
          ? "studio gift-only"
          : !pink && browse
            ? "studio blue"
            : "studio"
      }
    >
      {!pink && !fragment && browse && <Banner />}
      {!fragment && <Bar route={pink ? "pink/" : ""} />}
      {!fragment && browse && shop[locale as "bn" | "en" | "ar"] && (
        <p className="shop-note" dir="auto">
          {shop[locale as "bn" | "en" | "ar"]}
        </p>
      )}
      {!fragment && shop.paused && (
        <p className="shop-note">
          {w(
            "New gifts are paused.",
            "নতুন গিফট তৈরি আপাতত বন্ধ।",
            "إنشاء الهدايا متوقف مؤقتًا.",
          )}
        </p>
      )}
      {!fragment && (
        <div className={editing || browse ? "home-controls" : "edit-controls"}>
          <Account url={url} name={card.to} />
        </div>
      )}
      {!fragment && browse ? (
        <>
          {pink && <Birthday choose={chooseTheme} />}
          <Gallery select={chooseTheme} />
        </>
      ) : (
        <div
          className={
            "layout " +
            (fragment
              ? "recipient"
              : editing
                ? "composer" + (phone ? " showing-phone" : "")
                : "")
          }
        >
          {editing ? (
            <>
              <div className="preview-switch">
                <button
                  className="plain"
                  aria-pressed={!phone}
                  onClick={() => {
                    if (!phone) return;
                    seePhone(false);
                    preview(false);
                    requestAnimationFrame(() =>
                      window.scrollTo({
                        top: editScroll.current,
                        behavior: "instant",
                      }),
                    );
                  }}
                >
                  {w("Edit", "সাজান", "تعديل")}
                </button>
                <button
                  className="plain"
                  aria-pressed={phone}
                  onClick={() => {
                    if (phone) return;
                    editScroll.current = window.scrollY;
                    seePhone(true);
                    requestAnimationFrame(() =>
                      document
                        .querySelector(".composer")
                        ?.scrollIntoView({ behavior: "instant" }),
                    );
                  }}
                >
                  {w("Mobile preview", "মোবাইল প্রিভিউ", "معاينة الهاتف")}
                </button>
              </div>
              <aside className="live-device">
                <div className="device-heading">
                  <i />
                  {w("Live preview", "লাইভ প্রিভিউ", "معاينة مباشرة")}
                </div>
                <div className="device-frame">
                  <div
                    className="device-screen"
                    key={testing ? "opening" : "card"}
                  >
                    {gift}
                  </div>
                </div>
                <button
                  type="button"
                  className="plain try-opening"
                  onClick={() => preview(!testing)}
                >
                  {testing
                    ? w("Back to card", "কার্ডে ফিরুন", "العودة للبطاقة")
                    : w("Try the opening", "গিফট খুলে দেখুন", "جرّب فتح الهدية")}
                </button>
              </aside>
            </>
          ) : (
            gift
          )}
          {fragment && (unlocked || opened) ? null : url ? (
            <section className="panel ready">
              <h1>{t("ready")}</h1>
              <p>{hint}</p>
              {limited && (
                <p>
                  {w(
                    "Link expires after 90 days",
                    "লিংকের মেয়াদ ৯০ দিন",
                    "ينتهي الرابط بعد ٩٠ يوماً",
                  )}
                </p>
              )}
              <div className="actions">
                <button
                  className="plain"
                  onClick={() => {
                    if (!qr.current) return;
                    const a = document.createElement("a");
                    a.href = qr.current.toDataURL("image/png");
                    a.download = "obocas-gift.png";
                    document.body.appendChild(a);
                    a.click();
                    a.remove();
                  }}
                >
                  {w("Download QR", "কিউআর ডাউনলোড", "تنزيل الرمز")}
                </button>
                <button className="plain" onClick={() => window.print()}>
                  {w("Print QR", "কিউআর প্রিন্ট", "طباعة الرمز")}
                </button>
                <button
                  className="plain"
                  onClick={() => {
                    try {
                      const path = new URL(url).pathname + new URL(url).hash;
                      localStorage.setItem(
                        "obocas-links",
                        JSON.stringify(
                          [
                            path,
                            ...historyLinks().filter((x) => x !== path),
                          ].slice(0, 50),
                        ),
                      );
                      remember(true);
                    } catch {
                      fail(t("manual"));
                    }
                  }}
                >
                  {remembered ? "✓ " : ""}
                  {w(
                    "Save link on device",
                    "ডিভাইসে লিংক রাখুন",
                    "حفظ الرابط محلياً",
                  )}
                </button>
                <button
                  className="plain"
                  onClick={() => {
                    if (navigator.share)
                      navigator.share({ url }).catch(() => {});
                    else
                      window.location.href =
                        "sms:?body=" + encodeURIComponent(url);
                  }}
                >
                  {w("Share", "শেয়ার", "مشاركة")}
                </button>
              </div>
              <a
                className="gift-qr"
                href={url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <QRCodeCanvas
                  ref={qr}
                  value={url}
                  size={768}
                  style={{ width: "100%", height: "auto" }}
                  marginSize={5}
                  level="M"
                  aria-label={t("ready")}
                />
                <span>
                  {w(
                    "Scan or tap to open the gift",
                    "স্ক্যান করুন বা ট্যাপ করে গিফট খুলুন",
                    "امسح الرمز أو اضغط لفتح الهدية",
                  )}
                </span>
              </a>
              <textarea
                rows={2}
                aria-label={t("link")}
                dir="ltr"
                readOnly
                value={url}
                onFocus={(e) => e.target.select()}
              />
              <button
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(url);
                    copy(true);
                  } catch {
                    fail(t("manual"));
                  }
                }}
              >
                {t(copied ? "copied" : "copy")}
              </button>
              <nav>
                <a href={"mailto:?body=" + encodeURIComponent(url)}>
                  {t("email")}
                </a>
                <a
                  target="_blank"
                  rel="noreferrer"
                  href={"https://wa.me/?text=" + encodeURIComponent(url)}
                >
                  WhatsApp
                </a>
                <button
                  className="plain"
                  onClick={() => {
                    share("");
                    fail("");
                  }}
                >
                  {t("edit")}
                </button>
              </nav>
            </section>
          ) : draft && !fragment ? (
            <form
              className="panel gift-checkout"
              onSubmit={(e) => {
                e.preventDefault();
                void submit();
              }}
            >
              <small>
                {w(
                  "Step 2 of 2 · Payment",
                  "ধাপ ২/২ · পেমেন্ট",
                  "الخطوة ٢ من ٢ · الدفع",
                )}
              </small>
              <h1>{w("Your gift is ready", "গিফট প্রস্তুত", "هديتك جاهزة")}</h1>
              <div className="checkout-summary">
                <span aria-hidden="true">
                  {card.edition === 2 ? (
                    <Art id={card.theme} />
                  ) : (
                    <Drawing id={card.theme} />
                  )}
                </span>
                <div>
                  <strong dir="auto">{title}</strong>
                  <div>
                    <bdi>{card.to}</bdi>
                  </div>
                </div>
                <button
                  type="button"
                  className="plain change"
                  disabled={busy}
                  onClick={() => switchStep(null)}
                >
                  {w("Edit", "সম্পাদনা", "تعديل")}
                </button>
              </div>
              <p>
                {w(
                  "Keep this page open. After payment, get your link and QR code.",
                  "পেজটি খোলা রাখুন। পেমেন্ট যাচাই হলে লিংক ও কিউআর কোড পাবেন।",
                  "أبقِ الصفحة مفتوحة. بعد التحقق احصل على الرابط ورمز QR.",
                )}
              </p>
              <Checkout item={item} ready={setOrder} />
              <button disabled={busy || !order}>
                {busy
                  ? "…"
                  : w(
                      "Get link & QR code",
                      "লিংক ও কিউআর কোড নিন",
                      "احصل على الرابط ورمز QR",
                    )}
              </button>
            </form>
          ) : (
            <form
              className="panel"
              onSubmit={(e) => {
                e.preventDefault();
                void submit();
              }}
            >
              {!fragment && (
                <>
                  <small>
                    {shop.payment.enabled
                      ? w(
                          "Step 1 of 2 · Create gift",
                          "ধাপ ১/২ · গিফট সাজান",
                          "الخطوة ١ من ٢ · تصميم الهدية",
                        ) +
                        " · ৳" +
                        (shop.payment.prices?.[item] ?? shop.payment.price)
                      : t("free")}
                  </small>
                  <h1>{title}</h1>
                  <button
                    className="plain change"
                    type="button"
                    onClick={() => {
                      preview(false);
                      showLibrary(true);
                      requestAnimationFrame(() =>
                        document.getElementById("collection")?.scrollIntoView(),
                      );
                    }}
                  >
                    {w("Change theme", "থিম বদলান", "تغيير القالب")}
                  </button>
                  {card.edition === 2 && card.theme >= 18 && (
                    <label>
                      {card.theme === 19
                        ? w("Subscribers", "সাবস্ক্রাইবার সংখ্যা", "عدد المشتركين")
                        : w("Followers", "ফলোয়ার সংখ্যা", "عدد المتابعين")}
                      <input
                        type="number"
                        name="audience"
                        required
                        min={1}
                        max={10000000000}
                        value={card.audience || ""}
                        placeholder="1000000"
                        onChange={(e) =>
                          set({
                            ...card,
                            audience: Number(e.target.value) || undefined,
                          })
                        }
                      />
                    </label>
                  )}
                  <div className="names">
                    {(["to", "from"] as const).map((k) => (
                      <label key={k}>
                        {k === "to" && card.theme >= 18
                          ? w(
                              "Creator or page name",
                              "ক্রিয়েটর বা পেজের নাম",
                              "اسم الصفحة",
                            )
                          : t(k)}
                        <input
                          required
                          pattern=".*\S.*"
                          maxLength={40}
                          value={card[k]}
                          onChange={(e) =>
                            set({ ...card, [k]: e.target.value })
                          }
                        />
                      </label>
                    ))}
                  </div>
                  <label>
                    {t("message")} · {card.note.length}/1500
                    <textarea
                      required
                      maxLength={1500}
                      rows={3}
                      value={card.note}
                      onChange={(e) => set({ ...card, note: e.target.value })}
                    />
                  </label>
                  <fieldset disabled={busy}>
                    <label className="limit">
                      <input
                        type="checkbox"
                        checked={limited}
                        onChange={(e) => limit(e.target.checked)}
                      />
                      {w(
                        "Expire link in 90 days",
                        "৯০ দিন পর লিংক বন্ধ করুন",
                        "إيقاف الرابط بعد ٩٠ يوماً",
                      )}
                    </label>
                    <Editor card={card} set={set} busy={wait} />
                  </fieldset>
                </>
              )}
              {!fragment && (
                <fieldset className="gift-lock" disabled={busy}>
                  <legend>
                    {w("Gift access", "গিফটের নিরাপত্তা", "حماية الهدية")}
                  </legend>
                  <div>
                    {[
                      ["none", w("Link only", "শুধু লিংক", "الرابط فقط")],
                      [
                        "pin",
                        w("5-digit PIN", "৫ সংখ্যার PIN", "رمز من ٥ أرقام"),
                      ],
                      ["password", w("Password", "পাসওয়ার্ড", "كلمة مرور")],
                    ].map(([key, label]) => (
                      <button
                        type="button"
                        key={key}
                        className="plain"
                        data-lock={key}
                        aria-pressed={lock === key}
                        onClick={() => {
                          if (lock !== key) {
                            chooseLock(key);
                            pass("");
                            fail("");
                          }
                        }}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </fieldset>
              )}
              {(fragment ? needsPassword : lock !== "none") && (
                <label>
                  {pin
                    ? w(
                        "Enter a 5-digit PIN",
                        "৫ সংখ্যার PIN দিন",
                        "أدخل رمزاً من ٥ أرقام",
                      )
                    : fragment
                      ? t("unlock")
                      : w(
                          "Password (12+ characters)",
                          "পাসওয়ার্ড (অন্তত ১২ অক্ষর)",
                          "كلمة مرور من ١٢ حرفاً على الأقل",
                        )}
                  <input
                    key={pin ? "pin" : "password"}
                    className={pin ? "gift-pin" : undefined}
                    type="password"
                    autoComplete="off"
                    required
                    disabled={busy}
                    dir={pin ? "ltr" : "auto"}
                    inputMode={pin ? "numeric" : undefined}
                    pattern={pin ? "[0-9]{5}" : undefined}
                    minLength={pin ? 5 : 12}
                    maxLength={pin ? 5 : 128}
                    value={password}
                    onChange={(e) => {
                      const value = e.target.value;
                      pass(
                        pin
                          ? value
                              .replace(/[০-৯٠-٩۰-۹]/g, (d) =>
                                String(
                                  d.charCodeAt(0) -
                                    (d >= "০" ? 2534 : d >= "۰" ? 1776 : 1632),
                                ),
                              )
                              .replace(/[^0-9]/g, "")
                          : value,
                      );
                      fail("");
                    }}
                  />
                  {pin && !fragment && (
                    <small>
                      {w(
                        "For sensitive gifts, use a long password.",
                        "ব্যক্তিগত তথ্য থাকলে দীর্ঘ পাসওয়ার্ড ব্যবহার করুন।",
                        "للهدايا الحساسة استخدم كلمة مرور طويلة.",
                      )}
                    </small>
                  )}
                </label>
              )}
              {!fragment && <p>{hint}</p>}
              <button
                disabled={
                  busy ||
                  invalidPin ||
                  (!fragment && (!card.note.trim() || !shop.loaded))
                }
              >
                {busy
                  ? "…"
                  : !fragment && shop.payment.enabled
                    ? w(
                        "Finish gift & continue to payment",
                        "গিফট তৈরি করে পেমেন্টে যান",
                        "إكمال الهدية والدفع",
                      )
                    : t(fragment ? "open" : "generate")}
              </button>
            </form>
          )}
          {error && <p role="alert">{error}</p>}
        </div>
      )}
      {fragment && opened && !testing && !shop.paused && (
        <aside className="gift-invite">
          <p>
            {w(
              "You can make a gift like this too.",
              "আপনিও এমন একটি গিফট বানাতে পারেন।",
              "يمكنك أيضاً صنع هدية كهذه.",
            )}
          </p>
          <a className="make-link" href={`/${locale}/#collection`}>
            {w("Create a gift", "গিফট তৈরি করুন", "أنشئ هدية")}
            <span aria-hidden="true">→</span>
          </a>
        </aside>
      )}
      {pink && !fragment && browse && <Foot />}
      {!pink && !fragment && browse && (
        <footer>
          <b>obocas.com</b>
          <button className="plain" onClick={() => jump("collection")}>
            {w("Themes", "থিম", "القوالب")}
          </button>
          <button className="plain" onClick={() => jump("how")}>
            {w("How it works", "কীভাবে বানাবেন", "الخطوات")}
          </button>
          <button className="plain" onClick={() => jump("faq")}>
            FAQ
          </button>
          <a href={"/" + locale + "/support/"}>
            {w("Support", "সাপোর্ট", "الدعم")}
          </a>
          <button className="plain" onClick={() => window.scrollTo(0, 0)}>
            {w("Back to top", "উপরে যান", "للأعلى")} ↑
          </button>
        </footer>
      )}
    </div>
  );
}
