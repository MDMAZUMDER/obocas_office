import { useState, type ReactNode } from "react";
import { Opening, useSample } from "../opening";
import { Drawing } from "../illustrations";
import { useShop, useCopy, paperStyle, type Look } from "../shop";
async function encode(file: File) {
  if (
    file.size > 10000000 ||
    !["image/jpeg", "image/png", "image/webp"].includes(file.type)
  )
    throw Error();
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas"),
      ctx = canvas.getContext("2d")!;
    for (const max of [640, 480, 360, 240, 160]) {
      const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const image = canvas.toDataURL("image/jpeg", 0.8);
      if (image.length <= 32000) return image;
    }
    throw Error();
  } finally {
    bitmap.close();
  }
}
export default function Editor({
  id,
  title,
  titles,
  change,
  children,
}: {
  id: number;
  title: string;
  titles: string[];
  change: (d?: Look) => void;
  children: ReactNode;
}) {
  const d = useShop().designs[id] || {},
    w = useCopy(),
    sample = useSample();
  const [opened, show] = useState(false),
    [error, fail] = useState(false),
    [busy, wait] = useState(false);
  function patch(p: Look) {
    change({ ...d, ...p });
    show(false);
  }
  return (
    <div className="look-editor">
      <aside>
        <strong>{w("Live preview", "লাইভ প্রিভিউ", "معاينة مباشرة")}</strong>
        <div className={"look-phone art theme" + id} style={paperStyle(d)}>
          {opened ? (
            <div>
              <Drawing id={id} />
              <h3 style={{ color: d.ink }}>{title}</h3>
              <p style={{ color: d.ink }}>{sample(id)}</p>
            </div>
          ) : (
            <Opening
              key={String(d.animation) + ":" + d.art + ":" + !!d.image}
              id={id}
              onReveal={() => show(true)}
            />
          )}
        </div>
        <button type="button" className="plain" onClick={() => show(!opened)}>
          {opened
            ? w("Replay", "আবার খুলুন", "إعادة")
            : w("See card", "কার্ড দেখুন", "عرض البطاقة")}
        </button>
      </aside>
      <div className="look-fields">
        <label>
          {w("Picture", "ছবি", "الصورة")}
          <input
            type="file"
            disabled={busy}
            accept="image/jpeg,image/png,image/webp"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              e.target.value = "";
              fail(false);
              wait(true);
              try {
                patch({ image: await encode(file) });
              } catch {
                fail(true);
              } finally {
                wait(false);
              }
            }}
          />
        </label>
        {error && (
          <small role="alert">
            {w(
              "Choose a JPG, PNG or WebP under 10 MB",
              "১০ এমবির কম JPG, PNG বা WebP দিন",
              "اختر صورة أصغر من 10 ميغابايت",
            )}
          </small>
        )}
        {d.image && (
          <button
            type="button"
            className="plain"
            onClick={() => patch({ image: undefined })}
          >
            {w("Remove photo", "ছবি সরান", "إزالة الصورة")}
          </button>
        )}
        {(["art", "animation"] as const).map((k) => (
          <label key={k}>
            {k === "art"
              ? w("Card illustration", "কার্ডের ছবি", "الرسم")
              : w("Opening animation", "খোলার অ্যানিমেশন", "حركة الفتح")}
            <select
              name={k}
              disabled={k === "art" && !!d.image}
              value={d[k] ?? id}
              onChange={(e) => patch({ [k]: Number(e.target.value) })}
            >
              {titles.map((t, i) => (
                <option key={i} value={i}>
                  {i + 1}. {t}
                </option>
              ))}
            </select>
          </label>
        ))}
        <label>
          {w("Motion", "ছবির নড়াচড়া", "الحركة")}
          <select
            name="motion"
            value={d.motion ?? ""}
            onChange={(e) =>
              patch({ motion: (e.target.value as Look["motion"]) || undefined })
            }
          >
            {["", "float", "pulse", "swing", "still"].map((m, i) => (
              <option key={m} value={m}>
                {
                  w(
                    "Original|Float|Pulse|Swing|Still",
                    "আগের মতো|ভাসা|স্পন্দন|দোলা|স্থির",
                    "الأصل|طفو|نبض|تأرجح|ثابت",
                  ).split("|")[i]
                }
              </option>
            ))}
          </select>
        </label>
        {(["color", "ink"] as const).map((k) => (
          <label key={k}>
            {k === "color"
              ? w("Background", "পটভূমি", "الخلفية")
              : w("Text color", "লেখার রং", "لون النص")}
            <input
              type="color"
              name={k}
              value={d[k] ?? (k === "color" ? "#ffe1ed" : "#482442")}
              onChange={(e) => change({ ...d, [k]: e.target.value })}
            />
          </label>
        ))}
        <label>
          {w("Opening text", "শুরুর লেখা", "المقدمة")}
          <input
            name="originalIntro"
            maxLength={90}
            value={d.intro ?? ""}
            onChange={(e) => patch({ intro: e.target.value })}
          />
        </label>
        <label>
          {w("Sample letter", "নমুনা চিঠি", "الرسالة")}
          <textarea
            maxLength={240}
            value={d.note ?? ""}
            placeholder={sample(id)}
            onChange={(e) => {
              change({ ...d, note: e.target.value });
              show(true);
            }}
          />
        </label>
        <button
          type="button"
          className="plain"
          onClick={() => {
            change();
            show(false);
          }}
        >
          {w("Restore original design", "মূল ডিজাইন ফেরান", "استعادة التصميم")}
        </button>
        {children}
      </div>
    </div>
  );
}
