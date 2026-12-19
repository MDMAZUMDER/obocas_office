"use client";
import { useState } from "react";
import { Drawing } from "./illustrations";
import { useWords, useTitles } from "./extras";

export function jump(id: string) {
  document.getElementById(id)?.scrollIntoView({
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "instant"
      : "smooth",
  });
}

function Friends() {
  return (
    <svg
      className="friends"
      viewBox="0 0 210 164"
      fill="#bb805d"
      stroke="#593846"
      strokeWidth="3"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <ellipse
        fill="#6593be"
        opacity=".22"
        cx="106"
        cy="148"
        rx="77"
        ry="9"
        stroke="none"
      />
      <path d="M115 48C105 28 135 19 135 37Q148 34 156 42C166 22 186 43 170 55Q191 92 157 102Q179 143 149 141L114 140Q93 132 102 99Q85 78 115 48Z" />
      <ellipse cx="134" cy="83" rx="14" ry="12" fill="#ffe8d1" stroke="none" />
      <path
        d="M139 69q5-6 10 0m-17 10q2 7 7 2"
        fill="none"
        strokeLinecap="round"
      />
      <ellipse cx="156" cy="78" rx="7" ry="4" fill="#f29b88" stroke="none" />
      <path
        fill="#fffaf2"
        d="M47 63C30 43 54 28 66 47Q80 42 95 46C99 26 126 39 119 56Q140 79 118 102Q142 109 126 120L112 119Q116 140 103 139Q98 156 85 145H67Q51 154 50 138Q33 134 49 107Q25 89 47 63Z"
      />
      <path d="M143 103Q125 88 111 100Q100 117 128 116" strokeLinecap="round" />
      <path d="M95 78q5-7 10 0" strokeLinecap="round" fill="none" />
      <ellipse cx="89" cy="87" rx="8" ry="5" fill="#ffacb4" stroke="none" />
      <g stroke="none" fill="#f75172">
        <path id="valentine" d="M82 24C48 8 76-7 82 7C95-7 110 10 82 24" />
        <use href="#valentine" transform="translate(137 11) scale(.6)" />
        <use href="#valentine" transform="translate(-19 115) scale(.55)" />
      </g>
    </svg>
  );
}
export function Banner() {
  const w = useWords();
  return (
    <div className="notice">
      {w("20 free gift themes", "২০টি ফ্রি গিফট থিম", "٢٠ قالباً مجانياً")}{" "}
      <i>✦</i>{" "}
      {w(
        "Send a link or print a QR code",
        "লিংক পাঠান বা কিউআর প্রিন্ট করুন",
        "أرسل رابطاً أو اطبع الرمز",
      )}
      <span>　✦　{w("No app needed", "অ্যাপ লাগে না", "بلا تطبيق")}</span>
    </div>
  );
}
export function Hero({
  choose,
  preview,
}: {
  preview: (id: number) => void;
  choose: (id: number) => void;
}) {
  const w = useWords(),
    titles = useTitles();
  const [index, move] = useState(0);
  const order = [
    8, 0, 5, 12, 4, 19, 3, 2, 9, 1, 10, 14, 15, 17, 16, 11, 7, 18, 6, 13,
  ];
  const id = order[index];
  function phone(offset: number) {
    const n = order[(index + offset + 20) % 20];
    return (
      <div className={"mock phone" + offset + " theme" + n} key={n}>
        <i />
        {n === 8 ? <Friends /> : <Drawing id={n} />}
        <strong>{titles[n]}</strong>
        {offset === 0 && (
          <button onClick={() => preview(id)}>
            {w("Preview", "দেখে নিন", "معاينة")} →
          </button>
        )}
      </div>
    );
  }
  return (
    <section className="front">
      <div className="snowline" aria-hidden="true">
        <svg viewBox="0 0 1440 115" preserveAspectRatio="none">
          <path
            fill="#d3e4ff"
            d="M0 70Q230 94 393 47T740 58Q1056 0 1440 55V115H0Z"
          />
          <path fill="#e5efff" d="M0 94Q400 62 650 88T1250 68L1440 61V115H0Z" />
        </svg>
      </div>
      <div className="trees" aria-hidden="true">
        <Drawing id={4} />
        <Drawing id={4} />
      </div>
      <div className="intro">
        <small>
          {w(
            "Personalized digital gifts",
            "ডিজিটাল উপহার",
            "هدايا رقمية شخصية",
          )}
        </small>
        <h1>
          {w("More than a message.", "শুধু মেসেজ কেন?", "أكثر من رسالة.")}{" "}
          <em>{w("A little magic", "একটু চমক", "قليل من السحر")}</em>{" "}
          {w("they can open.", "থাকুক সঙ্গে।", "لمن تحب.")}
        </h1>
        <p>
          {w(
            "Turn your photos, music and a few words into a gift they can unwrap on their phone.",
            "প্রিয় ছবিগুলো, একটা গান আর আপনার নিজের কথায় বানান এমন এক উপহার, যা প্রিয়জন ফোনেই খুলতে পারবেন।",
            "حوّل صورك وأغنيتك وكلماتك إلى هدية يفتحها من تحب على هاتفه.",
          )}
        </p>
        <button className="start" onClick={() => choose(id)}>
          {w("Create your gift", "গিফট তৈরি করুন", "اصنع هديتك")}　→
        </button>
        <p className="hint">
          {w(
            "Free · Private link and QR included",
            "ফ্রি · সঙ্গে ব্যক্তিগত লিংক ও কিউআর কোড",
            "مجاناً · رابط خاص ورمز QR",
          )}
        </p>
      </div>
      <div className="deck">
        <div className="phones" dir="ltr">
          {phone(-1)}
          {phone(1)}
          {phone(0)}
        </div>
        <div className="picker">
          <button
            className="plain"
            aria-label={w("Previous theme", "আগের থিম", "السابق")}
            onClick={() => move((index + 19) % 20)}
          >
            ‹
          </button>
          <b aria-live="polite">{titles[id]}</b>
          <button
            className="plain"
            aria-label={w("Next theme", "পরের থিম", "التالي")}
            onClick={() => move((index + 1) % 20)}
          >
            ›
          </button>
        </div>
      </div>
    </section>
  );
}
export function Steps() {
  const w = useWords();
  return (
    <>
      <div className="trust">
        {w(
          "Instant link|Free to send|Encrypted gifts",
          "সঙ্গে সঙ্গে লিংক|পাঠাতে খরচ নেই|এনক্রিপ্ট করা উপহার",
          "رابط فوري|إرسال مجاني|هدايا مشفّرة",
        )
          .split("|")
          .map((x, i) => (
            <b key={i}>
              <i>{["ϟ", "♡", "✓"][i]}</i>
              {x}
            </b>
          ))}
      </div>
      <section className="steps" id="how">
        <small>{w("Three simple steps", "তিনটি সহজ ধাপ", "ثلاث خطوات")}</small>
        <h2>{w("How it works", "কীভাবে বানাবেন", "كيف تعمل؟")}</h2>
        <div>
          {w(
            "Pick a theme|Make it yours|Share the surprise",
            "থিম বেছে নিন|নিজের মতো সাজান|চমকে দিন প্রিয়জনকে",
            "اختر قالباً|أضف لمستك|شارك المفاجأة",
          )
            .split("|")
            .map((title, i) => (
              <section key={i}>
                <div>
                  <Drawing id={[5, 7, 12][i]} />
                  <b>0{i + 1}</b>
                </div>
                <h3>{title}</h3>
                <p>
                  {
                    w(
                      "Try the opening before you choose.|Add names, a note, photos or a song.|Send the link or print the QR code.",
                      "আগে খুলে দেখুন কোনটা সবচেয়ে ভালো লাগে।|নাম, চিঠি, ছবি বা গান যোগ করুন।|লিংক পাঠান বা কিউআর কোড প্রিন্ট করে দিন।",
                      "جرّب فتح الهدية قبل الاختيار.|أضف أسماء وصوراً أو أغنية.|شارك الرابط أو اطبع رمز الهدية.",
                    ).split("|")[i]
                  }
                </p>
              </section>
            ))}
        </div>
      </section>
    </>
  );
}
