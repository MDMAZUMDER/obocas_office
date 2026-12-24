import { useLocale } from "next-intl";
import { useState } from "react";
import { encode } from "./design";
import { useCopy, type Settings } from "../shop";

export default function HeroEditor({
  config,
  edit,
  wait,
}: {
  config: Settings;
  wait: (pending:boolean)=>void;
  edit: (v: Partial<Settings>) => void;
}) {
  const w = useCopy(),
    locale = useLocale();
  const [theme, pick] = useState(config.homeTheme),
    [lang, language] = useState(locale),
    [error, fail] = useState(false);
  const data = config.heroes[theme] || {};
  function patch(key: string, value: string) {
    const changed = { ...data };
    if (value) changed[key] = value;
    else delete changed[key];
    edit({ heroes: { ...config.heroes, [theme]: changed } });
  }
  function field(key: string, label: string, max = 32) {
    const name = lang + "-" + key;
    return (
      <label key={name}>
        {label}
        <input
          name={"hero-" + key}
          dir="auto"
          maxLength={max}
          value={data[name] || ""}
          onChange={(e) => patch(name, e.target.value)}
        />
      </label>
    );
  }
  function photo(key: string, label: string) {
    return (
      <div className="hero-upload">
        <label>
          {label}
          <input
            type="file"
            name={"hero-" + key}
            accept="image/jpeg,image/png,image/webp"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (!file) return;
              wait(true);
              fail(false);
              try {
                patch(key, await encode(file));
              } catch {
                fail(true);
              } finally {
                wait(false);
              }
            }}
          />
        </label>
        {data[key] && (
          <>
            <img
              width="86"
              height="70"
              style={{ objectFit: "contain" }}
              src={data[key]}
              alt={label}
            />
            <button
              type="button"
              className="plain"
              onClick={() => patch(key, "")}
            >
              {w("Remove image", "ছবি সরান", "إزالة الصورة")}
            </button>
          </>
        )}
      </div>
    );
  }
  return (
    <details className="hero-edit">
      <summary>
        {w("Edit hero section", "হিরো সেকশন এডিট করুন", "تحرير واجهة الصفحة")}
      </summary>
      <fieldset>
        <label>
          {w("Design to edit", "যে ডিজাইনটি এডিট করবেন", "التصميم للتعديل")}
          <select
            name="edit-hero"
            value={theme}
            onChange={(e) =>
              pick(e.target.value === "ribbon" ? "ribbon" : "classic")
            }
          >
            <option value="classic">
              {w("Classic pink", "আগের গোলাপি", "الوردي الكلاسيكي")}
            </option>
            <option value="ribbon">{w("Ribbon", "নতুন রিবন", "الشريط")}</option>
          </select>
        </label>
        <small>
          {w(
            "Editing does not switch your live design. Empty fields use the original text. Images and actions apply to all languages.",
            "এডিট করলে লাইভ ডিজাইন বদলাবে না। ঘর ফাঁকা রাখলে মূল লেখা দেখাবে। ছবি ও বোতামের কাজ সব ভাষায় একই থাকবে।",
            "التعديل لا يبدّل التصميم المنشور. الحقول الفارغة تعرض النص الأصلي. الصور والإجراءات مشتركة بين اللغات.",
          )}
        </small>
        <label>
          {w("Text language", "লেখার ভাষা", "لغة النص")}
          <select value={lang} onChange={(e) => language(e.target.value)}>
            <option value="bn">বাংলা</option>
            <option value="en">English</option>
            <option value="ar">العربية</option>
          </select>
        </label>
        {field("tag", w("Badge", "উপরের ছোট লেখা", "الشارة"), 50)}
        {field("title", w("Headline", "শিরোনাম", "العنوان"), 52)}
        {field("accent", w("Highlighted text", "রঙিন লেখা", "النص المميز"), 38)}
        {field("description", w("Description", "বিবরণ", "الوصف"), 180)}
        {field("cta", w("Main button", "প্রধান বোতাম", "الزر الرئيسي"))}
        <label>
          {w("Main button action", "প্রধান বোতামের কাজ", "إجراء الزر الرئيسي")}
          <select
            name="hero-action"
            value={data.action || "create"}
            onChange={(e) => patch("action", e.target.value)}
          >
            <option value="create">
              {w("Create gift", "গিফট তৈরি", "إنشاء هدية")}
            </option>
            <option value="collection">
              {w("Browse collection", "থিমের সংগ্রহ", "عرض القوالب")}
            </option>
            <option value="support">{w("Support", "সাপোর্ট", "الدعم")}</option>
          </select>
        </label>
        <details>
          <summary>{w("Feature labels", "সুবিধার তালিকা", "المميزات")}</summary>
          {[0, 1, 2, 3].map((i) =>
            field("feature" + i, w("Feature", "সুবিধা", "ميزة") + " " + (i + 1)),
          )}
        </details>
        {photo(
          "mini",
          w("Small card image", "ছোট কার্ডের ছবি", "صورة البطاقة الصغيرة"),
        )}
        {field(
          "brand",
          w("Preview header", "কার্ডের উপরের লেখা", "عنوان المعاينة"),
          40,
        )}
        {[0, 1, 2].map((i) => (
          <details key={i}>
            <summary>
              {w("Preview step", "প্রিভিউ ধাপ", "مرحلة المعاينة")} {i + 1}
            </summary>
            {photo("image" + i, w("Card image", "কার্ডের ছবি", "صورة البطاقة"))}
            {field("intro" + i, w("Greeting", "সম্বোধন", "التحية"), 50)}
            {field("message" + i, w("Message", "বার্তা", "الرسالة"), 90)}
            {field(
              "next" + i,
              w("First button", "প্রথম বোতাম", "الزر الأول"),
              20,
            )}
            {field(
              "back" + i,
              w("Second button", "দ্বিতীয় বোতাম", "الزر الثاني"),
              20,
            )}
          </details>
        ))}
        {error && (
          <p role="alert">
            {w(
              "Choose a JPG, PNG or WebP up to 10 MB",
              "১০ এমবির মধ্যে JPG, PNG বা WebP দিন",
              "اختر صورة حتى 10 ميجابايت",
            )}
          </p>
        )}
        <a href={`/${lang}/?theme=${theme}`} target="_blank" rel="noopener">
          {w(
            "View published version",
            "প্রকাশিত ডিজাইন দেখুন",
            "عرض التصميم المنشور",
          )}{" "}
          ↗
        </a>
      </fieldset>
    </details>
  );
}
