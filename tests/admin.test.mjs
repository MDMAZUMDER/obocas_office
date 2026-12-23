import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import {adminLogin,staffSession} from "../worker/admin.mjs";

test("setup requires recovery key, password login, CSRF, expiry and logout",async t=>{
 const db=new DatabaseSync(":memory:");
 t.after(()=>db.close());
 db.exec(readFileSync("drizzle/0014_admin.sql","utf8"));
 const key="a".repeat(64), origin="https://obocas.test";
 const env={GOOGLE_VAULT_SECRET:"b".repeat(64),SUPPORT_DIGEST:createHash("sha256").update(key).digest("hex"),
 DB:{prepare(sql){const q=db.prepare(sql);return {bind:(...a)=>({run:()=>q.run(...a),first:()=>q.get(...a)})}}}};
 const login=(data,cookie="",site=origin)=>adminLogin(new Request(origin+"/api/admin/login",{method:"POST",body:JSON.stringify(data),headers:{cookie,origin:site,"content-length":"512","content-type":"application/json"}}),env);
 const user={id:"owner",password:"A test password!"};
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
