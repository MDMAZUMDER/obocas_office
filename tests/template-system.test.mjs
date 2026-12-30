import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {normalizePackage,defaultsFor,missingFields,placeholderValues,slugify} from "../src/lib/templateSchema.mjs";

const anniversary=JSON.parse(readFileSync(new URL("../../obocas-templates/anniversary-surprise/template.json",import.meta.url)));
const newYear=JSON.parse(readFileSync(new URL("../../obocas-templates/new-year-2027/template.json",import.meta.url)));

test("anniversary package: slug, sections, years field",()=>{
  const pkg=normalizePackage(anniversary);
  assert.equal(pkg.slug,"anniversary-surprise");
  assert.equal(pkg.category,"anniversary");
  assert.equal(pkg.sections.length,4);
  assert.ok(pkg.sections.flatMap(s=>s.fields).some(f=>f.key==="years"&&f.type==="number"));
  assert.equal(pkg.names.en,"Anniversary Surprise");
});
test("new year package prepared with sections, legacy keys mapped",()=>{
  const pkg=normalizePackage(newYear);
  assert.equal(pkg.slug,"new-year-2027");
  assert.ok(pkg.sections.flatMap(s=>s.fields).some(f=>f.key==="wish"));
  const legacy=normalizePackage({name:"X",editable_fields:["recipientName","senderName","wishText","photos"]});
  assert.deepEqual(legacy.sections[0].fields.map(f=>f.key),["to","from","wish","photos"]);
});
test("defaults, required review, placeholders",()=>{
  const pkg=normalizePackage(anniversary);
  assert.match(defaultsFor(pkg.sections,"bn").message,/শুভ/);
  const missing=missingFields(pkg.sections,{},{to:"",from:"A",note:"hi"});
  assert.deepEqual(missing.map(f=>f.key),["to"]);
  const values=placeholderValues(pkg.sections,{years:"7",secret:"s"},{to:"A",from:"B",note:"n",design:{intro:"i"}},"T");
  assert.equal(values.date,"7");assert.equal(values.letter,"n");assert.equal(values.secret,"s");
});
test("pin and slug validation",()=>{
  const pkg=normalizePackage({name:"Lock",sections:[{id:"lock",title:{bn:"লক",en:"Lock",ar:"قفل"},fields:[
    {key:"pin",type:"pin",required:true,label:{bn:"PIN",en:"PIN",ar:"PIN"}}]}]});
  assert.equal(missingFields(pkg.sections,{pin:"12"},{}).length,1);
  assert.equal(missingFields(pkg.sections,{pin:"1234"},{}).length,0);
  assert.equal(slugify("New Year 2027!"),"new-year-2027");
  assert.throws(()=>normalizePackage({sections:[{fields:[{key:"x",type:"nope",label:{bn:"x",en:"x",ar:"x"}}]}]}));
});

test("locale belongs to the site even for stored and legacy schemas",()=>{
  const fields=[{key:"language",type:"select",required:true,default:"bn"}];
  assert.deepEqual(normalizePackage({sections:[{fields}]}).sections,[]);
  assert.deepEqual(normalizePackage({editable_fields:["language","lang","locale"]}).sections,[]);
  assert.deepEqual(missingFields([{fields}]),[]);
  assert.deepEqual(defaultsFor([{fields}]),{});
  assert.ok(!normalizePackage(anniversary).sections.some(s=>s.fields.some(f=>f.key==="language")));
});
