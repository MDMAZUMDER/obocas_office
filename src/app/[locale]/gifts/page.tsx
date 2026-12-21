"use client";
import { Bar, Foot, useShop } from "../shop";
import { useLocale } from "next-intl";
import { Account } from "../account";
import { historyLinks, useWords } from "../extras";
import "../support/support.css";
import "./gifts.css";
import { useEffect, useState } from "react";
import { Drawing } from "../illustrations";

export default function Gifts() {
  const w = useWords(),
    lang = useLocale(),
    home = "/" + lang + "/pink/",
    themes = home + "#collection";
  const [local, setLocal] = useState<string[] | null>(null);
  useEffect(() => {
    function refresh() {
      try {
        setLocal(historyLinks());
      } catch {
        setLocal([]);
      }
    }
    refresh();
    window.addEventListener("storage", refresh);
    window.addEventListener("pageshow", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("pageshow", refresh);
    };
  }, []);
  const support = "/" + lang + "/support/";
  return (
    <div className="studio help-page gift-room">
      <Account
        url=""
        name=""
        restore
        controls={(open, saved, signedIn, busy, profile, signOut) => {
          const items = new Map((local ?? []).map((link) => [link, ""]));
          for (const g of saved) items.set(g.link, g.name);
          return (
            <>
              <Bar route="gifts/" />
              <section className="help-intro">
                <h1>
                  {w("My ", "আমার ", "")}
                  <em>{w("Gifts", "গিফট", "هداياي")}</em>
                </h1>
              </section>
              <div className="gift-shelf">
                {items.size ? (
                  <ul>
                    {Array.from(items, ([link, name], index) => (
                      <li key={link}>
                        <Drawing id={1} />
                        <div>
                          <strong dir="auto">
                            {name ||
                              w("Gift", "গিফট", "هدية") + " " + (index + 1)}
                          </strong>
                          <small>
                            {name
                              ? w("Account", "অ্যাকাউন্ট", "الحساب")
                              : w("This device", "এই ডিভাইস", "هذا الجهاز")}
                          </small>
                        </div>
                        <a className="unseal" href={link}>
                          {w("Open", "খুলুন", "افتح")} ↗
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="first-gift">
                    <Drawing id={1} />
                    <p role="status">
                      {local === null || busy
                        ? "…"
                        : w(
                            "No saved gifts yet",
                            "এখনও কোনো গিফট সেভ করেননি",
                            "لا توجد هدايا محفوظة بعد",
                          )}
                    </p>
                    <a className="unseal" href={themes}>
                      {w("Create a gift", "গিফট তৈরি করুন", "أنشئ هدية")}
                    </a>
                  </div>
                )}
                {profile && <p dir="auto">{profile}</p>}
                <button className="manage" onClick={() => open("gifts")}>
                  {signedIn
                    ? w("Manage account", "অ্যাকাউন্ট দেখুন", "إدارة الحساب")
                    : w("Sign in or join", "লগইন বা নিবন্ধন", "دخول أو تسجيل")}
                </button>
                {profile && (
                  <button className="manage" disabled={busy} onClick={signOut}>
                    {w("Sign out", "লগআউট", "خروج")}
                  </button>
                )}
              </div>
              <Foot />
            </>
          );
        }}
      />
    </div>
  );
}
