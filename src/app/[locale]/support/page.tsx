"use client";
import { useLocale } from "next-intl";
import { Account, email } from "../account";
import { useWords } from "../extras";
import "./support.css";

export default function Support() {
  const w = useWords(),
    lang = useLocale(),
    home = "/" + lang + "/pink/",
    themes = home + "#collection";
  const browse = w("Browse themes", "থিম দেখুন", "تصفح القوالب"),
    gifts = w("My gifts", "আমার গিফট", "هداياي"),
    help = w("Support", "সাপোর্ট", "الدعم");
  const logo = (
    <a href={home} aria-label="OBocas">
      <span className="wordmark" dir="ltr">
        {Array.from("OBocas").map((c, i) => (
          <b key={i}>{c}</b>
        ))}
        <i>gifts</i>
      </span>
    </a>
  );
  return (
    <div className="studio help-page">
      <Account
        url=""
        name=""
        controls={(open) => (
          <>
            <div className="ribbon">
              {w(
                "20 free themes  ✦  Share by link or QR code",
                "২০টি ফ্রি থিম  ✦  লিংক বা কিউআর কোড দিয়ে শেয়ার করুন",
                "٢٠ قالبًا مجانيًا  ✦  شارك برابط أو رمز QR",
              )}
            </div>
            <div className="help-bar">
              {logo}
              <div className="help-nav">
                <button onClick={() => open("gifts")}>{gifts}</button>
                <span aria-current="page">{help}</span>
              </div>
              <a className="discover" href={themes}>
                {browse}
              </a>
            </div>
            <section className="help-intro">
              <small>
                ✦　{w("HERE TO HELP", "আমরা আছি পাশে", "نحن هنا لمساعدتك")}　✦
              </small>
              <h1>
                {w("How can we ", "কীভাবে ", "كيف يمكننا ")}
                <em>{w("support", "সাহায্য", "مساعدتك")}</em>
                {w(" you?", " করতে পারি?", "؟")}
              </h1>
              <p>
                {w(
                  "Need help choosing a theme, opening a gift or sharing a link? Tell us where you got stuck.",
                  "থিম বাছাই, গিফট খোলা বা লিংক শেয়ার করতে সমস্যা হচ্ছে? কোথায় আটকে গেছেন আমাদের জানান।",
                  "هل تحتاج إلى مساعدة في اختيار قالب أو فتح هدية أو مشاركة رابط؟ أخبرنا بما حدث.",
                )}
              </p>
            </section>
            <div className="channels">
              {[false, true].map((ticket) => (
                <section key={String(ticket)}>
                  <svg
                    viewBox="0 0 32 32"
                    aria-hidden="true"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  >
                    {ticket ? (
                      <path d="M8 4H24Q29 4 29 10V19Q29 24 24 24H14L7 29V24Q3 24 3 19V10Q3 4 8 4ZM10 12H22M10 17H18" />
                    ) : (
                      <path d="M6 6H26Q29 6 29 9V23Q29 26 26 26H6Q3 26 3 23V9Q3 6 6 6ZM4 9L16 18L28 9" />
                    )}
                  </svg>
                  <h2>
                    {ticket
                      ? w("Support tickets", "সাপোর্ট টিকিট", "تذاكر الدعم")
                      : w("Send an email", "ইমেইল করুন", "راسلنا بالبريد")}
                  </h2>
                  <p>
                    {ticket
                      ? w(
                          "Sign in to ask a question and read replies in your account.",
                          "অ্যাকাউন্টে ঢুকে প্রশ্ন পাঠান এবং এখানেই উত্তর দেখুন।",
                          "سجّل الدخول لطرح سؤال وقراءة الردود في حسابك.",
                        )
                      : w(
                          "Describe the issue and tell us which phone or browser you used.",
                          "সমস্যাটি লিখুন। কোন ফোন বা ব্রাউজার ব্যবহার করেছেন তা জানালে সুবিধা হবে।",
                          "صف المشكلة واذكر الهاتف أو المتصفح الذي استخدمته.",
                        )}
                  </p>
                  {ticket ? (
                    <button onClick={() => open("help")}>
                      {w("Open tickets", "টিকিট খুলুন", "افتح التذاكر")} ↗
                    </button>
                  ) : (
                    <a dir="ltr" href={"mailto:" + email}>
                      {email}
                    </a>
                  )}
                </section>
              ))}
            </div>
            <p className="privacy">
              {w(
                "Keep your account code, password and private gift link to yourself.",
                "অ্যাকাউন্ট কোড, পাসওয়ার্ড বা ব্যক্তিগত গিফট লিংক পাঠাবেন না।",
                "لا تشارك رمز حسابك أو كلمة المرور أو رابط هديتك الخاص.",
              )}
            </p>
            <footer>
              {logo}
              <div>
                <a href={themes}>{browse}</a>
                <button onClick={() => open("gifts")}>{gifts}</button>
                <a href={"/" + lang + "/#faq"}>
                  {w("FAQs", "সাধারণ প্রশ্ন", "أسئلة شائعة")}
                </a>
              </div>
              <div>
                {["বাংলা", "English", "العربية"].map((label, i) => (
                  <a
                    key={label}
                    href={"/" + ["bn", "en", "ar"][i] + "/support/"}
                  >
                    {label}
                  </a>
                ))}
              </div>
              <small>© 2026 OBocas</small>
            </footer>
          </>
        )}
      />
    </div>
  );
}
