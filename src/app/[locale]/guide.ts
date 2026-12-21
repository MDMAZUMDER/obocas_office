import { sampleFor } from "./opening";
export type Kind = "trust" | "how" | "reviews" | "faq";
export type Row = { title: string; body: string; icon: string; art: number };
export type Block = {
  kind: Kind;
  visible: boolean;
  title: string;
  label: string;
  rows: Row[];
  liveTitle: string;
  liveLabel: string;
  limit: number;
  mode: "auto" | "samples" | "approved";
};
export function initialGuide(lang: string): Block[] {
  const w = (a: string, b: string, c: string) =>
    lang === "bn" ? b : lang === "ar" ? c : a;
  const row = (title: string, body = "", icon = "", art = 0) => ({
    title,
    body,
    icon,
    art,
  });
  const block = (
    kind: Kind,
    title: string,
    label: string,
    rows: Row[],
  ): Block => ({
    kind,
    title,
    label,
    rows,
    visible: true,
    liveTitle: "",
    liveLabel: "",
    limit: 3,
    mode: "auto",
  });
  const descriptions = w(
    "Try the opening before you choose.|Add names, a note, photos or a song.|Send the link or print the QR code.",
    "আগে খুলে দেখুন কোনটা সবচেয়ে ভালো লাগে।|নাম, চিঠি, ছবি বা গান যোগ করুন।|লিংক পাঠান বা কিউআর কোড প্রিন্ট করে দিন।",
    "جرّب فتح الهدية قبل الاختيار.|أضف أسماء وصوراً أو أغنية.|شارك الرابط أو اطبع رمز الهدية.",
  ).split("|");
  return [
    block(
      "trust",
      "",
      "",
      w(
        "Instant link|Free to send|Encrypted gifts",
        "সঙ্গে সঙ্গে লিংক|পাঠাতে খরচ নেই|এনক্রিপ্ট করা উপহার",
        "رابط فوري|إرسال مجاني|هدايا مشفّرة",
      )
        .split("|")
        .map((t, i) => row(t, "", ["ϟ", "♡", "✓"][i])),
    ),
    block(
      "how",
      w("How it works", "কীভাবে বানাবেন", "كيف تعمل؟"),
      w("Three simple steps", "তিনটি সহজ ধাপ", "ثلاث خطوات"),
      w(
        "Pick a theme|Make it yours|Share the surprise",
        "থিম বেছে নিন|নিজের মতো সাজান|চমকে দিন প্রিয়জনকে",
        "اختر قالباً|أضف لمستك|شارك المفاجأة",
      )
        .split("|")
        .map((t, i) => row(t, descriptions[i], "", [5, 7, 12][i])),
    ),
    {
      ...block(
        "reviews",
        w("What would you write?", "কী লিখবেন ভাবছেন?", "ماذا ستكتب؟"),
        w("A little inspiration", "চিঠির কিছু নমুনা", "رسائل للإلهام"),
        [1, 12, 0].map((id, i) =>
          row(
            w(
              ["My love", "I miss you", "Birthday"][i],
              ["ভালোবাসি", "তোমাকে মনে পড়ে", "জন্মদিন"][i],
              ["حبي", "أشتاق إليك", "عيد الميلاد"][i],
            ),
            sampleFor(lang, id),
          ),
        ),
      ),
      liveTitle: w("From our readers", "যাঁরা ব্যবহার করেছেন", "من قرائنا"),
      liveLabel: w("Community reviews", "ব্যবহারকারীর মতামত", "الآراء"),
    },
    block(
      "faq",
      w("Frequently asked questions", "সাধারণ প্রশ্ন", "أسئلة شائعة"),
      "",
      [
        row(
          w("How do I save a gift?", "গিফট সেভ করব কীভাবে?", "كيف أحفظ هديتي؟"),
          w(
            "After creating the link, save it to your account. Sign in with the same Google account to find it under My Gifts.",
            "লিংক তৈরি করে গিফটটি অ্যাকাউন্টে সেভ করুন। একই Google অ্যাকাউন্ট দিয়ে লগইন করলে আমার গিফটে পাবেন।",
            "بعد إنشاء الرابط احفظه في حسابك. سجّل الدخول بحساب Google نفسه لعرضه في هداياي.",
          ),
        ),
        row(
          w(
            "How long does a link work?",
            "লিংকের মেয়াদ কত দিন?",
            "كم تدوم صلاحية الرابط؟",
          ),
          w(
            "No automatic expiry unless you select 90 days. Expiry blocks access but does not delete stored data or downloaded copies.",
            "৯০ দিনের অপশন না নিলে লিংকের নির্দিষ্ট মেয়াদ নেই। মেয়াদ শেষ হলে লিংক বন্ধ হয়, সংরক্ষিত ডেটা বা ডাউনলোড করা কপি মুছে যায় না।",
            "لا تنتهي الصلاحية إلا عند اختيار ٩٠ يوماً. يتوقف الوصول دون حذف البيانات أو النسخ المحفوظة.",
          ),
        ),
        row(
          w("Privacy & terms", "গোপনীয়তা ও শর্ত", "الخصوصية والشروط"),
          w(
            "Share only media you have permission to use. Gifts and account links are encrypted. Support staff can read tickets. Keep codes and links private. To request deletion, contact Support.",
            "শুধু অনুমতি আছে এমন ছবি, অডিও ও ভিডিও দিন। গিফট ও অ্যাকাউন্টের লিংক এনক্রিপ্ট করা থাকে। সাপোর্ট টিম টিকিট পড়তে পারে। কোড ও লিংক গোপন রাখুন। তথ্য মুছতে সাপোর্টে যোগাযোগ করুন।",
            "شارك وسائط تملك حق استخدامها. الهدايا والروابط مشفرة. يستطيع الدعم قراءة التذاكر. احفظ الرموز والروابط بسرية. للحذف تواصل مع الدعم.",
          ),
        ),
        row(
          w("Cost & delivery", "খরচ ও ডেলিভারি", "التكلفة والتسليم"),
          w(
            "Gifts are free. Send the link yourself or download the QR. Email opens a draft. Recipients need no account.",
            "গিফট সম্পূর্ণ ফ্রি। লিংক পাঠান বা কিউআর ডাউনলোড করুন। ইমেইলে খসড়া খুলবে। প্রাপকের অ্যাকাউন্ট লাগবে না।",
            "الهدايا مجانية. أرسل الرابط أو نزّل الرمز. البريد يفتح مسودة. المستلم لا يحتاج حساباً.",
          ),
        ),
      ],
    ),
  ];
}
