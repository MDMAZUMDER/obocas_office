import {test} from "node:test";
import assert from "node:assert/strict";
import {adaptAlbum, musicSource} from "../src/lib/anniversary.mjs";

test("music policy permits only a plain HTTPS origin",()=>{
  assert.equal(musicSource("https://audio.example.org/file.mp3?token=test"),"https://audio.example.org");
  for (const value of ["http://example.org/", "https://user@example.org/", "javascript:void(0)", "https://example.org;style-src/", "data:,test", undefined])
    assert.equal(musicSource(value),"");
});

test("partial albums wrap within uploaded slots and omit sample captions",()=>{
  const code='for(let i=0;i<4;i++){\n    var dot=1;} photoIdx=(photoIdx+delta+4)%4; return caption ? caption : L().defCaptions[i];';
  assert.equal(adaptAlbum(code,0),code);
  for(const n of [1,2,3,4]){
    const result=adaptAlbum(code,n);
    assert.ok(result.includes("i<"+n+";"));
    assert.ok(result.includes("(photoIdx+delta+"+n+")%"+n));
    assert.ok(!result.includes("defCaptions"));
  }
});

import {musicUrl} from "../src/lib/anniversary.mjs";
test("music links preserve signed queries and exclude sharing pages",()=>{
  assert.equal(musicUrl(" HTTPS://CDN.Example/song name.mp3?sig=a%2Bb "), "https://cdn.example/song%20name.mp3?sig=a%2Bb");
  for(const host of ["music.youtube.com","youtu.be","open.spotify.com","spotify.link","drive.google.com","docs.google.com","www.youtube.com."])
    assert.equal(musicSource("https://"+host+"/file/d/test"),"");
});
