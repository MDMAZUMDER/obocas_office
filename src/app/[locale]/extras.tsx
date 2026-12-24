"use client";
import { Cover, Film } from "./cinema";
import { editions, lines } from "./editions";
import { TemplateShelf } from "./templates";
import { paperStyle, useShop, type Template } from "./shop";
import { useLocale } from "next-intl";
import { useEffect, useState, useRef } from "react";
import type { Card } from "@/lib/card";

export function useWords() {
  const lang = useLocale();
  return (en: string, bn: string, ar: string) =>
    lang === "bn" ? bn : lang === "ar" ? ar : en;
}
import { Opening, useScene, useSample } from "./opening";
import { Hero, Steps, jump } from "./home";
import { Drawing } from "./illustrations";
export function useLegacyTitles() {
  const { copy } = useShop(),
    lang = useLocale();
  const w = useWords();
  return w(
    "Birthday cake|My love|Thank you|Eid Mubarak|Merry Christmas|Memory wall|Happy New Year|Year in review|Why I love you|Birthday wishes|Anniversary under the stars|Happy anniversary|I miss you|I am sorry|Birthday surprise|Happy Diwali|Boyfriend Day|Men’s Day|Wife Day|Will you marry me?",
    "জন্মদিনের কেক|ভালোবাসি|ধন্যবাদ|ঈদ মোবারক|শুভ বড়দিন|স্মৃতির দেয়াল|শুভ নববর্ষ|বছরের গল্প|যে কারণে ভালোবাসি|জন্মদিনের শুভেচ্ছা|তারার নিচে বর্ষপূর্তি|শুভ বিবাহবার্ষিকী|তোমাকে মনে পড়ে|আমি দুঃখিত|জন্মদিনের চমক|শুভ দীপাবলি|প্রিয়তমের দিন|পুরুষ দিবস|প্রিয়তমার দিন|জীবনসঙ্গী হবে?",
    "كعكة الميلاد|حبي|شكراً|عيد مبارك|ميلاد مجيد|جدار الذكريات|عام سعيد|حصاد السنة|أسباب حبي لك|أمنيات الميلاد|ذكرانا تحت النجوم|ذكرى زواج سعيدة|أشتاق إليك|أنا آسف|مفاجأة الميلاد|ديوالي سعيد|يوم الحبيب|يوم الرجل|يوم الزوجة|هل نتزوج؟",
  )
    .split("|")
    .map((title, index) => copy[lang + "-theme-" + index] || title);
}
export function useTitles() {
  const { copy } = useShop(),
    lang = useLocale();
  return editions.map(
    (_, i) => copy[lang + "-theme-" + i] || lines(i, lang)[0],
  );
}
export function Library({ select }: { select: (n: number) => void }) {
  const w = useWords(),
    titles = useTitles();
  const looks = useShop().designs;
  const sample = useSample();
  const scene = useScene(),
    [revealed, reveal] = useState(false);
  const [group, filter] = useState(0),
    [demo, show] = useState(-1),
    [links, keep] = useState<string[]>([]);
  useEffect(() => {
    try {
      keep(historyLinks());
    } catch {}
  }, []);
  const [query, search] = useState("");
  const [expanded, expand] = useState(false);
  const groups = [
    titles.map((_, i) => i),
    [0, 9, 14],
    [1, 8, 10, 11, 12, 13, 16, 18, 19],
    [3, 4, 6, 15, 17],
    [2, 5, 7],
  ];
  return (
    <>
      <Hero
        choose={select}
        preview={(id) => {
          reveal(false);
          show(id);
        }}
      />
      <section
        className={expanded ? "library expanded" : "library"}
        id="collection"
      >
        <div className="catalog-heading">
          <div>
            <small>
              {w("Gift collection", "উপহারের সংগ্রহ", "مجموعة الهدايا")}
            </small>
            <h2>{w("Find their gift", "কার জন্য কী উপহার?", "اختر هديتهم")}</h2>
          </div>
          <input
            className="search"
            type="search"
            placeholder={w("Search themes", "থিম খুঁজুন", "ابحث في القوالب")}
            value={query}
            onChange={(e) => {
              expand(true);
              search(e.target.value);
              filter(0);
            }}
          />
        </div>
        <div className="collection-nav">
          <div className="filters">
            {w(
              "All|Birthday|Love|Festivals|Memories",
              "সব|জন্মদিন|ভালোবাসা|উৎসব|স্মৃতি",
              "الكل|ميلاد|حب|أعياد|ذكريات",
            )
              .split("|")
              .map((x, i) => (
                <button
                  key={i}
                  aria-pressed={i === group}
                  onClick={() => {
                    filter(i);
                    expand(true);
                  }}
                >
                  {x}
                </button>
              ))}
          </div>
          <div className="little-help">
            {" "}
            <details>
              <summary>
                {w(
                  "My gifts on this device",
                  "এই ডিভাইসে আমার গিফট",
                  "هداياي على هذا الجهاز",
                )}{" "}
                · {links.length}
              </summary>
              {links.map((link, i) => (
                <div className="saved" key={link}>
                  <a href={link}>
                    {w("Gift", "গিফট", "هدية")} {links.length - i} ·{" "}
                    {link.slice(-5)}
                  </a>
                  <button
                    className="plain"
                    onClick={() => {
                      const next = links.filter((x) => x !== link);
                      localStorage.setItem(
                        "obocas-links",
                        JSON.stringify(next),
                      );
                      keep(next);
                    }}
                  >
                    {w("Forget locally", "তালিকা থেকে সরান", "إزالة محلياً")}
                  </button>
                </div>
              ))}
            </details>
            <details>
              <summary>
                {w("Gift ideas & help", "আইডিয়া ও সহায়তা", "أفكار ومساعدة")}
              </summary>
              <p>
                {w(
                  "Choose a theme. Add photos and a song, then share the link or print the QR. Try a timeline for anniversaries and six folded notes for someone far away. Anyone with an unlocked link can read it. Save the password separately.",
                  "থিম বেছে ছবি ও গান যোগ করুন। লিংক পাঠান বা কিউআর প্রিন্ট করুন। বর্ষপূর্তিতে টাইমলাইন আর দূরের প্রিয়জনের জন্য ছয়টি চিরকুট দিন। পাসওয়ার্ড না থাকলে লিংক পেলেই পড়া যাবে। পাসওয়ার্ড আলাদা করে রাখুন।",
                  "اختر قالباً وأضف الصور والموسيقى ثم شارك الرابط أو اطبع الرمز. جرّب الخط الزمني للذكرى وست رسائل لمن تشتاق إليه. أي شخص لديه الرابط المفتوح يستطيع قراءته. احفظ كلمة المرور منفصلة.",
                )}
              </p>
            </details>
          </div>
        </div>
        <div className="rail">
          <div className="shelf">
            {groups[group]
              .filter((i) =>
                titles[i].toLowerCase().includes(query.trim().toLowerCase()),
              )
              .map((i) => (
                <section className={"listing theme" + i} key={i}>
                  <button
                    className={"tile theme" + i}
                    onClick={() => {
                      reveal(false);
                      show(i);
                    }}
                  >
                    <div className="print">
                      <Drawing id={i} />
                    </div>
                    <div className="tile-caption">
                      <strong>{titles[i]}</strong>
                    </div>
                  </button>
                  <div className="listing-actions">
                    <button
                      onClick={() => {
                        reveal(false);
                        show(i);
                      }}
                    >
                      {w("Preview", "দেখুন", "معاينة")}
                    </button>
                    <button onClick={() => select(i)}>
                      {w("Personalize", "সাজান", "تخصيص")}
                    </button>
                  </div>
                </section>
              ))}
          </div>
          {!expanded &&
            [-1, 1].map((dir) => (
              <button
                key={dir}
                className={"plain rail-btn " + (dir === 1 ? "next" : "prev")}
                aria-label={
                  dir === 1
                    ? w("Next", "পরেরটি", "التالي")
                    : w("Previous", "আগেরটি", "السابق")
                }
                onClick={() => {
                  const shelf = document.querySelector(".shelf");
                  if (shelf)
                    shelf.scrollBy({
                      left:
                        dir *
                        shelf.clientWidth *
                        0.8 *
                        (document.dir === "rtl" ? -1 : 1),
                      behavior: "smooth",
                    });
                }}
              >
                {dir === 1 ? "›" : "‹"}
              </button>
            ))}
        </div>
        <button
          className="toggle-list"
          onClick={() => {
            expand(!expanded);
            filter(0);
            search("");
            jump("collection");
          }}
        >
          {expanded
            ? w("Show fewer", "কম দেখুন", "عرض أقل")
            : w("View all 20 themes", "২০টি থিমই দেখুন", "عرض القوالب العشرين")}
        </button>
        {!groups[group].some((i) =>
          titles[i].toLowerCase().includes(query.trim().toLowerCase()),
        ) && (
          <p>
            {w("No matching gifts", "এই নামে থিম পাওয়া যায়নি", "لا توجد نتائج")}
          </p>
        )}
        <GiftGuide />
        <div className="guide" id="faq">
          <h2>
            {w("Frequently asked questions", "সাধারণ প্রশ্ন", "أسئلة شائعة")}
          </h2>
          <details>
            <summary>
              {w(
                "How do I save a gift?",
                "গিফট সেভ করব কীভাবে?",
                "كيف أحفظ هديتي؟",
              )}
            </summary>
            <p>
              {w(
                "Create a link and choose Save to account. Use your private account code to sign in on another device.",
                "লিংক তৈরি করে অ্যাকাউন্টে রাখুন বেছে নিন। অন্য ফোনে লগইন করতে গোপন অ্যাকাউন্ট কোড লাগবে।",
                "أنشئ رابطاً واحفظه في حسابك. استخدم رمزك الخاص على جهاز آخر.",
              )}
            </p>
          </details>
          <details>
            <summary>
              {w(
                "How long does a link work?",
                "লিংকের মেয়াদ কত দিন?",
                "كم تدوم صلاحية الرابط؟",
              )}
            </summary>
            <p>
              {w(
                "No automatic expiry unless you select 90 days. Expiry blocks access but does not delete stored data or downloaded copies.",
                "৯০ দিনের অপশন না নিলে লিংকের নির্দিষ্ট মেয়াদ নেই। মেয়াদ শেষ হলে লিংক বন্ধ হয়, সংরক্ষিত ডেটা বা ডাউনলোড করা কপি মুছে যায় না।",
                "لا تنتهي الصلاحية إلا عند اختيار ٩٠ يوماً. يتوقف الوصول دون حذف البيانات أو النسخ المحفوظة.",
              )}
            </p>
          </details>
          <details>
            <summary>
              {w("Privacy & terms", "গোপনীয়তা ও শর্ত", "الخصوصية والشروط")}
            </summary>
            <p>
              {w(
                "Share only media you have permission to use. Gifts and account links are encrypted. Keep codes and links private. To request deletion, contact Support.",
                "শুধু অনুমতি আছে এমন ছবি, অডিও ও ভিডিও দিন। গিফট ও অ্যাকাউন্টের লিংক এনক্রিপ্ট করা থাকে। কোড ও লিংক গোপন রাখুন। তথ্য মুছতে সাপোর্টে যোগাযোগ করুন।",
                "شارك وسائط تملك حق استخدامها. الهدايا والروابط مشفرة. احفظ الرموز والروابط بسرية. للحذف تواصل مع الدعم.",
              )}
            </p>
          </details>
          <details>
            <summary>
              {w("Cost & delivery", "খরচ ও ডেলিভারি", "التكلفة والتسليم")}
            </summary>
            <p>
              {w(
                "Check the price before creating. Send the link yourself or download the QR. Email opens a draft. Recipients need no account.",
                "তৈরির আগে মূল্য দেখুন। লিংক পাঠান বা কিউআর ডাউনলোড করুন। ইমেইলে খসড়া খুলবে। প্রাপকের অ্যাকাউন্ট লাগবে না।",
                "تحقق من السعر أولاً. أرسل الرابط أو نزّل الرمز. البريد يفتح مسودة. المستلم لا يحتاج حساباً.",
              )}
            </p>
          </details>
        </div>
        {demo >= 0 && (
          <dialog
            className="sample"
            ref={(el) => {
              if (el && !el.open) el.showModal();
            }}
            onClose={() => show(-1)}
          >
            <div style={paperStyle(looks[demo])} className={"art theme" + demo}>
              <button
                className="plain"
                aria-label={w("Close", "বন্ধ করুন", "إغلاق")}
                onClick={() => show(-1)}
              >
                ×
              </button>
              {!revealed ? (
                <Opening id={demo} onReveal={() => reveal(true)} />
              ) : (
                <>
                  <Drawing id={demo} />
                  <article>
                    <h2>{titles[demo]}</h2>
                    <p>{sample(demo)}</p>
                  </article>
                  <button
                    className="plain repeat"
                    onClick={() => reveal(false)}
                  >
                    {w("Play again", "আবার দেখুন", "إعادة العرض")}
                  </button>
                </>
              )}
              <button
                onClick={() => {
                  select(demo);
                  show(-1);
                }}
              >
                {w("Personalize", "নিজের মতো সাজান", "تخصيص")}
              </button>
            </div>
          </dialog>
        )}
      </section>
    </>
  );
}
export function historyLinks(): string[] {
  const rows = JSON.parse(localStorage.getItem("obocas-links") || "[]");
  return rows.filter(
    (x: unknown) =>
      typeof x === "string" && /^\/(en|bn|ar)\/#[kgn][\w-]{22}$/.test(x),
  );
}
function data(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = reject;
    r.readAsDataURL(file);
  });
}
export function Editor({
  card,
  set,
  busy,
}: {
  card: Card;
  set: (c: Card) => void;
  busy: (b: boolean) => void;
}) {
  const w = useWords(),
    [error, fail] = useState("");
  async function upload(key: "photos" | "movie" | "song", files: File[]) {
    if (!files.length) return;
    fail("");
    busy(true);
    try {
      if (files.length > 6 || files.reduce((a, b) => a + b.size, 0) > 6000000)
        throw Error();
      const types = {
        photos: ["image/jpeg", "image/png", "image/webp"],
        song: ["audio/mpeg", "audio/wav", "audio/ogg", "audio/mp4"],
        movie: ["video/mp4", "video/webm"],
      };
      if (files.some((f) => !types[key].includes(f.type))) throw Error();
      const values = await Promise.all(files.map(data));
      const next = { ...card, [key]: key === "photos" ? values : values[0] };
      if (JSON.stringify(next).length > 8100000) throw Error();
      set(next);
    } catch {
      fail(
        w(
          "Use supported files, 6 MB total.",
          "সঠিক ফরম্যাটের ফাইল দিন, সব মিলিয়ে ৬ এমবি।",
          "اختر ملفات مدعومة حتى ٦ ميغابايت إجمالاً.",
        ),
      );
    } finally {
      busy(false);
    }
  }
  return (
    <>
      <details className="extras">
        <summary>
          {w("Photos, music & video", "ছবি, গান ও ভিডিও", "صور وموسيقى وفيديو")}{" "}
          · 6 MB
        </summary>
        {(["photos", "song", "movie"] as const).map((key, i) => (
          <div key={key}>
            <label>
              {
                [
                  w("Photos × 6", "ছবি × ৬", "٦ صور"),
                  "MP3 · WAV · OGG · M4A",
                  "MP4 · WebM",
                ][i]
              }
              <input
                type="file"
                multiple={!i}
                accept={
                  [
                    "image/jpeg,image/png,image/webp",
                    "audio/mpeg,audio/wav,audio/ogg,audio/mp4",
                    "video/mp4,video/webm",
                  ][i]
                }
                onChange={(e) => {
                  upload(key, Array.from(e.target.files || []));
                  e.target.value = "";
                }}
              />
            </label>
            {card[key] && (
              <button
                type="button"
                className="plain"
                onClick={() => set({ ...card, [key]: undefined })}
              >
                {w("Remove", "সরান", "حذف")}
              </button>
            )}
          </div>
        ))}
        {card.photos?.map((_, i) => (
          <input
            key={i}
            maxLength={160}
            placeholder={w("Caption", "ছবির গল্প", "تعليق") + " " + (i + 1)}
            value={card.captions?.[i] || ""}
            onChange={(e) => {
              const captions = Array.from(
                { length: 6 },
                (_, j) => card.captions?.[j] || "",
              );
              captions[i] = e.target.value;
              set({ ...card, captions });
            }}
          />
        ))}
        {error && <p role="alert">{error}</p>}
      </details>
      <details className="extras">
        <summary>
          {w(
            "Font, date, timeline & six notes",
            "ফন্ট, তারিখ, টাইমলাইন ও ছয়টি চিরকুট",
            "الخط والتاريخ والخط الزمني وست رسائل",
          )}
        </summary>
        <select
          value={card.font || 0}
          onChange={(e) => set({ ...card, font: +e.target.value })}
        >
          {w(
            "Classic|Modern|Handwriting",
            "ক্লাসিক|আধুনিক|হাতের লেখা",
            "كلاسيكي|عصري|يدوي",
          )
            .split("|")
            .map((x, i) => (
              <option value={i} key={i}>
                {x}
              </option>
            ))}
        </select>
        <label>
          {w("Special date", "বিশেষ দিন", "تاريخ مميز")}
          <input
            type="date"
            value={card.date || ""}
            onChange={(e) => set({ ...card, date: e.target.value })}
          />
        </label>
        <textarea
          maxLength={700}
          placeholder={w(
            "Timeline · one memory per line",
            "টাইমলাইন · প্রতি লাইনে একটি স্মৃতি",
            "ذكرى في كل سطر",
          )}
          value={card.milestones || ""}
          onChange={(e) => set({ ...card, milestones: e.target.value })}
        />
        {Array.from({ length: 6 }, (_, i) => (
          <input
            key={i}
            maxLength={160}
            placeholder={w("Secret note", "চিরকুট", "رسالة") + " " + (i + 1)}
            value={card.reasons?.[i] || ""}
            onChange={(e) => {
              const reasons = Array.from(
                { length: 6 },
                (_, j) => card.reasons?.[j] || "",
              );
              reasons[i] = e.target.value;
              set({ ...card, reasons });
            }}
          />
        ))}
      </details>
    </>
  );
}
export function Story({ card }: { card: Card }) {
  const w = useWords(),
    [meter, fill] = useState(0),
    [now, tick] = useState(0),
    [photo, pick] = useState(-1);
  useEffect(() => {
    if (!card.date) return;
    tick(Date.now());
    const id = setInterval(() => tick(Date.now()), 1000);
    return () => clearInterval(id);
  }, [card.date]);
  const date = Date.parse(card.date || ""),
    phase = Math.round(
      ((date - Date.UTC(2000, 0, 6, 18, 14)) / 86400000 / 29.53059) * 8,
    );
  const elapsed = Math.abs(Math.floor((now - date) / 1000));
  return (
    <div className="story">
      {card.song && <audio controls src={card.song} />}
      {card.movie && <video playsInline controls src={card.movie} />}
      {card.date && now > 0 && (
        <aside>
          <span>{Array.from("🌑🌒🌓🌔🌕🌖🌗🌘")[((phase % 8) + 8) % 8]}</span>{" "}
          {card.date} · {Math.floor(elapsed / 86400)}{" "}
          {date > now
            ? w("days left", "দিন বাকি", "يوم متبقٍ")
            : w("days together", "দিন কেটেছে", "يوماً مضت")}{" "}
          <bdi>
            {[3600, 60, 1]
              .map((n, i) =>
                String(Math.floor(elapsed / n) % (i ? 60 : 24)).padStart(
                  2,
                  "0",
                ),
              )
              .join(":")}
          </bdi>
        </aside>
      )}
      {card.photos && (
        <div className="wall">
          {card.photos.map((src, i) => (
            <button className="plain" key={i} onClick={() => pick(i)}>
              <img src={src} alt={card.captions?.[i] || String(i + 1)} />
              {card.captions?.[i]}
            </button>
          ))}
        </div>
      )}
      {photo >= 0 && card.photos?.[photo] && (
        <dialog
          ref={(e) => {
            if (e && !e.open) e.showModal();
          }}
          onClose={() => pick(-1)}
        >
          <button className="plain" onClick={() => pick(-1)}>
            <img src={card.photos[photo]} alt={card.captions?.[photo] || ""} />×
          </button>
        </dialog>
      )}
      {card.milestones && (
        <ol>
          {card.milestones
            .split("\n")
            .filter(Boolean)
            .map((line, i) => (
              <li key={i}>{line}</li>
            ))}
        </ol>
      )}
      <div className="notes">
        {card.reasons?.map(
          (x, i) =>
            x && (
              <details key={i}>
                <summary>
                  {w("Note", "চিরকুট", "رسالة")} {i + 1}
                </summary>
                {x}
              </details>
            ),
        )}
      </div>
      {(card.edition === 2
        ? [3, 4, 5, 6, 7, 8]
        : [1, 8, 10, 11, 12, 16, 18]
      ).includes(card.theme) && (
        <button
          className="heart"
          onClick={() => fill(Math.min(100, meter + 20))}
        >
          ♥ {w("Love meter", "ভালোবাসার মিটার", "مقياس الحب")} · {meter}%
          <progress value={meter} max="100" />
        </button>
      )}
      {!card.edition && [16, 17, 18].includes(card.theme) && (
        <article>
          <h2>{card.to}</h2>
          {w(
            "My favourite person",
            "আমার সবচেয়ে প্রিয় মানুষ",
            "أغلى شخص عندي",
          )} · {card.from}
        </article>
      )}
    </div>
  );
}

function GiftBackdrop({ id }: { id: number }) {
  const night = [3, 4, 6, 10, 15].includes(id);
  const party = [0, 9, 14, 16, 17].includes(id);
  const floral = [2, 11, 18].includes(id);
  return (
    <svg
      aria-hidden="true"
      className="gift-backdrop"
      viewBox="0 0 300 234"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
    >
      {night ? (
        <>
          <path
            d="M0 170Q50 148 125 200T300 152V234H0Z"
            fill="#adaaff"
            opacity=".25"
          />
          <path
            d="M0 179Q65 228 170 196T300 184V234H0Z"
            fill="#101839"
            opacity=".5"
          />
          <path
            d="M44 0v46m212-46v27m-25-27v62"
            stroke="#fff8ca"
            opacity=".6"
          />
        </>
      ) : party ? (
        <>
          <path
            d="M-5 102q49-41 21-54t-4 24M304 44q-44 8-23 32t9-17"
            stroke="#ed7e95"
            strokeWidth="3"
            strokeLinecap="round"
          />
          {["#fa7c9a", "#ffc04a", "#8877ce", "#47b7bc"].map((color, i) => (
            <g key={color} fill={color}>
              <rect
                x={48 + i * 58}
                y={[62, 27, 44, 29][i]}
                width="5"
                height="11"
                rx="2"
                transform={`rotate(${i % 2 ? 32 : -32} ${48 + i * 58} 42)`}
              />
              <circle
                cx={[27, 69, 232, 270][i]}
                cy={[150, 199, 188, 133][i]}
                r="3"
              />
            </g>
          ))}
        </>
      ) : floral ? (
        <>
          {[false, true].map((f) => (
            <g
              key={String(f)}
              transform={f ? "translate(300 234) rotate(180)" : ""}
            >
              <path d="M-10 125Q14 80 72 9" stroke="#709977" strokeWidth="2" />
              <path
                d="M24 70Q-3 41 22 22Q30 41 24 70M46 41Q63 9 96 26Q80 45 46 41M13 91Q39 52 61 74Q43 97 13 91"
                fill="#83ad80"
              />
              <circle cx="15" cy="12" r="29" fill="#ff9e83" />
              <circle cx="16" cy="15" r="12" fill="#fff2ab" />
            </g>
          ))}
        </>
      ) : (
        <>
          <path
            d="M-14 157C69 142 3 69 17 111S66 71 78 40M312 72C202 103 296 170 282 126S234 170 212 190"
            stroke="currentColor"
            strokeWidth="2"
            strokeDasharray="4 6"
            opacity=".42"
          />
          {[42, 255].map((x, i) => (
            <path
              key={x}
              transform={`translate(${x} ${i ? 46 : 175}) rotate(${i ? 16 : -16})`}
              fill="#e16a86"
              d="M0 8C-27-7-6-17 0-7C6-17 27-7 0 8"
            />
          ))}
        </>
      )}
      {[
        [44, 49],
        [256, 29],
        [231, 65],
        [33, 132],
        [274, 158],
        [92, 204],
        [190, 25],
        [234, 191],
      ].map(([x, y], i) => (
        <path
          key={i}
          transform={`translate(${x} ${y}) scale(${i % 2 ? 0.55 : 1})`}
          d="M0-10Q1 0 8 0Q1 1 0 10Q-1 1-8 0Q-1 0 0-10"
          fill={night && i % 2 ? "#ffda84" : "white"}
        />
      ))}
    </svg>
  );
}
export function PinkLibrary({
  select,
}: {
  select: (n: number, template?: Template) => void;
}) {
  const store = useShop();
  const w = useWords(),
    titles = useTitles();
  const looks = useShop().designs;
  const locale = useLocale();
  const [group, filter] = useState(0),
    [demo, show] = useState(-1),
    [links, keep] = useState<string[]>([]);
  useEffect(() => {
    if (new URLSearchParams(location.search).get("preview") === "moon") show(0);
    if (new URLSearchParams(location.search).get("preview") === "birthday2") show(1);
    try {
      keep(historyLinks());
    } catch {}
  }, []);
  const [query, search] = useState("");
  const groups = [
    titles.map((_, i) => i),
    ...Array.from({ length: 7 }, (_, n) => [n * 3, n * 3 + 1, n * 3 + 2]),
  ];
  const presets = store.templates.filter(
    (t) =>
      groups[group].includes(t.theme) &&
      t.title.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const visible = groups[group].filter((i) => !store.hidden.includes(i));
  const matches = visible.filter((i) =>
    titles[i].toLowerCase().includes(query.trim().toLowerCase()),
  );
  const rail = useRef<HTMLDivElement>(null);
  const [expanded, expand] = useState(false);
  const [edges, track] = useState({ start: true, end: false });
  function measure() {
    const el = rail.current;
    if (!el) return;
    const left = Math.abs(el.scrollLeft);
    track({
      start: left < 2,
      end: left + el.clientWidth >= el.scrollWidth - 2,
    });
  }
  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    el.scrollLeft = 0;
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [query, group, expanded, matches.length]);
  function move(direction: number) {
    const el = rail.current;
    if (!el) return;
    const width = el.firstElementChild?.getBoundingClientRect().width ?? 0;
    el.scrollBy({
      left:
        (width + parseFloat(getComputedStyle(el).columnGap)) *
        direction *
        (getComputedStyle(el).direction === "rtl" ? -1 : 1),
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  return (
    <section className="library" id="collection">
      <div className="catalog-heading">
        <div>
          <small>{w("The collection", "থিমের সংগ্রহ", "المجموعة")}</small>
          <h2>{w("Find their gift", "কার জন্য কী উপহার?", "اختر هديتهم")}</h2>
        </div>
        <input
          className="search"
          type="search"
          placeholder={w("Search themes", "থিম খুঁজুন", "ابحث في القوالب")}
          value={query}
          onChange={(e) => {
            search(e.target.value);
            filter(0);
          }}
        />
      </div>
      <div className="collection-nav">
        <div className="filters">
          {w(
            "All|Birthday|Love|Anniversary|Friends|Family|Achievement|Creators",
            "সব|জন্মদিন|ভালোবাসা|বার্ষিকী|বন্ধুত্ব|পরিবার|সাফল্য|সোশ্যাল মিডিয়া",
            "الكل|ميلاد|حب|ذكرى|أصدقاء|عائلة|نجاح|صناع المحتوى",
          )
            .split("|")
            .map((x, i) => (
              <button
                key={i}
                aria-pressed={i === group}
                onClick={() => filter(i)}
              >
                {x}
              </button>
            ))}
        </div>
        <div className="little-help">
          {" "}
          <details>
            <summary>
              {w(
                "My gifts on this device",
                "এই ডিভাইসে আমার গিফট",
                "هداياي على هذا الجهاز",
              )}{" "}
              · {links.length}
            </summary>
            {links.map((link, i) => (
              <div className="saved" key={link}>
                <a href={link}>
                  {w("Gift", "গিফট", "هدية")} {links.length - i} ·{" "}
                  {link.slice(-5)}
                </a>
                <button
                  className="plain"
                  onClick={() => {
                    const next = links.filter((x) => x !== link);
                    localStorage.setItem("obocas-links", JSON.stringify(next));
                    keep(next);
                  }}
                >
                  {w("Forget locally", "তালিকা থেকে সরান", "إزالة محلياً")}
                </button>
              </div>
            ))}
          </details>
          <details>
            <summary>
              {w("Gift ideas & help", "আইডিয়া ও সহায়তা", "أفكار ومساعدة")}
            </summary>
            <p>
              {w(
                "Choose a theme. Add photos and a song, then share the link or print the QR. Try a timeline for anniversaries and six folded notes for someone far away. Anyone with an unlocked link can read it. Save the password separately.",
                "থিম বেছে ছবি ও গান যোগ করুন। লিংক পাঠান বা কিউআর প্রিন্ট করুন। বর্ষপূর্তিতে টাইমলাইন আর দূরের প্রিয়জনের জন্য ছয়টি চিরকুট দিন। পাসওয়ার্ড না থাকলে লিংক পেলেই পড়া যাবে। পাসওয়ার্ড আলাদা করে রাখুন।",
                "اختر قالباً وأضف الصور والموسيقى ثم شارك الرابط أو اطبع الرمز. جرّب الخط الزمني للذكرى وست رسائل لمن تشتاق إليه. أي شخص لديه الرابط المفتوح يستطيع قراءته. احفظ كلمة المرور منفصلة.",
              )}
            </p>
          </details>
        </div>
      </div>
      <TemplateShelf items={presets} select={select} />
      <div className="gift-strip">
        <div
          ref={rail}
          onScroll={measure}
          className={"gift-track" + (expanded ? " expanded" : "")}
        >
          {matches.map((i) => {
            const preview = () => {
              show(i);
            };
            return (
              <article className={"gift-product theme" + i} key={i}>
                <button
                  type="button"
                  style={paperStyle(looks[i])}
                  className="plain tile"
                  aria-label={w("Preview", "দেখুন", "معاينة") + " " + titles[i]}
                  onClick={preview}
                >
                  {i === store.featured && (
                    <b className="gift-pick">
                      ♥ {w("Featured", "বিশেষ পছন্দ", "مختار")}
                    </b>
                  )}
                  <GiftBackdrop id={i} />
                  <Cover id={i} />
                </button>
                <div className="product-heading">
                  <h3>{titles[i]}</h3>
                  <strong>
                    {store.payment.enabled
                      ? "৳" + (store.payment.prices?.[i] ?? store.payment.price)
                      : w("Free", "ফ্রি", "مجاناً")}
                  </strong>
                </div>
                <p className="product-note">
                  {looks[i]?.intro || lines(i, locale)[1]}
                </p>
                <div className="product-buttons">
                  <button className="plain" onClick={preview}>
                    <svg
                      width="17"
                      height="17"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      aria-hidden="true"
                    >
                      <path d="M2 12Q12 -4 22 12Q12 28 2 12Z" />
                      <circle cx="12" cy="12" r="3.5" />
                    </svg>
                    {w("Preview", "দেখুন", "معاينة")}
                  </button>
                  <button className="personalize" onClick={() => select(i)}>
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="m4 15 12-12 5 5-12 12-6 1zM13 6l5 5M4 15l5 5" />
                    </svg>
                    {w("Personalize", "সাজান", "تخصيص")}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
        {!expanded &&
          !(edges.start && edges.end) &&
          matches.length > 1 &&
          [-1, 1].map((d) => (
            <button
              key={d}
              className={
                "plain product-arrow " + (d === 1 ? "forward" : "back")
              }
              aria-label={
                d === 1
                  ? w("Next gift", "পরের গিফট", "الهدية التالية")
                  : w("Previous gift", "আগের গিফট", "الهدية السابقة")
              }
              disabled={d === 1 ? edges.end : edges.start}
              onClick={() => move(d)}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="m7 4 6 6-6 6"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          ))}
      </div>
      {matches.length > 1 && (expanded || !(edges.start && edges.end)) && (
        <button
          className="plain view-gifts"
          aria-expanded={expanded}
          onClick={() => {
            if (expanded) rail.current?.scrollIntoView({ block: "start" });
            expand(!expanded);
          }}
        >
          {expanded
            ? w("Show fewer", "কম দেখুন", "عرض أقل")
            : w("View all", "সব দেখুন", "عرض الكل") +
              " (" +
              matches.length +
              ")"}
        </button>
      )}
      {!matches.length && !presets.length && (
        <p>
          {w("No matching gifts", "এই নামে থিম পাওয়া যায়নি", "لا توجد نتائج")}
        </p>
      )}
      <HomeSections />
      {demo >= 0 && (
        <dialog
          className="sample film-modal"
          ref={(el) => {
            if (el && !el.open) el.showModal();
          }}
          onClose={() => show(-1)}
        >
          <div className="film-dialog">
            <button
              type="button"
              className="plain dismiss-film"
              aria-label={w("Close", "বন্ধ করুন", "إغلاق")}
              onClick={() => show(-1)}
            >
              ×
            </button>
            <Film
              key={demo}
              title={titles[demo]}
              card={{
                theme: demo,
                moon: demo === 0,
                party: demo === 1,
                edition: 2,
                to: "",
                from: "Obocas",
                note: looks[demo]?.note || lines(demo, locale)[3],
              }}
            />
            <button
              onClick={() => {
                select(demo);
                show(-1);
              }}
            >
              {w("Personalize", "নিজের মতো সাজান", "تخصيص")}
            </button>
          </div>
        </dialog>
      )}
    </section>
  );
}

function GiftGuide() {
  const w = useWords(),
    titles = useTitles(),
    sample = useSample();
  const [reviews, showReviews] = useState<
    import("@/lib/member").Review[] | null
  >(null);
  useEffect(() => {
    fetch("/api/member")
      .then((r) => r.json())
      .then((o) => showReviews(o.reviews))
      .catch(() => showReviews(null));
  }, []);
  return (
    <>
      <Steps />
      <section className="reviews">
        <small>
          {reviews?.length
            ? w("Community reviews", "ব্যবহারকারীর মতামত", "الآراء")
            : w("A little inspiration", "চিঠির কিছু নমুনা", "رسائل للإلهام")}
        </small>
        <h2>
          {reviews?.length
            ? w("From our readers", "যাঁরা ব্যবহার করেছেন", "من قرائنا")
            : w("What would you write?", "কী লিখবেন ভাবছেন?", "ماذا ستكتب؟")}
        </h2>
        <div>
          {reviews?.length
            ? reviews.slice(0, 3).map((r) => (
                <blockquote key={r.id} dir="auto">
                  {"★".repeat(r.stars)} · {r.message}
                </blockquote>
              ))
            : [1, 12, 0].map((i) => (
                <blockquote key={i}>
                  “{sample(i)}”<small>{titles[i]}</small>
                </blockquote>
              ))}
        </div>
      </section>
    </>
  );
}

import { initialGuide } from "./guide";
function HomeSections() {
  const lang = useLocale(),
    store = useShop();
  const blocks = store.guides[lang] ?? initialGuide(lang);
  const [reviews, set] = useState<import("@/lib/member").Review[]>([]);
  useEffect(() => {
    fetch("/api/member")
      .then((r) => r.json())
      .then((o) => set(o.reviews || []))
      .catch(() => set([]));
  }, []);
  useEffect(() => {
    if (store.loaded && ["#how", "#faq"].includes(location.hash))
      document.querySelector(location.hash)?.scrollIntoView();
  }, [store.loaded]);
  return (
    <div className="pink-guide" hidden={!store.loaded}>
      {blocks
        .filter((b) => b.visible)
        .map((b) => {
          const heading = (
            <>
              {b.label && <small>{b.label}</small>}
              {b.title && <h2>{b.title}</h2>}
            </>
          );
          if (b.kind === "how")
            return (
              <section key={b.kind} className="steps" id="how">
                {heading}
                <div>
                  {b.rows.map((r, i) => (
                    <section key={i}>
                      <div>
                        <Drawing id={r.art} />
                        <b>{(i + 1).toLocaleString(lang)}</b>
                      </div>
                      <h3>{r.title}</h3>
                      <p>{r.body}</p>
                    </section>
                  ))}
                </div>
                <a className="make-link" href="#collection">
                  {lang === "bn"
                    ? "থিম বেছে নিন"
                    : lang === "ar"
                      ? "اختر قالباً"
                      : "Choose a theme"}
                  <span aria-hidden="true">→</span>
                </a>
              </section>
            );
          if (b.kind === "faq")
            return (
              <div key={b.kind} className="guide" id="faq">
                {heading}
                {b.rows.map((r, i) => (
                  <details key={i}>
                    <summary>{r.title}</summary>
                    <p>{r.body}</p>
                  </details>
                ))}
              </div>
            );
          const live = b.mode !== "samples" && reviews.length > 0;
          if (!live && b.mode === "approved") return null;
          return (
            <section
              key={b.kind}
              className={live ? "reviews" : "reviews stationery"}
            >
              {live ? (
                <>
                  <small>{b.liveLabel}</small>
                  <h2>{b.liveTitle}</h2>
                </>
              ) : (
                heading
              )}
              <div>
                {live
                  ? reviews.slice(0, b.limit).map((r) => (
                      <blockquote key={r.id} dir="auto">
                        {"★".repeat(r.stars)} · {r.message}
                      </blockquote>
                    ))
                  : b.rows.map((r, i) => (
                      <LetterSample
                        key={i}
                        title={r.title}
                        body={r.body}
                        index={i}
                      />
                    ))}
              </div>
            </section>
          );
        })}
    </div>
  );
}

function LetterSample({
  title,
  body,
  index,
}: {
  title: string;
  body: string;
  index: number;
}) {
  const w = useWords();
  const text = useRef<HTMLParagraphElement>(null);
  const [status, show] = useState<"idle" | "copied" | "selected">("idle");
  useEffect(() => {
    if (status === "idle") return;
    const timer = setTimeout(() => show("idle"), 2500);
    return () => clearTimeout(timer);
  }, [status]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(body);
      show("copied");
    } catch {
      if (!text.current) return;
      const range = document.createRange();
      range.selectNodeContents(text.current);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
      show("selected");
    }
  }
  return (
    <blockquote className="postcard">
      <div className="postcard-top">
        <strong dir="auto">{title}</strong>
        <div className="letter-stamp" aria-hidden="true">
          <Drawing id={[1, 12, 0, 2, 3, 5, 8, 10, 9][index % 9]} />
          <svg
            className="postmark"
            viewBox="0 0 68 42"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
          >
            <circle cx="48" cy="21" r="18" />
            <circle cx="48" cy="21" r="14" />
            <path d="M48 27C32 17 46 12 48 18C52 12 63 17 48 27Z" />
            {[14, 20, 26].map((y) => (
              <path key={y} d={`M1 ${y}q8 -5 16 0t16 0`} />
            ))}
          </svg>
        </div>
      </div>
      <p ref={text} dir="auto">
        {body}
      </p>
      <div className="postcard-foot">
        <svg
          width="62"
          height="24"
          viewBox="0 0 72 26"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M2 21Q20 22 32 12C42 1 28 0 28 9Q28 14 37 19C37 19 54 1 40 5Q35 7 37 13C39 21 48 20 54 16S64 16 70 13" />
        </svg>
        <button
          className="plain"
          type="button"
          onClick={copy}
          aria-live="polite"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            aria-hidden="true"
          >
            {status === "copied" ? (
              <path d="m4 12 5 5L20 6" />
            ) : (
              <>
                <rect x="8" y="8" width="13" height="13" rx="3" />
                <path d="M15 5V4q0-2-2-2H5Q2 2 2 5v8q0 3 3 3" />
              </>
            )}
          </svg>
          {status === "copied"
            ? w("Copied", "কপি হয়েছে", "تم النسخ")
            : status === "selected"
              ? w("Select Copy", "কপি বেছে নিন", "اختر نسخ")
              : w("Copy text", "লেখা কপি করুন", "نسخ النص")}
        </button>
      </div>
    </blockquote>
  );
}
