"use client";
import { Imported } from "./imported";
import { Party, PartyCake } from "./party";
import { Moon, moonArt } from "./moon";
import { useEffect, useState, useRef, type CSSProperties } from "react";
import { useLocale } from "next-intl";
import type { Card } from "@/lib/card";
import { useShop, useCopy } from "./shop";
import { Art } from "./atelier";
import { clock, duration, editions, lines } from "./editions";
export function palette(id: number, color?: string, ink?: string) {
  return {
    "--night": color || "#" + editions[id][0],
    "--shine": "#" + editions[id][1],
    "--script": ink || "#fff9ef",
    "--cadence": 3 + (id % 6) * 0.57 + "s",
  } as CSSProperties;
}
export function Cover({ id }: { id: number }) {
  const d = useShop().designs[id];
  if(id===1 && !d?.image) return <span className="poster partyCover"><PartyCake stage={1}/></span>;
  if(id===0 && !d?.image) return <span className="poster" style={{backgroundImage:moonArt,backgroundSize:"cover",backgroundPosition:"center"}}/>;
  return (
    <span className="poster" style={palette(id, d?.color, d?.ink)}>
      <Art id={d?.art ?? id} photo={d?.image} />
      <span dir="ltr">▶　{clock(duration(id))}</span>
    </span>
  );
}
export function Premiere({
  choose,
  titles,
}: {
  choose: (id: number) => void;
  titles: string[];
}) {
  const shop = useShop(),
    w = useCopy(),
    lang = useLocale();
  const [index, go] = useState(0);
  const all = [
    shop.featured,
    ...titles
      .map((_, i) => i)
      .filter((i) => i !== shop.featured && !shop.hidden.includes(i)),
  ];
  const id = all[index % all.length],
    d = shop.designs[id],
    story = lines(id, lang);
  return (
    <section className={"premiere theme" + id}>
      <div>
        <small>
          Obocas　/　{w("Short films", "ছোট্ট সিনেমা", "أفلام قصيرة")}
        </small>
        <h1>
          {w("A story with", "একটা গল্প,", "حكاية")}
          <br />
          <em>{w("their name on it.", "শুধু তার জন্য।", "باسم من تحب")}</em>
        </h1>
        <p>
          {w(
            "Pick a film. Add your photos, a song and the words only you could write.",
            "ছবি, প্রিয় গান আর নিজের কথায় সাজান কাছের মানুষের জন্য ছোট্ট এক সিনেমা।",
            "اختر فيلماً وأضف صورك وأغنيتك وكلماتك.",
          )}
        </p>
        <button className="make" type="button" onClick={() => choose(id)}>
          {w("Make this gift", "গিফট তৈরি করুন", "صمم الهدية")}　↗
        </button>
        <a href="#collection">{w("All films", "সবগুলো দেখুন", "كل الأفلام")} ↓</a>
      </div>
      <div className="premiere-stage">
        <div key={id} className="theatre" style={palette(id, d?.color, d?.ink)}>
          <small dir="ltr">
            {String(id + 1).padStart(2, "0")}　/　{clock(duration(id))}
          </small>
          <Art id={d?.art ?? id} photo={d?.image} />
          <h2>{titles[id]}</h2>
          <p>{d?.intro || story[1]}</p>
        </div>
        <div className="filmnav" dir="ltr">
          {[-1, 1].map((n) => (
            <button
              key={n}
              type="button"
              className="plain"
              aria-label={
                n === 1
                  ? w("Next gift", "পরের গিফট", "التالي")
                  : w("Previous gift", "আগের গিফট", "السابق")
              }
              onClick={() => go((index + n + all.length) % all.length)}
            >
              {n === 1 ? "→" : "←"}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
export function Film(props: Parameters<typeof Classic>[0]) {
  if (props.card.design?.html) return <Imported {...props}/>;
  if(props.card.party===true && props.card.theme===1)return <Party {...props}/>;
  return props.card.moon === true && props.card.theme === 0 ? <Moon {...props} /> : <Classic {...props} />;
}
function Classic({
  card,
  title,
  finish,
  still = false,
}: {
  card: Card;
  title: string;
  finish?: () => void;
  still?: boolean;
}) {
  const w = useCopy(),
    lang = useLocale(),
    id = card.theme,
    d = useShop().designs[id],
    text = lines(id, lang);
  const [spark, light] = useState(0);
  const [time, seek] = useState(0),
    [playing, play] = useState(false),
    [started, start] = useState(false);
  const audio = useRef<HTMLAudioElement>(null),
    total = duration(id),
    unit = total / 9;
  const phase = Math.min(8, Math.floor(time / unit)),
    progress = (time % unit) / unit;
  const art = d?.art ?? id,
    action = d?.animation ?? id;
  const photos = card.photos || [],
    i = (phase - 1) % Math.max(1, photos.length);
  const photo = phase > 0 && phase < 7 && photos[i];
  const social = id >= 18;
  const rank = card.audience || 1000000;
  const counter = Intl.NumberFormat(lang).format(
    Math.round(
      rank * (phase >= 6 ? 1 : 1 - Math.pow(1 - (phase + progress) / 6, 3)),
    ),
  );
  const note = card.note || d?.note || text[3],
    intro = card.design?.intro || d?.intro || text[1];
  const snippets = card.milestones?.split("\n").filter(Boolean) || [];
  const platform = ["Facebook", "YouTube", "TikTok"][id - 18];
  const chapterNames = [
    w(
      "A little birthday magic|One more wish|Your year begins",
      "জন্মদিনের একটু জাদু|আরেকটা ইচ্ছে|নতুন বছরের শুরু",
      "سحر الميلاد|أمنية أخرى|بداية عامك",
    ),
    w(
      "When we met|Only you|My favourite place",
      "প্রথম দেখা|শুধু তুমি|আমার প্রিয় ঠিকানা",
      "حين التقينا|أنت فقط|مكاني المفضل",
    ),
    w(
      "Our first chapter|Then and now|To all our tomorrows",
      "প্রথম অধ্যায়|সেদিন আর আজ|আগামীর প্রতিটি দিন",
      "فصلنا الأول|الأمس واليوم|لكل غد",
    ),
    w(
      "Remember this?|Our favourite joke|To the next adventure",
      "মনে আছে?|সেই হাসির কথা|পরের অভিযানে",
      "أتذكر؟|ضحكتنا|مغامرتنا القادمة",
    ),
    w(
      "Where I belong|Little rituals|What you taught me",
      "যেখানে ফিরি|ছোট ছোট অভ্যাস|তোমার কাছে শেখা",
      "حيث أنتمي|عادات صغيرة|ما علمتني",
    ),
    w(
      "The first step|Behind the scenes|You did it",
      "প্রথম পদক্ষেপ|পর্দার আড়ালে|তুমি পেরেছ",
      "الخطوة الأولى|خلف الكواليس|لقد نجحت",
    ),
    w(
      "Day one|Behind the screen|Every single one of you",
      "প্রথম দিন|স্ক্রিনের ওপাশে|তোমাদের প্রত্যেককে",
      "اليوم الأول|خلف الشاشة|لكل واحد منكم",
    ),
  ][Math.floor(id / 3)].split("|");
  const captions = [
    card.to || title,
    text[1],
    card.date || chapterNames[0],
    text[2],
    chapterNames[1],
    card.to || title,
    social ? platform : chapterNames[2],
    text[3],
    title,
  ];
  const chapter = [
    title,
    card.to,
    card.reasons?.[1],
    snippets[0],
    card.reasons?.[2],
    snippets[1],
    social ? chapterNames[2] : card.reasons?.[3],
    w("A letter is waiting…", "তোমার জন্য একটা চিঠি…", "رسالة بانتظارك…"),
    note,
  ];
  const narrative = [
    w("Here’s where it began", "যেখান থেকে শুরু", "هنا كانت البداية"),
    w("One detail I’ll always remember", "একটা ছোট্ট স্মৃতি", "ذكرى صغيرة"),
    w("I saved this moment", "এই মুহূর্তটা রেখে দিলাম", "احتفظت بهذه اللحظة"),
    w("If I could rewind time…", "সময়টা যদি ফেরাতে পারতাম…", "لو عاد الزمن…"),
    w("A little closer", "আরও একটু কাছে", "أقرب قليلاً"),
    w("Keep this one", "এটা যত্নে রেখো", "احتفظ بهذا"),
    w("For you", "তোমার জন্য", "لك"),
    note,
    card.to,
  ];
  function jump(t: number) {
    const s = Math.max(0, Math.min(total, t));
    seek(s);
    if (audio.current && Number.isFinite(audio.current.duration))
      audio.current.currentTime = s % audio.current.duration;
  }
  function toggle() {
    if (playing) {
      play(false);
      audio.current?.pause();
      return;
    }
    if (time >= total) jump(0);
    start(true);
    play(true);
    audio.current?.play().catch(() => {});
  }
  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    const timer = setInterval(() => {
      const now = performance.now();
      const dt = (now - last) / 1000;
      last = now;
      seek((old) => Math.min(total, old + dt));
    }, 125);
    function hide() {
      if (document.hidden) {
        play(false);
        audio.current?.pause();
      }
    }
    document.addEventListener("visibilitychange", hide);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", hide);
    };
  }, [playing, total]);
  useEffect(() => {
    if (time >= total && playing) {
      play(false);
      audio.current?.pause();
      finish?.();
    }
  }, [time, total, finish, playing]);
  // Storyboard order follows each theme, not a random slideshow.
  const boards = [
    [12, 13, 0, 9, 1, 2, 0],
    [11, 1, 17, 5, 1, 2, 0],
    [8, 12, 2, 0, 1, 2, 5],
    [14, 3, 9, 5, 7, 3, 4],
    [12, 4, 13, 3, 6, 4, 5],
    [10, 5, 9, 3, 6, 10, 5],
    [3, 9, 6, 13, 12, 6, 2],
    [7, 9, 5, 13, 7, 12, 6],
    [8, 3, 9, 8, 6, 2, 8],
    [9, 11, 9, 13, 7, 10, 9],
    [10, 5, 17, 9, 10, 2, 11],
    [12, 11, 9, 13, 1, 11, 5],
    [7, 12, 13, 14, 9, 12, 5],
    [13, 3, 12, 9, 13, 14, 12],
    [14, 12, 9, 11, 14, 15, 12],
    [8, 13, 15, 9, 16, 15, 2],
    [8, 9, 16, 17, 2, 16, 1],
    [14, 10, 17, 11, 15, 17, 2],
    [18, 9, 18, 12, 18, 2, 18],
    [19, 9, 8, 19, 16, 2, 19],
    [20, 8, 20, 9, 2, 20, 16],
  ];
  const motif = phase === 0 || phase === 8 ? art : boards[action][phase - 1];
  const message =
    phase === 8
      ? note
      : (photo && card.captions?.[i]) ||
        card.reasons?.[phase - 1] ||
        chapter[phase] ||
        narrative[phase];
  const mood = action % 7;
  return (
    <section
      className={
        "reel mood" +
        mood +
        " motion-" +
        (d?.motion || "original") +
        (started && !playing ? " paused" : "")
      }
      style={palette(id, card.design?.color || d?.color, d?.ink)}
      data-animation={action}
      data-seconds={total}
      data-scene={phase}
    >
      {card.song && <audio ref={audio} src={card.song} loop preload="none" />}
      {started && (
        <div className="score" aria-hidden="true">
          {Array.from({ length: 9 }, (_, n) => (
            <i
              key={n}
              style={{
                opacity: n <= phase ? 1 : 0.22,
                transform: "scaleX(" + (n === phase ? progress : 1) + ")",
              }}
            />
          ))}
        </div>
      )}
      <div className="film-grain" aria-hidden="true">
        {Array.from({ length: 24 }, (_, n) => (
          <i
            key={n}
            style={{
              left: ((n * 37 + id * 17) % 101) + "%",
              animationDelay: -(n % 11) + "s",
              animationDuration: 6 + ((n * 3 + id) % 8) + "s",
            }}
          />
        ))}
      </div>
      <div className="film-index" dir="ltr">
        <span>Obocas　/　{String(id + 1).padStart(2, "0")}</span>
        <span>{started ? phase + 1 + " / 9" : clock(total)}</span>
      </div>
      {spark > 0 && (
        <div className="applause" aria-hidden="true" key={spark}>
          {Array.from({ length: 28 }, (_, i) => (
            <i
              key={i}
              style={{ transform: "rotate(" + (360 * i) / 28 + "deg)" }}
            >
              <b style={{ animationDelay: (i % 4) * 0.06 + "s" }} />
            </i>
          ))}
        </div>
      )}
      <div
        onPointerDown={() => {
          if (started && playing) light((x) => x + 1);
        }}
        className={"film-frame cut" + ((phase + action) % 5)}
        key={started ? phase : -1}
      >
        {!started ? (
          <>
            <Art id={art} photo={d?.image} />
            <small>{intro}</small>
            <h2 dir="auto">{card.to || title}</h2>
            {card.to && <p dir="auto">{title}</p>}
          </>
        ) : (
          <>
            {photo ? (
              <figure className="film-photo">
                <img alt="" src={photo} />
              </figure>
            ) : (
              <Art
                id={motif}
                phase={phase}
                photo={phase === 0 || phase === 8 ? d?.image : undefined}
              />
            )}
            {social && phase > 0 && phase <= 6 && (
              <strong className="audience" dir="ltr">
                {counter}
                <small>
                  {id === 19
                    ? w("Subscribers", "সাবস্ক্রাইবার", "مشترك")
                    : w("Followers", "অনুসারী", "متابع")}
                </small>
              </strong>
            )}
            <h2 dir="auto">
              {phase === 8 ? card.to || title : captions[phase]}
            </h2>
            <p dir="auto" tabIndex={0}>
              {message}
            </p>
            {phase === 6 && social && (
              <button
                className="cheer"
                type="button"
                onClick={() => light((x) => x + 1)}
              >
                ✦ {w("Celebrate", "উদ্‌যাপন করুন", "احتفل")}
              </button>
            )}
            {phase === 8 && <b dir="auto">— {card.from}</b>}
          </>
        )}
      </div>
      {!still &&
        (!started ? (
          <button className="screen-play" type="button" onClick={toggle}>
            ▶　{w("Open your gift", "গিফট খুলুন", "افتح هديتك")}
          </button>
        ) : (
          <div className="projection">
            <div dir="ltr">
              <span>{clock(time)}</span>
              <input
                type="range"
                min={0}
                max={total}
                step={0.125}
                value={time}
                aria-label={w("Playhead", "সময়", "الوقت")}
                onChange={(e) => jump(Number(e.target.value))}
              />
              <span>{clock(total)}</span>
            </div>
            <div dir="ltr">
              <button
                type="button"
                aria-label={w("Previous scene", "আগের দৃশ্য", "السابق")}
                onClick={() => jump((phase - 1) * unit)}
              >
                ‹
              </button>
              <button type="button" onClick={toggle}>
                {playing
                  ? w("Pause", "বিরতি", "توقف")
                  : time >= total
                    ? w("Replay", "আবার", "إعادة")
                    : w("Play", "চালান", "تشغيل")}
              </button>
              <button
                type="button"
                aria-label={w("Next scene", "পরের দৃশ্য", "التالي")}
                onClick={() => jump((phase + 1) * unit)}
              >
                ›
              </button>
              {finish && (
                <button type="button" onClick={finish}>
                  {w("Letter", "চিঠি", "الرسالة")}
                </button>
              )}
            </div>
          </div>
        ))}
    </section>
  );
}
