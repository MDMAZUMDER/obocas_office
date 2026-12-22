import { useEffect, useState } from "react";
import { useLocale } from "next-intl";
import { useCopy } from "../shop";
type Daily = {
  day: number;
  accounts: number;
  saved: number;
  reviews: number;
  stars: number;
  approved: number;
};
export default function Business({
  secret,
  revision,
  tabs,
  select,
}: {
  secret: string;
  revision: number;
  tabs: string[];
  select: (tab: number) => void;
}) {
  const w = useCopy(),
    lang = useLocale();
  const [days, period] = useState(30),
    [rows, set] = useState<Daily[] | null>(null),
    [error, fail] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    set(null);
    fail(false);
    async function load() {
      try {
        const r = await fetch("/api/shop", {
          method: "POST",
          headers: { "Content-Type": "application/json", "X-Obocas": secret },
          body: JSON.stringify({ action: "report", days }),
          signal: controller.signal,
        });
        if (!r.ok) throw Error();
        const result: { today: number; rows: Daily[] } = await r.json();
        if (!controller.signal.aborted)
          set(
            Array.from({ length: days }, (_, i) => {
              const day = result.today - days + 1 + i;
              return (
                result.rows.find((r) => r.day === day) ?? {
                  day,
                  accounts: 0,
                  saved: 0,
                  reviews: 0,
                  stars: 0,
                  approved: 0,
                }
              );
            }),
          );
      } catch {
        if (!controller.signal.aborted) fail(true);
      }
    }
    load();
    return () => controller.abort();
  }, [secret, revision, days]);
  const series = ["accounts", "saved", "reviews"] as const;
  const labels = [
    w("New accounts", "নতুন অ্যাকাউন্ট", "حسابات جديدة"),
    w("Saved gifts", "সেভ করা গিফট", "هدايا محفوظة"),
    w("Reviews", "রিভিউ", "التقييمات"),
    w("Approved", "অনুমোদিত", "معتمدة"),
    w("Avg. rating", "গড় রেটিং", "متوسط التقييم"),
  ];
  const sum = (k: Exclude<keyof Daily, "day">) =>
    rows?.reduce((n, r) => n + r[k], 0) ?? 0;
  const fmt = (n: number) =>
    n.toLocaleString(lang, { maximumFractionDigits: 1 });
  const date = (day: number) =>
    new Date(day * 86400000).toISOString().slice(0, 10);
  const peak = Math.max(
    1,
    ...(rows ?? []).flatMap((r) => series.map((k) => r[k])),
  );
  function download() {
    if (!rows) return;
    const body = [
      "date_dhaka,new_accounts,saved_gifts,reviews,approved,star_total",
      ...rows.map((r) =>
        [date(r.day), r.accounts, r.saved, r.reviews, r.approved, r.stars].join(
          ",",
        ),
      ),
    ].join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([body], { type: "text/csv;charset=utf-8" }),
    );
    a.download =
      "obocas-" +
      date(rows[0].day) +
      "-" +
      date(rows[rows.length - 1].day) +
      ".csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }
  return (
    <>
      <section className="sheet business-report">
        <div className="report-head">
          <h2>{w("Activity report", "ব্যবসার প্রতিবেদন", "تقرير النشاط")}</h2>
          <select
            aria-label={w("Period", "সময়সীমা", "المدة")}
            value={days}
            onChange={(e) => period(Number(e.target.value))}
          >
            {[7, 30, 90].map((n) => (
              <option key={n} value={n}>
                {w(
                  "Last " + n + " days",
                  "গত " + fmt(n) + " দিন",
                  "آخر " + fmt(n) + " يوماً",
                )}
              </option>
            ))}
          </select>
          <button disabled={!rows} onClick={download}>
            ↓ CSV
          </button>
        </div>
        {error ? (
          <p role="alert">
            {w(
              "Report unavailable. Refresh to retry.",
              "রিপোর্ট পাওয়া যায়নি। রিফ্রেশ করুন।",
              "تعذر تحميل التقرير. حدّث الصفحة.",
            )}
          </p>
        ) : !rows ? (
          <p>…</p>
        ) : (
          <>
            <div className="report-stats">
              {[
                ...series.map(sum),
                sum("approved"),
                sum("reviews") ? sum("stars") / sum("reviews") : null,
              ].map((n, i) => (
                <div key={i}>
                  {labels[i]}
                  <strong>
                    {n === null ? "—" : fmt(n) + (i === 4 ? " ★" : "")}
                  </strong>
                </div>
              ))}
            </div>
            <div aria-hidden="true">
              <div className="report-bars" dir="ltr">
                {rows.map((r) => (
                  <div
                    key={r.day}
                    title={
                      date(r.day) +
                      " · " +
                      series
                        .map((k, i) => labels[i] + " " + fmt(r[k]))
                        .join(" · ")
                    }
                  >
                    {series.map((k) => (
                      <i
                        key={k}
                        style={{ height: (r[k] / peak) * 100 + "%" }}
                      />
                    ))}
                  </div>
                ))}
              </div>
              <div className="report-dates" dir="ltr">
                <span>{date(rows[0].day)}</span>
                <span>{date(rows[days - 1].day)}</span>
              </div>
            </div>
            <details>
              <summary>
                {w(
                  "Daily breakdown · Dhaka",
                  "দৈনিক হিসাব · ঢাকা সময়",
                  "التفاصيل اليومية · دكا",
                )}
              </summary>
              <div className="report-table">
                <table>
                  <thead>
                    <tr>
                      <th>{w("Date", "তারিখ", "التاريخ")}</th>
                      {labels.map((l) => (
                        <th key={l}>{l}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows
                      .slice()
                      .reverse()
                      .map((r) => (
                        <tr key={r.day}>
                          <td dir="ltr">{date(r.day)}</td>
                          {series.map((k) => (
                            <td key={k}>{fmt(r[k])}</td>
                          ))}
                          <td>{fmt(r.approved)}</td>
                          <td>{r.reviews ? fmt(r.stars / r.reviews) : "—"}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </details>
            <small>
              {w(
                "Counts retained records only. Gifts are free. No payment data is collected.",
                "শুধু সংরক্ষিত রেকর্ডের হিসাব। গিফট ফ্রি, পেমেন্টের তথ্য সংগ্রহ করা হয় না।",
                "تشمل الأرقام السجلات المحفوظة فقط. الهدايا مجانية ولا نجمع بيانات الدفع.",
              )}
            </small>
          </>
        )}
      </section>
      <div className="business-shortcuts">
        {[6, 1, 3, 5, 0, 4].map((i) => (
          <button className="plain" key={i} onClick={() => select(i)}>
            {tabs[i]} ↗
          </button>
        ))}
      </div>
    </>
  );
}
