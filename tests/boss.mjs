// 보스 원정의 턴제 규칙: 혼자서는 이길 수 없고, 둘부터 이길 수 있으며, 저장 한도와 데이터베이스 규칙을 넘지 않는다.
import assert from 'node:assert/strict'
import * as B from '../public/boss.mjs'

// 약점을 노리고 큰 기술은 막는 평범한 솜씨를 흉내 낸다.
function best(st, k) {
  const p = st.team[k],
    b = B.bosses[st.boss],
    others = Object.keys(st.team).filter((x) => x !== k),
    cheered = Object.values(st.picks).some((x) => x.m === 'cheer')
  const need = others.find((x) => st.team[x].bomb > 0 || st.team[x].hp <= 0)
  if (need && !cheered) return { m: 'cheer', t: need }
  if (p.hp < p.max * 0.4 && !st.ban && (p.used || 0) < 2) return { m: 'potion' }
  if (st.veil === 'reflect' || st.plan.some((s) => B.plot(st, s).pow > 90)) return { m: 'guard' }
  let top
  B.moves(p).forEach((m, i) => {
    if (p.pp[i] <= 0 || !m.pow || m.kind === st.veil) return
    st.parts.forEach((_, t) => {
      if (!B.reachable(st, t)) return
      const v = Math.min(st.cap, ((p.atk * m.pow) / 50) * B.match(m.type, b.parts[t][1])) * m.acc
      if (!top || v > top.v) top = { m: i, t, v }
    })
  })
  return top || { m: 'guard' }
}
const kinds = Object.keys(B.styles),
  types = Object.keys(B.strong)
function game(boss, n, power, seed) {
  const tier = B.bosses[boss].tier * power,
    live = Array.from({ length: n }, (_, k) => String(k)),
    who = (k) => ({ seat: k, uid: 'u' + k, size: n, live, now: 0 })
  let st, most = 0
  for (const k of live) {
    const j = seed + k * 2
    const card = { icon: 0, wear: '010', level: 1, honor: 0, gear: 0, kind: kinds[(seed + k * 5) % 12], type: types[j % 6], sub: types[(j + 3) % 6], atk: tier, def: (8 + boss * 5) * power, max: (135 + boss * 26) * Math.min(power, 3) }
    st = B.reduce(st, st ? { do: 'enter', id: st.id, card } : { do: 'open', boss, id: 'x', seed, card }, who(k))
  }
  while (st.stage === 'fight') {
    const k = B.waiting(st, live)[0],
      before = B.ratio(st)
    st = B.reduce(st, { do: 'pick', round: st.round, ...best(st, k) }, who(k))
    most = Math.max(most, before - B.ratio(st))
    const again = B.unpack(B.pack(st))
    assert.deepEqual(again.parts, st.parts)
    assert.ok(B.pack(st).data.length < B.limit)
    assert.ok(Object.values(st.team).every((p) => p.hp >= 0 && p.hp <= p.max && Number.isInteger(p.hp)))
  }
  assert.ok(st.round <= B.turns)
  assert.ok(most <= 0.18, '한 턴의 피해가 데이터베이스 한도를 넘음: ' + most)
  return st.end === 'win'
}
const rate = (boss, n, power, count = 120) => {
  let wins = 0
  for (let s = 1; s <= count; s++) wins += game(boss, n, power, s * 77)
  return wins / count
}
B.bosses.forEach((b, i) => {
  assert.equal(rate(i, 1, 1), 0)
  assert.equal(rate(i, 1, 1000), 0, b.name + ': 혼자 이길 수 있음')
  const two = rate(i, 2, 1.4),
    three = rate(i, 3, 1.4),
    six = rate(i, 6, 1.2)
  assert.ok(two > 0.35 && three > 0.6 && six > 0.5, [b.name, two, three, six].join(' '))
  console.log(b.name, '혼자 0% · 둘', Math.round(two * 100) + '% · 셋', Math.round(three * 100) + '% · 여섯', Math.round(six * 100) + '%')
})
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
// 손이 남아 있으면 몸통을 골라도 손이 대신 맞는다.
{
  let next = B.reduce(st, { do: 'pick', round: 1, m: 0, t: 4 }, me)
  next = B.reduce(next, { do: 'pick', round: 1, m: 0, t: 4 }, friend)
  assert.equal(next.parts[4], st.parts[4])
}
stale({ do: 'pick', round: 1, m: 'guard' }, { ...me, uid: 'c' })
st = B.reduce(st, { do: 'pick', round: 1, m: 0, t: 0 }, me)
stale({ do: 'pick', round: 1, m: 0, t: 0 }, me)
stale({ do: 'hurry', round: 1 }, me)
// 시간이 지나면 고르지 않은 친구를 기다리지 않는다.
assert.equal(B.reduce(st, { do: 'hurry', round: 1 }, { ...me, now: B.wait + 1 }).round, 2)
console.log('턴 순서, 부위 잠금, 자리 확인, 자리를 비운 친구 넘기기 확인')
