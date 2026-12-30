import test from "node:test";
import assert from "node:assert/strict";
import {social} from "../worker/social.mjs";
for(const locale of ["bn","en","ar"]) test("Share cards · "+locale,()=>{
  for(const path of ["/",...["","templates/example/","edit/example/","admin/"].map(s=>"/"+locale+"/"+s)]){
    const html=social(path==="/" ? '<html><meta charset="utf-8">' : "<html><head></head>",path,{title:'"><script>'});
    assert.ok(html.includes('property="og:url" content="https://obocas.com'+path+'"'));
    assert.ok(html.includes('name="twitter:card" content="summary_large_image"'));
    assert.equal(html.match(/https:\/\/obocas.com\/obocas-gift-v1.jpg/g).length,3);
    assert.ok(!html.includes("<script>"));
  }
});
