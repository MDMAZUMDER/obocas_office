import { useState } from "react";
import { useLocale } from "next-intl";
import Editor from "./design";
import { Context } from "../shop";
import { Cover } from "../cinema";
import { Drawing } from "../illustrations";
import { TemplateBuilder } from "../templates";
import { useCopy, type Settings } from "../shop";

export default function Catalog({canPrice,
  config,
  edit,
  titles,
}: {
  canPrice:boolean;
  config: Settings;
  edit: (patch: Partial<Settings>) => void;
  titles: string[];
}) {
  const w = useCopy(),
    lang = useLocale();
  const [query, search] = useState(""),
    [id, select] = useState("");
  const { payment, hidden, templates, copy } = config;
  const gifts = [
    ...titles.map((name, theme) => ({
      theme,
      id: String(theme),
      title: copy[lang + "-theme-" + theme] || name,
      color: ["#ffc4d7", "#d9ceff", "#ffe19b", "#b6eadf"][theme % 4],
      live: true,
    })),
    ...templates,
  ];
  const item = gifts.find((g) => g.id === id);
  const matches = gifts.filter((g) =>
    g.title.toLowerCase().includes(query.trim().toLowerCase()),
  );
  function open(key: string) {
    select(key);
    requestAnimationFrame(() =>
      document
        .querySelector(".gift-office")
        ?.scrollIntoView({ block: "start" }),
    );
  }
  const custom = templates.find((t) => t.id === id);
  return (
    <div className="gift-office">
      {item ? (
        <>
          <button type="button" className="plain" onClick={() => open("")}>
            {w("All gifts", "সব গিফট", "كل الهدايا")}
          </button>
          <h3 dir="auto">{item.title}</h3>
          <label>
            {w("Price (৳)", "মূল্য (৳)", "السعر (৳)")}
            <input
              name="giftPrice" disabled={!canPrice}
              type="number"
              min={1}
              max={25000}
              required={!!custom?.live} placeholder={custom?"৳":String(payment.price)}
              value={payment.prices?.[id] ?? ""}
              onChange={(e) => {
                const prices = { ...payment.prices };
                if (e.target.value) prices[id] = Number(e.target.value);
                else delete prices[id];
                edit({ payment: { ...payment, prices } });
              }}
            />
          </label>
          {custom ? (
            <TemplateBuilder
              key={id}
              initialId={id}
              items={templates}
              titles={titles}
              hidden={hidden}
              change={(next) => {
                edit({ templates: next });
                if (next.length > templates.length) select(next[0].id);
                else if (!next.some((t) => t.id === id)) select("");
              }}
            />
          ) : (
            <>
              <Context.Provider value={{ ...config, loaded: true }}>
                <Editor
                  key={id}
                  id={item.theme}
                  title={item.title}
                  titles={titles}
                  change={(d) => {
                    const designs = { ...config.designs };
                    if (d) designs[id] = d;
                    else delete designs[id];
                    edit({ designs });
                  }}
                >
                  {["bn", "en", "ar"].map((l, i) => {
                    const key = l + "-theme-" + id;
                    return (
                      <label key={l}>
                        {["বাংলা", "English", "العربية"][i]}
                        <input
                          name={key}
                          dir="auto"
                          maxLength={42}
                          placeholder={
                            l === lang
                              ? titles[item.theme]
                              : w("Default", "ডিফল্ট", "افتراضي")
                          }
                          value={copy[key] || ""}
                          onChange={(e) =>
                            edit({ copy: { ...copy, [key]: e.target.value } })
                          }
                        />
                      </label>
                    );
                  })}
                  <label>
                    <input
                      type="checkbox"
                      disabled={item.theme === config.featured}
                      checked={!hidden.includes(item.theme)}
                      onChange={(e) =>
                        edit({
                          hidden: e.target.checked
                            ? hidden.filter((n) => n !== item.theme)
                            : [...hidden, item.theme],
                        })
                      }
                    />
                    {w("Visible in store", "সাইটে দেখান", "عرض في المتجر")}
                  </label>
                  <button
                    type="button"
                    className="plain"
                    disabled={
                      templates.length >= 32 || hidden.includes(item.theme)
                    }
                    onClick={() => add(item.theme, item.title, item.color)}
                  >
                    {w(
                      "Create a variation",
                      "এই ডিজাইনে নতুন গিফট",
                      "إنشاء نسخة",
                    )}
                  </button>
                </Editor>
              </Context.Provider>{" "}
            </>
          )}
        </>
      ) : (
        <>
          <button
            type="button"
            disabled={templates.length >= 32}
            onClick={() =>
              add(
                titles.findIndex((_, i) => !hidden.includes(i)),
                w("New gift", "নতুন গিফট", "هدية جديدة"),
                "#ef719d",
              )
            }
          >
            ＋ {w("Add gift", "গিফট যোগ করুন", "إضافة هدية")}
          </button>
          <input
            type="search"
            aria-label={w("Find a gift", "গিফট খুঁজুন", "بحث")}
            placeholder={w("Find a gift", "গিফট খুঁজুন", "بحث")}
            value={query}
            onChange={(e) => search(e.target.value)}
          />
          <div className="gift-grid">
            {matches.map((g) => (
              <button
                type="button"
                className="plain"
                key={g.id}
                onClick={() => open(g.id)}
              >
                <span
                  className="gift-art"
                  style={{
                    background:
                      config.designs[g.theme]?.color || g.color + "55",
                  }}
                >
                  <Context.Provider value={{ ...config, loaded: true }}>
                    <Cover id={g.theme} />
                  </Context.Provider>
                </span>
                <strong dir="auto">{g.title}</strong>
                <small>
                  {!g.live || hidden.includes(g.theme)
                    ? w("Hidden", "গোপন", "مخفي")
                    : w("Live", "প্রকাশিত", "منشور")}{" "}
                  · {payment.prices?.[g.id] ? "৳"+payment.prices[g.id] : "—"}
                </small>
                <b>{w("Edit", "সম্পাদনা", "تعديل")}</b>
              </button>
            ))}
          </div>
          {!matches.length &&
            w("No gifts found", "কোনো গিফট পাওয়া যায়নি", "لا نتائج")}
        </>
      )}
    </div>
  );
  function add(theme: number, title: string, color: string) {
    const key = "t" + crypto.randomUUID().replaceAll("-", "").slice(0, 16);
    edit({
      templates: [
        { id: key, theme, title, color, live: false, note: "", intro: "" },
        ...templates,
      ],
    });
    open(key);
  }
}
