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
assert(!Raid.start(S, 0))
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
assert(!Raid.start(S, 1))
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
for (let w = 0; w < 4; w++) {
  S = fresh()
  R = S.raid
  Raid.acquire(S, w, 'buy')
  Raid.acquire(S, 5, 'buy')
  R.items[w].level = R.items[5].level = 1000
  for (let i = 0; i < 5; i++) {
    for (let phase = 0; phase < 2; phase++) {
      assert(Raid.start(S, i))
      assert(!Raid.start(S, i))
      assert(!Raid.equip(R, w))
      assert.equal(Raid.enhance(S, w), null)
      assert(!Raid.supply(S, 'potion'))
      assert(!Raid.act(S, 'skill'))
      assert(!Raid.act(S, 'heal'))
      assert.equal(R.run.turn, 1)
      while (R.run) Raid.act(S, 'attack', () => (i === 0 ? 0 : 0.99))
      if (phase) assert.equal(R.last.loot.length, i === 0 ? 4 : 0)
      else assert.equal(R.last.loot, undefined)
      assert.equal(R.last.result, phase ? 'win' : 'seal')
      assert.equal(R.progress[i].wins, phase)
      assert.equal(R.progress[i].trips, phase + 1)
      assert(!Raid.act(S, 'attack'))
      if (phase === 0 && i < 4) assert(!Raid.start(S, i + 1))
    }
  }
  assert.equal(R.shards, 15)
  assert(Raid.status(R, 4).max > Raid.bosses[4].seal)
  assert.equal(R.spent + S.gold, 1000000)
}
console.log('모든 무기 +1000에서도 다섯 단계 각각 최소 두 번 출전, 보상 단일 지급 확인')
S = fresh()
R = S.raid
Raid.acquire(S, 0, 'buy')
Raid.start(S, 0)
Raid.act(S, 'guard')
assert.equal(R.run.focus, 2)
Raid.act(S, 'skill')
assert.equal(R.run.focus, 0)
const left = Raid.status(R, 0).hp
Raid.act(S, 'leave')
Raid.start(S, 0)
assert.equal(Raid.status(R, 0).hp, left)
assert.equal(R.run.hp, 100)
while (R.run) Raid.act(S, 'attack')
assert.equal(R.last.result, 'seal')
Raid.start(S, 0)
while (R.run) Raid.act(S, 'guard')
assert.equal(R.last.result, 'timeout')
R.progress[0].wins = 1
Raid.start(S, 1)
while (R.run) Raid.act(S, 'attack')
assert.equal(R.last.result, 'down')
console.log('기력, 귀환, 결계, 제한 턴과 패배 확인')
