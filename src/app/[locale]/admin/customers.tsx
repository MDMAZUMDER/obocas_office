import { useState, useEffect } from "react";
import { useLocale } from "next-intl";
import { useCopy } from "../shop";
type Customer = {
  ref: string;
  name: string | null;
  created: number;
  gifts: number;
  tickets: number;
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
          "Find by name or ID",
          "নাম বা আইডি দিয়ে খুঁজুন",
          "البحث بالاسم أو المعرّف",
        )}
        <input
          type="search"
          value={query}
          maxLength={80}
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
            <div>
              {w("Joined", "নিবন্ধন", "التسجيل")} ·{" "}
              {new Date(c.created * 1000).toLocaleDateString(lang, {
                timeZone: "Asia/Dhaka",
              })}
            </div>
            <small>
              {w("Saved gifts", "সেভ করা গিফট", "الهدايا المحفوظة")} {c.gifts} ·{" "}
              {w("Tickets", "টিকিট", "التذاكر")} {c.tickets}
            </small>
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
    </section>
  );
}
