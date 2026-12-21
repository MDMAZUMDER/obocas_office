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
export default function Customers({ secret }: { secret: string }) {
  const w = useCopy(),
    lang = useLocale();
  const [query, search] = useState(""),
    [page, go] = useState(0),
    [retry, refresh] = useState(0);
  const [data, set] = useState<{ rows: Customer[]; more: boolean } | null>(
      null,
    ),
    [error, fail] = useState(false);
  const [busy, wait] = useState(false),
    [message, say] = useState("");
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
      !confirm((c.name || "") + " #" + c.ref + " — " + labels[action] + "?")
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
      say("#" + c.ref + " · " + w("Updated", "আপডেট হয়েছে", "تم التحديث"));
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
          body: JSON.stringify({ action: "customers", query, page }),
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
  }, [query, page, secret, retry]);
  return (
    <section className="sheet customers">
      <label>
        {w(
          "Name, email or ID",
          "নাম, ইমেইল বা আইডি দিয়ে খুঁজুন",
          "البحث بالاسم أو البريد أو المعرّف",
        )}
        <input
          type="search"
          value={query}
          maxLength={320}
          onChange={(e) => {
            search(e.target.value);
            go(0);
          }}
        />
      </label>
      {error ? (
        <button onClick={() => refresh(retry + 1)}>
          {w("Try again", "আবার চেষ্টা করুন", "إعادة المحاولة")}
        </button>
      ) : !data ? (
        <p>…</p>
      ) : !data.rows.length ? (
        <p>
          {w(
            "No accounts found",
            "কোনো অ্যাকাউন্ট পাওয়া যায়নি",
            "لم يتم العثور على حسابات",
          )}
        </p>
      ) : (
        data.rows.map((c) => (
          <article key={c.ref}>
            <strong dir="auto">
              {c.name ||
                w("Unnamed account", "নাম সংরক্ষিত নেই", "حساب بلا اسم")}
            </strong>{" "}
            <code dir="ltr">#{c.ref}</code>
            {c.google_name && c.name !== c.google_name && (
              <div>
                Google · <bdi>{c.google_name}</bdi>
              </div>
            )}
            {c.email && <div dir="ltr">{c.email}</div>}
            <div>
              {w("Joined", "নিবন্ধন", "التسجيل")} ·{" "}
              {new Date(c.created * 1000).toLocaleDateString(lang, {
                timeZone: "Asia/Dhaka",
              })}
            </div>
            <div>
              {w("Age", "বয়স", "العمر")} · {c.age?.toLocaleString(lang) ?? "—"}
            </div>
            <div>
              {w("Last login", "শেষ লগইন", "آخر دخول")} ·{" "}
              {c.last_login
                ? new Date(c.last_login * 1000).toLocaleString(lang, {
                    dateStyle: "medium",
                    timeStyle: "short",
                    timeZone: "Asia/Dhaka",
                  })
                : "—"}
            </div>
            <small>
              {w("Saved gifts", "সেভ করা গিফট", "الهدايا المحفوظة")} {c.gifts}
            </small>
            <div className="customer-tools">
              <b>
                {c.self
                  ? w("Your account", "আপনার অ্যাকাউন্ট", "حسابك")
                  : c.suspended
                    ? w("Suspended", "স্থগিত", "معلّق")
                    : w("Active", "সক্রিয়", "نشط")}
              </b>
              {!c.self &&
                (c.suspended ? (
                  <button disabled={busy} onClick={() => control(c, "restore")}>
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
                ))}
            </div>
          </article>
        ))
      )}
      <div className="actions">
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
      <p role="status">{message}</p>
    </section>
  );
}
