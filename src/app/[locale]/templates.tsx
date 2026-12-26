import { useEffect, useState, useRef } from "react";
import { type Template, useCopy, useShop } from "./shop";
import { Film, Cover } from "./cinema";
import { Opening } from "./opening";
import { Drawing } from "./illustrations";

function Sample({ item }: { item: Template }) {
  return (
    <Film
      title={item.title}
      card={{
        theme: item.theme,
        edition: 2,
        from: "Obocas",
        to: "",
        note: item.note,
        design: item,
      }}
    />
  );
}
export function TemplateShelf({
  items,
  select,
}: {
  items: Template[];
  select: (theme: number, t: Template) => void;
}) {
  const w = useCopy(),
    [demo, show] = useState("");
  const { payment } = useShop();
  if (!items.length) return null;
  return (
    <section className="pattern-shelf">
      <h3>{w("Special editions", "বিশেষ টেমপ্লেট", "تصاميم خاصة")}</h3>
      <div>
        {items.map((t) => (
          <div key={t.id} className="pattern-card">
            {demo === t.id ? (
              <Sample item={t} />
            ) : (
              <div
                style={{
                  background: "linear-gradient(145deg," + t.color + "44,#fff)",
                }}
              >
                {t.html && !t.html.startsWith("zip:") ? (
                  <div className="zip-cover" inert>
                    <Sample item={t} />
                  </div>
                ) : (
                  <Cover id={t.theme} />
                )}
                <strong dir="auto">{t.title}</strong>
              </div>
            )}
            {payment.enabled && (
              <b>৳{payment.prices?.[t.id] ?? payment.price}</b>
            )}
            <div className="pattern-actions">
              <button
                className="plain"
                onClick={() => show(demo === t.id ? "" : t.id)}
              >
                {demo === t.id
                  ? w("Close", "বন্ধ", "إغلاق")
                  : w("Preview", "দেখুন", "معاينة")}
              </button>
              <button onClick={() => select(t.theme, t)}>
                {w("Personalize", "সাজান", "تخصيص")}
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
export function TemplateBuilder({
  upload,
  storeZip,
  uploadOnly = false,
  dirty,
  initialId = "",
  items,
  hidden,
  titles,
  change,
}: {
  items: Template[];
  uploadOnly?: boolean;
  storeZip?: (file: File) => Promise<string>;
  upload?: (items: Template[]) => Promise<void>;
  dirty?: boolean;
  initialId?: string;
  hidden: number[];
  titles: string[];
  change: (items: Template[]) => void;
}) {
  const w = useCopy(),
    [id, pick] = useState(initialId);
  const [loading, setLoading] = useState(false),
    [invalid, warn] = useState("");
  const item = items.find((t) => t.id === id) ?? items[0];
  function add(source?: Template) {
    const next: Template = {
      theme: titles.findIndex((_, i) => !hidden.includes(i)),
      intro: "",
      note: "",
      color: "#ef719d",
      ...source,
      title: source
        ? source.title.slice(0, 50) + " (2)"
        : w("New template", "নতুন টেমপ্লেট", "تصميم جديد"),
      id: "t" + crypto.randomUUID().replaceAll("-", "").slice(0, 16),
      live: false,
    };
    change([next, ...items]);
    pick(next.id);
  }
  const [over, highlight] = useState(false);
  const zone = useRef<HTMLDivElement>(null);
  const [selected, selectFile] = useState<File>();
  const [result, report] = useState("");
  useEffect(() => {
    if (!upload) return;
    function drag(e: DragEvent) {
      if (
        !e.dataTransfer ||
        (!e.dataTransfer.types.includes("Files") &&
          !Array.from(e.dataTransfer.items ?? []).some(
            (i) => i.kind === "file",
          ))
      )
        return;
      e.preventDefault();
      e.dataTransfer.dropEffect = "copy";
      highlight(true);
    }
    function leave(e: DragEvent) {
      if (!e.relatedTarget) highlight(false);
    }
    function drop(e: DragEvent) {
      highlight(false);
      const data = e.dataTransfer;
      if (
        !data ||
        (!data.files.length &&
          !data.types?.includes("Files") &&
          !Array.from(data.items ?? []).some((i) => i.kind === "file"))
      )
        return;
      e.preventDefault();
      e.stopPropagation();
      zone.current?.scrollIntoView({ block: "center" });
      const files = data.files.length
        ? Array.from(data.files)
        : Array.from(data.items ?? [])
            .filter((i) => i.kind === "file")
            .map((i) => i.getAsFile());
      void publish(files.length === 1 ? (files[0] ?? undefined) : undefined);
    }
    window.addEventListener("dragenter", drag, true);
    window.addEventListener("dragover", drag, true);
    window.addEventListener("dragleave", leave, true);
    window.addEventListener("drop", drop, true);
    return () => {
      window.removeEventListener("dragenter", drag, true);
      window.removeEventListener("dragover", drag, true);
      window.removeEventListener("dragleave", leave, true);
      window.removeEventListener("drop", drop, true);
    };
  });
  async function publish(file?: File) {
    if (!upload || !storeZip || loading) return;
    selectFile(file);
    report("");
    if (dirty)
      return warn(
        w(
          "Save edits before uploading.",
          "আগের পরিবর্তন সেভ করে আবার ZIP দিন।",
          "احفظ التعديلات أولاً",
        ),
      );
    if (items.length >= 32)
      return warn(
        w(
          "32 templates already saved.",
          "৩২টি টেমপ্লেট পূর্ণ হয়েছে।",
          "تم بلوغ حد 32 تصميماً",
        ),
      );
    if (!file || !/\.zip$/i.test(file.name))
      return warn(
        w(
          "Drop one ZIP file.",
          "একবারে একটি ZIP ফাইল দিন।",
          "اختر ملف ZIP واحداً",
        ),
      );
    if (file.size > 8388608)
      return warn(
        w(
          "ZIP exceeds 8 MB.",
          "ZIP ফাইল ৮ এমবির বেশি।",
          "حجم الملف أكبر من 8 MB",
        ),
      );
    setLoading(true);
    warn("");
    let error = w(
      "Check ZIP and local assets.",
      "ZIP ও ভেতরের ফাইলগুলো পরীক্ষা করুন।",
      "تحقق من ملف ZIP",
    );
    try {
      const next = await (
        await import("@/lib/templateZip")
      ).unpack(file, hidden, async (f) => {
        error = w(
          "Upload failed. Check your login and connection.",
          "আপলোড হয়নি। লগইন ও ইন্টারনেট সংযোগ পরীক্ষা করুন।",
          "تعذر الرفع، تحقق من الاتصال",
        );
        return storeZip(f);
      });
      error = w(
        "Couldn't save. Check admin status.",
        "প্রকাশ হয়নি। অ্যাডমিনের সেভ বার্তা দেখুন।",
        "تعذر الحفظ",
      );
      if (
        new TextEncoder().encode(JSON.stringify([next, ...items])).length >
          1100000 &&
        !next.html?.startsWith("zip:")
      )
        next.html = "zip:" + (await storeZip(file));
      await upload([next, ...items]);
      pick(next.id);
      report(w("Published", "প্রকাশিত হয়েছে", "تم النشر") + " · " + next.title);
    } catch (e) {
      const code = e instanceof Error ? e.message : "";
      warn(
        code === "index"
          ? w(
              "Include one index.html.",
              "ZIP-এ একটি index.html রাখুন।",
              "أضف ملف index.html واحداً",
            )
          : code.startsWith("asset:")
            ? w(
                "Missing or external file",
                "ফাইল নেই বা বাইরের লিংক",
                "ملف مفقود أو خارجي",
              ) +
              " · " +
              code.slice(6, 106)
            : code === "size"
              ? w(
                  "Extracted limit is 20 MB.",
                  "খোলার পর সর্বোচ্চ ২০ এমবি।",
                  "الحد بعد الفك 20 MB",
                )
              : error,
      );
    } finally {
      setLoading(false);
    }
  }
  function patch(data: Partial<Template>) {
    change(items.map((t) => (t === item ? { ...t, ...data } : t)));
  }
  return (
    <div className="pattern-editor">
      {!uploadOnly && (
        <div className="pattern-actions">
          <strong>
            {w("My templates", "আমার টেমপ্লেট", "تصاميمي")} · {items.length}/32
          </strong>
          <button
            type="button"
            disabled={items.length >= 32}
            onClick={() => add()}
          >
            ＋ {w("New template", "নতুন টেমপ্লেট", "تصميم جديد")}
          </button>
        </div>
      )}
      {upload && (
        <div ref={zone} className="zip-import">
          {over && (
            <div className="zip-overlay">
              {w(
                "Drop one ZIP to publish",
                "প্রকাশ করতে একটি ZIP এখানে ছাড়ুন",
                "أفلت ملف ZIP للنشر",
              )}
            </div>
          )}
          {result && <strong aria-live="polite">{result}</strong>}
          <strong>
            {w("Upload and publish ZIP", "ZIP আপলোড ও প্রকাশ", "رفع ونشر ZIP")}
          </strong>
          <small>
            {w(
              "Drop one trusted ZIP here or choose a file to publish. Include index.html and local CSS, JS and assets. 8 MB ZIP, 20 MB extracted.",
              "প্রকাশ করতে বিশ্বস্ত ZIP এখানে ছেড়ে দিন বা বেছে নিন। index.html সহ CSS, JavaScript ও ছবি ZIP-এ রাখুন। সর্বোচ্চ ৮ এমবি, খোলার পর ২০ এমবি।",
              "اسحب ZIP موثوقاً هنا للنشر أو اختر ملفاً مع index.html و CSS و JS محلية. 8 MB و20 MB بعد الفك.",
            )}
          </small>
          <button
            type="button"
            className="plain"
            onClick={async () => (await import("@/lib/templateZip")).example()}
          >
            {w("Download example ZIP", "নমুনা ZIP ডাউনলোড", "تنزيل نموذج ZIP")}
          </button>
          <small dir="ltr">
            {
              '{{to}} · {{from}} · {{note}} · {{date}} · {{title}} · {{intro}} · <img src="{{photo1}}">'
            }
          </small>
          {dirty && (
            <small>
              {w(
                "Save your edits first.",
                "আগের পরিবর্তনগুলো আগে সংরক্ষণ করুন।",
                "احفظ التعديلات أولاً.",
              )}
            </small>
          )}
          <label className="zip-picker">
            {w("Choose ZIP file", "ZIP ফাইল বেছে নিন", "اختر ملف ZIP")}
            <input
              type="file"
              name="templateZip"
              aria-label="ZIP"
              disabled={loading}
              onChange={(e) => {
                const file = e.currentTarget.files?.[0];
                if (file) void publish(file);
              }}
              onClick={(e) => {
                e.currentTarget.value = "";
              }}
            />
          </label>
          {selected && (
            <span className="zip-selected" dir="auto">
              {selected.name} · {Math.ceil(selected.size / 1024)} KB
            </span>
          )}
          {selected &&
            invalid &&
            !loading &&
            !dirty &&
            /\.zip$/i.test(selected.name) &&
            selected.size <= 8388608 && (
              <button
                type="button"
                className="plain"
                onClick={() => publish(selected)}
              >
                {w("Retry upload", "আবার আপলোড করুন", "أعد الرفع")}
              </button>
            )}
          {loading && (
            <small>
              {w("Checking ZIP…", "ZIP যাচাই হচ্ছে…", "جارٍ التحقق…")}
            </small>
          )}
          {invalid && <p role="alert">{invalid}</p>}
        </div>
      )}
      {uploadOnly ? null : !item ? (
        <p>
          {w(
            "Start with an animation, then choose a color and write your own greeting.",
            "একটি অ্যানিমেশন বেছে নিয়ে রং, শুভেচ্ছা ও চিঠি দিয়ে সাজান।",
            "اختر حركة ولوناً واكتب تهنئتك.",
          )}
        </p>
      ) : (
        <>
          <select
            aria-label={w("Select template", "টেমপ্লেট বাছুন", "اختر تصميماً")}
            value={item.id}
            onChange={(e) => pick(e.target.value)}
          >
            {items.map((t, i) => (
              <option key={t.id} value={t.id}>
                {i + 1}. {t.title} ·{" "}
                {t.live && !hidden.includes(t.theme)
                  ? w("Public", "প্রকাশ্য", "عام")
                  : w("Private", "ব্যক্তিগত", "خاص")}
              </option>
            ))}
          </select>
          <div className="pattern-work">
            <div>
              <label>
                {w("Gift title", "গিফটের শিরোনাম", "عنوان الهدية")}
                <input
                  name="templateTitle"
                  dir="auto"
                  required
                  maxLength={60}
                  value={item.title}
                  onChange={(e) => patch({ title: e.target.value })}
                />
              </label>
              <label>
                {item.html
                  ? w("Category theme", "ক্যাটাগরির থিম", "الفئة")
                  : w("Opening animation", "খোলার অ্যানিমেশন", "حركة الفتح")}
                <select
                  name="animation"
                  value={item.theme}
                  onChange={(e) => patch({ theme: Number(e.target.value) })}
                >
                  {titles.map((title, i) => (
                    <option key={i} disabled={hidden.includes(i)} value={i}>
                      {title}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                {w("Opening greeting", "খোলার বার্তা", "تحية الافتتاح")}
                <input
                  dir="auto"
                  name="intro"
                  maxLength={90}
                  value={item.intro}
                  onChange={(e) => patch({ intro: e.target.value })}
                />
              </label>
              <label>
                {w("Sample letter", "নমুনা চিঠি", "نموذج الرسالة")}
                <textarea
                  dir="auto"
                  maxLength={600}
                  value={item.note}
                  onChange={(e) => patch({ note: e.target.value })}
                />
              </label>
              <label>
                {w("Background tint", "পটভূমির রং", "لون الخلفية")}
                <input
                  type="color"
                  value={item.color}
                  onChange={(e) => patch({ color: e.target.value })}
                />
              </label>
            </div>
            <div>
              <strong>
                {w("Try the opening", "গিফট খুলে দেখুন", "جرّب الفتح")}
              </strong>
              <Sample key={item.id + item.theme} item={item} />
            </div>
          </div>
          {hidden.includes(item.theme) ? (
            <p>
              {w(
                "Hidden theme. Choose another animation.",
                "থিমটি লুকানো আছে। অন্য অ্যানিমেশন বাছুন।",
                "القالب مخفي. اختر حركة أخرى.",
              )}
            </p>
          ) : (
            <label className="pattern-live">
              <input
                type="checkbox"
                checked={item.live}
                onChange={(e) => patch({ live: e.target.checked })}
              />
              {w(
                "Show in collection after saving",
                "সংরক্ষণের পর সংগ্রহে দেখান",
                "عرض في المجموعة بعد الحفظ",
              )}
            </label>
          )}
          <div className="pattern-actions">
            <button
              type="button"
              className="plain"
              disabled={items.length >= 32}
              onClick={() => add(item)}
            >
              {w("Duplicate", "কপি তৈরি", "نسخ")}
            </button>
            <button
              type="button"
              className="plain"
              onClick={() => {
                if (
                  confirm(
                    w(
                      "Remove this template?",
                      "টেমপ্লেটটি সরাবেন?",
                      "حذف التصميم؟",
                    ),
                  )
                )
                  change(items.filter((t) => t !== item));
              }}
            >
              {w("Remove", "মুছে দিন", "حذف")}
            </button>
          </div>
          {!items.every((t) => t.title.trim()) && (
            <p role="alert">
              {w(
                "Give every template a title.",
                "সব টেমপ্লেটের শিরোনাম দিন।",
                "ضع عنواناً لكل تصميم.",
              )}
            </p>
          )}
        </>
      )}
    </div>
  );
}
