"use client";
import { paperStyle, useShop } from "./shop";
import { useState } from "react";
import { Opening, useSample } from "./opening";
import { Drawing } from "./illustrations";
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
        <circle cx="71" cy="58" r="1.2" />
        <circle cx="97" cy="58" r="1.2" />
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
  const config = useShop(),
    active = Array.from({ length: 20 }, (_, i) => i).filter(
      (i) => !config.hidden.includes(i),
    );
  const [choice, pick] = useState<number | null>(null),
    id = choice !== null && active.includes(choice) ? choice : config.featured,
    titles = useTitles(),
    sample = useSample();
  function turn(direction: number) {
    pick(
      active[(active.indexOf(id) + active.length + direction) % active.length],
    );
    go(0);
  }
  const intro = w("Heyy Cutiepie!!", "এই যে, প্রিয়!", "مرحباً يا جميل!");
  const labels = w(
    "Quick to create|Instant QR code|Easy to customize|Personal & meaningful",
    "ঝটপট তৈরি|সঙ্গে কিউআর কোড|নিজের মতো সাজান|প্রিয়জনের জন্য",
    "إنشاء سريع|رمز QR فوري|سهل التخصيص|لمسة شخصية",
  ).split("|");
  return (
    <section className={"birthday-hero feature theme" + id}>
      <div className="invitation">
        <div className="tag">
          <span>☆</span>
          {w(
            "Customizable template",
            "নিজের মতো সাজানোর থিম",
            "قالب قابل للتخصيص",
          )}
        </div>
        {id === 0 && !config.designs[0] ? (
          <>
            <h1>
              {w("Birthday", "জন্মদিনের", "عيد ميلاد")}
              <em>{w("Wish 01", "শুভেচ্ছা ০১", "أمنية ٠١")}</em>
            </h1>
            <p>
              {w(
                "Make their birthday a little sweeter with a wish, a photo and your song.",
                "একটা ছবি, প্রিয় গান আর আপনার নিজের কথায় সাজান জন্মদিনের চমক।",
                "صورة وأغنية وكلمات منك لمفاجأة ميلاد تظل في الذاكرة.",
              )}{" "}
              <span>♡</span>
            </p>
          </>
        ) : (
          <div className="featured-copy" aria-live="polite">
            <h1>{titles[id]}</h1>
            <p>“{sample(id)}”</p>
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
      {id === 0 && !config.designs[0] ? (
        <div className="showcase">
          <div className="sprinkles" aria-hidden="true">
            {["♥", "✦", "♥", "★", "★", "♥", "♥", "♥", "✦", "✦", "♥"].map(
              (v, i) => (
                <i key={i}>{v}</i>
              ),
            )}
          </div>
          <div className="glass">
            <div className="glass-bar">
              <Dots />
              <b>obocas.com</b>
              <Dots />
            </div>
            <div className="moment" key={step} aria-live="polite">
              <Bear party={step !== 0} />
              <small>
                {
                  [
                    intro,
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
                    w(
                      "I hope you will like it",
                      "আশা করি তোমার ভালো লাগবে",
                      "أتمنى أن تنال إعجابك",
                    ),
                    w("Ready to open it?", "খুলে দেখবে?", "هل أنت مستعد؟"),
                    w("Happy birthday!", "শুভ জন্মদিন!", "عيد ميلاد سعيد!"),
                  ][step]
                }
              </h2>
              <div className="demo-actions">
                <button
                  onClick={() => (step === 2 ? choose(id) : go(step + 1))}
                >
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
        </div>
      ) : (
        <div
          style={paperStyle(config.designs[id])}
          className="featured-paper"
          key={id}
        >
          <div className="stamp" aria-hidden="true">
            obocas.com　·　{String(id + 1).padStart(2, "0")}
          </div>
          {step === 0 ? (
            <Opening id={id} onReveal={() => go(1)} />
          ) : (
            <>
              <Drawing id={id} />
              <article>
                <h2>{titles[id]}</h2>
                <p>{sample(id)}</p>
              </article>
              <button className="plain repeat" onClick={() => go(0)}>
                {w("Play again", "আবার দেখুন", "إعادة العرض")}
              </button>
            </>
          )}
        </div>
      )}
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
