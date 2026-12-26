import { useEffect, useState } from "react";
import DOMPurify from "dompurify";
import type { Card } from "@/lib/card";
import { useCopy } from "./shop";

const policy =
  "default-src 'none'; img-src data:; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-src 'none'";
export function Imported({
  card,
  title,
  finish,
}: {
  card: Card;
  title: string;
  finish?: () => void;
}) {
  const w = useCopy();
  const values: Record<string, string> = {
    title,
    to: card.to || w("Dear friend", "প্রিয় বন্ধু", "صديقي"),
    from: card.from,
    note: card.note,
    intro: card.design?.intro || "",
    date: card.date || "",
  };
  const ref = card.design!.html!;
  const id = /^zip:([a-f0-9]{64})$/.exec(ref)?.[1];
  const [asset, setAsset] = useState<{ id: string; html?: string }>();
  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();
    (async () => {
      const res = await fetch("/api/shop?archive=" + id, {
        signal: controller.signal,
      });
      if (!res.ok) throw Error();
      const { zip } = await res.json();
      if (typeof zip !== "string" || zip.length > 11184812) throw Error();
      const bytes = Uint8Array.from(atob(zip), (c) => c.charCodeAt(0));
      const { unpack } = await import("@/lib/templateZip");
      const { html } = await unpack(new File([bytes], "gift.zip"), []);
      if (!controller.signal.aborted) setAsset({ id, html });
    })().catch(() => {
      if (!controller.signal.aborted) setAsset({ id });
    });
    return () => controller.abort();
  }, [id]);
  if (id && asset?.id !== id)
    return <p role="status">{w("Loading…", "লোড হচ্ছে…", "جار التحميل…")}</p>;
  if (id && !asset?.html)
    return (
      <p role="alert">
        {w("Template unavailable", "টেমপ্লেট খোলা যায়নি", "التصميم غير متاح")}
      </p>
    );
  const source = id ? asset!.html! : ref;
  // Treat stored gifts as untrusted too, even when they did not pass through the editor.
  const page = document.createElement("template");
  page.innerHTML = id
    ? source
    : DOMPurify.sanitize(source, {
        FORCE_BODY: true,
        USE_PROFILES: { html: true },
        FORBID_TAGS: [
          "form",
          "input",
          "textarea",
          "select",
          "video",
          "audio",
          "source",
          "link",
          "meta",
          "base",
          "template",
        ],
        FORBID_ATTR: [
          "href",
          "srcset",
          "ping",
          "action",
          "formaction",
          "autofocus",
        ],
      });
  const nodes = document.createTreeWalker(page.content, NodeFilter.SHOW_TEXT);
  let remaining = 150000;
  while (nodes.nextNode()) {
    const node = nodes.currentNode;
    if (
      node.parentElement?.closest(
        "style,script,noscript,xmp,noembed,noframes,plaintext",
      )
    )
      continue;
    node.textContent =
      node.textContent?.replace(
        /{{(title|to|from|note|intro|date)}}/g,
        (_, k: string) => {
          const value = values[k];
          remaining -= value.length;
          return remaining >= 0 ? value : "";
        },
      ) || "";
  }
  const filled = new Set<number>();
  page.content.querySelectorAll("img[data-photo]").forEach((img) => {
    const index = Number(img.getAttribute("data-photo")) - 1;
    const src = card.photos?.[index];
    if (
      src &&
      !filled.has(index) &&
      /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/.test(src)
    ) {
      img.setAttribute("src", src);
      filled.add(index);
    } else img.remove();
  });
  // Only pass public gift fields to templates that use the personalization hook.
  const personalized =
    id && source.includes("window.__PERSONALIZED__")
      ? "<script>window.__PERSONALIZED__=" +
        JSON.stringify({
          recipientName: values.to,
          senderName: values.from,
          message: values.intro || values.note,
          letterText: values.note,
          photos: (card.photos || [])
            .slice(0, 4)
            .filter((src) =>
              /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/.test(src),
            ),
          photoCaptions: card.captions?.slice(0, 4),
        }).replace(/</g, "\\u003c") +
        ";</script>"
      : "";
  const body = personalized + page.innerHTML;
  return (
    <div className="imported-gift">
      <iframe
        title={title}
        key={id || "static"}
        sandbox={id ? "allow-scripts" : ""}
        referrerPolicy="no-referrer"
        srcDoc={
          '<!doctype html><meta http-equiv="Content-Security-Policy" content="' +
          policy +
          (id
            ? "; script-src 'unsafe-inline' data:; font-src data:; media-src data: blob:; connect-src 'none'; worker-src 'none'"
            : "") +
          '"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{overflow-wrap:anywhere}img{max-width:100%}@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}</style>' +
          body
        }
      />
      {finish && (
        <button type="button" onClick={finish}>
          {w("View card", "কার্ড দেখি", "عرض البطاقة")}
        </button>
      )}
    </div>
  );
}
