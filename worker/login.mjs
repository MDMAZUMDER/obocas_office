const art = `<svg class="post" viewBox="0 0 340 184" aria-hidden="true" fill="none">
<defs>
 <linearGradient id="paper" x2=".25" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#fff6ea"/></linearGradient>
 <linearGradient id="fold" x2=".5" y2="1"><stop stop-color="#ffbbcc"/><stop offset="1" stop-color="#ff86a7"/></linearGradient>
 <path id="heart" d="M0 10C-28-8-7-20 0-9C7-20 28-8 0 10" fill="#df336b"/>
 <path id="star" d="M0-12Q1-1 9 0Q1 1 0 12Q-1 1-9 0Q-1-1 0-12" fill="#ffb442"/>
</defs>
<ellipse cx="170" cy="169" rx="92" ry="7" fill="#b33769" opacity=".13"/>
<path d="M1 128Q55 155 68 108C71 81 28 100 58 120Q80 131 108 103M236 92Q267 109 298 77Q320 43 287 50Q267 63 301 85Q322 93 340 78" stroke="#db7393" stroke-dasharray="4 5" stroke-linecap="round"/>
<g transform="rotate(-7 170 100)" stroke="#c44470" stroke-width="1.6" stroke-linejoin="round">
<path d="M92 74L160 21Q170 14 180 21L248 74V147Q248 157 238 157H102Q92 157 92 147Z" fill="#f67698"/>
<rect x="110" y="39" width="121" height="99" rx="9" fill="url(#paper)" stroke="#e19a87" transform="rotate(12 170 90)"/>
<g stroke="none"><use href="#heart" transform="translate(175 75) rotate(13) scale(1.5)"/><use href="#star" transform="translate(142 78) scale(.5)"/><use href="#star" transform="translate(203 65) scale(.65)"/></g>
<path d="M92 74L170 122L248 74V148Q248 157 238 157H102Q92 157 92 148Z" fill="#ffc1cd"/>
<path d="M95 154L160 109Q170 102 180 109L245 154Q242 157 236 157H104Q98 157 95 154Z" fill="url(#fold)"/>
<circle cx="170" cy="115" r="14" fill="#cc285b"/><path d="M170 121C154 110 167 105 170 112C174 105 186 110 170 121" fill="white" stroke="none"/>
</g>
<g class="spark"><use href="#star" x="76" y="62"/><use href="#star" x="272" y="125"/><use href="#heart" transform="translate(249 27) rotate(20) scale(.76)"/><use href="#heart" transform="translate(110 22) rotate(-20) scale(.45)"/></g></svg>`;

export function loginView(lang, path) {
  const [heading, caption, loading, retry] = {
    en: [
      "Welcome",
      "Sign in to create and save your gifts.",
      "Loading Google…",
      "Try again",
    ],
    bn: [
      "স্বাগতম",
      "গিফট তৈরি ও সেভ করতে লগইন করুন।",
      "Google লোড হচ্ছে…",
      "আবার চেষ্টা করুন",
    ],
    ar: [
      "أهلًا بك",
      "سجّل الدخول لإنشاء هداياك وحفظها.",
      "جارٍ تحميل Google…",
      "حاول مجددًا",
    ],
  }[lang];
  const languages = { en: "English", bn: "বাংলা", ar: "العربية" };
  return `<style>
*{box-sizing:border-box}
body{margin:0;min-height:100vh;min-height:100svh;display:grid;place-items:center;padding:28px 14px;color:#351f35;background:radial-gradient(ellipse at 7% 0,#ffe4cf,transparent 55%),radial-gradient(ellipse at 93% 100%,#f0dfff,transparent 58%),#fff1f5;font:16px/1.55 system-ui,sans-serif}
main{width:min(440px,100%);min-width:0;background:#fffdfe;box-shadow:0 28px 70px -20px #88294935,0 2px 8px #832e6010;border:2px solid white;border-radius:34px;text-align:center;overflow:hidden}
header{padding:25px 0 18px;background:radial-gradient(#ffd2dc 1px,transparent 1.4px) 0 0/19px 19px,linear-gradient(140deg,#fff3e9,#ffe1ec);position:relative}
header:after{position:absolute;content:"";inset:auto 0 -1px;height:13px;background:radial-gradient(14px 12px at 50% 100%,#fffdfe 96%,transparent) 50% 0/26px 13px}
b{font:bold 27px Georgia,serif;letter-spacing:-1.4px;color:#922344}
.post{display:block;width:min(340px,92%);margin:8px auto 0}
section{padding:22px 18px 14px}
h1{font:700 clamp(32px,8vw,39px)/1.3 Georgia,serif;letter-spacing:-1.3px;margin:0}
h1:not(:lang(en)){font-family:system-ui;letter-spacing:normal}
.sub{color:#725669;margin:7px 0 24px;font-size:15px}
#signin{display:flex;justify-content:center;align-items:center;min-height:44px;font-size:14px;color:#805365}
nav{display:flex;justify-content:center;gap:6px;margin:4px 22px 12px;padding-top:9px;border-top:1px solid #f4e3eb}
nav a,button{display:grid;place-items:center;padding:0 12px;min-height:44px;color:#775268;font:500 14px system-ui;text-decoration:none;border-radius:24px}
nav a:hover,nav [aria-current],button{color:#a52254;background:#fff0f5}
button{cursor:pointer;border:0;margin:auto}
p:empty,button[hidden]{display:none}
p[role=alert]{font-size:14px;color:#9e2652}
@media(prefers-reduced-motion:no-preference){.spark{animation:float 3s ease-in-out infinite alternate}@keyframes float{to{transform:translateY(-5px)}}}
@media(max-height:650px){body{padding-block:10px}.post{max-height:118px}header{padding-top:14px}section{padding-top:12px}}
</style>
<main><header><b dir="ltr">OBocas</b>${art}</header>
<section><h1>${heading}</h1><div class="sub">${caption}</div><div id="signin"><span>${loading}</span></div><p role="alert"></p><button hidden id="retry">${retry}</button></section>
<nav dir="ltr">${Object.entries(languages)
    .map(
      ([l, label]) =>
        `<a lang="${l}" href="/${l}${path.slice(3)}"${l === lang ? ' aria-current="page"' : ""}>${label}</a>`,
    )
    .join("")}</nav></main>`;
}
