import {useState,useEffect} from "react";
import {useCopy} from "../shop";

type User={username:string;permissions:number[];enabled:number};
export default function Team({secret,tabs}:{secret:string;tabs:string[]}){
  const w=useCopy();
  const [users,set]=useState<User[]>([]), [busy,wait]=useState(false), [msg,say]=useState("");
  const [reset,edit]=useState("");
  const access=w("Manage customers","গ্রাহক ব্যবস্থাপনা","إدارة العملاء");
  const change=w("Reset password","পাসওয়ার্ড বদলান","تغيير كلمة المرور");
  const names=[...tabs.slice(0,10),"",access,w("Confirm payments","পেমেন্ট অনুমোদন","تأكيد الدفعات"),w("Edit item prices","গিফটের দাম পরিবর্তন","تعديل أسعار الهدايا")];
  names[0]=w("Announcements and pause","ঘোষণা ও গিফট তৈরি বন্ধ","الإعلانات والإيقاف");
  names[2]=w("Business reports","ব্যবসার রিপোর্ট","تقارير الأعمال");
  names[4]=w("View and end sessions","সেশন দেখা ও বন্ধ করা","عرض وإنهاء الجلسات");
  names[6]=w("View customers","গ্রাহক দেখা","عرض العملاء");
  names[8]=w("View payments","পেমেন্ট দেখা","عرض المدفوعات");
  names[9]=w("Gift designs and templates","ডিজাইন ও টেমপ্লেট","التصاميم والقوالب");
  const fields=(u?:User)=><Rights initial={u?.permissions??[]} names={names} key={u?u.permissions.join(","):"new"}/>;
  async function send(action:string,id="",value=false,password="",permissions:number[]=[]){
    wait(true);say("");
    try{
      const r=await fetch("/api/shop",{method:"POST",headers:{"Content-Type":"application/json","X-Obocas":secret},body:JSON.stringify({team:true,action,id,value,password,permissions})});
      if(!r.ok)throw Error();
      set((await r.json()).users);
      if(action!=="list")say(w("Saved","সেভ হয়েছে","تم الحفظ"));
      return true;
    }catch{say(w("Check the ID and your access.","আইডি ও অনুমতি যাচাই করুন।","تحقق من المعرف والصلاحيات"));return false}
    finally{wait(false)}
  }
  useEffect(()=>{void send("list")},[secret]);
  const [generation,bump]=useState(0);
  return <div className="team-list">
    <form key={reset+generation} className="sheet" onSubmit={async e=>{
      e.preventDefault();
      const f=e.currentTarget,d=new FormData(f);
      if(await send(reset?"reset":"create",reset||String(d.get("username")),false,String(d.get("pass")),d.getAll("right").map(Number))){f.reset();edit("");bump(n=>n+1)}
    }}>
      <strong>{reset?change+" · "+reset:w("New admin","নতুন অ্যাডমিন","مشرف جديد")}</strong>
      {!reset&&<label>{w("Admin ID","অ্যাডমিন আইডি","معرف المشرف")}<input required name="username" autoComplete="off" pattern="[A-Za-z0-9_.@\-]{3,80}" dir="ltr"/></label>}
      <label>{w("Password · 12+ characters","পাসওয়ার্ড · অন্তত ১২ অক্ষর","كلمة المرور · ١٢ حرفًا على الأقل")}<input type="password" name="pass" required minLength={12} maxLength={128} autoComplete="new-password"/></label>
      {!reset&&fields()}
      <button disabled={busy}>{reset?change:w("Add admin","অ্যাডমিন যোগ করুন","إضافة مشرف")}</button>
      {reset&&<button type="button" className="plain" onClick={()=>edit("")}>{w("Cancel","বাতিল","إلغاء")}</button>}
    </form>
    <div role="status">{msg}</div>
    {users.map(u=><div className="sheet" key={u.username}>
      <strong dir="auto">{u.username} · {u.enabled?w("Active","সক্রিয়","نشط"):w("Disabled","বন্ধ","معطل")}</strong>
      <details>
        <summary>{w("Permissions","অনুমতি","الصلاحيات")} · {u.permissions.length}</summary>
        <form onSubmit={e=>{e.preventDefault();void send("access",u.username,false,"",new FormData(e.currentTarget).getAll("right").map(Number))}}>
          {fields(u)}
          <button disabled={busy}>{w("Save permissions","অনুমতি সেভ করুন","حفظ الصلاحيات")}</button>
        </form>
      </details>
      <div className="team-buttons">
        <button disabled={busy} className="plain" onClick={()=>send("enabled",u.username,!u.enabled)}>{u.enabled?w("Disable","বন্ধ করুন","تعطيل"):w("Enable","চালু করুন","تفعيل")}</button>
        <button disabled={busy} className="plain" onClick={()=>{edit(u.username);document.querySelector(".team-list")?.scrollIntoView()}}>{change}</button>
        <button disabled={busy} className="plain" onClick={()=>{if(confirm(w("Remove admin?","অ্যাডমিন সরাবেন?","حذف المشرف؟")+" "+u.username))void send("remove",u.username)}}>{w("Remove","সরান","إزالة")}</button>
      </div>
    </div>)}
  </div>
}

function Rights({initial,names}:{initial:number[];names:string[]}){
 const [list,set]=useState(initial);
 function toggle(n:number,on:boolean){
   const next=new Set(list);
   if(on){next.add(n);if(n===11)next.add(6);if(n===12)next.add(8);if(n===13)next.add(9)}
   else{next.delete(n);if(n===6)next.delete(11);if(n===8)next.delete(12);if(n===9)next.delete(13)}
   set([...next]);
 }
 return <div className="rights-grid">{[0,1,5,7,9,13,3,2,4,6,11,8,12].map(i=>
  <label key={i} className="team-check"><input name="right" type="checkbox" value={i} checked={list.includes(i)} onChange={e=>toggle(i,e.target.checked)}/>{names[i]}</label>
 )}</div>
}
