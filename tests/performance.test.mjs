import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";

test("only anonymous storefront navigations and static assets use Cache Storage",async()=>{
  const listeners={}, keys=[];
  let offline=false;
  const cache={match:async key=>{keys.push(key); return new Response("shell")},put:async()=>{}};
  const origin="https://obocas.com";
  runInNewContext(readFileSync("worker/sw.js","utf8"),{
    BUILD:"test", URL, Response, location:{origin}, caches:{open:async()=>cache},
    self:{addEventListener:(name,cb)=>listeners[name]=cb},
    fetch:async()=>{if(offline) throw new TypeError("Offline"); return new Response("fresh")}
  });
  async function intercept(path,options={}){
    let response,done;
    listeners.fetch({
      request:{url:new URL(path,origin).href,mode:"navigate",method:"GET",headers:new Headers(),...options},
      respondWith:r=>response=r,waitUntil:p=>done=p
    });
    await done;
    return (await response)?.text();
  }
  for(const path of ["/api/shop","/api/shop?archive=abc","/api/payments","/api/session","/auth","/en/admin/","/bn/profile/","/en/gifts/","/en/open/","/en/?create=1","/en/edit/test/?review=1","https://example.org/en/"])
    assert.equal(await intercept(path),undefined);
  assert.equal(await intercept("/en/",{method:"POST"}),undefined);
  assert.equal(await intercept("/en/",{headers:new Headers({Authorization:"test"})}),undefined);
  assert.equal(keys.length,0);
  for(const [path,page] of [["en/","en/"],["bn/templates/","bn/templates/"],["ar/templates/gift/","ar/detail/"],["en/edit/gift/","en/edit/"]]){
    offline=false;
    assert.equal(await intercept("/"+path),"fresh");
    offline=true;
    assert.equal(await intercept("/"+path),"shell");
    assert.equal(keys.at(-1),"/_next/static/shell/test/"+page);
  }
});
