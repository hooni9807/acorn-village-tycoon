const assert = require('node:assert/strict')
const Raid = require('../public/raid-core')
function fresh(gold = 1000000) {
  return {
    raid: Raid.fresh(),
    gold,
    forest: { items: { wood: 200, ore: 200, herb: 200, gem: 200, gold: 200, berry: 200 } },
  }
}
let S = fresh(),
  R = S.raid
assert(!Raid.depart(S, 0))
assert(!Raid.acquire(fresh(0), 0, 'buy'))
assert(!Raid.acquire({ ...S, forest: { items: {} } }, 0, 'craft'))
for (let i = 0; i < 7; i++) {
  const method = i % 2 ? 'buy' : 'craft'
  const before = structuredClone(S)
  assert(Raid.acquire(S, i, method))
  assert.equal(S.gold, before.gold - (i % 2 ? Raid.gear[i].price : Raid.craftCost(i)))
  if (method === 'craft')
    for (let [k, n] of Object.entries(Raid.gear[i].recipe))
      assert.equal(S.forest.items[k], before.forest.items[k] - n)
  assert(!Raid.acquire(S, i, method))
  assert(Raid.equip(R, i))
}
assert(!Raid.depart(S, 1))
const berries = S.forest.items.berry
assert(Raid.supply(S, 'brew'))
assert.equal(S.forest.items.berry, berries - 2)
assert(Raid.supply(S, 'shard'))
for (let item of [R.items[0], R.items[6]]) {
  const i = item === R.items[0] ? 0 : 6
  for (let n = 0; n < 5; n++)
    assert.equal(
      Raid.enhance(S, i, false, () => 0),
      1,
    )
  assert.equal(
    Raid.enhance(S, i, false, () => 0.999),
    -1,
  )
  assert.equal(
    Raid.enhance(S, i, false, () => 0.8),
    0,
  )
  R.shards = 1
  assert.equal(
    Raid.enhance(S, i, true, () => 0.999),
    0,
  )
  assert.equal(R.shards, 0)
  assert.equal(Raid.enhance(S, i, true), null)
  assert.equal(
    Raid.enhance(S, i, false, () => 0.999),
    -1,
  )
  assert.equal(item.miss, 4)
  assert.equal(
    Raid.enhance(S, i, false, () => 0.999),
    1,
  )
  assert.equal(item.miss, 0)
  assert.equal(item.level, 4)
}
for (let n = 0; n < 500; n++) {
  const o = Raid.odds({ level: n, miss: 0 })
  assert.equal(o.drop + o.stay + o.success, 100)
  assert(o.cost < Raid.odds({ level: n + 1, miss: 0 }).cost)
}
assert.equal(S.gold + R.spent, 1000000)
console.log('장비 거래, 제작 재료, 하락과 보호석, 연속 실패 보정 및 비용 확인')
for (const [i, perk] of [[4, 'ready'], [5, 'wall'], [6, 'bless'], [8, 'veil']]) assert.equal(Raid.gear[i].perk, perk)

// 토벌: 무기가 있어야 떠나고, 준 피해는 다음 출전에도 남고, 이겨야 다음 단계가 열린다.
S = fresh()
R = S.raid
assert(!Raid.depart(S, 0))
Raid.acquire(S, 0, 'buy')
for (let i = 0; i < 5; i++) {
  const b = Raid.bosses[i]
  if (i < 4) assert(!Raid.depart(S, i + 1))
  const fee = Raid.status(R, i).fee,
    gold = S.gold
  let solo = Raid.depart(S, i)
  assert.deepEqual([solo.tops, solo.parts], [[b.seal, b.hp], [b.seal, b.hp]])
  assert.equal(S.gold, gold - fee)
  Raid.scar(R, i, [10, b.hp])
  assert.deepEqual(Raid.depart(S, i).parts, [10, b.hp])
  Raid.scar(R, i, [0, 7])
  assert.deepEqual(Raid.guardian(R, i).parts, [0, 7])
  assert.equal(Raid.status(R, i).hp, 7)
  const { amount, loot } = Raid.triumph(S, i, () => (i ? 0.99 : 0))
  assert.equal(amount, i + 1)
  assert.equal(loot.length, i ? 0 : 4)
  assert.equal(R.progress[i].wins, 1)
  solo = Raid.guardian(R, i)
  assert(solo.tops[1] > b.hp && solo.parts[1] === solo.tops[1])
}
assert(R.shards >= 15)
const poor = fresh(0)
Raid.give(poor.raid, 0)
poor.raid.weapon = 0
assert(Raid.depart(poor, 0))
poor.raid.progress[0].wins = 1
assert(!Raid.depart(poor, 0))
console.log('갑옷의 힘, 출전 비용, 남는 피해, 결계와 본체, 승리 보상과 단계 해금 확인')
