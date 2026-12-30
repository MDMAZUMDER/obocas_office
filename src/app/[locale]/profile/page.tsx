"use client";
import { useFeedback } from "../feedback";
import { useEffect, useState } from "react";
import { useLocale } from "next-intl";
import { Bar, Foot, useShop, useCopy } from "../shop";
import { useTitles } from "../extras";
import { Drawing } from "../illustrations";

type Info = {
  name: string;
  email: string | null;
  google_name: string | null;
  age: number | null;
  created: number;
  last_login: number | null;
  signature: string;
  avatar: number;
  favorites: number[];
};
const faces = [1, 0, 2, 8, 6, 3];
export default function Profile() {
  const l = useLocale(),
    w = useCopy(),
    titles = useTitles(),
    shop = useShop();
  const [info, set] = useState<Info | null>(null),
    [feedback, say, confirmSave] = useFeedback(),
    [busy, wait] = useState(false);
  const failed = w("Please try again", "আবার চেষ্টা করুন", "حاول مجددًا");
  useEffect(() => {
    fetch("/api/profile")
      .then(async (r) => {
        if (!r.ok) throw Error();
        set(await r.json());
      })
      .catch(() => say(failed));
  }, []);
  function change(value: Partial<Info>) {
    if (info) set({ ...info, ...value });
    say("");
  }
  async function send(exit = false) {
    wait(true);
    say("");
    try {
      const r = await fetch(exit ? "/api/logout" : "/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(exit ? {} : info),
      });
      if (!r.ok) throw Error();
      if (exit) {
        sessionStorage.removeItem("obocas-member");
        location.replace("/" + l + "/");
        return;
      }
      set(await r.json());
      confirmSave(w("Saved", "সেভ হয়েছে", "تم الحفظ"));
    } catch {
      say(failed);
    } finally {
      wait(false);
    }
  }
  return (
    <div className="studio profile-page">
      <Bar route="profile/" />
      <div className="room">
        <h1>{w("My profile", "আমার প্রোফাইল", "ملفي الشخصي")}</h1>
        {info && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
          >
            <fieldset disabled={busy}>
              <div className="sheet identity">
                <div className="portrait">
                  <Drawing id={faces[info.avatar]} />
                </div>
                <div>
                  <h2 dir="auto">{info.name}</h2>
                  <div className="member-dates">
                    {info.google_name && info.google_name !== info.name && (
                      <div>
                        Google · <bdi>{info.google_name}</bdi>
                      </div>
                    )}
                    {info.email && <div dir="ltr">{info.email}</div>}
                    {w("Joined", "নিবন্ধন", "التسجيل")} ·{" "}
                    {new Date(info.created * 1000).toLocaleDateString(l, {
                      timeZone: "Asia/Dhaka",
                    })}
                    {info.last_login && (
                      <div>
                        {w("Last login", "শেষ লগইন", "آخر دخول")} ·{" "}
                        {new Date(info.last_login * 1000).toLocaleString(l, {
                          dateStyle: "medium",
                          timeStyle: "short",
                          timeZone: "Asia/Dhaka",
                        })}
                      </div>
                    )}
                  </div>
                  <a href={"/" + l + "/gifts/"}>
                    {w("View my gifts", "আমার গিফট দেখুন", "عرض هداياي")} ↗
                  </a>
                </div>
              </div>
              <div className="sheet">
                <div className="faces">
                  {faces.map((id, i) => (
                    <button
                      type="button"
                      className="plain"
                      key={id}
                      aria-label={titles[id]}
                      aria-pressed={info.avatar === i}
                      onClick={() => change({ avatar: i })}
                    >
                      <Drawing id={id} />
                    </button>
                  ))}
                </div>
                <label>
                  {w("Display name", "প্রোফাইলের নাম", "الاسم")}
                  <input
                    name="name"
                    required
                    maxLength={40}
                    value={info.name}
                    onChange={(e) => change({ name: e.target.value })}
                  />
                </label>
                <label>
                  {w("Age (optional)", "বয়স (ঐচ্ছিক)", "العمر (اختياري)")}
                  <input
                    name="age"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={120}
                    value={info.age ?? ""}
                    onChange={(e) =>
                      change({
                        age:
                          e.target.value === "" ? null : Number(e.target.value),
                      })
                    }
                  />
                  <small>
                    {w(
                      "Visible to you and admins only. Clear to remove.",
                      "শুধু আপনি ও অ্যাডমিন দেখতে পাবেন। মুছতে ঘরটি খালি করে সেভ করুন।",
                      "يظهر لك وللمشرفين فقط. أفرغ الحقل لحذفه.",
                    )}
                  </small>
                </label>
                <label>
                  {w("Sign gifts as", "গিফটে প্রেরকের নাম", "توقيع الهدية")}
                  <input
                    name="signature"
                    maxLength={40}
                    placeholder={w("Optional", "ঐচ্ছিক", "اختياري")}
                    value={info.signature}
                    onChange={(e) => change({ signature: e.target.value })}
                  />
                </label>
              </div>
              <div className="sheet">
                <h2>
                  {w("Favourite themes", "প্রিয় থিম", "القوالب المفضلة")}
                </h2>
                {info.favorites
                  .filter((i) => !shop.hidden.includes(i))
                  .map((i) => (
                    <a key={i} href={"/" + l + "/?create=" + i}>
                      {titles[i]} ↗
                    </a>
                  ))}
                <details>
                  <summary>
                    {w("Choose themes", "থিম বাছুন", "اختر القوالب")}
                  </summary>
                  <div className="checks">
                    {titles.map(
                      (title, i) =>
                        !shop.hidden.includes(i) && (
                          <label key={i}>
                            <input
                              type="checkbox"
                              checked={info.favorites.includes(i)}
                              onChange={(e) =>
                                change({
                                  favorites: e.target.checked
                                    ? [...info.favorites, i]
                                    : info.favorites.filter((n) => n !== i),
                                })
                              }
                            />
                            {title}
                          </label>
                        ),
                    )}
                  </div>
                </details>
              </div>
              <div className="actions">
                <button type="submit">
                  {w("Save profile", "সেভ করুন", "حفظ")}
                </button>
                <button
                  type="button"
                  className="plain"
                  onClick={() => send(true)}
                >
                  {w("Sign out", "লগআউট", "خروج")}
                </button>
              </div>
            </fieldset>
          </form>
        )}
        {feedback}
      </div>
      <Foot />
    </div>
  );
}
