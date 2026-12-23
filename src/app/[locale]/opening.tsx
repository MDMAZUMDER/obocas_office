"use client";
import { useState, useEffect, useRef } from "react";
import { useLocale } from "next-intl";
import { useShop } from "./shop";
import { Drawing } from "./illustrations";

const captions = [
  ["Blow out a candle", "মোমবাতি নেভাও", "أطفئ شمعة"],
  ["Break the seal", "খামের সিল খোলো", "افتح الختم"],
  ["Grow a flower", "ফুল ফোটাও", "أنبت زهرة"],
  ["Swing the lantern", "লণ্ঠন দোলাও", "حرّك الفانوس"],
  ["Light the tree", "গাছে আলো জ্বালাও", "أضئ الشجرة"],
  ["Slide a photo aside", "ছবি সরিয়ে দেখো", "حرّك الصورة"],
  ["Set off a firework", "আতশবাজি ফোটাও", "أطلق الألعاب النارية"],
  ["Turn the page", "পাতা ওল্টাও", "اقلب الصفحة"],
  ["Open the locket", "লকেট খোলো", "افتح القلادة"],
  ["Release a balloon", "বেলুন উড়িয়ে দাও", "أطلق بالوناً"],
  ["Connect the stars", "তারাগুলো জোড়ো", "صِل النجوم"],
  ["Clink the glasses", "দুই গ্লাসে টুং করো", "قرّب الكأسين"],
  ["Launch the plane", "উড়োজাহাজ ওড়াও", "أطلق الطائرة"],
  ["Mend the heart", "মনটা জুড়ে দাও", "رمّم القلب"],
  ["Lift the lid", "ঢাকনা তোলো", "ارفع الغطاء"],
  ["Light a lamp", "প্রদীপ জ্বালাও", "أشعل مصباحاً"],
  ["Spin the medal", "পদক ঘোরাও", "أدر الميدالية"],
  ["Tip the hat", "টুপি তোলো", "ارفع القبعة"],
  ["Unfold a petal", "পাপড়ি মেলো", "افتح البتلات"],
  ["Open the ring box", "আংটির বাক্স খোলো", "افتح علبة الخاتم"],
];
const phrases = [
  [
    "A wish before the candles fade",
    "চোখ বন্ধ করে একটা ইচ্ছে করো",
    "تمنّ شيئاً قبل أن تنطفئ الشموع",
  ],
  [
    "I put it all in a letter",
    "মনের কথাগুলো খামে ভরে দিলাম",
    "كل ما في قلبي في هذا الظرف",
  ],
  ["A little garden for you", "তোমার জন্য ছোট্ট এক বাগান", "حديقة صغيرة لك"],
  ["A moonlit Eid", "চাঁদের আলোয় ঈদের খুশি", "عيد بنور القمر"],
  ["A little Christmas glow", "বড়দিনের আলোয়", "نور الميلاد"],
  ["One photograph at a time", "একেকটা ছবি, একেকটা গল্প", "لكل صورة حكاية"],
  ["A sky full of beginnings", "নতুন বছরের প্রথম আলো", "سماء البدايات"],
  ["Twelve months in a book", "বারো মাসের গল্প", "عام بين صفحتين"],
  ["Close to my heart", "হৃদয়ের খুব কাছে", "قريب من قلبي"],
  ["Wishes on the breeze", "হাওয়ায় ভাসুক শুভেচ্ছা", "أمنيات مع النسيم"],
  ["Our own constellation", "আমাদের তারার আকাশ", "نجومنا معاً"],
  ["To another year together", "আরও একটা বছর একসাথে", "لعام آخر معاً"],
  ["Across the miles", "দূরত্ব পেরিয়ে তোমার কাছে", "رغم المسافات"],
  ["Can we start again?", "আবার শুরু করা যায়?", "هل نبدأ من جديد؟"],
  ["I hid something inside", "ভেতরে একটা চমক আছে", "مفاجأة في الداخل"],
  ["A path of lights", "আলোয় ভরে উঠুক ঘর", "درب من النور"],
  ["A little award ceremony", "এই পুরস্কার তোমার", "جائزة لك"],
  ["Hats off to you", "তোমাকে স্যালুট", "تحية لك"],
  [
    "Flowers for my favourite person",
    "প্রিয় মানুষটার জন্য একগুচ্ছ ফুল",
    "زهور لأحب الناس",
  ],
  ["One little question", "তোমাকে একটা কথা জিজ্ঞেস করি?", "سؤال صغير"],
];
export function useScene() {
  const locale = useLocale();
  const n = locale === "bn" ? 1 : locale === "ar" ? 2 : 0;
  const { designs } = useShop();
  return (original: number) => {
    const d = designs[original],
      id = (d?.animation ?? original)%20;
    return {
      action: captions[id][n],
      phrase: d?.intro || phrases[id][n],
      total: [0, 2, 4, 5, 6, 9, 10, 15, 18].includes(id) ? 3 : 1,
    };
  };
}
export function Opening({
  id,
  onReveal,
  recipient,
  intro,
}: {
  id: number;
  onReveal: () => void;
  recipient?: string;
  intro?: string;
}) {
  const scene = useScene()(id),
    locale = useLocale();
  const [step, advance] = useState(0);
  const finished = step === scene.total;
  const latest = useRef(onReveal);
  const start = useRef<{ x: number; y: number; id: number } | null>(null);
  const consumed = useRef(false);
  const d = useShop().designs[id];
  const canSlide = [5, 7, 12].includes(d?.animation ?? id);
  useEffect(() => {
    latest.current = onReveal;
  }, [onReveal]);
  useEffect(() => {
    if (!finished) return;
    const timer = setTimeout(
      () => latest.current(),
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
        ? 50
        : 970,
    );
    return () => clearTimeout(timer);
  }, [finished]);
  function next() {
    advance((s) => Math.min(s + 1, scene.total));
  }
  return (
    <div className={"opening" + (finished ? " finale" : "")}>
      {recipient && <small dir="auto">{recipient}</small>}
      <h2 style={{ color: d?.ink }} dir="auto">
        {intro || scene.phrase}
      </h2>
      <button
        type="button"
        disabled={finished}
        className={"plain reveal-control" + (canSlide ? " slide" : "")}
        onPointerDown={(e) => {
          if (!e.isPrimary) return;
          consumed.current = false;
          start.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
          if (canSlide) e.currentTarget.setPointerCapture?.(e.pointerId);
        }}
        onPointerCancel={() => {
          start.current = null;
          consumed.current = true;
        }}
        onPointerUp={(e) => {
          const point = start.current;
          if (!point || point.id !== e.pointerId) return;
          start.current = null;
          const dx = Math.abs(e.clientX - point.x),
            dy = Math.abs(e.clientY - point.y);
          consumed.current = Math.max(dx, dy) > 16;
          if (canSlide && dx > 36 && dx > 1.3 * dy) next();
        }}
        onClick={(e) => {
          if (!e.detail || !consumed.current) next();
          consumed.current = false;
        }}
      >
        <Drawing opening id={id} level={step} />
        <span className="reveal-label" aria-live="polite">
          {scene.action}
          {scene.total > 1 && (
            <b>
              {Math.min(step + 1, scene.total).toLocaleString(locale)} /{" "}
              {scene.total.toLocaleString(locale)}
            </b>
          )}
        </span>
      </button>
    </div>
  );
}

const messages = [
  [
    "I saved you the corner with the most frosting.",
    "সবচেয়ে বেশি ক্রিমওয়ালা টুকরোটা তোমার জন্য রেখেছি।",
    "احتفظت لك بقطعة الكعكة التي عليها أكثر كريمة.",
  ],
  [
    "I still smile when your name lights up my phone.",
    "ফোনে তোমার নামটা ভেসে উঠলে আজও হেসে ফেলি।",
    "ما زلت أبتسم كلما أضاء هاتفـي باسمك.",
  ],
  [
    "You stayed until the last chair was folded. I noticed.",
    "সবাই চলে যাওয়ার পরও তুমি পাশে ছিলে। কথাটা আজও মনে আছে।",
    "بقيت معي حتى طوينا آخر كرسي. لم أنس ذلك.",
  ],
  [
    "Save me a bowl of your homemade semai. Eid Mubarak!",
    "তোমার হাতের সেমাই এক বাটি রেখো কিন্তু। ঈদ মোবারক!",
    "احتفظ لي ببعض حلوى العيد. عيد مبارك!",
  ],
  [
    "The tree is up. All we need now is you.",
    "গাছ সাজানো শেষ। এখন শুধু তোমার অপেক্ষা।",
    "زيّنا الشجرة ولم يبق إلا أن تأتي.",
  ],
  [
    "That photo is blurry because we were laughing so hard.",
    "এত হাসছিলাম যে ছবিটাই ঝাপসা হয়ে গিয়েছিল।",
    "الصورة مهزوزة لأننا كنا نضحك كثيراً.",
  ],
  [
    "First plan for the new year? Breakfast with you.",
    "নতুন বছরের প্রথম প্ল্যান? একসাথে সকালের নাশতা।",
    "أول خططي للسنة الجديدة؟ فطور معك.",
  ],
  [
    "I marked the day we got lost and found our favourite café.",
    "ভুল রাস্তায় গিয়ে যেদিন আমাদের প্রিয় ক্যাফেটা পেয়েছিলাম, সেই পাতায় দাগ দিয়েছি।",
    "وضعت علامة على يوم تهنا واكتشفنا مقهانا المفضّل.",
  ],
  [
    "You always leave me the last bite.",
    "শেষ লোকমাটা তুমি সব সময় আমার জন্য রাখো।",
    "تترك لي دائماً اللقمة الأخيرة.",
  ],
  [
    "May this be the year you take that trip.",
    "এ বছর যেন তোমার সেই ভ্রমণটা সত্যি হয়।",
    "أتمنى أن تسافر هذا العام في الرحلة التي تحلم بها.",
  ],
  [
    "Remember the night we tried to count them all?",
    "যে রাতে আমরা সব তারা গুনতে বসেছিলাম, মনে আছে?",
    "أتذكر ليلة حاولنا عدّ كل النجوم؟",
  ],
  [
    "I would pick that first day with you all over again.",
    "আবার শুরু করলেও প্রথম দিনটা তোমার সঙ্গেই কাটাতাম।",
    "لو عاد بي الوقت لاخترت يومنا الأول مرة أخرى.",
  ],
  [
    "I made two cups of tea again. Come home soon.",
    "আজও ভুল করে দুই কাপ চা বানিয়ে ফেলেছি। তাড়াতাড়ি এসো।",
    "أعددت كوبين من الشاي مجدداً. أشتاق إليك.",
  ],
  [
    "I should have listened. I’m sorry I interrupted you.",
    "আগে তোমার কথাটা শোনা উচিত ছিল। মাঝপথে থামিয়ে দেওয়ার জন্য দুঃখিত।",
    "كان عليّ أن أستمع. آسف لأنني قاطعتك.",
  ],
  [
    "You said no presents. You never said no surprises.",
    "উপহার দিতে মানা করেছিলে। চমক দিতে তো মানা করোনি!",
    "قلت لا هدايا، لكنك لم تقل لا مفاجآت!",
  ],
  [
    "I put a little lamp by the door for you.",
    "তোমার জন্য দরজায় একটা প্রদীপ জ্বালিয়ে রেখেছি।",
    "أضأت لك مصباحاً صغيراً عند الباب.",
  ],
  [
    "For making even a grocery run feel like a date.",
    "তোমার সঙ্গে বাজারে গেলেও মনে হয় ডেটে গেছি।",
    "حتى التسوق معك يشبه موعداً جميلاً.",
  ],
  [
    "I learned to be patient by watching you.",
    "তোমাকে দেখেই ধৈর্য ধরতে শিখেছি।",
    "تعلّمت الصبر منك.",
  ],
  [
    "Peonies would have to wait. These are yours today.",
    "বাজারে আজ তোমার পছন্দের ফুল ছিল না। তাই নিজেই এঁকে দিলাম।",
    "لم أجد زهورك المفضلة اليوم فرسمتها لك.",
  ],
  [
    "I want a lifetime of ordinary Tuesdays with you.",
    "তোমার সঙ্গে সারাজীবন এমন সাধারণ বিকেল কাটাতে চাই।",
    "أريد أن أقضي معك كل الأيام العادية من عمري.",
  ],
];
export function useSample() {
  const lang = useLocale();
  const { designs } = useShop();
  return (id: number) => designs[id]?.note || sampleFor(lang, id);
}
export function sampleFor(lang: string, id: number) {
  return messages[id%20][lang === "bn" ? 1 : lang === "ar" ? 2 : 0];
}
