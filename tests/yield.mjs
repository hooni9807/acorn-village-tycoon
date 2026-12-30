// 1일 동안 빈 밭 한 칸에 시설·장식 없이 같은 종자를 계속 심는다.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
const S = { trees: [0], gold: 500, nuts: 0, up: [0, 0, 0] }
let t = 100000,
  wet = false
const context = {
  S,
  now: () => t,
  rain: () => wet,
  hasDecor: () => false,
  harvestCount: () => 4,
  recordTask() {},
  boost: () => 0,
  faster: (n) => n,
  boosted: (n) => n,
  price: () => 12,
}
const O = runInNewContext(readFileSync('public/orchard.js', 'utf8') + '\nOrchard', context)
const end = t + 90000
while (t < end) {
  assert.ok(O.plant(0, 0))
  assert.equal(S.trees[0] - t, 42000)
  O.inspect(0).c.hit = false
  if (S.trees[0] > end) break
  t = S.trees[0]
  assert.equal(O.collect(0), 2)
  assert.equal(O.collect(0), 0)
}
const oldNuts = Math.floor(90000 / 24000) * 4
assert.equal(S.nuts, 4)
console.log(
  '맑은 날 90초 · 급수와 피해 없음 · 수확분만 시세 환산',
  oldNuts * 12,
  '→',
  S.nuts * 12,
  '골드',
)
t = S.trees[0]
assert.equal(O.collect(0), 1)
t += 270000
assert.equal(O.soil(0), 3)
S.gold = 4000
for (const [id, [hours, cost]] of O.passes.entries()) {
  assert.ok(O.plant(0, 2))
  const before = S.gold
  O.inspect(0).c.hit = true
  t += 30000
  assert.ok(O.inspect(0).sick)
  assert.ok(O.purchase(id))
  assert.equal(O.purchase(id), false)
  assert.equal(S.gold, before - cost)
  assert.equal(O.inspect(0).sick, false)
  t += hours * 3600000 - 1
  assert.ok(O.active())
  t++
  assert.equal(O.active(), false)
  assert.ok(O.collect(0) > 0)
  t += 270000
  S.gold += cost
}
assert.equal(O.stats().saved, 3)
S.gold = 0
assert.equal(O.purchase(0), false)
assert.equal(O.plant(0, 1), false)
assert.ok(O.plant(0, 0))
assert.equal(O.care(0, 'prevent'), false)
assert.equal(O.help(0), true)
assert.equal(O.help(0), false)
assert.equal(S.gold, 0)
console.log('땅심 고갈·회복, 방역권 세 종류의 만료 시각과 무자본 재시작 확인')
