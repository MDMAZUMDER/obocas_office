import {adaptAlbum, anniversaryId, musicUrl, musicSource} from "@/lib/anniversary.mjs";
import {archive} from "@/lib/archive";
import {useLocale} from "next-intl";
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
  preview = false,
  demo = false,
}: {
  card: Card;
  title: string;
  finish?: () => void;
  preview?: boolean;
  demo?: boolean;
}) {
  const w = useCopy();
  const locale=useLocale();
  const custom:Record<string,string>={...card.custom,lang:locale,language:locale,locale};
  const values: Record<string, string> = {
    ...custom,
    title,
    to: card.to || w("Dear friend", "প্রিয় বন্ধু", "صديقي"),
    from: card.from,
    note: card.note,
    letter: card.note,
    message: custom.message || card.design?.intro || "",
    intro: custom.message || card.design?.intro || "",
    headline: custom.headline || "",
    date: custom.date || custom.years || card.date || "",
    wish: custom.wish || custom.secret || "",
    secret: custom.secret || custom.wish || "",
  };
  const ref = card.design!.html!;
  const id = /^zip:([a-f0-9]{64})$/.exec(ref)?.[1];
  const [asset, setAsset] = useState<{ id: string; html?: string }>();
  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();
    (async () => {
      const {html}=await archive(id);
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
  const anniversary = id === anniversaryId;
  const media = anniversary ? musicSource(custom.musicUrl) : "";
  if (anniversary) custom.musicUrl = musicUrl(custom.musicUrl);
  page.innerHTML = id
    ? (anniversary ? adaptAlbum(source, card.photos?.length || 0) : source)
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
  // Remove embedded site controls before package scripts bind their listeners.
  page.content.querySelectorAll(".langs, .lang-switch, [data-lang], select:is(#f-lang,[name=language],[name=lang])").forEach(el=>el.remove());
  const payload=page.content.querySelector('script#personalData[type="application/json"]');
  if(id && payload){
    const c:Record<string,string>=custom;
    const list=(base:string,n:number)=>Array.from({length:n},(_,i)=>c[base+(i+1)]||"").filter(Boolean);
    payload.textContent=JSON.stringify({...c,lang:locale,to:values.to,from:values.from,
      recipientName:values.to,senderName:values.from,
      letter:values.note,letterText:values.note,message:values.message||values.note,intro:values.intro,headline:values.headline,
      wish:values.wish,wishText:values.wish,secret:values.secret,
      photos:card.photos?.slice(0,12),captions:card.captions?.slice(0,12),
      flips:anniversary && list("flips",3).length ? [c.flips1,c.flips2,c.flips3] : list("flips",12).length?list("flips",12):(c.flips?[c.flips]:[]),
      flipCards:list("flips",12)}).replace(/</g,"\\u003c");
  }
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
        /{{([a-zA-Z][a-zA-Z0-9_]{0,35})}}/g,
        (_, k: string) => {
          if(!Object.hasOwn(values,k))return "";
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
          fields:custom,lang:locale,demo,
          recipientName: values.to,
          senderName: values.from,
          message: values.intro || values.note,
          letterText: values.note,
          photos: (card.photos || [])
            .slice(0, 12)
            .filter((src) =>
              /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/.test(src),
            ),
          photoCaptions: card.captions?.slice(0, 12),
        }).replace(/</g, "\\u003c") +
        ";</script>"
      : "";
  // Keep the archived player for its playback lifecycle. Its own UI is
  // rewritten by applyLang(), so give the mute control independent markup.
  const playback = anniversary ? `
    <style>
      #musicBtn{display:none!important}
      .topbar{min-height:60px}
      #soundToggle{position:fixed;top:max(8px,env(safe-area-inset-top));right:max(10px,env(safe-area-inset-right));z-index:1000;
        width:44px;height:44px;display:grid;place-items:center;padding:0;border:0;border-radius:50%;
        background:transparent;color:#fff4df;cursor:pointer}
      #soundToggle svg{width:18px;height:18px;padding:8px;box-sizing:content-box;border-radius:50%;
        background:rgba(64,22,43,.85);border:1px solid rgba(233,196,106,.48)}
      #soundToggle:focus-visible{outline:2px solid currentColor}
      #soundToggle[data-muted=true] .waves,#soundToggle[data-muted=false] .slash{display:none}
    </style>
    <button type="button" id="soundToggle" data-muted="false">
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
        <path d="M3 9h4l5-4v14l-5-4H3z"/>
        <path class="waves" d="M16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14"/>
        <path class="slash" d="M4 3l16 18"/>
      </svg>
    </button>
    <script>
    document.addEventListener("DOMContentLoaded", () => {
      const reveal = document.getElementById("scratchReveal");
      if (reveal) {
        reveal.removeAttribute("data-i18n");
        reveal.textContent = ${JSON.stringify(w("Reveal", "খুলুন", "كشف"))};
      }
      const toggle = document.getElementById("soundToggle");
      const warning = document.createElement("div");
      warning.setAttribute("role","alert");
      document.getElementById("musicBtn").after(warning);
      let muted = false;
      // The package resumes its context on effects. Suppress new notes
      // while suspended so they don't accumulate and play on unmute.
      const initAudio = ensureCtx, playTone = tone;
      ensureCtx = () => { if (!muted) initAudio(); };
      tone = (...args) => { if (!muted) playTone(...args); };
      function syncSound(){
        toggle.dataset.muted = String(muted);
        toggle.setAttribute("aria-label", muted
          ? ${JSON.stringify(w("Unmute", "শব্দ চালু করুন", "إلغاء كتم الصوت"))}
          : ${JSON.stringify(w("Mute", "শব্দ বন্ধ করুন", "كتم الصوت"))});
        if (audioEl) audioEl.muted = muted;
        if (audioCtx) muted ? audioCtx.suspend() : audioCtx.resume();
      }
      syncSound();
      toggle.addEventListener("click", () => {
        muted = !muted;
        if (!muted && musicPlaying) ensureCtx();
        syncSound();
      });
      document.getElementById("gateYes").addEventListener("click", () => {
        warning.textContent = "";
        if (!musicPlaying) playMusic();
        syncSound();
        if (audioEl) audioEl.onerror = () => {
          stopMusic();
          warning.textContent = ${JSON.stringify(w("Audio unavailable. Try a direct HTTPS MP3 link.", "গান চালানো যায়নি। সরাসরি HTTPS MP3 লিংক দিন।", "تعذر تشغيل الصوت. جرّب رابط MP3 مباشرًا عبر HTTPS."))};
        };
      });
    });
  </script>` : "";
  const body = personalized + page.innerHTML + playback;
  return (
    <div className="imported-gift" data-anniversary={anniversary || undefined}>
      <iframe
        title={title}
        key={id || "static"}
        sandbox={id ? "allow-scripts" : ""}
        referrerPolicy="no-referrer"
        srcDoc={
          '<!doctype html><html lang="'+locale+'" dir="'+(locale==="ar"?"rtl":"ltr")+'"><meta http-equiv="Content-Security-Policy" content="' +
          policy +
          (id
            ? "; script-src 'unsafe-inline' data:; font-src data:; media-src data: blob: " + media + "; connect-src 'none'; worker-src 'none'"
            : "") +
          '"><meta name="viewport" content="width=device-width,initial-scale=1"><style>#fullscreenBtn,.langs,#f-lang,#createYoursBtn,.createYours,#copyLinkBtn,#waBtn,.waBtn,#shareBox,.shareBox,a[href*="wa.me/"],a[href*="api.whatsapp.com/"],a[href^="whatsapp:"]{display:none!important}body{overflow-wrap:anywhere}img{max-width:100%}@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}</style>' +
          // Keep the nodes available for the archived template's event handlers.
          (anniversary ? `<style>
            /* Retain localized hints for assistive technology, including the camera button name. */
            #giftView :is([data-i18n="heartsSub"],[data-i18n="shutter"],[data-i18n="swipeHint"],
                          [data-i18n="flipsSub"],[data-i18n="envSub"],[data-i18n="scratchSub"]){
              position:absolute!important;width:1px!important;height:1px!important;
              padding:0!important;margin:-1px!important;overflow:hidden;clip-path:inset(50%);white-space:nowrap
            }
            #progressWrap,#progressDots,#giftView .carDots{display:none!important}
            @media(prefers-reduced-motion:no-preference){
              #giftView .screen.active{animation:giftFade .65s ease-out}
              #giftView .screen.active>.panel{animation:none}
              #giftView .panel::after{
                content:"✦";position:absolute;right:5%;top:12%;pointer-events:none;
                font:16px/1 serif;color:var(--gold2);text-shadow:0 0 7px var(--gold);
                animation:giftDrift 6s ease-in-out infinite alternate
              }
              #stars i{animation:giftDrift 8s ease-in-out infinite alternate}
              #stars i:nth-child(odd){animation-direction:alternate-reverse;animation-duration:11s}
              #giftView .bigHeart,#giftView .glowHeart .h{animation:giftFloat 5s ease-in-out infinite alternate}
              #giftView .flipHint,#giftView .envWrap:not(.open) .seal{animation-duration:7s}
              @keyframes giftFade{from{opacity:.15}to{opacity:1}}
              @keyframes giftDrift{
                from{opacity:.24;transform:translateY(6px)}
                to{opacity:.65;transform:translateY(-6px)}
              }
              @keyframes giftFloat{from{transform:translateY(2px)}to{transform:translateY(-2px)}}
            }
          </style>` : "") +
          (preview ? `<style>
            #previewBar,.previewBar{display:none!important}
            @media(max-width:767px){
              body:has(#giftView #gateYes){display:flex;flex-direction:column;min-height:100dvh}
              main:has(#giftView #gateYes){display:flex;flex-direction:column;width:100%;flex:1}
              #giftView:has(#gateYes),#giftView .screen.active{display:flex;flex-direction:column;flex:1}
              #giftView .screen.active>.panel{display:flex;flex-direction:column;justify-content:center;flex:1}
              #giftView .screen.active:has(#gateYes){justify-content:center}
              #giftView .screen.active:has(#gateYes)>.panel{flex:none;min-height:0;padding-block:32px}
            }
          </style>` : "") +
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
