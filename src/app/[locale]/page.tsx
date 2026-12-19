"use client";
import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { QRCodeSVG } from "qrcode.react";
import { Card, readCard, seal } from "@/lib/card";

function Parcel() {
  return (
    <svg aria-hidden="true" viewBox="0 0 320 240" width="280">
      <ellipse cx="160" cy="217" rx="110" ry="12" fill="#22082a22" />
      <g fill="none" stroke="var(--ribbon)" strokeWidth="16">
        <path d="M160 83C30 78 101 -38 160 83C219 -38 290 78 160 83Z" />
      </g>
      <path fill="#fff2cf" d="M65 97h190v108q0 12-12 12H77q-12 0-12-12Z" />
      <path fill="#33152222" d="M65 98h190v27H65z" />
      <rect x="51" y="78" rx="8" width="218" height="37" fill="#fff9e8" />
      <path fill="var(--ribbon)" d="M141 78h38v139h-38z" />
      <g fill="#fff9dd">
        <path
          id="star"
          d="M40 22q1 18 17 19-16 1-17 19-1-18-17-19 16-1 17-19"
        />
        <use href="#star" x="238" y="6" />
        <use href="#star" x="-14" y="122" />
        <use href="#star" x="248" y="91" />
      </g>
    </svg>
  );
}
export default function Home() {
  const t = useTranslations("Gift"),
    locale = useLocale();
  const [card, set] = useState<Card>({ theme: 0, from: "", to: "", note: "" });
  const [fragment, hash] = useState(""),
    [password, pass] = useState(""),
    [url, share] = useState("");
  const [error, fail] = useState(""),
    [busy, wait] = useState(false),
    [opened, open] = useState(false),
    [copied, copy] = useState(false);
  useEffect(() => {
    function sync() {
      hash(location.hash.slice(1));
      open(false);
      fail("");
      pass("");
      share("");
      set({ theme: 0, from: "", to: "", note: "" });
    }
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  const themes = ["birthday", "love", "thanks", "eid"];
  const title = t(themes[card.theme]);
  async function submit() {
    wait(true);
    fail("");
    try {
      if (fragment) {
        set(await readCard(fragment, password));
        open(true);
      } else {
        const link =
          location.origin +
          "/" +
          locale +
          "#" +
          (await seal(
            {
              ...card,
              to: card.to.trim(),
              from: card.from.trim(),
              note: card.note.trim(),
            },
            password,
          ));
        if (link.length > 2300) throw Error();
        share(link);
        copy(false);
      }
    } catch {
      fail(t(fragment ? "invalid" : "failed"));
    } finally {
      wait(false);
    }
  }
  return (
    <div className="studio">
      <header>
        <a href={"/" + locale}>
          OBocas<span>✳</span>
        </a>
        <nav>
          {["en", "ar", "bn"].map((l, i) => (
            <a
              key={l}
              lang={l}
              aria-current={locale === l ? "page" : undefined}
              href={"/" + l + (fragment ? "#" + fragment : "")}
            >
              {["EN", "العربية", "বাংলা"][i]}
            </a>
          ))}
        </nav>
      </header>
      <div className={"layout " + (fragment ? "recipient" : "")}>
        <section className={"art theme" + card.theme}>
          {!opened && <Parcel />}
          {fragment && !opened ? (
            <h1>{t("waiting")}</h1>
          ) : (
            <article key={card.theme}>
              <small>{card.to || t("to")}</small>
              <h2>{title}</h2>
              <p dir="auto">{card.note || t("placeholder")}</p>
              <strong>
                {t("from")} · <bdi>{card.from || "…"}</bdi>
              </strong>
            </article>
          )}
          {opened && (
            <button onClick={() => window.print()}>{t("save")}</button>
          )}
        </section>
        {opened ? (
          <a href={"/" + locale}>{t("create")}</a>
        ) : url ? (
          <section className="panel">
            <h1>{t("ready")}</h1>
            <p>{password ? t("separate") : t("privacy")}</p>
            <QRCodeSVG
              value={url}
              size={224}
              marginSize={4}
              level="L"
              title={t("ready")}
            />
            <input
              aria-label={t("link")}
              readOnly
              value={url}
              onFocus={(e) => e.target.select()}
            />
            <button
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(url);
                  copy(true);
                } catch {
                  fail(t("manual"));
                }
              }}
            >
              {t(copied ? "copied" : "copy")}
            </button>
            <nav>
              <a href={"mailto:?body=" + encodeURIComponent(url)}>
                {t("email")}
              </a>
              <a
                target="_blank"
                rel="noreferrer"
                href={"https://wa.me/?text=" + encodeURIComponent(url)}
              >
                WhatsApp
              </a>
              <button
                className="plain"
                onClick={() => {
                  share("");
                  fail("");
                }}
              >
                {t("edit")}
              </button>
            </nav>
          </section>
        ) : (
          <form
            className="panel"
            onSubmit={(e) => {
              e.preventDefault();
              void submit();
            }}
          >
            {!fragment && (
              <>
                <small>{t("free")}</small>
                <h1>{t("create")}</h1>
                <div className="choices">
                  {themes.map((name, theme) => (
                    <button
                      key={name}
                      type="button"
                      aria-pressed={theme === card.theme}
                      onClick={() => set({ ...card, theme })}
                    >
                      {t(name)}
                    </button>
                  ))}
                </div>
                <div className="names">
                  {(["to", "from"] as const).map((k) => (
                    <label key={k}>
                      {t(k)}
                      <input
                        required
                        pattern=".*\S.*"
                        maxLength={40}
                        value={card[k]}
                        onChange={(e) => set({ ...card, [k]: e.target.value })}
                      />
                    </label>
                  ))}
                </div>
                <label>
                  {t("message")} · {card.note.length}/300
                  <textarea
                    required
                    maxLength={300}
                    rows={3}
                    value={card.note}
                    onChange={(e) => set({ ...card, note: e.target.value })}
                  />
                </label>
              </>
            )}
            {(!fragment || fragment.startsWith("p1.")) && (
              <label>
                {t(fragment ? "unlock" : "password")}
                <input
                  type="password"
                  autoComplete="off"
                  required={!!fragment}
                  minLength={12}
                  maxLength={128}
                  value={password}
                  onChange={(e) => pass(e.target.value)}
                />
              </label>
            )}
            {!fragment && <p>{password ? t("separate") : t("privacy")}</p>}
            <button disabled={busy || (!fragment && !card.note.trim())}>
              {busy ? "…" : t(fragment ? "open" : "generate")}
            </button>
          </form>
        )}
        {error && <p role="alert">{error}</p>}
      </div>
    </div>
  );
}
