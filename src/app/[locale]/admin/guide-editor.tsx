import { useState } from "react";
import { useLocale } from "next-intl";
import { initialGuide, type Block, type Row } from "../guide";
import { useCopy, type Settings } from "../shop";
import { Drawing } from "../illustrations";
type Guides = Settings["guides"];
function move<T>(a: T[], i: number, d: number) {
  const next = a.slice();
  next.splice(i + d, 0, ...next.splice(i, 1));
  return next;
}
export default function GuideEditor({
  guides,
  change,
}: {
  guides: Guides;
  change: (g: Guides) => void;
}) {
  const w = useCopy(),
    [lang, setLang] = useState(useLocale());
  const blocks = guides[lang] ?? initialGuide(lang);
  const save = (next: Block[]) => change({ ...guides, [lang]: next });
  const names = {
    trust: w("Benefits", "সুবিধা", "المزايا"),
    how: w("How it works", "গিফট তৈরির ধাপ", "الخطوات"),
    reviews: w("Reviews & samples", "রিভিউ ও নমুনা", "الآراء والنماذج"),
    faq: w("FAQ", "প্রশ্নোত্তর", "الأسئلة"),
  };
  const arrows = (i: number, length: number, shift: (n: number) => void) => (
    <>
      {[-1, 1].map((d) => (
        <button
          className="plain"
          type="button"
          key={d}
          disabled={i + d < 0 || i + d >= length}
          aria-label={
            d < 0
              ? w("Move up", "উপরে নিন", "لأعلى")
              : w("Move down", "নিচে নিন", "لأسفل")
          }
          onClick={() => shift(d)}
        >
          {d < 0 ? "↑" : "↓"}
        </button>
      ))}
    </>
  );
  const reset = w(
    "Reset this language?",
    "এই ভাষার সব সেকশন আগের অবস্থায় ফেরাবেন?",
    "استعادة الأقسام الافتراضية لهذه اللغة؟",
  );
  return (
    <div className="guide-editor">
      <label>
        {w("Editing language", "যে ভাষায় সম্পাদনা করবেন", "لغة التحرير")}
        <select value={lang} onChange={(e) => setLang(e.target.value)}>
          <option value="bn">বাংলা</option>
          <option value="en">English</option>
          <option value="ar">العربية</option>
        </select>
      </label>
      {blocks.map((b, i) => {
        const patch = (v: Partial<Block>) =>
          save(blocks.map((x) => (x === b ? { ...b, ...v } : x)));
        const faq = b.kind === "faq",
          review = b.kind === "reviews",
          trust = b.kind === "trust";
        const field = (
          key: "label" | "title" | "liveTitle" | "liveLabel",
          name: string,
        ) => (
          <label>
            {name}
            <input
              dir="auto"
              maxLength={100}
              value={b[key]}
              onChange={(e) => patch({ [key]: e.target.value })}
            />
          </label>
        );
        return (
          <details key={lang + b.kind} data-kind={b.kind}>
            <summary>
              {names[b.kind]} ·{" "}
              {b.visible ? w("On", "চালু", "ظاهر") : w("Off", "বন্ধ", "مخفي")}
            </summary>
            <div className="ed-actions">
              <label>
                <input
                  type="checkbox"
                  checked={b.visible}
                  onChange={(e) => patch({ visible: e.target.checked })}
                />
                {w("Show section", "সেকশন দেখান", "عرض القسم")}
              </label>
              {arrows(i, 4, (d) => save(move(blocks, i, d)))}
            </div>
            {review && (
              <>
                <label>
                  {w("Display", "কী দেখাবেন", "العرض")}
                  <select
                    value={b.mode}
                    onChange={(e) =>
                      patch({ mode: e.target.value as Block["mode"] })
                    }
                  >
                    <option value="auto">
                      {w(
                        "Approved reviews or samples if empty",
                        "রিভিউ না থাকলে নমুনা",
                        "آراء أو نماذج عند غيابها",
                      )}
                    </option>
                    <option value="approved">
                      {w(
                        "Approved reviews only",
                        "শুধু অনুমোদিত রিভিউ",
                        "الآراء المعتمدة فقط",
                      )}
                    </option>
                    <option value="samples">
                      {w("Samples only", "শুধু নমুনা", "النماذج فقط")}
                    </option>
                  </select>
                </label>
                {field(
                  "liveLabel",
                  w("Review caption", "রিভিউ পরিচিতি", "وصف الآراء"),
                )}
                {field(
                  "liveTitle",
                  w("Review title", "রিভিউ শিরোনাম", "عنوان الآراء"),
                )}
                <label>
                  {w("Latest reviews", "সাম্প্রতিক রিভিউ সংখ্যা", "عدد الآراء")}
                  <select
                    value={b.limit}
                    onChange={(e) => patch({ limit: +e.target.value })}
                  >
                    {Array.from({ length: 12 }, (_, j) => (
                      <option key={j}>{j + 1}</option>
                    ))}
                  </select>
                </label>
              </>
            )}
            {!trust && (
              <>
                {field(
                  "label",
                  review
                    ? w("Sample caption", "নমুনার পরিচিতি", "وصف النماذج")
                    : w("Caption", "পরিচিতি", "وصف"),
                )}
                {field(
                  "title",
                  review
                    ? w("Sample title", "নমুনার শিরোনাম", "عنوان النماذج")
                    : w("Heading", "শিরোনাম", "العنوان"),
                )}
              </>
            )}
            {b.rows.map((r, j) => {
              const edit = (v: Partial<Row>) =>
                patch({
                  rows: b.rows.map((x) => (x === r ? { ...r, ...v } : x)),
                });
              return (
                <div className="ed-row" key={j}>
                  <div className="ed-actions">
                    <strong>{j + 1}</strong>
                    {arrows(j, b.rows.length, (d) =>
                      patch({ rows: move(b.rows, j, d) }),
                    )}
                    <button
                      type="button"
                      className="plain"
                      disabled={b.rows.length === 1}
                      onClick={() =>
                        patch({ rows: b.rows.filter((x) => x !== r) })
                      }
                    >
                      {w("Remove", "সরান", "حذف")}
                    </button>
                  </div>
                  {trust && (
                    <label>
                      {w("Icon", "আইকন", "الرمز")}
                      <input
                        maxLength={8}
                        dir="auto"
                        value={r.icon}
                        onChange={(e) => edit({ icon: e.target.value })}
                      />
                    </label>
                  )}
                  {b.kind === "how" && (
                    <div className="ed-actions">
                      <Drawing id={r.art} />
                      <label>
                        {w("Illustration", "ছবি", "الرسم")}
                        <select
                          value={r.art}
                          onChange={(e) => edit({ art: +e.target.value })}
                        >
                          {Array.from({ length: 20 }, (_, n) => (
                            <option key={n} value={n}>
                              {n + 1}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                  )}
                  <label>
                    {faq
                      ? w("Question", "প্রশ্ন", "السؤال")
                      : w("Title", "শিরোনাম", "العنوان")}
                    <input
                      required
                      dir="auto"
                      maxLength={trust ? 48 : 160}
                      value={r.title}
                      onChange={(e) => edit({ title: e.target.value })}
                    />
                  </label>
                  {!trust && (
                    <label>
                      {faq
                        ? w("Answer", "উত্তর", "الجواب")
                        : w("Text", "লেখা", "النص")}
                      <textarea
                        required
                        dir="auto"
                        maxLength={900}
                        value={r.body}
                        onChange={(e) => edit({ body: e.target.value })}
                      />
                    </label>
                  )}
                </div>
              );
            })}
            <button
              type="button"
              disabled={b.rows.length >= (faq ? 20 : trust ? 6 : 9)}
              onClick={() =>
                patch({
                  rows: [
                    ...b.rows,
                    { title: "", body: "", art: 0, icon: trust ? "♡" : "" },
                  ],
                })
              }
            >
              {w("Add item", "আরও যোগ করুন", "إضافة")}
            </button>
          </details>
        );
      })}
      <button
        type="button"
        className="plain"
        onClick={() => {
          if (confirm(reset)) {
            const next = { ...guides };
            delete next[lang];
            change(next);
          }
        }}
      >
        {w("Restore defaults", "এই ভাষার ডিফল্ট ফেরান", "استعادة الإعدادات")}
      </button>
    </div>
  );
}
