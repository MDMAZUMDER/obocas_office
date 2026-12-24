import {useState,useEffect} from "react";
import {useCopy} from "../shop";

type Sender={id:string,label:string,provider:string,active:number};
type Entry={tx:string,amount:number,occurred:number,label:string,provider:string,used:number,matches:number};
type Data={senders:Sender[],rows:Entry[],more:boolean};
export default function SlipPanel({secret,pending,clear}:{secret:string,pending:string[]|null,clear:()=>void}){
 const w=useCopy();
 const [data,set]=useState<Data>({senders:[],rows:[],more:false});
 const [busy,wait]=useState(false),[error,say]=useState(""),[page,go]=useState(0);
 const [label,name]=useState(""),[provider,wallet]=useState("bkash");
 async function request(op:string,fields:Record<string,string|number>={},next=0){
  wait(true);say("");
  try{
   const r=await fetch("/api/shop",{method:"POST",headers:{"Content-Type":"application/json","X-Obocas":secret},body:JSON.stringify({action:"slips",op,page:next,...fields})});
   if(r.status===409)return say(w("Duplicate or inactive sender","আগেই সংরক্ষিত অথবা প্রেরক নিষ্ক্রিয়","مكرر أو المرسل غير نشط"));
   if(!r.ok)throw Error();
   set(await r.json());go(next);
   if(op==="add")name("");
   if(op==="import")clear();
  }catch{say(w("Check details and retry","তথ্য যাচাই করে আবার চেষ্টা করুন","تحقق وحاول مجدداً"))}
  finally{wait(false)}
 }
 useEffect(()=>{void request("list")},[secret]);
 const date=(sec:number)=>new Date(sec*1000).toLocaleString("en-GB",{timeZone:"Asia/Dhaka"});
 return <details className="slip-panel" open={!!pending || undefined}>
 <summary>{w("Payment SMS · Senders & matches","পেমেন্ট SMS · প্রেরক ও লেনদেন","رسائل الدفع والمطابقة")}</summary>
 <a href="/api/receiver/ObocasSMSImport.apk">↓ Obocas SMS Import APK</a>
 <p>{w("Share one received payment SMS to the app. Choose its sender here.","ফোনে টাকা পাওয়ার একটি SMS শেয়ার করুন Obocas SMS Import-এ। এখানে প্রেরক বাছুন।","شارك رسالة استلام واحدة مع التطبيق واختر المرسل هنا.")}</p>
 <fieldset disabled={busy}>
 <form onSubmit={e=>{e.preventDefault();void request("add",{label,provider})}}>
 <select aria-label="Wallet" value={provider} onChange={e=>wallet(e.target.value)}><option value="bkash">bKash</option><option value="nagad">Nagad</option></select>
 <input required maxLength={40} value={label} onChange={e=>name(e.target.value)} placeholder={w("Sender name or number","প্রেরকের নাম বা নম্বর","اسم المرسل أو رقمه")}/>
 <button>{w("Add","যোগ করুন","إضافة")}</button></form>
 {data.senders.map(s=><div key={s.id}><strong>{s.provider} · {s.label}</strong>
 <button onClick={()=>request("toggle",{id:s.id})}>{s.active?w("Disable","বন্ধ করুন","تعطيل"):w("Enable","চালু করুন","تفعيل")}</button>
 <button onClick={()=>{if(confirm(s.label+" · "+w("Remove?","মুছবেন?","حذف؟")))void request("remove",{id:s.id})}}>{w("Remove","মুছুন","حذف")}</button></div>)}
 {pending && <article><b>{pending[0]} · ৳{pending[1]}</b><p>{pending[2].replace("T"," ")} · Dhaka</p>
 <form onSubmit={e=>{e.preventDefault();void request("import",{id:String(new FormData(e.currentTarget).get("sender")),tx:pending[0],amount:Number(pending[1]),occurred:Date.parse(pending[2]+"+06:00")/1000})}}>
 <select required name="sender" defaultValue=""><option value="">{w("Choose sender","প্রেরক বাছুন","اختر المرسل")}</option>
 {data.senders.filter(s=>s.active).map(s=><option value={s.id} key={s.id}>{s.provider} · {s.label}</option>)}</select>
 <button>{w("Save & match","সেভ করে মিলিয়ে দেখুন","حفظ ومطابقة")}</button><button type="button" onClick={clear}>{w("Cancel","বাতিল","إلغاء")}</button></form></article>}
 <p role="alert">{error}</p>
 <p>{w("Check the wallet before approving. Matches are suggestions only.","মিল পেলেও অনুমোদনের আগে ওয়ালেটে টাকা এসেছে কি না দেখুন।","تحقق من المحفظة قبل الموافقة.")}</p>
 {data.rows.map(r=><article key={r.provider+r.tx}><b>{r.tx} · ৳{r.amount}</b><p>{r.provider} · {r.label} · {date(r.occurred)} Dhaka</p>
 <strong>{r.used?w("Already paid","আগেই পরিশোধিত","مدفوع"):r.matches===1?w("Match · review","মিলেছে · যাচাই করুন","مطابق · راجع"):r.matches?w("Multiple claims","একাধিক দাবি","عدة طلبات"):w("No match","মেলেনি","غير مطابق")}</strong></article>)}
 <div>{page>0&&<button onClick={()=>request("list",{},page-1)}>←</button>}<button onClick={()=>request("list",{},page)}>{w("Refresh","রিফ্রেশ","تحديث")}</button>{data.more&&<button onClick={()=>request("list",{},page+1)}>→</button>}</div>
 </fieldset></details>
}
