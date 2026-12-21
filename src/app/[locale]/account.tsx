"use client";
import { useEffect, useRef, useState } from "react";
import { createKey, member, type Shelf } from "@/lib/member";
import { historyLinks, useWords } from "./extras";

import { useShop } from "./shop";
const empty: Shelf = { gifts: [], tickets: [] };
export function Account({
  url,
  name,
  supportHref,
  controls,
  restore = false,
}: {
  url: string;
  name: string;
  supportHref?: string;
  restore?: boolean;
  controls?: (
    launch: (mode: "help" | "gifts") => void,
    saved: Shelf["gifts"],
    signedIn: boolean,
    loading: boolean,
    profile: string,
    signOut: () => Promise<void>,
  ) => React.ReactNode;
}) {
  const { email } = useShop();
  const w = useWords(),
    dialog = useRef<HTMLDialogElement>(null);
  const [tab, select] = useState("gifts"),
    [key, setKey] = useState(""),
    [input, type] = useState(""),
    [showKey, show] = useState(false);
  const [data, update] = useState(empty),
    [busy, wait] = useState(false),
    [status, notify] = useState(""),
    [question, ask] = useState(""),
    [local, setLocal] = useState<string[]>([]);
  const [google, setGoogle] = useState<{ key: string; name: string } | null>(
    null,
  );
  const [checking, check] = useState(true);
  const staff = tab === "staff";
  const account = w("My account", "আমার অ্যাকাউন্ট", "حسابي");
  const support = w("Support", "সাপোর্ট", "الدعم");
  const save = w("Save to account", "অ্যাকাউন্টে রাখুন", "حفظ في الحساب");
  const code = w(
    "Private account code",
    "গোপন অ্যাকাউন্ট কোড",
    "رمز الحساب الخاص",
  );
  const sent = w("Saved", "সেভ হয়েছে", "تم الحفظ");
  const path = url ? new URL(url).pathname + new URL(url).hash : "";
  async function run(action: string, secret = key, item = "", payload = "") {
    if (busy) return;
    wait(true);
    notify("");
    try {
      const result = await member(secret, action, item, payload);
      update(result);
      setKey(secret);
      type("");
      if (
        !google &&
        !checking &&
        !["reply", "inbox", "approve", "reject"].includes(action)
      ) {
        try {
          sessionStorage.setItem("obocas-member", secret);
        } catch {}
      }
      if (action === "create") show(true);
      if (action === "save") notify(sent);
      if (action === "ask") {
        ask("");
        notify(
          w(
            "Ticket sent. Return here to see the reply.",
            "প্রশ্ন পাঠানো হয়েছে। উত্তর দেখতে এখানে ফিরে আসুন।",
            "تم إرسال الطلب. عد هنا لقراءة الرد.",
          ),
        );
      }
      if (action === "review")
        notify(
          w(
            "Submitted for review",
            "পর্যালোচনার জন্য পাঠানো হয়েছে",
            "أُرسل للمراجعة",
          ),
        );
      if (action === "reply")
        notify(w("Reply posted", "উত্তর দেওয়া হয়েছে", "تم الرد"));
    } catch (e) {
      const reason = (e as Error).message;
      notify(
        reason === "403"
          ? w("Check your code.", "কোডটি যাচাই করুন।", "تحقق من الرمز.")
          : reason === "429"
            ? w(
                "Limit reached. Try later.",
                "সীমা শেষ। পরে চেষ্টা করুন।",
                "بلغت الحد. حاول لاحقاً.",
              )
            : w(
                "Could not complete this action. Please retry.",
                "কাজটি হয়নি। আবার চেষ্টা করুন।",
                "تعذرت العملية، أعد المحاولة.",
              ),
      );
    } finally {
      wait(false);
    }
  }
  const guest = useRef(false);
  function requireLogin(mode: string) {
    if (mode === "help") location.assign(location.pathname + "?tickets=1");
    else location.assign("/" + location.pathname.split("/")[1] + "/gifts/");
  }
  function launch(mode: string) {
    if (guest.current) {
      requireLogin(mode);
      return;
    }
    select(mode);
    notify("");
    show(false);
    type("");
    try {
      setLocal(historyLinks());
    } catch {}
    dialog.current?.showModal();
    if (mode !== "staff" && checking) return;
    if (mode !== "staff" && google) {
      void run("list", google.key);
    } else if (mode !== "staff") {
      try {
        const last = sessionStorage.getItem("obocas-member");
        if (last) void run("list", last);
      } catch {}
    }
  }
  useEffect(() => {
    const staffMode = new URLSearchParams(location.search).get("staff") === "1";
    if (staffMode) {
      check(false);
      launch("staff");
      return;
    }
    let active = true;
    const reload = (e: PageTransitionEvent) => {
      if (e.persisted) location.reload();
    };
    window.addEventListener("pageshow", reload);
    fetch("/api/session", { cache: "no-store" })
      .then(async (r) => {
        if (r.status === 401) {
          guest.current = true;
          if (dialog.current?.open) requireLogin("help");
          return;
        }
        if (!r.ok) throw Error();
        const session = await r.json();
        if (!active) return;
        if (session.enabled) {
          setGoogle(session);
          setKey(session.key);
          if (new URLSearchParams(location.search).get("tickets") === "1") {
            select("help");
            dialog.current?.showModal();
            history.replaceState(null, "", location.pathname);
          }
          if (restore || dialog.current?.open) void run("list", session.key);
        } else if (restore || dialog.current?.open) {
          const last = sessionStorage.getItem("obocas-member");
          if (last) void run("list", last);
        }
      })
      .catch(() => {
        if (active) notify(w("Please reload", "আবার লোড করুন", "أعد التحميل"));
      })
      .finally(() => {
        if (active) check(false);
      });
    return () => {
      active = false;
      window.removeEventListener("pageshow", reload);
    };
  }, []);
  async function logout() {
    if (google) {
      wait(true);
      try {
        const r = await fetch("/api/logout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: "{}",
        });
        if (!r.ok) throw Error();
        sessionStorage.removeItem("obocas-member");
        location.reload();
      } catch {
        notify(w("Try again", "আবার চেষ্টা করুন", "حاول مجددا"));
        wait(false);
      }
      return;
    }
    if (!staff)
      try {
        sessionStorage.removeItem("obocas-member");
      } catch {}
    update(empty);
    setKey("");
    show(false);
    type("");
    notify("");
    ask("");
  }
  return (
    <div className="account">
      {controls ? (
        controls(
          launch,
          data.gifts,
          !!key,
          busy || checking,
          google?.name || "",
          logout,
        )
      ) : (
        <>
          {" "}
          {supportHref ? (
            <a
              className="plain"
              href={supportHref.replace("/support/", "/gifts/")}
            >
              {w("My Gifts", "আমার গিফট", "هداياي")}
            </a>
          ) : (
            <button className="plain" onClick={() => launch("gifts")}>
              {url ? save : account}
            </button>
          )}
          {supportHref ? (
            <a className="plain" href={supportHref}>
              {support}
            </a>
          ) : (
            <button className="plain" onClick={() => launch("help")}>
              {support}
            </button>
          )}
        </>
      )}
      <dialog
        ref={dialog}
        onClose={() => {
          show(false);
          type("");
          if (staff) void logout();
        }}
        onCancel={(e) => {
          if (busy) e.preventDefault();
        }}
      >
        <div className="desk">
          <div className="bar">
            <h2>
              {staff ? "obocas.com · Inbox" : tab === "help" ? support : account}
            </h2>
            <button
              className="plain"
              disabled={busy}
              onClick={() => dialog.current?.close()}
              aria-label={w("Close", "বন্ধ করুন", "إغلاق")}
            >
              ×
            </button>
          </div>
          {tab === "help" && (
            <>
              <a href={"mailto:" + email}>{email}</a>
              <p>
                {w(
                  "Email us or sign in to open a ticket. Never send passwords, codes or private links.",
                  "ইমেইল করুন বা অ্যাকাউন্টে ঢুকে প্রশ্ন পাঠান। পাসওয়ার্ড, কোড বা ব্যক্তিগত লিংক পাঠাবেন না।",
                  "راسلنا أو سجّل الدخول لفتح تذكرة. لا ترسل كلمات المرور أو الرموز أو الروابط الخاصة.",
                )}
              </p>
            </>
          )}
          <fieldset disabled={busy}>
            {checking ? (
              <p>…</p>
            ) : !key ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void run(staff ? "inbox" : "list", input.trim());
                }}
              >
                {!staff && (
                  <>
                    <p>
                      {w(
                        "Use one code across devices. Save it securely. Anyone with it can open the account and we cannot recover it.",
                        "একই কোড দিয়ে যেকোনো ফোনে ঢুকুন। কোড যার কাছে থাকবে তিনিই অ্যাকাউন্ট খুলতে পারবেন। হারালে ফেরত পাওয়া যাবে না।",
                        "استخدم رمزاً واحداً على أجهزتك. احفظه بأمان، فمن يملكه يدخل الحساب ولا يمكن استعادته.",
                      )}
                    </p>
                    <button
                      type="button"
                      onClick={() => run("create", createKey())}
                    >
                      {w(
                        "Create free account",
                        "ফ্রি অ্যাকাউন্ট খুলুন",
                        "إنشاء حساب مجاني",
                      )}
                    </button>
                  </>
                )}
                <label>
                  {staff ? "Support key" : code}
                  <input
                    required
                    type="password"
                    autoComplete="off"
                    dir="ltr"
                    value={input}
                    onChange={(e) => type(e.target.value)}
                  />
                </label>
                <button>{w("Sign in", "লগইন", "دخول")}</button>
              </form>
            ) : (
              <>
                {google && <strong dir="auto">{google.name}</strong>}
                <div className="bar">
                  <button
                    className="plain"
                    onClick={() => run(staff ? "inbox" : "list")}
                  >
                    {w("Refresh", "আপডেট দেখুন", "تحديث")}
                  </button>
                  {!staff && !google && (
                    <button className="plain" onClick={() => show(!showKey)}>
                      {code}
                    </button>
                  )}
                  <button className="plain" onClick={logout}>
                    {w("Sign out", "লগআউট", "خروج")}
                  </button>
                </div>
                {showKey && !staff && (
                  <section className="secret">
                    <strong>
                      {w(
                        "Keep a private copy now. This tab remembers you until sign-out or close.",
                        "এখনই কোডটি নিরাপদে রাখুন। ট্যাব বন্ধ করলে বা লগআউট করলে এটি লাগবে।",
                        "احفظ الرمز الآن. ستحتاجه بعد إغلاق التبويب أو تسجيل الخروج.",
                      )}
                    </strong>
                    <textarea
                      dir="ltr"
                      readOnly
                      value={key}
                      onFocus={(e) => e.target.select()}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        navigator.clipboard
                          .writeText(key)
                          .then(() =>
                            notify(w("Copied", "কপি হয়েছে", "تم النسخ")),
                          )
                          .catch(() =>
                            notify(
                              w("Copy manually", "নিজে কপি করুন", "انسخ يدوياً"),
                            ),
                          )
                      }
                    >
                      {w("Copy code", "কোড কপি করুন", "نسخ الرمز")}
                    </button>
                  </section>
                )}
                {tab === "gifts" ? (
                  <>
                    {google && (
                      <details>
                        <summary>
                          {w(
                            "Import old gifts",
                            "পুরোনো গিফট আনুন",
                            "استيراد الهدايا القديمة",
                          )}
                        </summary>
                        <form
                          onSubmit={async (e) => {
                            e.preventDefault();
                            wait(true);
                            try {
                              const previous = await member(
                                input.trim(),
                                "list",
                              );
                              const existing = new Set(
                                data.gifts.map((g) => g.link),
                              );
                              let result = data;
                              for (const g of previous.gifts)
                                if (!existing.has(g.link)) {
                                  result = await member(
                                    key,
                                    "save",
                                    g.link,
                                    g.name,
                                  );
                                  update(result);
                                }
                              notify(sent);
                              type("");
                            } catch {
                              notify(
                                w(
                                  "Check your old code and retry.",
                                  "পুরোনো কোড দেখে আবার চেষ্টা করুন।",
                                  "تحقق من الرمز القديم وحاول مجددًا.",
                                ),
                              );
                            } finally {
                              wait(false);
                            }
                          }}
                        >
                          <label>
                            {code}
                            <input
                              required
                              autoComplete="off"
                              type="password"
                              value={input}
                              onChange={(e) => type(e.target.value)}
                            />
                          </label>
                          <button>{w("Import", "আনুন", "استيراد")}</button>
                        </form>
                      </details>
                    )}
                    {path && (
                      <button
                        disabled={data.gifts.some((g) => g.link === path)}
                        onClick={() => run("save", key, path, name)}
                      >
                        {data.gifts.some((g) => g.link === path)
                          ? "✓ " + sent
                          : save}
                      </button>
                    )}
                    <h3>
                      {w("Saved gifts", "সেভ করা গিফট", "الهدايا المحفوظة")} ·{" "}
                      {data.gifts.length}
                    </h3>
                    <p>
                      {w(
                        "Removing a bookmark keeps the original gift active.",
                        "তালিকা থেকে সরালেও মূল লিংক সচল থাকবে।",
                        "إزالة الإشارة لا تعطل رابط الهدية.",
                      )}
                    </p>
                    {data.gifts.map((g) => (
                      <div className="bar" key={g.item}>
                        <a
                          href={g.link}
                          onClick={() => dialog.current?.close()}
                        >
                          {g.name} · {g.link.slice(-5)}
                        </a>
                        <button
                          className="plain"
                          onClick={() => run("forget", key, g.item)}
                        >
                          {w("Remove", "সরান", "إزالة")}
                        </button>
                      </div>
                    ))}
                    {local
                      .filter((x) => !data.gifts.some((g) => g.link === x))
                      .map((x) => (
                        <button
                          key={x}
                          onClick={() => run("save", key, x, "obocas.com")}
                        >
                          {save} · {x.slice(-5)}
                        </button>
                      ))}
                  </>
                ) : (
                  <>
                    {!staff && (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          void run("ask", key, "", question);
                        }}
                      >
                        <label>
                          {w("Your question", "আপনার প্রশ্ন", "سؤالك")}
                          <textarea
                            required
                            maxLength={1000}
                            rows={4}
                            value={question}
                            onChange={(e) => ask(e.target.value)}
                          />
                        </label>
                        <button disabled={!question.trim()}>
                          {w("Send ticket", "প্রশ্ন পাঠান", "إرسال الطلب")}
                        </button>
                      </form>
                    )}
                    {!staff ? (
                      <details>
                        <summary>
                          {w(
                            "Leave a public review",
                            "প্রকাশের জন্য রিভিউ দিন",
                            "أضف تقييماً عاماً",
                          )}
                        </summary>
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            const f = new FormData(e.currentTarget);
                            void run(
                              "review",
                              key,
                              String(f.get("stars")),
                              String(f.get("review")),
                            );
                          }}
                        >
                          <p>
                            {w(
                              "After approval, your text and stars are public. Do not include personal information.",
                              "অনুমোদনের পর লেখা ও রেটিং সবাই দেখতে পাবেন। ব্যক্তিগত তথ্য দেবেন না।",
                              "بعد الموافقة يظهر النص والتقييم للجميع. لا تكتب معلومات شخصية.",
                            )}
                          </p>
                          <select name="stars" aria-label="Stars">
                            {[5, 4, 3, 2, 1].map((i) => (
                              <option key={i} value={i}>
                                {"★".repeat(i)}
                              </option>
                            ))}
                          </select>
                          <textarea name="review" required maxLength={300} />
                          <button>
                            {w("Submit review", "রিভিউ পাঠান", "إرسال التقييم")}
                          </button>
                        </form>
                      </details>
                    ) : (
                      data.reviews?.map((r) => (
                        <section key={r.id} className="ticket">
                          {"★".repeat(r.stars)}
                          <p>{r.message}</p>
                          {!r.approved && (
                            <button onClick={() => run("approve", key, r.id)}>
                              Publish review
                            </button>
                          )}
                          <button
                            className="plain"
                            onClick={() => run("reject", key, r.id)}
                          >
                            Remove review
                          </button>
                        </section>
                      ))
                    )}
                    <h3>
                      {support} · {data.tickets.length}
                    </h3>
                    {data.tickets.map((t) => (
                      <section key={t.id} className="ticket">
                        <small>
                          #{t.id.slice(0, 8)} ·{" "}
                          {new Date(t.created * 1000).toLocaleDateString()}
                        </small>
                        <p dir="auto">{t.question}</p>
                        {t.answer ? (
                          <blockquote dir="auto">{t.answer}</blockquote>
                        ) : staff ? (
                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              void run(
                                "reply",
                                key,
                                t.id,
                                String(
                                  new FormData(e.currentTarget).get("answer"),
                                ),
                              );
                            }}
                          >
                            <textarea required maxLength={1000} name="answer" />
                            <button>Reply</button>
                          </form>
                        ) : (
                          <strong>
                            {w(
                              "Waiting for a reply",
                              "উত্তরের অপেক্ষায়",
                              "بانتظار الرد",
                            )}
                          </strong>
                        )}
                      </section>
                    ))}
                  </>
                )}
              </>
            )}
          </fieldset>
          <div role="status">{busy ? "…" : status}</div>
        </div>
      </dialog>
    </div>
  );
}
