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
  if(body.action==="setup"){
    if(body.password.length<12 || !/^[a-f0-9]{64}$/.test(body.key??"") ||
       !equal(await hash(body.key),env.SUPPORT_DIGEST)) return fail();
    const salt=random();
    await sql("INSERT OR REPLACE INTO admin_login VALUES(1,?,?,?)",id,salt,await verifier(body.password,salt,env)).run();
    await sql("DELETE FROM admin_sessions WHERE deadline>?",0).run();
  }else{
    const row=await sql("SELECT * FROM admin_login WHERE id=?",1).first();
    if(row){
      const check=await verifier(body.password,row.salt,env);
      if(!equal(check,row.verifier)||id!==row.username)return fail();
    }else if(id!=="admin" || !equal(await hash(body.password),env.SUPPORT_DIGEST)) return fail();
  }
  const token=random();
  await sql("DELETE FROM admin_sessions WHERE expires<=unixepoch() OR deadline<=unixepoch() OR token=?",await tokenHash(env,sid(req)||"")).run();
  await sql("INSERT INTO admin_sessions VALUES(?,unixepoch()+900,unixepoch()+28800)",await tokenHash(env,token)).run();
  return Response.json({key:await hash("csrf:"+token)},{headers:{"Set-Cookie":cookie(token)}});
}
export async function staffSession(req,env,path){
  const token=sid(req);
  if(!token || !env.SUPPORT_DIGEST)return false;
  const apk=path==="/api/receiver/ObocasReceiver-test.apk" && req.method==="GET";
  if(!apk && !(req.method==="POST" && ["/api/shop","/api/member"].includes(path)
    && req.headers.get("origin")===new URL(req.url).origin
    && equal(req.headers.get("x-obocas"),await hash("csrf:"+token)))) return false;
  return !!await env.DB.prepare("UPDATE admin_sessions SET expires=unixepoch()+900 WHERE token=? AND expires>unixepoch() AND deadline>unixepoch() RETURNING expires").bind(await tokenHash(env,token)).first();
}
