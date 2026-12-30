"use client";
import {musicUrl} from "@/lib/anniversary.mjs";
import { useRef, useEffect, useState } from "react";
import { createPortal, flushSync } from "react-dom";
import { useLocale } from "next-intl";
import { Bar, Foot, useCopy, useShop, type Template } from "./shop";
import { Bear } from "./birthday";
import { Imported } from "./imported";
import { archive } from "@/lib/archive";
import { editableSections, allFields, defaultsFor, missingFields } from "@/lib/templateSchema.mjs";
import { FaqSchema } from "./benefits";
import { initialGuide } from "./guide";
import type { Card } from "@/lib/card";

export const slugOf=(t:Template)=>t.slug||(t.id==="tfb9e6856d4d443a1"?"anniversary-surprise":t.id);
export const nameOf=(t:Template,l:string)=>t.names?.[l as "bn"|"en"|"ar"]||(t.id==="tfb9e6856d4d443a1"?({bn:"অ্যানিভার্সারি সারপ্রাইজ",en:"Anniversary Surprise",ar:"مفاجأة ذكرى الزواج"} as any)[l]:t.title);
export const descOf=(t:Template,l:string)=>slugOf(t)==="anniversary-surprise"?
  (l==="bn"?"একসাথে কাটানো বছর, ছবির অ্যালবাম আর তিনটি চিরকুট। শেষে খাম খুলে চিঠি আর স্ক্র্যাচ করে গোপন বার্তা।":l==="ar"?"احتفلا بسنواتكما مع ألبوم صور وثلاث بطاقات ورسالة في ظرف ومفاجأة تكشفها بالخدش.":"Celebrate your years together with a photo album, three flip notes, a sealed letter and a scratch-to-reveal message."):
  t.descriptions?.[l as "bn"|"en"|"ar"]||"";
export function sampleCard(t:Template,locale:string):Card{
  const sections=t.sections||[];
  return {theme:t.theme,edition:2,language:locale,
    design:{html:t.html,title:nameOf(t,locale),intro:t.intro,color:t.color},
    to:"",from:"",note:(defaultsFor(sections,locale).letter||defaultsFor(sections,locale).message||t.note||""),custom:defaultsFor(sections,locale)};
}
export function TemplatePreview({template,card}:{template:Template,card?:Card}){
  const locale=useLocale();
  const c=card||sampleCard(template,locale);
  return <div className="tpl-preview">
    <div className="tpl-preview-stage">
      <div className="tpl-preview-frame">
        <Imported preview demo={!card} card={c} title={nameOf(template,locale)}/>
      </div>
    </div>
  </div>;
}
export function usePackage(t?:Template){
  const [pkg,setPkg]=useState<Template|undefined>(t);
  useEffect(()=>{setPkg(t);
    if(t?.html?.startsWith("zip:")&&!t.sections)
      archive(t.html.slice(4)).then(x=>setPkg({...t,...x,html:t.html,id:t.id,live:t.live,theme:t.theme})).catch(()=>{});
  },[t?.id,t?.html]);
  return pkg;
}
async function photoData(file:File){
  const bitmap=await createImageBitmap(file);
  try{
    const scale=Math.min(1,1440/Math.max(bitmap.width,bitmap.height));
    const canvas=document.createElement("canvas");
    canvas.width=Math.max(1,Math.round(bitmap.width*scale));
    canvas.height=Math.max(1,Math.round(bitmap.height*scale));
    const ctx=canvas.getContext("2d")!;
    ctx.fillStyle="#fff";
    ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
    return canvas.toDataURL("image/jpeg",0.85);
  }finally{bitmap.close()}
}
export function SchemaForm({template,card,set,busy}:{template:Template,card:Card,set:React.Dispatch<React.SetStateAction<Card>>,busy:(b:boolean)=>void}){
  const w=useCopy(),locale=useLocale(),[error,fail]=useState("");
  const [reading,read]=useState(false);
  const sections=editableSections(template.sections);
  const custom=card.custom||{};
  const put=(key:string,value:string)=>set({...card,custom:{...custom,[key]:value}});
  const images=card.photos||[];
  async function photos(files:File[],max:number,index=images.length){
    if(!files.length||reading)return;
    if(index+files.length>max)return fail(w("Too many photos","ছবির সংখ্যা বেশি","صور أكثر من الحد"));
    fail("");busy(true);read(true);
    try{
      const values=images.slice();
      for(const file of files){
        if(!["image/jpeg","image/png","image/webp"].includes(file.type))throw Error();
        values[index++]=await photoData(file);
      }
      if(JSON.stringify({...card,photos:values}).length>8100000)throw Error();
      set(prev=>({...prev,photos:values,captions:values.map((_,i)=>prev.captions?.[i]||"")}));
    }catch{fail(w("Try a smaller JPEG, PNG or WebP.","ছোট JPEG, PNG বা WebP ছবি দিন।","جرّب صورة أصغر بصيغة JPEG أو PNG أو WebP."))}
    finally{busy(false);read(false)}
  }
  return <div className="schema-form">
    {sections.map((section,si)=><fieldset key={section.id} className="schema-section">
      <legend><span>{(si+1).toLocaleString(locale)}</span> {section.title[locale as "bn"|"en"|"ar"]||section.title.en}</legend>
      {section.fields.map(f=>{
        const label=f.label[locale as "bn"|"en"|"ar"]||f.label.en;
        const req=(f.required||f.key==="letter")?" *":"";
        if(f.type==="photos"||f.type==="image-upload"){
          const max=f.maxItems||4;
          const picker=(i?:number)=><label className="album-picker">
            {i===undefined?w("Add photos","ছবি যোগ করুন","إضافة صور"):w("Replace","বদলান","استبدال")}
            <input type="file" multiple={i===undefined} disabled={reading} accept="image/jpeg,image/png,image/webp"
              onChange={e=>{void photos(Array.from(e.target.files||[]),max,i);e.target.value=""}}/>
          </label>;
          return <div key={f.key} className="schema-field">
            <span>{label}{req} · {(images.length).toLocaleString(locale)}/{max.toLocaleString(locale)}</span>
            {images.length<max&&picker()}
            {reading&&<span role="status">{w("Loading…","ছবি যোগ হচ্ছে…","جار التحميل…")}</span>}
            {error&&<span role="alert">{error}</span>}
            {images.map((src,i)=><div key={i} className="schema-photo">
              <img src={src} alt={String(i+1)}/>
              {slugOf(template)==="love-code-surprise" && i<2
                ? <span>{i===0?w("Recipient","প্রাপক","المستلم"):w("Sender","প্রেরক","المرسل")}</span>
                : <input maxLength={f.maxLength||160} aria-label={w("Caption","ক্যাপশন","تعليق")+" "+(i+1)}
                placeholder={w("Caption","ছবির ক্যাপশন","تعليق الصورة")+" "+(i+1)}
                value={card.captions?.[i]||""}
                onChange={e=>{const captions=images.map((_,j)=>card.captions?.[j]||"");captions[i]=e.target.value;set({...card,captions})}}/>}
              <div>{picker(i)}
                <button type="button" className="plain" disabled={reading} onClick={()=>{
                  fail("");
                  set({...card,photos:images.filter((_,j)=>j!==i),captions:images.map((_,j)=>card.captions?.[j]||"").filter((_,j)=>j!==i)});
                }}>{w("Remove","সরান","حذف")}</button>
              </div>
            </div>)}
          </div>;
        }
        if(f.key==="captions")return null; // captions live with photos
        const value=f.key==="to"?card.to:f.key==="from"?card.from:f.key==="letter"?card.note:(custom[f.key]??"");
        const change=(v:string)=>f.key==="to"?set({...card,to:v}):f.key==="from"?set({...card,from:v}):f.key==="letter"?set({...card,note:v}):put(f.key,v);
        if(f.type==="text-list"){
          const n=Math.min(12,f.maxItems||3);
          return <div key={f.key} className="schema-field"><span className="schema-label">{label}{req}</span>
            {Array.from({length:n},(_,i)=>{const key=f.key+(i+1);return <input key={key} name={key}
              aria-label={label+" "+(i+1)} maxLength={Math.min(1500,f.maxLength||240)}
              value={custom[key]||""} onChange={e=>put(key,e.target.value)}/>})}
          </div>;
        }
        const common={name:f.key,required:!!f.required||f.key==="letter",maxLength:Math.min(1500,f.maxLength||(f.type==="textarea"?1200:240)),value,onChange:(e:any)=>change(e.target.value)};
        return <label key={f.key} className="schema-field">{label}{req}
          {f.type==="textarea"?<textarea rows={5} {...common}/>
          :f.type==="select"?<select name={f.key} value={value||""} onChange={e=>change(e.target.value)}>
              {(f.options||[]).map(o=><option key={o} value={o}>{o}</option>)}</select>
          :<input {...common} type={f.type==="number"?"number":f.type==="date"?"date":f.type==="pin"?"text":f.type==="music"||f.type==="url"?"url":"text"}
              inputMode={f.type==="pin"?"numeric":undefined} pattern={f.type==="pin"?(f.maxLength===4?"[0-9]{4}":"[0-9]{4,6}"):undefined}
              aria-invalid={f.key==="musicUrl" && !!value.trim() && !musicUrl(value)}
              onBlur={f.key==="musicUrl"?()=>change(musicUrl(value)||value.trim()):undefined}
              min={f.min} max={f.max} dir={f.type==="pin"?"ltr":undefined}/>}
          {f.key==="musicUrl" && <small role={value.trim()&&!musicUrl(value)?"alert":undefined}>
            {value.trim()&&!musicUrl(value)&&w("Unsupported link. ","এই লিংকটি চলবে না। ","رابط غير مدعوم. ")}
            {w("Use a public direct HTTPS audio link (MP3). YouTube, Spotify and Google Drive links won’t play. Leave blank for built-in music.","সবার জন্য উন্মুক্ত সরাসরি HTTPS অডিও লিংক (MP3) দিন। YouTube, Spotify ও Google Drive লিংক চলবে না। ডিফল্ট গানের জন্য খালি রাখুন।","أدخل رابط صوت مباشرًا وعامًا عبر HTTPS ‏(MP3). روابط YouTube وSpotify وGoogle Drive لا تعمل. اتركه فارغًا للموسيقى المدمجة.")}
          </small>}
        </label>;
      })}
    </fieldset>)}

  </div>;
}
export function reviewMissing(template:Template,card:Card){
  const sections=(template.sections||[]).map(section=>({...section,
    fields:section.fields.map(f=>f.key==="letter"?{...f,required:true}:f)
  }));
  return missingFields(sections,card.custom||{},card);
}
function TemplateActions({template}:{template:Template}){
  const locale=useLocale(),w=useCopy();
  const [open,setOpen]=useState(false);
  const dialog=useRef<HTMLDialogElement>(null);
  const stage=useRef<HTMLDivElement>(null);
  function close(){
    if(stage.current && document.fullscreenElement===stage.current)
      void document.exitFullscreen().catch(()=>{});
    dialog.current?.close();
    setOpen(false);
  }
  function preview(){
    // Keep the fullscreen request inside the activating click, before archive loading.
    flushSync(()=>setOpen(true));
    dialog.current!.showModal();
    const node=stage.current!;
    node.onfullscreenchange=()=>{
      if(!document.fullscreenElement)close();
    };
    void node.requestFullscreen?.().catch(()=>{}); // Modal already fills the viewport.
  }
  const label=w("Preview","দেখুন","معاينة");
  return <div className="pattern-actions">
    <button type="button" className="plain tpl-btn" onClick={preview}>{label}</button>
    <a className="tpl-btn primary" href={`/${locale}/edit/${slugOf(template)}/`}>{w("Personalize","সাজান","تخصيص")}</a>
    {open&&createPortal(<dialog className="gift-screen" ref={dialog} aria-label={label}
      onCancel={e=>{e.preventDefault();close()}}
      onKeyDown={e=>{if(e.key==="Escape"){e.preventDefault();close()}}}>
      <div ref={stage}>
        <button type="button" aria-label={w("Close","বন্ধ করুন","إغلاق")} onClick={close}>×</button>
        <PreviewContent template={template}/>
      </div>
    </dialog>,document.body)}
  </div>;
}

function PreviewContent({template}:{template:Template}){
  const pkg=usePackage(template);
  return pkg ? <TemplatePreview template={pkg}/> : null;
}
export function CatalogCard({template}:{template:Template}){
  const w=useCopy(),locale=useLocale(),shop=useShop();
  const price=shop.payment.prices?.[template.id];
  return <article className="tpl-card">
    <div className="tpl-card-cover"
      style={{background:`linear-gradient(150deg,${template.color}55,#fff3f7 75%)`}}>
      {slugOf(template)==="anniversary-surprise" ? <>
        <Bear/>
        <strong>{w("Remember our first promise?","আমাদের প্রথম প্রতিশ্রুতি মনে আছে?","هل تتذكر أول وعد بيننا؟")}</strong>
      </> : <><span className="cover-heart" aria-hidden="true">♡</span><strong dir="auto">{nameOf(template,locale)}</strong></>}
      {template.category&&<small>{template.category==="anniversary"?w("Anniversary","বিবাহবার্ষিকী","ذكرى الزواج"):template.category}</small>}
    </div>
    <div className="tpl-card-body">
      <a style={{textDecoration:"underline",textUnderlineOffset:"3px"}} href={`/${locale}/templates/${slugOf(template)}/`}><strong dir="auto">{nameOf(template,locale)}</strong></a>
      {price>0&&<b>৳{price}</b>}
      <TemplateActions template={template}/>
    </div>
  </article>;
}
export function DetailPage(){
  const w=useCopy(),locale=useLocale(),shop=useShop();
  const slug=typeof location!=="undefined"?location.pathname.split("/").filter(Boolean).pop():"";
  const found=shop.templates.find(t=>slugOf(t)===slug&&t.live&&shop.payment.prices[t.id]>0);
  const t=usePackage(found);
  const price=found?shop.payment.prices?.[found.id]:0;
  const faq=(shop.guides[locale]??initialGuide(locale)).find(x=>x.kind==="faq"&&x.visible);
  if(!shop.loaded)return <><Bar/><p role="status">{w("Loading…","লোড হচ্ছে…","جار التحميل…")}</p></>;
  if(!found||!t)return <><Bar/><div className="gift-info"><h1>{w("Template unavailable","টেমপ্লেটটি পাওয়া যাচ্ছে না","القالب غير متاح")}</h1>
    <a href={`/${locale}/`}>{w("All gifts","সব গিফট","كل الهدايا")}</a></div></>;
  const title=nameOf(t,locale),description=descOf(t,locale);
  return <><Bar route={"templates/"+slug+"/"}/>
  <div className="tpl-detail">
    <div className="tpl-summary"><small>{t.category==="anniversary"?w("Anniversary","বিবাহবার্ষিকী","ذكرى الزواج"):t.category}</small><h1 dir="auto">{title}</h1>
      {price>0&&<p className="tpl-price">৳{price}</p>}
      <TemplateActions template={t}/>
    </div>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({"@context":"https://schema.org","@type":"Product",name:title,description,offers:{"@type":"Offer",price,availability:shop.paused?"https://schema.org/OutOfStock":"https://schema.org/InStock",priceCurrency:"BDT",url:`https://obocas.com/${locale}/templates/${slug}/`}}).replaceAll("<","\\u003c")}}/>
    {faq&&<><FaqSchema rows={faq.rows}/><h2>{faq.title}</h2>{faq.rows.map(r=><details key={r.title}><summary>{r.title}</summary><p>{r.body}</p></details>)}</>}
  </div><Foot/></>;
}
