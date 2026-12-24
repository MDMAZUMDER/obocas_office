import { useState } from "react";
import type { Card } from "@/lib/card";
import { useCopy, useShop } from "./shop";

export const moonArt =
  'url("data:image/svg+xml,' +
  encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300">
<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#35264e"/><stop offset="1" stop-color="#f792a1"/></linearGradient></defs>
<rect width="300" height="300" fill="url(#sky)"/>
<circle cx="143" cy="133" r="108" fill="#ffdf95" opacity=".12"/>
<path fill="#ffe6ae" d="M180 39A99 99 0 1 0 241 176A93 93 0 0 1 180 39"/>
<path fill="#ffe7ef" d="M0 300V218Q34 186 66 238Q101 214 129 250Q174 205 204 234Q238 166 300 207V300"/>
<path fill="#fff8ed" d="M0 300V269Q39 225 85 271Q124 241 157 280Q207 228 235 254Q257 221 300 233V300"/>
<g fill="#fff5e9" stroke="#693655" stroke-width="3">
<ellipse cx="163" cy="205" rx="43" ry="37"/><circle cx="119" cy="215" r="12"/>
<path d="M131 127C87 42 139 40 150 116L169 116C185 42 227 70 190 130C254 202 72 204 131 127Z"/></g>
<path fill="#ffafb4" d="M136 116Q112 58 144 115M176 116Q201 61 183 119"/>
<g fill="#492339"><circle cx="144" cy="150" r="4"/><circle cx="176" cy="150" r="4"/><path d="M155 156h10l-5 5"/></g>
<g fill="#ff9caa"><ellipse cx="132" cy="160" rx="8" ry="5"/><ellipse cx="188" cy="160" rx="8" ry="5"/></g>
<path fill="#ed466b" d="M161 226C104 192 154 176 161 196C172 174 215 198 161 226"/>
<path fill="#fff3bc" d="M239 44l5 16 13 4-13 4-5 16-4-16-14-4 14-4M38 141l4 12 10 3-10 3-4 13-4-13-11-3 11-3M69 25l3 10 9 3-9 3-3 10-3-10-9-3 9-3"/>
</svg>`) +
  '")';
const initial = [1, 0, 3, 2];
export function Moon({
  card,
  title,
  finish,
}: {
  card: Card;
  title: string;
  finish?: () => void;
}) {
  const w = useCopy(),
    design = useShop().designs[0];
  const [blown,blow]=useState(false);
  const [step, set] = useState(0),
    [tiles, swap] = useState(initial),
    [pick, select] = useState(-1);
  const solved = tiles.every((v, i) => v === i);
  const photo = card.photos?.[0] || design?.image;
  const picture = photo ? 'url("' + encodeURI(photo) + '")' : moonArt;
  const headings = [
    card.to || w("Moonlit wishes","চাঁদের আলোয় জন্মদিন","أمنيات تحت القمر"),
    w("Make a wish", "একটা ইচ্ছে করো", "تمنّ أمنية"),
    w("A little puzzle", "ছবিটা মেলাও", "رتّب الصورة"),
    w("A letter for you", "তোমার জন্য চিঠি", "رسالة لك"),
    w("Happy birthday!", "শুভ জন্মদিন!", "عيد ميلاد سعيد!"),
  ];
  const actions = [
    w("Open my gift", "গিফট খুলি", "افتح الهدية"),
    w("Blow out the candle", "মোমবাতি নেভাই", "أطفئ الشمعة"),
    w("Read my letter", "চিঠি পড়ি", "اقرأ الرسالة"),
    w("One last surprise", "শেষ চমক", "مفاجأة أخيرة"),
    w("Start again", "আবার দেখি", "ابدأ مجدداً"),
  ];
  return (
    <section
      className="moon"
      style={{ backgroundColor: design?.color || "#362345" }}
    >
      <div key={step} className="moonScene">
        <small>
          {card.date || title}　·　0{step + 1} / 05
        </small>
        <h2 aria-live="polite">{headings[step]}</h2>
        {step === 0 && (
          <>
            <div className="moonPrint" style={{ backgroundImage: moonArt }} />
            <p>
              {design?.intro ||
                w(
                  "A wish tucked into moonlight",
                  "চাঁদের আলোয় লুকিয়ে রেখেছি একটা ইচ্ছে",
                  "أمنية خبأتها في ضوء القمر",
                )}
            </p>
          </>
        )}
        {step === 1 && (
          <div className={blown?"moonCake blown":"moonCake"}>
            <i />
            <b />
            <span />
          </div>
        )}
        {step === 2 && (
          <>
            <div dir="ltr" className="moonGrid">
              {tiles.map((v, i) => (
                <button
                  type="button"
                  key={i}
                  aria-label={w("Piece ", "টুকরো ", "قطعة ") + (i + 1)}
                  aria-pressed={pick === i}
                  style={{
                    backgroundImage: picture,
                    backgroundPosition:
                      (v % 2) * 100 + "% " + Math.floor(v / 2) * 100 + "%",
                  }}
                  onClick={() => {
                    if (solved) return;
                    if (pick < 0) return select(i);
                    const next = [...tiles];
                    [next[pick], next[i]] = [v, next[pick]];
                    swap(next);
                    select(-1);
                  }}
                />
              ))}
            </div>
            <p aria-live="polite">
              {solved
                ? w("Perfect!", "মিলে গেছে!", "أحسنت!")
                : w(
                    "Tap two pieces to swap them",
                    "দুটো টুকরোয় ট্যাপ করলে জায়গা বদলাবে",
                    "المس قطعتين لتبديلهما",
                  )}
            </p>
          </>
        )}
        {step === 3 && (
          <div className="moonLetter" tabIndex={0}>
            {card.to && (
              <strong>
                {card.to},<br />
              </strong>
            )}
            {card.note ||
              w(
                "May the smallest moments light up your whole year.",
                "আজকের ছোট ছোট আনন্দগুলো সারা বছর তোমার দিনগুলো আলো করে রাখুক।",
                "لتضئ لحظات الفرح الصغيرة عامك كله.",
              )}
            <br />
            <em>♡ {card.from}</em>
          </div>
        )}
        {step === 4 && (
          <>
            <div className="moonAlbum">
              {card.photos?.length ? (
                card.photos.map((src, i) => (
                  <figure key={i}>
                    <img src={src} alt="" />
                    <figcaption>{card.captions?.[i]}</figcaption>
                  </figure>
                ))
              ) : (
                <div className="moonPrint" style={{ backgroundImage: moonArt }} />
              )}
            </div>
            <p>
              {card.to} ♡ {card.from}
            </p>
          </>
        )}
        {(step === 2 || step === 4) && (
          <div className="moonRain" aria-hidden>
            {Array.from({ length: 24 }, (_, i) => (
              <i
                key={i}
                style={{
                  left: ((i * 37) % 100) + "%",
                  animationDelay: (i % 7) * 0.16 + "s",
                }}
              >
                {i % 2 ? "✦" : "♥"}
              </i>
            ))}
          </div>
        )}
        <button
          type="button"
          className="moonNext"
          onClick={() => {
            if(step===1&&!blown){blow(true);return;}
            blow(false);
            if (step === 4) {
              swap(initial);
              select(-1);
            }
            set((step + 1) % 5);
          }}
        >
          {step===1&&blown?w("Open the puzzle","পাজল খুলি","افتح اللغز"):step === 2 && !solved
            ? w("Skip puzzle", "পাজল বাদ দিন", "تخطّ اللغز")
            : actions[step]}
        </button>
        {finish && step === 4 && (
          <button type="button" className="moonDone" onClick={finish}>
            {w("View card", "কার্ড দেখি", "عرض البطاقة")}
          </button>
        )}
      </div>
    </section>
  );
}
