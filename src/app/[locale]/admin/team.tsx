import {useState,useEffect} from "react";
import {useCopy} from "../shop";

type User={username:string;customers:number;enabled:number};
export default function Team({secret}:{secret:string}){
  const w=useCopy();
  const [users,set]=useState<User[]>([]), [busy,wait]=useState(false), [msg,say]=useState("");
  const [reset,edit]=useState("");
  const access=w("Manage customers","গ্রাহক ব্যবস্থাপনা","إدارة العملاء");
  const change=w("Reset password","পাসওয়ার্ড বদলান","تغيير كلمة المرور");
  async function send(action:string,id="",value=false,password=""){
    wait(true);say("");
    try{
      const r=await fetch("/api/shop",{method:"POST",headers:{"Content-Type":"application/json","X-Obocas":secret},body:JSON.stringify({team:true,action,id,value,password})});
      if(!r.ok)throw Error();
      set((await r.json()).users);
      if(action!=="list")say(w("Saved","সেভ হয়েছে","تم الحفظ"));
      return true;
    }catch{say(w("Check the ID and your access.","আইডি ও অনুমতি যাচাই করুন।","تحقق من المعرف والصلاحيات"));return false}
    finally{wait(false)}
  }
  useEffect(()=>{void send("list")},[secret]);
  return <div className="team-list">
    <form key={reset} className="sheet" onSubmit={async e=>{
      e.preventDefault();
      const f=e.currentTarget,d=new FormData(f);
      if(await send(reset?"reset":"create",reset||String(d.get("username")),d.has("access"),String(d.get("pass")))){f.reset();edit("")}
    }}>
      <strong>{reset?change+" · "+reset:w("New admin","নতুন অ্যাডমিন","مشرف جديد")}</strong>
      {!reset&&<label>{w("Admin ID","অ্যাডমিন আইডি","معرف المشرف")}<input required name="username" autoComplete="off" pattern="[A-Za-z0-9_.@\-]{3,80}" dir="ltr"/></label>}
      <label>{w("Password · 12+ characters","পাসওয়ার্ড · অন্তত ১২ অক্ষর","كلمة المرور · ١٢ حرفًا على الأقل")}<input type="password" name="pass" required minLength={12} maxLength={128} autoComplete="new-password"/></label>
      {!reset&&<><small>{w("Every admin can moderate reviews.","সব অ্যাডমিন রিভিউ পরিচালনা করতে পারবেন।","يمكن لكل مشرف إدارة المراجعات")}</small><label className="team-check"><input name="access" type="checkbox"/>{access}</label></>}
      <button disabled={busy}>{reset?change:w("Add admin","অ্যাডমিন যোগ করুন","إضافة مشرف")}</button>
      {reset&&<button type="button" className="plain" onClick={()=>edit("")}>{w("Cancel","বাতিল","إلغاء")}</button>}
    </form>
    <div role="status">{msg}</div>
    {users.map(u=><div className="sheet" key={u.username}>
      <strong dir="auto">{u.username} · {u.enabled?w("Active","সক্রিয়","نشط"):w("Disabled","বন্ধ","معطل")}</strong>
      <label className="team-check"><input type="checkbox" disabled={busy} checked={!!u.customers} onChange={e=>send("access",u.username,e.target.checked)}/>{access}</label>
      <div className="team-buttons">
        <button disabled={busy} className="plain" onClick={()=>send("enabled",u.username,!u.enabled)}>{u.enabled?w("Disable","বন্ধ করুন","تعطيل"):w("Enable","চালু করুন","تفعيل")}</button>
        <button disabled={busy} className="plain" onClick={()=>{edit(u.username);document.querySelector(".team-list")?.scrollIntoView()}}>{change}</button>
        <button disabled={busy} className="plain" onClick={()=>{if(confirm(w("Remove admin?","অ্যাডমিন সরাবেন?","حذف المشرف؟")+" "+u.username))void send("remove",u.username)}}>{w("Remove","সরান","إزالة")}</button>
      </div>
    </div>)}
  </div>
}
