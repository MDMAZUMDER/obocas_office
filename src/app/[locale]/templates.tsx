import { editableSections } from "@/lib/templateSchema.mjs";
import {useLocale} from "next-intl";
import {ask} from "./ask";
import { useEffect, useState, useRef } from "react";
import { type Template, useCopy, useShop } from "./shop";
import { CatalogCard, TemplatePreview, usePackage, slugOf } from "./template-system";

function Sample({ item }: { item: Template }) {
  const pkg=usePackage(item);
  return pkg?.html ? <TemplatePreview template={pkg}/> : <p>{item.title}</p>;
}
export function TemplateShelf({items}:{items:Template[];select?:(theme:number,t:Template)=>void}){
  if(!items.length)return null;
  return <section className="pattern-shelf tpl-catalog">
    <div>{items.map(t=><CatalogCard key={t.id} template={t}/>)}</div>
  </section>;
}
export function TemplateBuilder({
  upload,
  storeZip,
  prices, setPrice,
  uploadOnly = false,
  dirty,
  initialId = "",
  items,
  hidden,
  titles,
  change,
}: {
  items: Template[];
  prices?:Record<string,number>;
  setPrice?:(id:string,value:number)=>void;
  uploadOnly?: boolean;
  storeZip?: (file: File) => Promise<string>;
  upload?: (items: Template[]) => Promise<void>;
  dirty?: boolean;
  initialId?: string;
  hidden: number[];
  titles: string[];
  change: (items: Template[]) => void;
}) {
  const locale = useLocale() as "bn"|"en"|"ar", w = useCopy(),
    [id, pick] = useState(initialId);
  const [loading, setLoading] = useState(false),
    [invalid, warn] = useState("");
  const item = items.find((t) => t.id === id) ?? items[0];
  function add(source?: Template) {
    const base = source?.slug ? source.slug.slice(0, 52) + "-copy" : "new-template";
    let slug = base;
    for (let n = 2; items.some(t => t.slug === slug); n++) slug = base + "-" + n;
    const next: Template = {
      theme: 0,
      names:{bn:"নতুন টেমপ্লেট",en:"New template",ar:"قالب جديد"},
      descriptions:{bn:"",en:"",ar:""}, category:"gift", sections:[],
      intro: "", note: "", color: "#ef719d",
      ...source,
      slug,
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
      await upload([{...next,live:false}, ...items]);
      pick(next.id);
      report(w("Draft saved · set price before publishing", "খসড়া সেভ হয়েছে · দাম দিন", "تم حفظ المسودة · حدد السعر") + " · " + next.title);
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
  function replaceArchive(html:string){
    if(html===item.html)return;
    const versions=[...new Set([...(item.html?.startsWith("zip:")?[item.html]:[]),...(item.versions||[])])].filter(v=>v!==html).slice(0,10);
    patch({html,versions});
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
                "Drop a ZIP to save a draft",
                "খসড়া রাখতে একটি ZIP এখানে ছাড়ুন",
                "أفلت ملف ZIP لحفظ مسودة",
              )}
            </div>
          )}
          {result && <strong aria-live="polite">{result}</strong>}
          <strong>
            {w("Upload ZIP draft", "ZIP খসড়া আপলোড", "رفع مسودة ZIP")}
          </strong>
          <small>
            {w(
              "Drop one trusted ZIP here or choose a file to save privately. Include index.html and local CSS, JS and assets. 8 MB ZIP, 20 MB extracted.",
              "খসড়া রাখতে বিশ্বস্ত ZIP এখানে ছেড়ে দিন বা বেছে নিন। index.html সহ CSS, JavaScript ও ছবি ZIP-এ রাখুন। সর্বোচ্চ ৮ এমবি, খোলার পর ২০ এমবি।",
              "اسحب ZIP موثوقاً هنا لحفظ مسودة أو اختر ملفاً مع index.html و CSS و JS محلية. 8 MB و20 MB بعد الفك.",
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
            disabled={!!initialId||loading}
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
          {setPrice && <label>{w("Price (৳)","মূল্য (৳)","السعر (৳)")}
            <input type="number" min={1} max={25000} required={item.live} value={prices?.[item.id]??""} onChange={e=>setPrice(item.id,Number(e.target.value))}/>
          </label>}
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
              <label>{w("Slug (URL)","স্লাগ (URL)","المعرّف")}
                <input dir="ltr" pattern="[a-z0-9](?:[a-z0-9]|-)*" maxLength={64} value={item.slug||""}
                  onChange={(e)=>patch({slug:e.target.value.toLowerCase().replace(/[^a-z0-9-]/g,"-")})}/></label>
              <label>{w("Category","ক্যাটাগরি","الفئة")}
                <input dir="ltr" maxLength={40} value={item.category||""}
                  onChange={(e)=>patch({category:e.target.value.toLowerCase().replace(/[^a-z0-9-]/g,"-")})}/></label>
              {(["bn","en","ar"] as const).map(l=><label key={l}>{w("Name","নাম","الاسم")} · {l}
                <input dir="auto" maxLength={80} value={item.names?.[l]||""}
                  onChange={(e)=>patch({names:{bn:item.names?.bn||"",en:item.names?.en||"",ar:item.names?.ar||"",[l]:e.target.value}})}/></label>)}
              {(["bn","en","ar"] as const).map(l=><label key={"d"+l}>{w("Description","বিবরণ","الوصف")} · {l}
                <textarea dir="auto" maxLength={1200} value={item.descriptions?.[l]||""}
                  onChange={(e)=>patch({descriptions:{bn:item.descriptions?.bn||"",en:item.descriptions?.en||"",ar:item.descriptions?.ar||"",[l]:e.target.value}})}/></label>)}
              {!!editableSections(item.sections).length&&<div className="schema-summary"><strong>{w("Form fields from package","প্যাকেজের ফর্মের ঘর","حقول النموذج")}</strong>
                {editableSections(item.sections).map(sec=><p key={sec.id}>{sec.title[locale]}: {sec.fields.map(f=>f.key+" ("+f.type+(f.required?"*":"")+")").join(", ")}</p>)}</div>}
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
                <input dir="ltr" pattern="#[0-9a-fA-F]{6}" value={item.color}
                  onChange={(e) => patch({ color: e.target.value })} />
              </label>
            </div>
            <div>
              <strong>
                {w("Try the opening", "গিফট খুলে দেখুন", "جرّب الفتح")}
              </strong>
              <Sample key={item.id + item.theme + item.html?.slice(0,16)} item={item} />
              {storeZip && <label>{w("Replace ZIP · save to apply","ZIP বদলান · এরপর সেভ করুন","استبدل ZIP ثم احفظ")}
                <input type="file" accept=".zip" disabled={loading} onChange={async e=>{
                  const file=e.target.files?.[0];e.target.value="";
                  if(!file)return;
                  setLoading(true);warn("");
                  try{
                    const {unpack}=await import("@/lib/templateZip");
                    const meta=await unpack(file,[]);
                    if(await ask(item.title+" · "+w("Replace ZIP?","ZIP বদলাবেন?","استبدال ZIP؟"))){
                      const html="zip:"+await storeZip(file);
                      const versions=[...new Set([...(item.html?.startsWith("zip:")?[item.html]:[]),...(item.versions||[])])].filter(v=>v!==html).slice(0,10);
                      patch({html,versions,slug:meta.slug,names:meta.names,descriptions:meta.descriptions,category:meta.category,sections:meta.sections,fields:meta.fields,title:meta.title,intro:meta.intro,note:meta.note,color:meta.color});
                    }
                  }catch{warn(w("ZIP replacement failed","ZIP বদলানো যায়নি","فشل استبدال ZIP"))}
                  finally{setLoading(false)}
                }}/>
              </label>}
              {item.versions?.map((v,i)=><button key={v} type="button" className="plain" onClick={()=>replaceArchive(v)}>{w("Restore","ফেরান","استعادة")} {i+1} · {v.slice(4,12)}</button>)}
            </div>
          </div>
          <label className="pattern-live">
            <input type="checkbox" checked={item.live} onChange={(e)=>patch({live:e.target.checked})}/>
            {w("Live in catalog after saving","সংরক্ষণের পর ক্যাটালগে প্রকাশ্য","منشور في الكتالوج بعد الحفظ")}
          </label>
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
              onClick={async () => {
                if (
                  await ask(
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
