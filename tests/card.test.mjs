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
