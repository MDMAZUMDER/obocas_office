"use client";
import { useShop } from "./shop";
import { useEffect, useState } from "react";
import { useLocale } from "next-intl";
import { editions, lines } from "./editions";
import { useWords, useTitles } from "./extras";

export function Bear({ party = false }: { party?: boolean }) {
  return (
    <svg className="bear" viewBox="0 0 168 118" aria-hidden="true">
      <g strokeWidth="4" strokeLinecap="round">
        {Array.from({ length: 16 }, (_, i) => (
          <path
            key={i}
            d="M0 0l2 3"
            stroke={["#ff7eae", "#ffc743", "#a879fa", "#5ed8cd"][i % 4]}
            transform={`translate(${((i * 47 + 13) % 149) + 7} ${((i * 33 + 5) % 88) + 10}) rotate(${i * 55})`}
          />
        ))}
      </g>
      <g
        className="bear-body"
        stroke="#412c38"
        strokeLinejoin="round"
        strokeWidth="2.6"
        fill={party ? "#ffe27a" : "#fffefa"}
      >
        <path d="M57 95Q51 73 64 70H104Q119 79 111 98Q89 110 57 95Z" />
        <path d="M53 47C39 23 61 14 71 32Q84 28 97 32C108 13 130 26 115 47C137 99 31 99 53 47Z" />
        <g stroke="none" fill="#ffb2c0">
          <ellipse cx="64" cy="64" rx="7" ry="4" />
          <ellipse cx="104" cy="64" rx="7" ry="4" />
        </g>
        <g className="bear-eyes">
          <circle cx="71" cy="58" r="1.2" />
          <circle cx="97" cy="58" r="1.2" />
        </g>
        <path
          d="M78 62q3 6 6 0q3 6 6 0"
          fill="none"
          strokeLinecap="round"
          strokeWidth="2"
        />
        {party ? (
          <>
            <path d="M68 33L84 3L100 33Z" fill="#ff8fb6" />
            <path d="M74 22l18-3" stroke="#fff6c2" strokeWidth="5" />
            <circle cx="84" cy="6" r="5" fill="#ffdd65" />
            <rect x="42" y="82" width="84" height="21" rx="8" fill="#fb93b6" />
            <path
              d="M43 89q11 10 21 0q9 11 20 0q11 11 20 0q11 10 21 0"
              stroke="white"
              fill="none"
              strokeWidth="4"
            />
          </>
        ) : (
          [58, 110].map((x) => (
            <polygon
              className="bear-pom"
              key={x}
              fill="#fff090"
              points={Array.from({ length: 32 }, (_, i) => {
                const a = (i * Math.PI) / 16,
                  r = i % 2 ? 16 : 20;
                return x + Math.cos(a) * r + "," + (84 + Math.sin(a) * r);
              }).join(" ")}
            />
          ))
        )}
      </g>
    </svg>
  );
}
function Dots() {
  return (
    <div className="lights" aria-hidden="true">
      <i />
      <i />
      <i />
    </div>
  );
}
function Feature({ i, label }: { i: number; label: string }) {
  const paths = [
    "M14 2 4 14h7l-1 8 10-12h-7z",
    "M3 3h6v6H3zM15 3h6v6h-6zM3 15h6v6H3zM15 15h2v2h-2zM21 14v4m-6 3h6",
    "M13 4H4v16h16v-9M9 15l1-4L19 2l3 3-9 9z",
    "M12 21C8 17 2 13 2 8a5.4 5.4 0 0 1 10-3 5.4 5.4 0 0 1 10 3c0 5-6 9-10 13Z",
  ];
  return (
    <li>
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <path d={paths[i]} />
      </svg>
      {label}
    </li>
  );
}
export function Birthday({ choose }: { choose: (id: number) => void }) {
  const w = useWords(),
    [step, go] = useState(0);
  const [preview, setPreview] = useState<string | null>(null);
  useEffect(() => {
    setPreview(new URLSearchParams(window.location.search).get("theme"));
  }, []);
  const config = useShop(),
    legacy = (preview === "classic" || preview === "ribbon" ? preview : config.homeTheme) !== "ribbon",
    active = Array.from({ length: editions.length }, (_, i) => i).filter(
      (i) => !config.hidden.includes(i),
    );
  const [choice, pick] = useState<number | null>(null),
    id = choice !== null && active.includes(choice) ? choice : config.featured,
    titles = useTitles(),
    story = lines(id, useLocale()),
    look = config.designs[id],
    classic = id === 0 && !look,
    sample = look?.intro || story[1];
  function turn(direction: number) {
    pick(
      active[(active.indexOf(id) + active.length + direction) % active.length],
    );
    go(0);
  }
  const intro = w(
    legacy ? "Heyy Cutiepie!!" : "Hey, birthday star!",
    "এই যে, প্রিয়!",
    "مرحباً يا جميل!",
  );
  const labels = w(
    "Quick to create|Instant QR code|Easy to customize|Personal & meaningful",
    "ঝটপট তৈরি|সঙ্গে কিউআর কোড|নিজের মতো সাজান|প্রিয়জনের জন্য",
    "إنشاء سريع|رمز QR فوري|سهل التخصيص|لمسة شخصية",
  ).split("|");
  return (
    <section
      className={
        "birthday-hero feature theme" + id + (legacy ? " classic-hero" : "")
      }
    >
      <div className="invitation">
        <div className="tag">
          <span aria-hidden="true">{legacy ? "☆" : "✦"}</span>
          {legacy
            ? w(
                "Customizable template",
                "নিজের মতো সাজানোর থিম",
                "قالب قابل للتخصيص",
              )
            : w("Made personal", "নিজের মতো করে সাজান", "قالب قابل للتخصيص")}
        </div>
        {classic ? (
          <>
            <h1>
              {w("Birthday", "জন্মদিনের", "عيد ميلاد")}
              <em>
                {legacy
                  ? w("Wish 01", "শুভেচ্ছা ০১", "أمنية ٠١")
                  : w("Wishes", "শুভেচ্ছা", "سعيد")}
              </em>
            </h1>
            <p>
              {legacy
                ? w(
                    "Make their birthday a little sweeter with a wish, a photo and your song.",
                    "একটা ছবি, প্রিয় গান আর আপনার নিজের কথায় সাজান জন্মদিনের চমক।",
                    "صورة وأغنية وكلمات منك لمفاجأة ميلاد تظل في الذاكرة.",
                  )
                : w(
                    "Turn your photos and a personal note into a birthday surprise.",
                    "প্রিয় ছবি আর নিজের কথায় সাজান জন্মদিনের চমক। পাঠিয়ে দিন একটি লিংকে।",
                    "صورة وأغنية وكلمات منك لمفاجأة ميلاد تظل في الذاكرة.",
                  )}{" "}
              <span>♡</span>
            </p>
          </>
        ) : (
          <div className="featured-copy" aria-live="polite">
            <h1>{titles[id]}</h1>
            <p>“{sample}”</p>
          </div>
        )}
        <ul>
          {labels.map((label, i) => (
            <Feature label={label} i={i} key={i} />
          ))}
        </ul>
        <button className="make" onClick={() => choose(id)}>
          ✧　{w("Make it yours", "গিফট তৈরি করুন", "صمّم هديتك")}　<span>→</span>
        </button>
      </div>
      <div className="showcase">
        <div className="sprinkles" aria-hidden="true">
          {["♥", "✦", "♥", "★", "★", "♥", "♥", "♥", "✦", "✦", "♥"].map(
            (v, i) => (
              <i key={i}>{v}</i>
            ),
          )}
        </div>
        {!legacy && (
          <svg className="gift-bow" viewBox="0 0 160 124" aria-hidden="true">
            <defs>
              <linearGradient id="silk" x2=".3" y2="1">
                <stop stopColor="#ffbeba" />
                <stop offset=".4" stopColor="#fc7192" />
                <stop offset=".8" stopColor="#d52662" />
                <stop offset="1" stopColor="#9b174e" />
              </linearGradient>
              <linearGradient id="fold">
                <stop stopColor="#ab174a" />
                <stop offset=".6" stopColor="#ff7d93" />
                <stop offset="1" stopColor="#cf205a" />
              </linearGradient>
            </defs>
            {[false, true].map((flip) => (
              <g
                key={String(flip)}
                transform={flip ? "translate(160 0) scale(-1 1)" : undefined}
              >
                <path
                  d="M80 44Q63 89 21 107L26 86L5 80Q48 75 71 38"
                  fill="url(#silk)"
                />
                <path
                  d="M79 46C30-12 10-5 7 40C3 76 35 73 79 52Z"
                  fill="url(#silk)"
                />
                <path
                  d="M75 51C44 34 14 36 16 54C18 71 54 59 75 51"
                  fill="url(#fold)"
                />
                <path
                  d="M17 28Q21-7 58 29"
                  stroke="#ffd5cc"
                  strokeWidth="3"
                  fill="none"
                  opacity=".72"
                />
              </g>
            ))}
            <rect
              x="66"
              y="32"
              width="28"
              height="34"
              rx="10"
              fill="url(#silk)"
            />
          </svg>
        )}
        <div className="glass" key={id}>
          <div className="glass-bar">
            <Dots />
            <b>obocas.com</b>
            <Dots />
          </div>
          <div
            className="moment"
            data-step={step}
            key={step}
            aria-live="polite"
          >
            <Bear party={step !== 0} />
            {!legacy && step === 2 && (
              <div className="wish-burst" aria-hidden>
                {Array.from({ length: 16 }, (_, i) => (
                  <i
                    key={i}
                    style={{
                      left: ((i * 37) % 97) + "%",
                      animationDelay: (i % 5) * 0.12 + "s",
                    }}
                  />
                ))}
              </div>
            )}
            <small>
              {
                [
                  classic ? intro : titles[id],
                  w(
                    "A little note for you",
                    "তোমার জন্য চিঠি",
                    "رسالة صغيرة لك",
                  ),
                  w("With love", "ভালোবাসা রইল", "مع الحب"),
                ][step]
              }
            </small>
            <h2>
              {
                [
                  classic
                    ? w(
                        "I hope you will like it",
                        "আশা করি তোমার ভালো লাগবে",
                        "أتمنى أن تنال إعجابك",
                      )
                    : sample,
                  w("Ready to open it?", "খুলে দেখবে?", "هل أنت مستعد؟"),
                  classic
                    ? w("Happy birthday!", "শুভ জন্মদিন!", "عيد ميلاد سعيد!")
                    : story[3],
                ][step]
              }
            </h2>
            <div className="demo-actions">
              <button onClick={() => (step === 2 ? choose(id) : go(step + 1))}>
                {
                  [
                    w("Yayyy Show Me!", "দেখি তো!", "أرني!"),
                    w("Yes!", "হ্যাঁ!", "نعم!"),
                    w("Make mine", "আমিও বানাব", "صمّم هديتي"),
                  ][step]
                }
              </button>
              <button onClick={() => (step ? go(0) : go(1))}>
                {step
                  ? w("Start over", "আবার দেখি", "من البداية")
                  : w("Let’s go", "চলো", "هيا")}
              </button>
            </div>
          </div>
        </div>
        {legacy ? (
          <div className="mini" aria-hidden="true">
            <Dots />
            <Bear party />
            <small>
              {w("A little note for you", "তোমার জন্য চিঠি", "رسالة لك")}
            </small>
            <strong>
              {w("Ready to open it?", "খুলে দেখবে?", "هل تفتحها؟")}
            </strong>
            <div>
              <span>{w("Yes!", "হ্যাঁ", "نعم")}</span>
              <span>{w("No", "না", "لا")}</span>
            </div>
          </div>
        ) : (
          <div className="mini" aria-hidden="true">
            <Bear party />
            <svg viewBox="0 0 190 122" aria-hidden="true">
              <path
                d="M3 11Q3 3 12 3H178Q187 3 187 11V110Q187 119 178 119H12Q3 119 3 110Z"
                fill="#ef7898"
              />
              <path d="M3 9L98 80L187 9V111H3Z" fill="#ffb7c9" />
              <path
                d="M3 110L83 53Q95 43 107 53L187 110Q187 119 177 119H13Q3 119 3 110"
                fill="#ffd7dc"
              />
              <path
                d="M10 109L82 60M180 109L108 60"
                stroke="#eb819f"
                strokeDasharray="4 4"
                fill="none"
              />
              <path
                d="M95 90C61 69 83 51 95 65C107 51 129 69 95 90"
                fill="#d91c59"
              />
            </svg>
          </div>
        )}
      </div>
      <div className="issue-nav">
        <button
          type="button"
          className="plain"
          aria-label={w("Previous theme", "আগের থিম", "القالب السابق")}
          onClick={() => turn(-1)}
        >
          ←
        </button>
        <output dir="ltr">
          {String(active.indexOf(id) + 1).padStart(2, "0")} / {active.length}
        </output>
        <button
          type="button"
          className="plain"
          aria-label={w("Next theme", "পরের থিম", "القالب التالي")}
          onClick={() => turn(1)}
        >
          →
        </button>
      </div>
    </section>
  );
}
