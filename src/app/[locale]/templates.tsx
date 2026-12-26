import { useState } from "react";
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
  dirty,
  initialId = "",
  items,
  hidden,
  titles,
  change,
}: {
  items: Template[];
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
    [invalid, warn] = useState(false);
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
  async function publish(file?: File) {
    if (!upload || !storeZip || dirty || loading || items.length >= 32) return;
    if (!file || !/\.zip$/i.test(file.name)) return warn(true);
    setLoading(true);
    warn(false);
    try {
      const next = await (
        await import("@/lib/templateZip")
      ).unpack(file, hidden, storeZip);
      if (
        new TextEncoder().encode(JSON.stringify([next, ...items])).length >
        1100000
      )
        throw Error();
      await upload([next, ...items]);
      pick(next.id);
    } catch {
      warn(true);
    } finally {
      setLoading(false);
    }
  }
  function patch(data: Partial<Template>) {
    change(items.map((t) => (t === item ? { ...t, ...data } : t)));
  }
  return (
    <div className="pattern-editor">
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
      {upload && (
        <div
          className={"zip-import" + (over ? " dragging" : "")}
          onDragOver={(e) => {
            e.preventDefault();
            highlight(true);
          }}
          onDragLeave={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node))
              highlight(false);
          }}
          onDrop={(e) => {
            e.preventDefault();
            highlight(false);
            const files = e.dataTransfer.files;
            void publish(files.length === 1 ? files[0] : undefined);
          }}
        >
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
          <input
            type="file"
            name="templateZip"
            aria-label="ZIP"
            accept=".zip,application/zip"
            disabled={dirty || loading || items.length >= 32}
            onChange={async (e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              await publish(file);
            }}
          />
          {loading && (
            <small>
              {w("Checking ZIP…", "ZIP যাচাই হচ্ছে…", "جارٍ التحقق…")}
            </small>
          )}
          {invalid && (
            <p role="alert">
              {w(
                "Check the ZIP format, local files and size. See the example.",
                "ZIP-এর ফরম্যাট, ফাইল ও আকার পরীক্ষা করুন। নমুনা দেখুন।",
                "تحقق من الملفات وحجم ZIP.",
              )}
            </p>
          )}
        </div>
      )}
      {!item ? (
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
