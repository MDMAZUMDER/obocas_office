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
              <h1>
                {w("Need ", "", "هل تحتاج إلى ")}
                <em>{w("help", "সাহায্য", "مساعدة")}</em>
                {w("?", " লাগবে?", "؟")}
              </h1>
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
                "Never share codes, passwords or private links.",
                "কোড, পাসওয়ার্ড বা ব্যক্তিগত লিংক পাঠাবেন না।",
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
      ,
    </div>
  );
}
