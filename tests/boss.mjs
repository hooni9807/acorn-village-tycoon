// 보스 원정의 턴제 규칙: 혼자서는 오래 걸리고 어렵지만 이길 수 있고, 둘부터 넉넉하며, 저장 한도와 데이터베이스 규칙을 넘지 않는다.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import * as B from '../public/boss.mjs'

// 약점을 노리고 큰 기술은 막는 평범한 솜씨를 흉내 낸다.
function best(st, k) {
  const p = st.team[k],
    b = B.bosses[st.boss],
    others = Object.keys(st.team).filter((x) => x !== k),
    cheered = Object.values(st.picks).some((x) => x.m === 'cheer')
  const need = others.find((x) => st.team[x].bomb > 0 || st.team[x].hp <= 0)
  if (need && !cheered) return { m: 'cheer', t: need }
  if (p.hp < p.max * 0.4 && !st.ban && (p.used || 0) < B.flasks(st)) return { m: 'potion' }
  if (st.plan.some((s) => B.plot(st, s).pow > 75 && (s.to === 'all' || s.to === k))) return { m: 'guard' }
  let top
  B.moves(p).forEach((m, i) => {
    if (p.pp[i] <= 0 || !m.pow) return
    const v = Math.min(st.cap, ((p.atk * m.pow) / 50) * B.match(m.type, b.type)) * m.acc
    if (!top || v > top.v) top = { m: i, v }
  })
  return top || { m: 'guard' }
}
const kinds = Object.keys(B.styles),
  types = Object.keys(B.strong)
function game(boss, n, power, seed, own) {
  const tier = B.bosses[boss].tier * power,
    live = Array.from({ length: n }, (_, k) => String(k)),
    who = (k) => ({ seat: k, uid: 'u' + k, size: n, live, now: 0 })
  let st, most = 0
  for (const k of live) {
    const j = seed + k * 2
    const card = { icon: 0, wear: '010', level: 1, honor: 0, gear: 0, kind: kinds[(seed + k * 5) % 12], type: types[j % 6], sub: types[(j + 3) % 6], atk: tier, def: (8 + boss * 5) * power, max: (135 + boss * 26) * Math.min(power, 3), ...own }
    st = B.reduce(st, st ? { do: 'enter', id: st.id, card } : { do: 'open', boss, id: 'x', seed, card }, who(k))
  }
  while (st.stage === 'fight') {
    const k = B.waiting(st, live)[0],
      before = B.ratio(st)
    st = B.reduce(st, { do: 'pick', round: st.round, ...best(st, k) }, who(k))
    most = Math.max(most, before - B.ratio(st))
    const again = B.unpack(B.pack(st))
    assert.deepEqual([again.hp, again.max], [st.hp, st.max])
    assert.ok(B.pack(st).data.length < B.limit)
    assert.ok(Object.values(st.team).every((p) => p.hp >= 0 && p.hp <= p.max && Number.isInteger(p.hp)))
  }
  assert.ok(st.round < 160, '전투가 끝나지 않음')
  assert.ok(most <= 0.18 || n < 2, '한 턴의 피해가 데이터베이스 한도를 넘음: ' + most)
  return st.end === 'win'
}
const rate = (boss, n, power, count = 120) => {
  let wins = 0
  for (let s = 1; s <= count; s++) wins += game(boss, n, power, s * 77)
  return wins / count
}
B.bosses.slice(0, B.guardian).forEach((b, i) => {
  // 혼자면 둘보다 어렵지만, 강한 장비를 갖추면 끝까지 이긴다.
  const solo = rate(i, 1, 1.4),
    ace = rate(i, 1, 3)
  assert.ok(ace > 0.6, b.name + ': 강해져도 혼자 이기기 어려움 ' + ace)
  const two = rate(i, 2, 1.4),
    three = rate(i, 3, 1.4),
    six = rate(i, 6, 1.2)
  assert.ok(two > 0.4 && three > 0.6 && six > 0.5 && solo < two, [b.name, solo, two, three, six].join(' '))
  console.log(b.name, '혼자', Math.round(solo * 100) + '%, 강한 장비', Math.round(ace * 100) + '% · 둘', Math.round(two * 100) + '% · 셋', Math.round(three * 100) + '% · 여섯', Math.round(six * 100) + '%')
})
// 토벌의 수호자: 여럿이면 둘부터 넉넉히 이기고, 혼자서도 한 판에 이길 수 있다.
const Raid = createRequire(import.meta.url)('../public/raid-core.js')
const alone = [[19, 2, 110], [31, 8, 130], [42, 12, 150], [56, 17, 175], [78, 23, 205]]
const together = (boss, n, count = 100) => {
  let wins = 0
  const [atk, def, max] = alone[boss - B.guardian]
  for (let s = 1; s <= count; s++) wins += game(boss, n, 1, s * 77, { atk, def, max })
  return wins / count
}
B.bosses.slice(B.guardian).forEach((b, i) => {
  const boss = B.guardian + i
  assert.equal(b.name, Raid.bosses[i].name)
  const two = together(boss, 2),
    four = together(boss, 4)
  assert.ok(two > 0.4 && four > 0.75, [b.name, two, four].join(' '))
  // 혼자서도 추천 장비면 한 판에 끝까지 잡을 수 있다.
  let wins = 0
  const count = 120
  for (let s = 1; s <= count; s++) {
    const R = Raid.fresh(),
      me = { seat: '0', uid: 'me', size: 1, live: ['0'], now: 0 },
      [atk, def, max] = alone[i],
      card = { icon: 0, wear: '010', level: 1, honor: 0, gear: 0, kind: kinds[s % 12], type: types[(s * 5 + (s >> 3)) % 6], sub: types[(s + 3) % 6], atk, def, max }
    let st = B.reduce(null, { do: 'open', boss, id: 'x', seed: s * 31, card, solo: Raid.status(R, i) }, me)
    assert.deepEqual([st.solo, st.hp, st.max], [1, Raid.bosses[i].hp, Raid.bosses[i].hp])
    while (st.stage === 'fight') st = B.reduce(st, { do: 'pick', round: st.round, ...best(st, '0') }, me)
    wins += st.end === 'win'
  }
  assert.ok(wins / count > 0.55, b.name + ': 혼자 이기기 너무 어려움 ' + wins / count)
  console.log(b.name, '혼자', Math.round((100 * wins) / count) + '% · 둘', Math.round(two * 100) + '% · 넷', Math.round(four * 100) + '%')
})
// 방에서는 혼자용 수치를 보내도 받지 않는다. 장비 설명은 실제 기술과 같다.
{
  const card = { icon: 0, wear: '010', level: 1, honor: 0, gear: 0, kind: 'blade', type: 'fire', sub: 'rock', perk: 'wall', atk: 20, def: 5, max: 100 }
  const st = B.reduce(null, { do: 'open', boss: 6, id: 'q', seed: 1, card, solo: { max: 1, power: 1 } }, { seat: '0', uid: 'a', size: 2, live: ['0'], now: 0 })
  assert.ok(!st.solo && st.max > 50 && st.stage === 'gather')
  const gear = createRequire(import.meta.url)('../public/gear.js')
  for (const [k, [, skill]] of Object.entries(gear.arms)) assert.equal(skill, B.styles[k][2][3], k)
}
// 순서에 어긋난 행동은 모두 거절한다.
const card = { icon: 0, wear: '010', level: 1, honor: 0, gear: 0, kind: 'blade', type: 'fire', sub: 'rock', atk: 20, def: 5, max: 100 }
const me = { seat: '0', uid: 'a', size: 2, live: ['0', '1'], now: 0 },
  friend = { ...me, seat: '1', uid: 'b' }
let st = B.reduce(null, { do: 'open', boss: 0, id: 'q', seed: 1, card }, me)
const stale = (move, by, from = st) => assert.throws(() => B.reduce(from, move, by), /STALE/)
stale({ do: 'open', boss: 1, id: 'r', seed: 1, card }, friend)
stale({ do: 'enter', id: 'zzz', card }, friend)
stale({ do: 'pick', round: 1, m: 'guard' }, me)
st = B.reduce(st, { do: 'enter', id: 'q', card }, friend)
assert.equal(st.stage, 'fight')
stale({ do: 'pick', round: 2, m: 'guard' }, me)
// 혼자면 아무리 오래 끌어도 폭주로 끝나지 않고, 기술을 다 써도 다시 때릴 수 있다. 물약은 네 병까지 쓴다.
for (const boss of [0, 6]) {
  const one = { seat: '0', uid: 'me', size: 1, live: ['0'], now: 0 }
  let long = B.reduce(null, { do: 'open', boss, id: 'z', seed: 3, card: { ...card, perk: 'wall', atk: 1, def: 99999, max: 99999, ward: 60 }, solo: boss && { max: 50000, power: 1 } }, one)
  const go = (m) => (long = B.reduce(long, { do: 'pick', round: long.round, m }, one))
  for (let i = 0; i < 40; i++) go('guard')
  assert.ok(long.stage === 'fight' && long.round === 41 && !long.log.some((e) => e.t === 'fury'))
  for (const m of ['potion', 'tonic', 'dew', 'potion']) {
    while (long.ban) go('guard')
    go(m)
  }
  assert.throws(() => go('potion'), /STALE/)
  for (let i = 0; i < 70; i++) go(long.team[0].pp.findIndex((n) => n > 0))
  assert.equal(long.stage, 'fight')
}
stale({ do: 'pick', round: 1, m: 'guard' }, { ...me, uid: 'c' })
// 여럿이면 나, 친구, 보스 순서로 돌아간다.
assert.deepEqual([st.turn, B.waiting(st, ['0', '1'])], ['0', ['0']])
stale({ do: 'pick', round: 1, m: 0 }, friend)
const first = B.reduce(st, { do: 'pick', round: 1, m: 0 }, me)
assert.deepEqual([first.round, first.turn, first.log.map((e) => e.who)], [1, '1', ['0']])
stale({ do: 'pick', round: 1, m: 0 }, me, first)
const second = B.reduce(first, { do: 'pick', round: 1, m: 'guard' }, friend)
assert.deepEqual([second.round, second.turn, second.log.slice(0, 3).map((e) => e.who)], [2, '0', ['0', '1', 'b']])
assert.equal(second.beat, second.log.length)
assert.ok(second.due > first.due)
// 차례가 남았으면 기다리고, 나갔거나 시간이 지나면 버틴 것으로 치고 넘어간다.
const hurry = { do: 'hurry', round: 1, turn: '1' }
stale(hurry, me, first)
stale({ ...hurry, turn: '0' }, { ...me, now: 1e6 }, first)
for (const by of [{ ...me, live: ['0'] }, { ...me, now: first.due }]) {
  const next = B.reduce(first, hurry, by)
  assert.deepEqual([next.round, next.turn, next.log[1].t, next.log[1].away], [2, '0', 'guard', 1])
}
// 한 번 놓친 친구는 다음부터 짧게 기다린다.
{
  const late = B.reduce(first, hurry, { ...me, now: first.due })
  const again = B.reduce(late, { do: 'pick', round: 2, m: 'guard' }, { ...me, now: 0 })
  assert.ok(again.due < B.pause)
}
// 잠든 친구는 지나치고, 버티기는 보스가 때릴 때까지 이어진다.
{
  const nap = structuredClone(st)
  nap.team[1].sleep = 1
  const next = B.reduce(nap, { do: 'pick', round: 1, m: 'guard' }, me)
  assert.deepEqual(next.log.slice(0, 3).map((e) => [e.who, e.t].join()), ['0,guard', '1,sleep', 'b,move'])
}
// 예전 방식으로 저장된 전투도 이어진다.
{
  const old = structuredClone(st)
  for (const k of ['turn', 'due', 'beat', 'from']) delete old[k]
  assert.equal(B.reduce(old, { do: 'pick', round: 1, m: 0 }, me).turn, '1')
}
console.log('나, 친구, 보스의 차례와 폭주, 자리 확인, 자리를 비운 친구 넘기기 확인')
