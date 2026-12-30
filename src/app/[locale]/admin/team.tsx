import { useFeedback } from "../feedback";
import {ask} from "../ask";
import PasswordField from "./password";
import {useState,useEffect,useRef} from "react";
import {useCopy} from "../shop";

type EventRow={id:number;at:number;action:string;target:string;detail:string};
type User={created:number|null;last_login:number|null;sessions:number;username:string;permissions:number[];enabled:number};
export default function Team({secret,tabs}:{secret:string;tabs:string[]}){
  const w=useCopy();
  const [users,set]=useState<User[]>([]), [busy,wait]=useState(false), [feedback, say, confirmSave] = useFeedback();
  const [events,history]=useState<EventRow[]>([]);
  const [query,search]=useState(""),[filter,choose]=useState("all");
  const [mode,open]=useState("");
  const editor=useRef<HTMLDivElement>(null);
  const format=(v:number|null)=>v?new Date(v*1000).toLocaleString(w("en","bn","ar"),{dateStyle:"medium",timeStyle:"short",timeZone:"Asia/Dhaka"}):"—";
  const [reset,edit]=useState("");
  const access=w("Manage customers","গ্রাহক ব্যবস্থাপনা","إدارة العملاء");
  const change=w("Reset password","পাসওয়ার্ড বদলান","تغيير كلمة المرور");
  const names=[...tabs.slice(0,10),"",access,"",w("Edit item prices","গিফটের দাম পরিবর্তন","تعديل أسعار الهدايا")];
  names[0]=w("Announcements and pause","ঘোষণা ও গিফট তৈরি বন্ধ","الإعلانات والإيقاف");
  names[2]=w("Business reports","ব্যবসার রিপোর্ট","تقارير الأعمال");
  names[4]=w("View and end sessions","সেশন দেখা ও বন্ধ করা","عرض وإنهاء الجلسات");
  names[6]=w("View customers","গ্রাহক দেখা","عرض العملاء");
  names[8]=w("View payments","পেমেন্ট দেখা","عرض المدفوعات");
  names[9]=w("Gift designs and templates","ডিজাইন ও টেমপ্লেট","التصاميم والقوالب");
  const fields=(u?:User)=><Rights initial={u?.permissions??[]} names={names} key={u?u.permissions.join(","):"new"}/>;
  const actions:Record<string,string>={
    create:w("Add admin","অ্যাডমিন যোগ করুন","إضافة مشرف"),
    rename:w("Change ID","আইডি বদলান","تغيير المعرف"),
    access:w("Permissions","অনুমতি","الصلاحيات"),reset:change,
    enable:w("Enable","চালু করুন","تفعيل"),disable:w("Disable","বন্ধ করুন","تعطيل"),
    logoutAll:w("Sign out everywhere","সব সেশন বন্ধ করুন","إنهاء كل الجلسات"),
    remove:w("Delete admin","অ্যাডমিন মুছুন","حذف المشرف")
  };
  function start(kind:string,id=""){
    edit(id);open(kind);say("");
    requestAnimationFrame(()=>editor.current?.scrollIntoView({block:"start"}));
  }
  async function send(action:string,id="",value=false,password="",permissions:number[]=[],next=""){
    wait(true);say("");
    try{
      const r=await fetch("/api/shop",{method:"POST",headers:{"Content-Type":"application/json","X-Obocas":secret},body:JSON.stringify({team:true,action,id,value,password,permissions,next})});
      if(r.status===409){say(w("ID already in use","আইডিটি আগেই ব্যবহৃত হয়েছে","المعرف مستخدم"));return false}
      if(!r.ok)throw Error();
      const data=await r.json();set(data.users);history(data.events);
      if(action==="remove" && id===reset)open("");
      if(action!=="list")confirmSave(w("Saved","সেভ হয়েছে","تم الحفظ"));
      return true;
    }catch{say(w("Check the ID and your access.","আইডি ও অনুমতি যাচাই করুন।","تحقق من المعرف والصلاحيات"));return false}
    finally{wait(false)}
  }
  useEffect(()=>{void send("list")},[secret]);
  const rows=users.filter(u=>u.username.includes(query.trim().toLowerCase())&&(filter==="all"||(filter==="online"?u.sessions>0:filter==="on"?u.enabled:!u.enabled)));
  const online=users.filter(u=>u.sessions>0).length;
  return <div className="team-list" ref={editor}>
    <div className="team-buttons">
      <button className="add-staff" disabled={busy} onClick={() =>start("create")}>＋ {actions.create}</button>
      <button className="plain" disabled={busy} onClick={() =>send("list")}>{w("Refresh","রিফ্রেশ","تحديث")}</button>
    </div>
    {feedback}
    {mode && <form key={mode+reset} className="sheet team-editor" onSubmit={async e=>{
      e.preventDefault();
      const d=new FormData(e.currentTarget),id=String(d.get("username")||"");
      if(await send(mode,reset||id,false,String(d.get("pass")||""),d.getAll("right").map(Number),id)){
        open("");edit("");search("");choose("all");
      }
    }}>
      <strong>{actions[mode]} {reset&&" · "+reset}</strong>
      {mode!=="reset"&&<label>{w("Admin ID","অ্যাডমিন আইডি","معرف المشرف")}<input required name="username" autoComplete="off" pattern="[A-Za-z0-9_.@\-]{3,80}" dir="ltr" minLength={3} maxLength={80} defaultValue={reset}/></label>}
      {mode!=="rename"&&<PasswordField label={w("Password · 8–12 characters","পাসওয়ার্ড · ৮–১২ অক্ষর","كلمة المرور · ٨–١٢ حرفًا")} name="pass" pattern=".{8,12}" autoComplete="new-password"/>}
      {mode==="create"&&fields()}
      <button disabled={busy}>{actions[mode]}</button>
      <button type="button" className="plain" disabled={busy} onClick={() =>open("")}>{w("Cancel","বাতিল","إلغاء")}</button>
    </form>}
    <div className="team-filter">
      <input type="search" aria-label={w("Search ID","আইডি খুঁজুন","بحث")} placeholder={w("Search ID","আইডি খুঁজুন","بحث")} value={query} onChange={e=>search(e.target.value)}/>
      <select aria-label={w("Status","অবস্থা","الحالة")} value={filter} onChange={e=>choose(e.target.value)}>
        <option value="all">{w("All","সব","الكل")} ({users.length})</option>
        <option value="on">{w("Enabled","সক্রিয়","نشط")}</option>
        <option value="off">{w("Disabled","বন্ধ","معطل")}</option>
        <option value="online">{w("Signed in","লগইন করা","متصل")} ({online})</option>
      </select>
    </div>
    {!busy&&!rows.length&&<small>{w("No admins found","কোনো অ্যাডমিন পাওয়া যায়নি","لا يوجد مشرفون")}</small>}
    {rows.map(u=><div className="sheet" key={u.username}>
      <div className="team-buttons"><strong dir="ltr">{u.username}</strong><span className={u.enabled?"staff-on":"staff-off"}>{u.enabled?w("Active","সক্রিয়","نشط"):w("Disabled","বন্ধ","معطل")}</span></div>
      <small>{w("Created","যোগ করা হয়েছে","تاريخ الإنشاء")} · {format(u.created)}<br/>{w("Last login","শেষ লগইন","آخر دخول")} · {format(u.last_login)}<br/>{w("Active sessions","সক্রিয় সেশন","الجلسات النشطة")} · {u.sessions}</small>
      <details>
        <summary>{w("Permissions","অনুমতি","الصلاحيات")} · {u.permissions.length}</summary>
        <form onSubmit={e=>{e.preventDefault();void send("access",u.username,false,"",new FormData(e.currentTarget).getAll("right").map(Number))}}>
          {fields(u)}
          <button disabled={busy}>{w("Save permissions","অনুমতি সেভ করুন","حفظ الصلاحيات")}</button>
        </form>
      </details>
      <div className="team-buttons">
        <button disabled={busy} className="plain" onClick={() =>start("rename",u.username)}>{actions.rename}</button>
        <button disabled={busy} className="plain" onClick={() =>start("reset",u.username)}>{change}</button>
        <button disabled={busy} className="plain" onClick={() =>send("enabled",u.username,!u.enabled)}>{u.enabled?actions.disable:actions.enable}</button>
        {u.sessions>0&&<button disabled={busy} className="plain" onClick={() =>send("logoutAll",u.username)}>{actions.logoutAll}</button>}
        <button disabled={busy} className="plain staff-delete" onClick={async () =>{if(await ask(u.username+" — "+w("Delete permanently and end all sessions?","স্থায়ীভাবে মুছে সব সেশন বন্ধ করবেন?","حذف نهائي وإنهاء الجلسات؟")))void send("remove",u.username)}}>{actions.remove}</button>
      </div>
    </div>)}
    <details className="sheet team-history">
      <summary>{w("Team history","টিমের পরিবর্তনের ইতিহাস","سجل الفريق")} · {events.length}</summary>
      {events.map(e=><div key={e.id}>
        <strong>{actions[e.action]} · <bdi>{e.target}</bdi></strong>
        {e.action==="rename"&&<> → <bdi>{e.detail}</bdi></>}
        {e.detail.startsWith("[")&&<p>{(JSON.parse(e.detail) as number[]).map(i=>names[i]).join(" · ")||"—"}</p>}
        <small>{w("Super Admin","সুপার অ্যাডমিন","المشرف الرئيسي")} · {format(e.at)} (Dhaka)</small>
      </div>)}
    </details>
  </div>
}

function Rights({initial,names}:{initial:number[];names:string[]}){
 const [list,set]=useState(initial);
 function toggle(n:number,on:boolean){
   const next=new Set(list);
   if(on){next.add(n);if(n===11)next.add(6);if(n===13)next.add(9)}
   else{next.delete(n);if(n===6)next.delete(11);if(n===8)next.delete(12);if(n===9)next.delete(13)}
   set([...next]);
 }
 return <div className="rights-grid">{[0,1,5,7,9,13,3,2,4,6,11,8].map(i=>
  <label key={i} className="team-check"><input name="right" type="checkbox" value={i} checked={list.includes(i)} onChange={e=>toggle(i,e.target.checked)}/>{names[i]}</label>
 )}</div>
}
