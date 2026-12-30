import { unzipSync, zipSync, strToU8 } from "fflate";
import DOMPurify from "dompurify";
import type { Template } from "@/app/[locale]/shop";
import { normalizePackage, allFields } from "./templateSchema.mjs";

export function example() {
  const html = `<!doctype html><html><head><title>রঙিন চিঠি</title><link rel="stylesheet" href="style.css"></head>
<body><main><div>♡</div><img src="{{photo1}}" alt=""><h1>{{to}}</h1><p>{{intro}}</p>
<details><summary>চিঠি খুলি</summary><p>{{note}}</p><strong>— {{from}}</strong></details></main><script src="gift.js"></script></body></html>`;
  const css = `body{margin:0;background:radial-gradient(circle,#fff7ea,#ffd4e4);color:#622243;font:18px/1.65 system-ui;text-align:center;display:grid;place-items:center;min-height:100vh}main{padding:22px}img{width:128px;aspect-ratio:1;object-fit:cover;border-radius:50%}div{font:78px Georgia;color:#c22157;animation:beat 1s ease-in-out infinite alternate}summary{cursor:pointer;padding:12px 26px;border-radius:40px;color:white;background:#b92054}p{white-space:pre-wrap}details[open] p{animation:rise .7s}@keyframes beat{to{transform:scale(1.13)}}@keyframes rise{from{opacity:0;transform:translateY(14px)}}`;
  const meta = {
    slug: "colorful-letter", category: "letter", color: "#ffadc6",
    name: {bn:"রঙিন চিঠি",en:"Colorful Letter",ar:"رسالة ملونة"},
    description: {bn:"ছোট্ট রঙিন চিঠি",en:"A small colorful letter",ar:"رسالة ملونة صغيرة"},
    intro: "তোমার জন্য একটি চিঠি", note: "তোমার প্রতিটি দিন হাসিতে ভরে উঠুক।",
    sections: [{id:"letter",title:{bn:"চিঠি",en:"Letter",ar:"الرسالة"},fields:[
      {key:"to",type:"text",required:true,label:{bn:"যার জন্য",en:"Recipient",ar:"المستلم"}},
      {key:"from",type:"text",required:true,label:{bn:"আপনার নাম",en:"Your name",ar:"اسمك"}},
      {key:"message",type:"textarea",label:{bn:"শুরুর লেখা",en:"Opening",ar:"المقدمة"}},
      {key:"letter",type:"textarea",required:true,label:{bn:"চিঠি",en:"Letter",ar:"الرسالة"}},
      {key:"photos",type:"photos",maxItems:1,label:{bn:"ছবি",en:"Photo",ar:"الصورة"}},
    ]}],
  };
  const bytes = zipSync({
    "index.html": strToU8(html),
    "gift.js": strToU8(`document.querySelector("details").ontoggle = e => {
      document.querySelector("div").textContent = e.target.open ? "♥" : "♡";
    };`),
    "style.css": strToU8(css),
    "template.json": strToU8(JSON.stringify(meta, null, 2)),
  });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([new Uint8Array(bytes)], { type: "application/zip" }),
  );
  link.download = "obocas-template.zip";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
export async function unpack(
  file: File,
  hidden: number[],
  save?: (file: File) => Promise<string>,
): Promise<Template> {
  if (file.size > 8 * 1024 * 1024) throw Error();
  let count = 0,
    size = 0;
  const paths = new Set<string>();
  const zip = unzipSync(new Uint8Array(await file.arrayBuffer()), {
    filter: (f) => {
      if (
        !Number.isSafeInteger(f.originalSize) ||
        f.originalSize < 0 ||
        (f.compression === 0 && f.size !== f.originalSize) ||
        ++count > 200 ||
        f.name.length > 220 ||
        /^(?:[\\/]|.*:)|\\|(^|\/)\.\.(\/|$)/.test(f.name) ||
        paths.has(f.name)
      )
        throw Error();
      paths.add(f.name);
      if (f.name.endsWith("/") || /(^|\/)(__MACOSX|\.)/.test(f.name))
        return false;
      if ((size += f.originalSize) > 20 * 1024 * 1024) throw Error("size");
      if (/\.(md|map|ico|db|webmanifest)$/i.test(f.name)) return false;
      if (
        !/\.(html|css|js|mjs|woff2?|ttf|svg|mp4|webm|ogg|mp3|wav|png|jpe?g|webp|gif|json|txt)$/i.test(
          f.name,
        )
      )
        throw Error();
      return true;
    },
  });
  const pages = Object.keys(zip).filter((k) => /(^|\/)index\.html$/i.test(k));
  if (pages.length !== 1) throw Error("index");
  const root = pages[0].slice(0, -10);
  const read = (path: string) =>
    new TextDecoder("utf8", { fatal: true }).decode(zip[path]);
  const meta = zip[root + "template.json"]
    ? JSON.parse(read(root + "template.json"))
    : {};
  const pkg=normalizePackage(meta, meta.title||file.name.slice(0,-4));
  const fields=allFields(pkg.sections);
  function resolve(file: string, base = root) {
    const url = new URL(
      /^\/(?!\/)/.test(file) ? "/" + root + file.slice(1) : file,
      "https://zip.invalid/" + base,
    );
    const path = decodeURIComponent(url.pathname.slice(1));
    if (
      url.origin !== "https://zip.invalid" ||
      !path.startsWith(root) ||
      !Object.hasOwn(zip, path)
    )
      throw Error("asset:" + file);
    return path;
  }
  let budget = 32 * 1024 * 1024;
  let interactive = false;
  function image(name: string, base = root) {
    const path = resolve(name, base);
    const ext = path.split(".").pop()!.toLowerCase().replace(/^jpg$/, "jpeg");
    if (
      !/^(jpeg|png|gif|webp|js|mjs|woff2?|ttf|svg|mp4|webm|ogg|mp3|wav)$/.test(
        ext,
      ) ||
      (budget -= (zip[path].length * 4) / 3) < 0
    )
      throw Error();
    const mime: Record<string, string> = {
      js: "text/javascript",
      mjs: "text/javascript",
      svg: "image/svg+xml",
      woff: "font/woff",
      woff2: "font/woff2",
      ttf: "font/ttf",
      mp4: "video/mp4",
      webm: "video/webm",
      mp3: "audio/mpeg",
      ogg: "audio/ogg",
      wav: "audio/wav",
    };
    if (mime[ext]) interactive = true;
    return (
      "data:" + (mime[ext] || "image/" + ext) + ";base64," + encode(zip[path])
    );
  }
  function css(source: string, base = root) {
    if (/@import|<\/style/i.test(source) || (budget -= source.length) < 0)
      throw Error();
    return source.replace(
      /url\(\s*(['"]?)([^'")]+)\1\s*\)/gi,
      (_, q, name) => /^#[a-zA-Z_][\w.-]*$/.test(name.trim()) ? 'url(' + name.trim() + ')' : 'url("' + image(name.trim(), base) + '")',
    );
  }
  const container = document.createElement("template");
  container.innerHTML = read(pages[0]);
  const doc = container.content;
  doc
    .querySelectorAll(
      'meta[http-equiv="X-UA-Compatible" i],meta[http-equiv="Content-Type" i]',
    )
    .forEach((n) => n.remove());
  if (doc.querySelector("iframe,object,embed,base,meta[http-equiv]"))
    throw Error();
  if (!doc.querySelector("*:not(script,link,style,title,meta)")) throw Error();
  if (
    doc.querySelector(
      "svg,form,input,textarea,select,video,audio,canvas,script",
    )
  )
    interactive = true;
  doc
    .querySelectorAll("script[src],audio[src],video[src],source[src]")
    .forEach((n) => {
      const src = n.getAttribute("src")!;
      if (n.localName === "script" && !/\.m?js$/i.test(resolve(src)))
        throw Error();
      if (n.localName === "script" && read(resolve(src)).includes("window.__PERSONALIZED__"))
        n.setAttribute("data-gift-fields", "window.__PERSONALIZED__");
      n.setAttribute("src", image(src));
    });
  const title =
    pkg.names.bn || meta.title ||
    doc.querySelector("title")?.textContent?.trim() ||
    file.name.slice(0, -4);
  doc.querySelectorAll("title,meta").forEach((n) => n.remove());
  doc
    .querySelectorAll("style")
    .forEach((n) => (n.textContent = css(n.textContent || "")));
  doc.querySelectorAll("link").forEach((n) => {
    // Optional hosted fonts are unavailable in the offline sandbox.
    if (
      n.rel !== "stylesheet" ||
      /^(?:https?:)?\/\/fonts\.googleapis\.com\//i.test(
        n.getAttribute("href")?.trim() || "",
      )
    ) {
      n.remove();
      return;
    }
    const path = resolve(n.getAttribute("href") || "");
    if (!/\.css$/i.test(path)) throw Error();
    const style = document.createElement("style");
    style.textContent = css(
      read(path),
      path.slice(0, path.lastIndexOf("/") + 1),
    );
    n.replaceWith(style);
  });
  doc.querySelectorAll("*").forEach((n) => {
    if ([...n.attributes].some((a) => /^on/i.test(a.name))) interactive = true;
    if (n.hasAttribute("style"))
      n.setAttribute("style", css(n.getAttribute("style")!));
  });
  doc.querySelectorAll("img").forEach((n) => {
    const src = n.getAttribute("src") || "";
    if (!src) return;
    if (/^{{photo[1-6]}}$/.test(src)) {
      n.removeAttribute("src");
      n.setAttribute("data-photo", src[7]);
    } else n.setAttribute("src", image(src));
  });
  let html = interactive
    ? container.innerHTML
    : DOMPurify.sanitize(container.innerHTML, {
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
  if (!html.trim() || html.length > 34000000) throw Error();
  if (
    typeof title !== "string" ||
    !title.trim() ||
    title.length > 60 ||
    typeof (meta.intro ?? "") !== "string" ||
    typeof (meta.note ?? "") !== "string"
  )
    throw Error();
  const theme =
    meta.theme ??
    Array.from({ length: 21 }, (_, i) => i).find((i) => !hidden.includes(i));
  if (
    !Number.isInteger(theme) ||
    theme < 0 ||
    theme > 20 ||
    hidden.includes(theme)
  )
    throw Error();
  if (save && (fields || interactive || new TextEncoder().encode(html).length > 350000))
    html = "zip:" + (await save(file));
  return {
    id: "t" + crypto.randomUUID().replaceAll("-", "").slice(0, 16),
    theme,
    title,
    intro: meta.intro ?? "",
    note: meta.note ?? "",
    color: meta.color ?? "#ef719d",
    html, fields, slug:pkg.slug, names:pkg.names, descriptions:pkg.descriptions,
    category:pkg.category, sections:pkg.sections,
    live: false,
  };
}

export function encode(bytes: Uint8Array) {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 16384)
    binary += String.fromCharCode(...bytes.subarray(i, i + 16384));
  return btoa(binary);
}
