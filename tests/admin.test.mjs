import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { createHash, createHmac, pbkdf2Sync } from "node:crypto";
import {adminLogin,staffSession} from "../worker/admin.mjs";

test("setup requires recovery key, password login, CSRF, expiry and logout",async t=>{
 const db=new DatabaseSync(":memory:");
 t.after(()=>db.close());
 db.exec(readFileSync("drizzle/0014_admin.sql","utf8"));
 db.exec(readFileSync("drizzle/0015_team.sql","utf8"));
 db.exec(readFileSync("drizzle/0016_permissions.sql","utf8"));
 db.exec(readFileSync("drizzle/0017_team_activity.sql","utf8"));
 const key="a".repeat(64), origin="https://obocas.test";
 const env={GOOGLE_VAULT_SECRET:"b".repeat(64),SUPPORT_DIGEST:createHash("sha256").update(key).digest("hex"),
 DB:{prepare(sql){const q=db.prepare(sql);return {bind:(...a)=>({run:()=>q.run(...a),first:()=>q.get(...a)})}}}};
 const login=(data,cookie="",site=origin)=>adminLogin(new Request(origin+"/api/admin/login",{method:"POST",body:JSON.stringify(data),headers:{cookie,origin:site,"content-length":"512","content-type":"application/json"}}),env);
 const legacy="A test password!";
 const raw=createHmac("sha256",env.GOOGLE_VAULT_SECRET).update("admin-v1:"+env.SUPPORT_DIGEST+":"+legacy).digest();
 db.prepare("INSERT INTO admin_login VALUES(1,?,?,?)").run("owner","old-salt",pbkdf2Sync(raw,"old-salt",100000,32,"sha256").toString("hex"));
 assert.equal((await login({id:"owner",password:legacy})).status,200);
 const user={id:"owner",password:"Test#842"};
 for(const length of [7,8,12,13]){
   const r=await login({...user,action:"setup",key,password:"x".repeat(length)});
   assert.equal(r.status,[8,12].includes(length)?200:403);
 }
 assert.equal((await login({...user,action:"setup"})).status,403);
 assert.equal((await login({...user,action:"setup",key},"","https://example.org")).status,403);
 assert.equal((await login({...user,action:"setup",key})).status,200);
 assert.equal((await login({id:"admin",password:key})).status,403);
 assert.equal((await login({...user,password:"incorrect"})).status,403);
 for(const action of ["logout","expire"]){
 const res=await login(user);
 const cookie=res.headers.get("set-cookie").split(";")[0];
 const {key:csrf}=await res.json();
 const check=(token)=>staffSession(new Request(origin+"/api/shop",{method:"POST",headers:{origin,cookie,"x-obocas":token}}),env,"/api/shop");
 assert.equal(await check("invalid"),false);
 assert.equal(await check(csrf),true);
 if(action==="logout")await login({action},cookie);
 else db.exec("UPDATE admin_sessions SET expires=0");
 assert.equal(await check(csrf),false);
 }
});

test("team permissions are enforced server-side and revocable",async t=>{
 const {manage}=await import("../worker/shop.mjs");
 const db=new DatabaseSync(":memory:");
 t.after(()=>db.close());
 for(const name of ["0011_abuse_limits","0014_admin","0015_team","0016_permissions","0017_team_activity"])db.exec(readFileSync("drizzle/"+name+".sql","utf8"));
 const origin="https://obocas.test";
 const env={GOOGLE_VAULT_SECRET:"a".repeat(64),SUPPORT_DIGEST:"b".repeat(64),
 DB:{prepare(sql){const q=db.prepare(sql);return {all:()=>({results:q.all()}),bind:(...a)=>({run:()=>({meta:q.run(...a)}),first:()=>q.get(...a)})}}}};
 const req=(path,data,cookie="",key="e".repeat(64))=>new Request(origin+path,{method:"POST",headers:{cookie,origin,"content-type":"application/json","content-length":"512","x-obocas":key},body:JSON.stringify(data)});
 const password="Sample Only!",id="sample";
 const op=(action,value=false,permissions=[])=>manage(req("/api/shop",{team:true,id,password,value,action,permissions}),env,"store-admin",true);
 const setPass=(action,password)=>manage(req("/api/shop",{team:true,id,password,action}),env,"store-admin",true);
 for(const n of [7,13]) assert.equal((await setPass("create","x".repeat(n))).status,400);
 assert.equal((await op("create")).status,200);
 for(const n of [7,8,12,13]) assert.equal((await setPass("reset","x".repeat(n))).status,[8,12].includes(n)?200:400);
 await op("reset");
 const login=()=>adminLogin(req("/api/admin/login",{id,password}),env);
 const session=async()=>{
   const res=await login();
   const cookie=res.headers.get("set-cookie").split(";")[0];
   const {key}=await res.json();
   return ()=>staffSession(req("/api/shop",{},cookie,key),env,"/api/shop");
 };
 const role=await session();
 assert.deepEqual(await role(),[]);
 assert.equal((await op("access",false,[10])).status,400);
 assert.equal((await op("access",false,[12])).status,400);
 await op("access",false,[3]);
 assert.deepEqual(await role(),[3]);
 for(const action of ["customers","report","device","payments","verify","save","revoke","suspend","create"]){
   const res=await manage(req("/api/shop",{action,team:action==="create"}),env,"store-admin",await role());
   assert.equal(res.status,403);
 }
 await op("access",false,[6,8]);
 assert.deepEqual(await role(),[6,8]);
 for(const action of ["suspend","signout","restore","verify","device","save","revoke"]){
  assert.equal((await manage(req("/api/shop",{action}),env,"store-admin",await role())).status,403);
 }
 await op("access",false,[3,6,11]);
 assert.deepEqual(await role(),[3,6,11]);
 assert.equal((await manage(req("/api/shop",{action:"device"}),env,"store-admin",await role())).status,403);
 await op("enabled",false);
 assert.equal(await role(),false);
 assert.equal((await login()).status,403);
 await op("enabled",true);
 assert.equal(await role(),false);
 const again=await session();
 await op("reset");
 assert.equal(await again(),false);
 const revoked=await session();
 const active=await (await op("list")).json();
 assert.equal(active.users[0].sessions,1);
 assert.ok(active.users[0].created && active.users[0].last_login);
 assert.ok(!JSON.stringify(active).includes(password));
 await op("logoutAll");
 assert.equal(await revoked(),false);
 const before=await session();
 const rename=(id,next)=>manage(req("/api/shop",{team:true,id,next,action:"rename"}),env,"store-admin",true);
 assert.equal((await rename(id,"admin")).status,400);
 assert.equal((await rename(id,"different")).status,200);
 assert.equal(await before(),false);
 assert.equal((await login()).status,403);
 await rename("different",id);
 const last=await session();
 const deleted=await (await op("remove")).json();
 assert.equal(deleted.users.length,0);
 assert.equal(deleted.events[0].action,"remove");
 assert.equal((await login()).status,403);
 assert.equal(await last(),false);
});
