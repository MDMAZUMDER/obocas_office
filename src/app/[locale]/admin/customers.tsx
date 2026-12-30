import { useFeedback } from "../feedback";
import {ask} from "../ask";
import { History } from "../payments";
import { useState, useEffect } from "react";
import { useLocale } from "next-intl";
import { useCopy } from "../shop";
type Customer = {
  ref: string;
  email: string | null;
  google_name: string | null;
  name: string | null;
  created: number;
  age: number | null;
  last_login: number | null;
  gifts: number;
  suspended: number;
  self: number;
};
export default function Customers({
  secret,
  revision, finance, controlAllowed,
}: {
  secret: string;
  revision: number; finance:boolean; controlAllowed:boolean;
}) {
  const w = useCopy(),
    lang = useLocale();
  const [filter, changeFilter] = useState("all");
  const [query, search] = useState(""),
    [page, go] = useState(0),
    [retry, refresh] = useState(0);
  const [data, set] = useState<{ rows: Customer[]; more: boolean } | null>(
      null,
    ),
    [error, fail] = useState(false);
  const [busy, wait] = useState(false),
    [feedback, say, confirmSave] = useFeedback();
  const labels = {
    suspend: w("Suspend", "স্থগিত করুন", "تعليق"),
    restore: w("Reactivate", "চালু করুন", "إعادة التفعيل"),
    signout: w(
      "Sign out everywhere",
      "সব ডিভাইস থেকে লগআউট",
      "تسجيل الخروج من جميع الأجهزة",
    ),
  };
  async function control(c: Customer, action: keyof typeof labels) {
    if (
      busy ||
      !await ask((c.name || "") + " #" + c.ref + " — " + labels[action] + "?")
    )
      return;
    wait(true);
    say("");
    try {
      const r = await fetch("/api/shop", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Obocas": secret },
        body: JSON.stringify({ action, ref: c.ref }),
      });
      if (!r.ok) throw Error();
      confirmSave("#" + c.ref + " · " + w("Updated", "আপডেট হয়েছে", "تم التحديث"));
    } catch {
      say(
        w(
          "Could not update. Check access and try again.",
          "আপডেট হয়নি। অ্যাক্সেস যাচাই করে আবার চেষ্টা করুন।",
          "تعذر التحديث. تحقق من صلاحياتك.",
        ),
      );
    } finally {
      refresh((x) => x + 1);
      wait(false);
    }
  }
  useEffect(() => {
    const controller = new AbortController();
    set(null);
    fail(false);
    const timer = setTimeout(async () => {
      try {
        const response = await fetch("/api/shop", {
          method: "POST",
          headers: { "Content-Type": "application/json", "X-Obocas": secret },
          body: JSON.stringify({ action: "customers", query, page, filter }),
          signal: controller.signal,
        });
        if (!response.ok) throw Error();
        const result = await response.json();
        if (!controller.signal.aborted) set(result);
      } catch {
        if (!controller.signal.aborted) fail(true);
      }
    }, 200);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, page, secret, retry, filter, revision]);
  return (
    <section className="sheet customers">
      <div className="directory-search">
        <label>
          {w(
            "Name, email or ID",
            "নাম, ইমেইল বা আইডি দিয়ে খুঁজুন",
            "البحث بالاسم أو البريد أو المعرّف",
          )}
          <span className="lookup">
            <svg
              aria-hidden="true"
              width="19"
              height="19"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
              fill="none"
            >
              <circle cx="10" cy="10" r="7" />
              <path d="m15 15 6 6" />
            </svg>
            <input
              type="search"
              placeholder={w("Search accounts…", "গ্রাহক খুঁজুন…", "ابحث عن حساب…")}
              value={query}
              maxLength={320}
              onChange={(e) => {
                search(e.target.value);
                go(0);
              }}
            />
          </span>
        </label>
        <label>
          {w("Account status", "অ্যাকাউন্টের অবস্থা", "حالة الحساب")}
          <select
            value={filter}
            onChange={(e) => {
              changeFilter(e.target.value);
              go(0);
            }}
          >
            <option value="all">
              {w("All accounts", "সব অ্যাকাউন্ট", "كل الحسابات")}
            </option>
            <option value="active">{w("Active", "সক্রিয়", "نشط")}</option>
            <option value="suspended">{w("Suspended", "স্থগিত", "معلّق")}</option>
          </select>
        </label>
      </div>
      {error ? (
        <button onClick={() => refresh(retry + 1)}>
          {w("Try again", "আবার চেষ্টা করুন", "إعادة المحاولة")}
        </button>
      ) : !data ? (
        <p aria-live="polite">
          {w("Loading accounts…", "গ্রাহক তালিকা আসছে…", "جارٍ التحميل…")}
        </p>
      ) : !data.rows.length ? (
        <div className="directory-empty">
          <p>
            {w(
              "No accounts found",
              "কোনো অ্যাকাউন্ট পাওয়া যায়নি",
              "لم يتم العثور على حسابات",
            )}
          </p>
          {(query || filter !== "all") && (
            <button
              className="plain"
              onClick={() => {
                search("");
                changeFilter("all");
                go(0);
              }}
            >
              {w("Clear filters", "সব গ্রাহক দেখুন", "إلغاء التصفية")}
            </button>
          )}
        </div>
      ) : (
        data.rows.map((c) => (
          <article key={c.ref}>
            <details>
              <summary className="client-head">
                <span aria-hidden="true" className="monogram">
                  {Array.from(
                    (c.name || c.google_name || c.email || "?").trim(),
                  )[0]?.toUpperCase()}
                </span>
                <span className="person">
                  <strong dir="auto">
                    {c.name ||
                      c.google_name ||
                      w("Unnamed account", "নাম সংরক্ষিত নেই", "حساب بلا اسم")}
                  </strong>
                  <span dir="ltr">{c.email || "#" + c.ref}</span>
                </span>
                <b
                  className={
                    c.self ? "owner" : c.suspended ? "blocked" : "active"
                  }
                >
                  {c.self
                    ? w("Your account", "আপনার অ্যাকাউন্ট", "حسابك")
                    : c.suspended
                      ? w("Suspended", "স্থগিত", "معلّق")
                      : w("Active", "সক্রিয়", "نشط")}
                </b>

                <span className="client-activity">
                  <span>{w("Last login", "শেষ লগইন", "آخر دخول")}</span>{" "}
                  {c.last_login
                    ? new Date(c.last_login * 1000).toLocaleDateString(lang, {
                        dateStyle: "medium",
                        timeZone: "Asia/Dhaka",
                      })
                    : "—"}
                </span>
                <span className="gift-total">
                  <svg
                    aria-hidden="true"
                    width="17"
                    height="17"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinejoin="round"
                    fill="none"
                  >
                    <path d="M3 8h18v4H3zM5 12v9h14v-9M12 8v13M12 8C1 8 6-4 12 8c6-12 11 0 0 0Z" />
                  </svg>
                  {w("Gifts", "গিফট", "هدايا")} {c.gifts.toLocaleString(lang)}
                </span>
                <svg
                  className="expand-person"
                  aria-hidden="true"
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                  fill="none"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </summary>
              <div className="person-detail">
                <div className="client-facts">
                  <div>
                    <span>
                      {w("Account ID", "অ্যাকাউন্ট আইডি", "معرّف الحساب")}
                    </span>
                    <code dir="ltr">#{c.ref}</code>
                  </div>
                  <div>
                    <span>{w("Joined", "নিবন্ধন", "التسجيل")}</span>
                    {new Date(c.created * 1000).toLocaleDateString(lang, {
                      dateStyle: "medium",
                      timeZone: "Asia/Dhaka",
                    })}
                  </div>
                  <div>
                    <span>{w("Age", "বয়স", "العمر")}</span>
                    {c.age?.toLocaleString(lang) ?? "—"}
                  </div>
                  <div>
                    <span>
                      {w(
                        "Last login · Dhaka",
                        "শেষ লগইন · ঢাকা সময়",
                        "آخر دخول · دكا",
                      )}
                    </span>
                    {c.last_login
                      ? new Date(c.last_login * 1000).toLocaleString(lang, {
                          dateStyle: "medium",
                          timeStyle: "short",
                          timeZone: "Asia/Dhaka",
                        })
                      : "—"}
                  </div>
                </div>
                {c.google_name && c.name && c.name !== c.google_name && (
                  <p>
                    Google · <bdi>{c.google_name}</bdi>
                  </p>
                )}
              </div>
              {controlAllowed && !c.self && (
                <div className="customer-tools">
                  {c.suspended ? (
                    <button
                      disabled={busy}
                      onClick={() => control(c, "restore")}
                    >
                      {labels.restore}
                    </button>
                  ) : (
                    <>
                      <button
                        className="plain"
                        disabled={busy}
                        onClick={() => control(c, "signout")}
                      >
                        {labels.signout}
                      </button>
                      <button
                        disabled={busy}
                        onClick={() => control(c, "suspend")}
                      >
                        {labels.suspend}
                      </button>
                    </>
                  )}
                </div>
              )}
              {finance && <History secret={secret} customer={c.ref} />}{" "}
            </details>
          </article>
        ))
      )}
      <div className="actions">
        {(page > 0 || data?.more) && (
          <span>
            {w("Page", "পাতা", "صفحة")} {(page + 1).toLocaleString(lang)}
          </span>
        )}
        {page > 0 && (
          <button onClick={() => go(page - 1)}>
            {w("Previous", "আগের পাতা", "السابق")}
          </button>
        )}
        {data?.more && (
          <button onClick={() => go(page + 1)}>
            {w("Next", "পরের পাতা", "التالي")}
          </button>
        )}
      </div>
      {feedback}
    </section>
  );
}
