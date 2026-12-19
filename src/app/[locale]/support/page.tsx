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
              {[false, true].map((isWhatsApp) => (
                <section key={String(isWhatsApp)}>
                  <svg
                    viewBox="0 0 32 32"
                    aria-hidden="true"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  >
                    {isWhatsApp ? (
                      <path d="M5 23a13 13 0 1 1 5 5l-7 2z M11 9l3 5-2 2q1 3 5 5l2-2 5 2q-1 5-6 3Q9 20 8 13q0-3 3-4z" />
                    ) : (
                      <path d="M6 6H26Q29 6 29 9V23Q29 26 26 26H6Q3 26 3 23V9Q3 6 6 6ZM4 9L16 18L28 9" />
                    )}
                  </svg>
                  <h2>
                    {isWhatsApp
                      ? "WhatsApp"
                      : w("Send an email", "ইমেইল করুন", "راسلنا بالبريد")}
                  </h2>
                  <p>
                    {isWhatsApp
                      ? w(
                          "Message us about a theme or get help sharing your gift.",
                          "থিম নিয়ে প্রশ্ন থাকলে বা গিফট শেয়ার করতে সাহায্য লাগলে মেসেজ করুন।",
                          "راسلنا للاستفسار عن قالب أو لطلب المساعدة في مشاركة هديتك.",
                        )
                      : w(
                          "Describe the issue and tell us which phone or browser you used.",
                          "সমস্যাটি লিখুন। কোন ফোন বা ব্রাউজার ব্যবহার করেছেন তা জানালে সুবিধা হবে।",
                          "صف المشكلة واذكر الهاتف أو المتصفح الذي استخدمته.",
                        )}
                  </p>
                  {isWhatsApp ? (
                    <a
                      href="https://wa.me/966551829436"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {w(
                        "Chat on WhatsApp",
                        "WhatsApp-এ চ্যাট করুন",
                        "تواصل عبر واتساب",
                      )}{" "}
                      ↗
                    </a>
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
                <button className="tickets" onClick={() => open("help")}>
                  {w("Support tickets", "সাপোর্ট টিকিট", "تذاكر الدعم")}
                </button>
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
