import { useState, useEffect, useRef } from "react";
import type { Card } from "@/lib/card";
import { useCopy, useShop } from "./shop";
const order = [0, 1, 2, 3, 4, 5, 6, 7, 8],
  mixed = [4, 7, 8, 6, 3, 1, 2, 5, 0];
const landscape =
  'url("data:image/svg+xml,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="#7871b9"/><stop offset=".54" stop-color="#ffac9e"/><stop offset="1" stop-color="#ffe7bb"/></linearGradient></defs><rect width="300" height="300" fill="url(#s)"/><circle cx="205" cy="123" r="45" fill="#fff0c2"/><path d="M0 70Q80 180 190 160L300 119V300H0" fill="#bc7290"/><path d="M0 165Q120 155 141 174Q245 126 300 155V300H0" fill="#855984"/><path d="M0 177H300V300H0" fill="url(#s)"/><path stroke="#fff5c2" stroke-width="4" d="M177 185h53m-78 11h85m-52 14h36m-43 18h55m-66 15h35"/><path fill="#382d59" d="M0 201Q111 314 300 227V300H0"/><path fill="none" stroke="#422d4c" stroke-width="3" d="M57 267Q83 170 54 86M60 73Q67 60 73 73Q80 60 86 73M142 50q6-9 12 0q6-9 12 0"/><path fill="#ff456c" d="M54 103C-18 58 33 9 54 49C82 9 125 59 54 103"/><path fill="#fff" opacity=".7" d="M30 46q-13 6-4 20Z"/></svg>`,
  ) +
  '")';
function Garland() {
  return (
    <svg className="roseSpray" viewBox="0 0 170 164" aria-hidden="true">
      <g fill="none" stroke="#b58b51" strokeWidth="1.2">
        <path d="M9 156Q1 5 161 11M25 49Q42 20 124 32M35 46Q3 70 31 129" />
      </g>
      {[
        [25, 92, -35],
        [20, 114, 32],
        [60, 20, 55],
        [95, 14, 75],
        [116, 18, 115],
        [48, 32, 130],
        [27, 80, 145],
      ].map(([x, y, r], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
          <path
            fill={i % 2 ? "#779589" : "#9bb3a0"}
            d="M0 0Q-16-19 1-38Q15-15 0 0"
          />
          <path stroke="#ffefc9" d="M0 0V-29" />
        </g>
      ))}
      {[
        [33, 32, 1],
        [75, 17, 0.65],
        [15, 69, 0.56],
      ].map(([x, y, z], j) => (
        <g key={j} transform={`translate(${x} ${y}) scale(${z})`}>
          {["#ffe0dc", "#f496a0", "#d75375"].map((color, k) => (
            <g
              key={color}
              transform={`rotate(${k * 33}) scale(${1 - k * 0.27})`}
            >
              {[0, 72, 144, 216, 288].map((r) => (
                <path
                  key={r}
                  transform={`rotate(${r})`}
                  d="M-6 3C-39-7-22-36-8-30C10-38 28-17 3 4Z"
                  fill={color}
                  stroke="#fff4df"
                  strokeWidth="1.2"
                />
              ))}
            </g>
          ))}
          <circle r="6" fill="#a52952" />
          <path
            d="M-4 3q10 1 6-6q-6-3-4 3"
            fill="none"
            stroke="#ffcd9c"
            strokeWidth="2"
          />
        </g>
      ))}
      {[
        [47, 79],
        [56, 64],
        [36, 121],
        [99, 38],
        [138, 14],
      ].map(([x, y]) => (
        <path
          key={x}
          transform={`translate(${x} ${y})`}
          fill="#d49847"
          d="M0-7L2-1L6 0L2 1L0 7L-2 1L-6 0L-2-1Z"
        />
      ))}
    </svg>
  );
}
export function PartyCake({ stage }: { stage: number }) {
  return (
    <span className={"pCake " + (stage >= 3 ? "cut" : "")} aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <i key={i} className={stage >= 2 ? "out" : ""} />
      ))}
      {[0, 1, 2].map((i) => (
        <b key={i} style={{ width: 54 + i * 22 + "%" }}>
          <span />
        </b>
      ))}
      <em />
    </span>
  );
}
export function Party({
  card,
  finish,
  title,
}: {
  card: Card;
  finish?: () => void;
  title: string;
}) {
  const w = useCopy(),
    d = useShop().designs[1],
    demo = !finish;
  const [step, go] = useState(demo ? -1 : 0),
    [pin, enter] = useState(""),
    [bad, error] = useState(false),
    [tiles, set] = useState(mixed),
    [pick, select] = useState(-1);
  const solved = tiles.every((x, i) => x === i),
    photo = card.photos?.[0] || d?.image;
  const birthday = w("Happy birthday", "শুভ জন্মদিন", "عيد ميلاد سعيد");
  const more = w("Continue", "এগিয়ে যাই", "متابعة");
  const text = [
    more,
    w("Blow out the candles", "মোমবাতি নেভাই", "أطفئ الشموع"),
    w("Cut the cake", "কেক কাটি", "اقطع الكعكة"),
    more,
    more,
    w("Open the envelope", "খাম খুলি", "افتح الظرف"),
    w("Reveal my surprise", "চমক দেখি", "اكشف المفاجأة"),
    w("Celebrate", "উদযাপন করি", "لنحتفل"),
    w("Play again", "আবার দেখি", "إعادة"),
  ];
  const headings = [
    birthday,
    w("Make a wish", "একটা ইচ্ছে করো", "تمنّ أمنية"),
    w("Wish made!", "এবার কেক কাটো", "حان وقت الكعكة"),
    w("Your first slice", "প্রথম টুকরোটা তোমার", "أول قطعة لك"),
    w("Find the memory", "স্মৃতিটা মেলাও", "رتب الذكرى"),
    w("A letter for you", "তোমার জন্য চিঠি", "رسالة لك"),
    card.to || birthday,
    w("One more surprise", "আরও একটা চমক", "مفاجأة أخرى"),
    birthday,
  ];
  const [leaving, transition] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (!leaving) return;
    const timer = setTimeout(() => {
      transition(false);
      go(step + 1);
    }, 620);
    return () => clearTimeout(timer);
  }, [leaving, step]);
  useEffect(() => {
    if (step >= 0) heading.current?.focus({ preventScroll: true });
  }, [step]);
  function next() {
    if (leaving) return;
    if (
      [-1, 5, 7].includes(step) &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      transition(true);
      return;
    }
    if (step === 8) {
      go(demo ? -1 : 0);
      enter("");
      set(mixed);
      select(-1);
    } else go(step + 1);
  }
  return (
    <section className="partyGift" data-step={step} data-leaving={leaving}>
      <div key={step} className="partyPaper">
        <Garland />
        <Garland />
        {step >= 0 && (
          <div className="roseSteps" aria-hidden>
            {headings.map((_, i) => (
              <i
                key={i}
                className={i === step ? "now" : i < step ? "done" : ""}
              />
            ))}
          </div>
        )}
        {(step === 0 || step === 8) && (
          <div className="pBalloons" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </div>
        )}
        {[0, 2, 6, 8].includes(step) && (
          <div className="pPetals" aria-hidden>
            {Array.from({ length: 36 }, (_, i) => (
              <i
                key={i}
                style={{
                  left: ((i * 37) % 100) + "%",
                  animationDelay: (i % 13) * 0.12 + "s",
                }}
              />
            ))}
          </div>
        )}
        <small>{card.date || title}</small>
        {step === -1 ? (
          <>
            <div className="pLock" aria-hidden>
              <svg viewBox="0 0 160 156" aria-hidden="true">
                <defs>
                  <linearGradient id="foil">
                    <stop stopColor="#b67334" />
                    <stop offset=".32" stopColor="#fff4c0" />
                    <stop offset=".62" stopColor="#d9944d" />
                    <stop offset="1" stopColor="#ffe6a5" />
                  </linearGradient>
                  <radialGradient id="ruby" cx=".34" cy=".2" r=".8">
                    <stop stopColor="#ffadab" />
                    <stop offset=".52" stopColor="#ec476b" />
                    <stop offset="1" stopColor="#a81c43" />
                  </radialGradient>
                </defs>
                <path
                  className="shackle"
                  d="M49 71V40a31 31 0 0 1 62 0V71"
                  stroke="url(#foil)"
                  strokeWidth="13"
                  fill="none"
                />
                <path
                  fill="url(#ruby)"
                  stroke="url(#foil)"
                  strokeWidth="5"
                  d="M80 148C-62 58 55 9 80 67C105 9 222 58 80 148Z"
                />
                <path
                  d="M30 73q5-15 19-14"
                  stroke="#fff3df"
                  strokeWidth="5"
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  fill="#641631"
                  stroke="#ffcf89"
                  strokeWidth="3"
                  d="M76 99a10 10 0 1 1 8 0l5 16H71Z"
                />
              </svg>
            </div>
            <h2>{w("Just for you", "শুধু তোমার জন্য", "لك وحدك")}</h2>
            <label>
              {w("Preview PIN", "প্রিভিউ PIN", "رمز المعاينة")} · 0000
              <input
                aria-invalid={bad}
                type="password"
                dir="ltr"
                inputMode="numeric"
                maxLength={4}
                value={pin}
                onChange={(e) => {
                  enter(
                    e.target.value
                      .replace(/[০-৯٠-٩]/g, (x) =>
                        String(x.charCodeAt(0) - (x >= "০" ? 2534 : 1632)),
                      )
                      .replace(/\D/g, ""),
                  );
                  error(false);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    if (pin === "0000") next();
                    else error(true);
                  }
                }}
              />
            </label>
            {bad && (
              <p role="alert">
                {w("Try 0000", "0000 দিয়ে চেষ্টা করো", "جرب 0000")}
              </p>
            )}
            <button
              type="button"
              className="pAction"
              onClick={() => (pin === "0000" ? next() : error(true))}
            >
              {w("Unlock", "লক খুলি", "فتح")}
            </button>
          </>
        ) : (
          <>
            <h2 tabIndex={-1} ref={heading} aria-live="polite">
              {headings[step]}
            </h2>
            {step === 0 && (
              <>
                <div className="pHeart" aria-hidden>
                  ♥
                </div>
                <strong>
                  {card.to ||
                    d?.intro ||
                    w("Today is all yours", "আজকের দিনটা তোমার", "اليوم لك")}
                </strong>
              </>
            )}
            {step >= 1 && step <= 3 && <PartyCake stage={step} />}
            {step === 4 && (
              <>
                <p aria-live="polite">
                  {solved
                    ? w("Beautiful!", "মিলে গেছে!", "رائع!")
                    : w(
                        "Tap two pieces to swap",
                        "দুটি টুকরো ছুঁয়ে জায়গা বদলাও",
                        "المس قطعتين لتبديلهما",
                      )}
                </p>
                <div dir="ltr" className="pTiles" data-solved={solved}>
                  {tiles.map((v, i) => (
                    <button
                      key={i}
                      type="button"
                      aria-label={String(i + 1)}
                      aria-pressed={pick === i}
                      style={{
                        backgroundImage: photo
                          ? 'url("' + encodeURI(photo) + '")'
                          : landscape,
                        backgroundPosition:
                          (v % 3) * 50 + "% " + Math.floor(v / 3) * 50 + "%",
                      }}
                      onClick={() => {
                        if (solved) return;
                        if (pick < 0) return select(i);
                        const n = [...tiles];
                        [n[i], n[pick]] = [n[pick], v];
                        set(n);
                        select(-1);
                      }}
                    />
                  ))}
                </div>
              </>
            )}
            {step === 5 && (
              <button
                type="button"
                className="pMail"
                aria-label={text[5]}
                onClick={next}
              >
                <span>♥</span>
              </button>
            )}
            {step === 6 && (
              <article tabIndex={0}>
                {demo && !d?.note
                  ? w(
                      "I hope you always find a reason to laugh until your cheeks hurt. Save a slice of cake for me, and a whole evening for our next adventure. Happy birthday!",
                      "তোমার হাসির একটা দারুণ ব্যাপার আছে। পাশে থাকলে আমারও হাসি পায়। এ বছর এমন অনেক দিন আসুক, যেদিন হাসতে হাসতে দুজনেরই গাল ব্যথা হয়ে যাবে। আমার জন্য এক টুকরো কেক রেখো। শুভ জন্মদিন!",
                      "ضحكتك تجعلني أبتسم دائماً. أتمنى أن يمتلئ عامك بأيام نضحك فيها معاً حتى تؤلمنا خدودنا. احتفظ لي بقطعة كعك. عيد ميلاد سعيد!",
                    )
                  : card.note || d?.note || birthday}
                <br />
                <em>♡ {card.from}</em>
              </article>
            )}
            {step === 7 && (
              <>
                <div className="pParcel" aria-hidden>
                  <i />
                </div>
                <p>
                  {card.reasons?.[0] ||
                    w(
                      "I saved a little birthday magic for you.",
                      "একটা ছোট্ট উপহার তোমার অপেক্ষায়।",
                      "هدية صغيرة تنتظرك",
                    )}
                </p>
              </>
            )}
            {step === 8 && (
              <>
                <div className="pPhotos">
                  {card.photos?.length ? (
                    card.photos.map((src, i) => (
                      <figure key={i}>
                        <img src={src} alt="" />
                        <figcaption>{card.captions?.[i]}</figcaption>
                      </figure>
                    ))
                  ) : (
                    <div className="pHeart">♥</div>
                  )}
                </div>
                <strong>
                  {card.to} ♡ {card.from}
                </strong>
              </>
            )}
            {step === 4 && !solved ? (
              <button
                type="button"
                className="pAction"
                onClick={() => {
                  set(order);
                  select(-1);
                }}
              >
                {w("Solve for me", "নিজে থেকেই মিলিয়ে দাও", "حل تلقائي")}
              </button>
            ) : (
              <button type="button" className="pAction" onClick={next}>
                {text[step]}
              </button>
            )}
            {finish && step === 8 && (
              <button type="button" className="plain" onClick={finish}>
                {w("View card", "কার্ড দেখি", "عرض البطاقة")}
              </button>
            )}
          </>
        )}
      </div>
    </section>
  );
}
