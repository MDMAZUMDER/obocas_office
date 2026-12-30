"use client";
import { Bar, Foot, useShop, hasWhatsApp } from "../shop";

import { useLocale } from "next-intl";
import { Account } from "../account";
import { useWords } from "../extras";
import "./support.css";

export default function Support() {
  const w = useWords();
  const l = useLocale();
  const { email, phone } = useShop();
  return (
    <div className="studio help-page">
      <Account
        url=""
        name=""
        controls={(open) => (
          <>
            <Bar route="support/" />
            <section className="help-intro">
              <h1>
                {w("Need ", "", "هل تحتاج إلى ")}
                <em>{w("help", "সাহায্য", "مساعدة")}</em>
                {w("?", " লাগবে?", "؟")}
              </h1>
              <p className="help-copy">
                {w(
                  "Having trouble creating or opening a gift? Let us know.",
                  "গিফট তৈরি করতে বা খুলতে সমস্যা হলে আমাদের জানান।",
                  "إذا واجهت مشكلة في إنشاء هدية أو فتحها، فأخبرنا.",
                )}
              </p>
            </section>
            <div className="channels">
              {[false, true].filter(wa => wa ? hasWhatsApp(phone) : email.trim()).map((isWhatsApp) => (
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
                  <p className="help-copy">
                    {isWhatsApp
                      ? w(
                          "Send us a quick message.",
                          "ছোট কোনো প্রশ্ন থাকলে চ্যাট করুন।",
                          "راسلنا لأي سؤال سريع.",
                        )
                      : w(
                          "Tell us what happened by email.",
                          "ইমেইলে সমস্যাটি বিস্তারিত লিখুন।",
                          "اشرح المشكلة بالتفصيل عبر البريد.",
                        )}
                  </p>
                  {isWhatsApp ? (
                    <a
                      href={"https://wa.me/" + phone}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      WhatsApp ↗
                    </a>
                  ) : (
                    <a dir="ltr" href={"mailto:" + email}>
                      {email}
                    </a>
                  )}
                </section>
              ))}
            </div>
            <div className="complaint-link">
              <a href={"/"+l+"/complaints/"}>{w("File a complaint","অভিযোগ জানান","تقديم شكوى")}</a>
            </div>
            <button className="plain review-link" onClick={() => open("help")}>
              {w("Leave a review", "রিভিউ দিন", "أضف تقييماً")}
            </button>
            <Foot />
          </>
        )}
      />
    </div>
  );
}
