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
  const source = card.design!.html!;
  // Treat stored gifts as untrusted too, even when they did not pass through the editor.
  const page = document.createElement("template");
  page.innerHTML = DOMPurify.sanitize(source, {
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
    if (node.parentElement?.tagName === "STYLE") continue;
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
  const body = page.innerHTML;
  return (
    <div className="imported-gift">
      <iframe
        title={title}
        sandbox=""
        referrerPolicy="no-referrer"
        srcDoc={
          '<!doctype html><meta http-equiv="Content-Security-Policy" content="' +
          policy +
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
