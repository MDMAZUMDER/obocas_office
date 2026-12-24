const bytes = s => new TextEncoder().encode(s);
const hex = b => Array.from(new Uint8Array(b), n=>n.toString(16).padStart(2,"0")).join("");
const random = () => hex(crypto.getRandomValues(new Uint8Array(32)));
const hash = async s => hex(await crypto.subtle.digest("SHA-256",bytes(s)));
function equal(a,b) {
  if (!a || !b || a.length!==b.length) return false;
  let diff=0;
  for(let i=0;i<a.length;i++) diff |= a.charCodeAt(i)^b.charCodeAt(i);
  return diff===0;
}
const validNewPassword = value => typeof value==="string" && /^.{8,12}$/u.test(value);
async function verifier(password,salt,env) {
  const pepper=await crypto.subtle.importKey("raw",bytes(env.GOOGLE_VAULT_SECRET),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
  const raw=await crypto.subtle.sign("HMAC",pepper,bytes("admin-v1:"+env.SUPPORT_DIGEST+":"+password));
  const key=await crypto.subtle.importKey("raw",raw,"PBKDF2",false,["deriveBits"]);
  return hex(await crypto.subtle.deriveBits({name:"PBKDF2",salt:bytes(salt),iterations:100000,hash:"SHA-256"},key,256));
}
const cookie = token => "__Host-staff="+token+"; Secure; HttpOnly; SameSite=Strict; Path=/; Max-Age="+(token?28800:0);
const sid = req => req.headers.get("cookie")?.match(/(?:^|;\s*)__Host-staff=([a-f0-9]{64})(?:;|$)/)?.[1];
const tokenHash = (env,token) => hash("staff:"+env.SUPPORT_DIGEST+":"+token);
export async function adminLogin(req,env) {
  const fail=()=>Response.json({},{status:403});
  if(req.method!=="POST" || req.headers.get("origin")!==new URL(req.url).origin ||
    req.headers.get("content-type")!=="application/json" ||
    !(Number(req.headers.get("content-length")??Infinity)<=2048) ||
    !env.SUPPORT_DIGEST || !(env.GOOGLE_VAULT_SECRET?.length>=32)) return fail();
  const body=await req.json().catch(()=>null);
  const sql=(q,...args)=>env.DB.prepare(q).bind(...args);
  if(body?.action==="logout"){
    if(sid(req)) await sql("DELETE FROM admin_sessions WHERE token=?",await tokenHash(env,sid(req))).run();
    return Response.json({},{headers:{"Set-Cookie":cookie("")}});
  }
  if(!/^[a-zA-Z0-9_.@-]{3,80}$/.test(body?.id??"") || typeof body.id!=="string" ||
     typeof body.password!=="string" || body.password.length>128) return fail();
  if(new URL(req.url).pathname!=="/api/admin/login")return fail();
  const id=body.id.toLowerCase();
  let principal="";
  if(body.action==="setup"){
    if(!validNewPassword(body.password) || !/^[a-f0-9]{64}$/.test(body.key??"") ||
       !equal(await hash(body.key),env.SUPPORT_DIGEST)) return fail();
    if(await sql("SELECT username FROM admin_team WHERE username=?",id).first()) return fail();
    const salt=random();
    await sql("INSERT OR REPLACE INTO admin_login VALUES(1,?,?,?)",id,salt,await verifier(body.password,salt,env)).run();
    await sql("DELETE FROM admin_sessions WHERE deadline>?",0).run();
  }else{
    const root=await sql("SELECT * FROM admin_login WHERE id=?",1).first();
    const row=root?.username===id || (!root && id==="admin") ? root :
      await sql("SELECT * FROM admin_team WHERE username=? AND enabled=1",id).first();
    if(row && row!==root) principal=row.salt;
    if(row){
      const check=await verifier(body.password,row.salt,env);
      if(!equal(check,row.verifier)||id!==row.username)return fail();
    }else if(root || id!=="admin" || !equal(await hash(body.password),env.SUPPORT_DIGEST)) return fail();
  }
  const token=random();
  await sql("DELETE FROM admin_sessions WHERE expires<=unixepoch() OR deadline<=unixepoch() OR token=?",await tokenHash(env,sid(req)||"")).run();
  await sql("INSERT INTO admin_sessions(token,expires,deadline,principal) VALUES(?,unixepoch()+900,unixepoch()+28800,?)",await tokenHash(env,token),principal).run();
  return Response.json({key:await hash("csrf:"+token)},{headers:{"Set-Cookie":cookie(token)}});
}
export async function staffSession(req,env,path){
  const token=sid(req);
  if(!token || !env.SUPPORT_DIGEST)return false;
  const apk=["/api/receiver/ObocasReceiver-test.apk","/api/receiver/ObocasSMSImport.apk"].includes(path) && req.method==="GET";
  if(!apk && !(req.method==="POST" && ["/api/shop","/api/member"].includes(path)
    && req.headers.get("origin")===new URL(req.url).origin
    && equal(req.headers.get("x-obocas"),await hash("csrf:"+token)))) return false;
  const session=await env.DB.prepare("UPDATE admin_sessions SET expires=unixepoch()+900 WHERE token=? AND expires>unixepoch() AND deadline>unixepoch() RETURNING principal").bind(await tokenHash(env,token)).first();
  if(!session)return false;
  if(!session.principal)return true;
  const user=await env.DB.prepare("SELECT permissions FROM admin_team WHERE salt=? AND enabled=1").bind(session.principal).first();
  return user ? JSON.parse(user.permissions) : false;
}

export async function team(body,env){
  const fail=(status=400)=>Response.json({},{status});
  const sql=(q,...args)=>env.DB.prepare(q).bind(...args);
  const id=typeof body?.id==="string"?body.id.trim().toLowerCase():"";
  if(body?.action!=="list"){
    if(!/^[a-z0-9_.@-]{3,80}$/.test(id)||id==="admin"||
      await sql("SELECT username FROM admin_login WHERE username=?",id).first())return fail();
    if(body.action!=="create" && !await sql("SELECT username FROM admin_team WHERE username=?",id).first())return fail(404);
    const flag=body.value===true?1:0;
    const rights=body.permissions??[];
    if(!Array.isArray(rights)||rights.length>13||rights.some(n=>!Number.isInteger(n)||n<0||n>13||n===10)
      ||(rights.includes(13)&&!rights.includes(9))||(rights.includes(11)&&!rights.includes(6))||(rights.includes(12)&&!rights.includes(8)))return fail();
    const permissions=JSON.stringify([...new Set(rights)]);
    switch(body.action){
      case "create":
      case "reset":{
        if(!validNewPassword(body.password))return fail();
        const salt=random(), v=await verifier(body.password,salt,env);
        const result=body.action==="create"?
          await sql("INSERT OR IGNORE INTO admin_team(username,salt,verifier,permissions) VALUES(?,?,?,?)",id,salt,v,permissions).run():
          await sql("UPDATE admin_team SET salt=?,verifier=? WHERE username=?",salt,v,id).run();
        if(!result.meta.changes)return fail(409);
        break;
      }
      case "rename":{
        const next=typeof body.next==="string"?body.next.trim().toLowerCase():"";
        if(!/^[a-z0-9_.@-]{3,80}$/.test(next)||next==="admin"||next===id||
          await sql("SELECT username FROM admin_login WHERE username=?",next).first())return fail();
        const result=await sql("UPDATE OR IGNORE admin_team SET username=? WHERE username=?",next,id).run();
        if(!result.meta.changes)return fail(409);
        break;
      }
      case "logoutAll":
        await sql("DELETE FROM admin_sessions WHERE principal=(SELECT salt FROM admin_team WHERE username=?)",id).run();
        await sql("INSERT INTO team_events(actor,action,target) VALUES('super','logoutAll',?)",id).run();
        break;
      case "access":
        if(!Array.isArray(body.permissions))return fail();
        await sql("UPDATE admin_team SET permissions=? WHERE username=?",permissions,id).run();
        break;
      case "enabled":
        await sql("UPDATE admin_team SET enabled=? WHERE username=?",flag,id).run();

        break;
      case "remove":
        await sql("DELETE FROM admin_team WHERE username=?",id).run();
        break;
      default:return fail();
    }
  }
  const {results}=await env.DB.prepare("SELECT username,permissions,enabled,created,last_login,(SELECT count(*) FROM admin_sessions WHERE principal=admin_team.salt AND expires>unixepoch() AND deadline>unixepoch()) AS sessions FROM admin_team ORDER BY username").all();
  const history=await env.DB.prepare("SELECT id,at,actor,action,target,detail FROM team_events ORDER BY id DESC LIMIT 100").all();
  return Response.json({events:history.results,users:results.map(u=>({...u,permissions:JSON.parse(u.permissions)}))});
}
