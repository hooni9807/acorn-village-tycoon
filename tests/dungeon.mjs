import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { dungeonResult, grantDungeonReward, receipt } from '../public/dungeon.mjs'
import { roster } from '../public/party.mjs'
const Raid = createRequire(import.meta.url)('../public/raid-core.js')
const state = () => ({ gold: 0, raid: Raid.fresh(), forest: { items: {}, found: {} } })
const now = 100000
const player = (uid, joined, gems) => ({ uid, joined, at: now, gems, ready: true })
const group = {
  tag: 'fresh',
  players: {
    0: player('late', 100, 0),
    1: player('host', 1, 5),
    2: player('friend', 5, 4),
    3: { ...player('gone', 0, 5), at: now - 90000 },
  },
}
assert.equal(roster(group, now).host, '1')
assert.equal(dungeonResult(group, now), null)
group.players[4] = player('guest', 150, 1)
group.players[4].ready = false
assert.equal(roster(group, now), null)
group.players[4].ready = true
group.started = roster(group, now)
assert.equal(roster(group, now), null)
group.cleared = dungeonResult(group, now)
assert.deepEqual(group.cleared, { tag: 'fresh', 1: 'host', 2: 'friend', 4: 'guest' })
for (const uid of ['late', 'gone', 'host', 'friend', 'guest']) {
  const S = state()
  let rolls = 0
  const award = () =>
    grantDungeonReward(S, 'r1', group, uid, () => {
      rolls++
      return ['test']
    })
  const eligible = ['host', 'friend', 'guest'].includes(uid)
  assert.equal(award(), eligible)
  assert(!award())
  assert.equal(rolls, Number(eligible))
  assert.equal(S.gold, eligible ? 120 : 0)
  assert.equal(S.forest.items.gem || 0, Number(eligible))
  assert.deepEqual(receipt(structuredClone(S), 'r1', 'fresh'), eligible ? ['test'] : null)
  assert.equal(receipt(S, 'r1', 'new'), null)
}
const S = state(),
  R = S.raid
function roll(...numbers) {
  const loot = Raid.dungeonLoot(R, () => {
    assert(numbers.length)
    return numbers.shift()
  })
  assert(!numbers.length)
  return loot
}
delete R.materials
assert.deepEqual(roll(0.03, 0.03, 0.3, 0.3), [])
assert.equal(roll(0.02999, 0, 0.03, 0.2999, 0.3).length, 2)
assert.equal(R.materials.ember, 1)
assert.equal(R.materials.scale, undefined)
assert.equal(R.weapon, -1)
assert.equal(roll(0.03, 0.02999, 0.99, 0.3, 0.2999).length, 2)
assert.equal(R.materials.scale, 1)
assert.equal(R.armor, -1)
R.items[0].level = 6
for (let i = 0; i < 4; i++) Raid.dungeonLoot(R, () => 0)
assert.equal(Object.keys(R.items).length, 7)
assert.equal(R.items[0].level, 6)
const prev = R.shards
assert.equal(roll(0, 0, 0.99, 0.99).length, 2)
assert.equal(R.shards, prev + 2)
S.gold = 720
S.forest.items.gem = 4
R.materials = { ember: 2, scale: 3 }
assert(!Raid.acquire(S, 7, 'buy'))
assert(!Raid.acquire(S, 8, 'buy'))
assert(!Raid.acquire(S, 7, 'craft'))
assert.equal(S.gold, 720)
assert.equal(S.forest.items.gem, 4)
R.materials.ember++
assert(Raid.acquire(S, 7, 'craft'))
assert(!Raid.acquire(S, 7, 'craft'))
assert(Raid.acquire(S, 8, 'craft'))
assert.equal(S.gold, 0)
assert.equal(S.forest.items.gem, 0)
assert.deepEqual(R.materials, { ember: 0, scale: 0 })
assert.equal(R.weapon, 7)
assert.equal(R.armor, 8)
assert.equal(Raid.stats(R).defense, 11)
assert.equal(Raid.stats(R).attack, 26)
console.log('방장 인계, 준비 상태, 참여자별 1회 지급, 확률 경계값, 중복 장비·제작 비용 확인')
