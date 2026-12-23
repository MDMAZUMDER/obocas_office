import test from 'node:test'
import assert from 'node:assert/strict'
import { seal, readCard } from '../src/lib/card.ts'

const card = {theme:3, from:'سارة', to:'তানিয়া', note:'🌻 Happy birthday!'}
test('share a multilingual card', async () => {
  assert.deepEqual(await readCard(await seal(card,''),''), card)
})
test('passwords protect the content and each link is unique', async () => {
  const password = 'a long test password'
  const link = await seal(card,password)
  assert.notEqual(link, await seal(card,password))
  assert.deepEqual(await readCard(link,password), card)
  await assert.rejects(readCard(link,'incorrect password'))
  await assert.rejects(readCard(link.slice(0,-4),password))
})
test('reject malformed and oversized gifts', async () => {
  for (const fragment of ['v1.bad','v2.unknown','a'.repeat(3000),
    await seal({...card, theme:20},''),await seal({...card,note:' '},'')]) {
    await assert.rejects(readCard(fragment,''))
  }
})

test("all 21 film envelopes roundtrip with unique localized titles and valid durations",async ()=>{
  const {editions,lines,duration}=await import("../src/app/[locale]/editions.ts");
  assert.equal(editions.length,21);
  for(const lang of ["bn","ar","en"]){
    const titles=editions.map((_,id)=>lines(id,lang)[0]);
    assert.equal(new Set(titles).size,21);
    for(const id of editions.keys())assert.ok(lines(id,lang).length===4&&lines(id,lang).every(Boolean))
  }
  for(const theme of editions.keys()){
    const data={...card,theme,edition:2,...(theme>=18?{audience:2350000}:{})}
    assert.ok(duration(theme)>=90&&duration(theme)<=180)
    assert.deepEqual(await readCard(await seal(data,""),""),data)
  }
  for(const fields of [{theme:21},{audience:-1},{audience:0.25},{audience:"1000"}])
    await assert.rejects(readCard(await seal({...card,edition:2,...fields},""),""))
})
