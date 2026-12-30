// 별도 테스트용 시연 서버에서 실행한다. 채널 3의 빈 공간을 사용한다.
import assert from 'node:assert/strict'
const addr = 'http://127.0.0.1:3099/_party'
const send = async (action, key, data = {}) =>
  (
    await fetch(addr, {
      method: 'POST',
      body: JSON.stringify({ action, key, ...data }),
    })
  ).json()
const home = { lots: '123400', farm: 'sepexx', rev: '0000000000000001', ack: '', armed: true }
const join = () => send('join', null, { room: '3', icon: '1', home })
const group = await Promise.all(Array.from({ length: 6 }, join))
assert.equal(new Set(group.map((g) => g.seat)).size, 6)
assert.equal((await join()).error, 'FULL')
const [owner, a, b] = group
const race = async (action, data) => {
  const results = await Promise.all([a, b].map((player) => send(action, player.key, data)))
  assert.equal(results.filter((x) => x.error === 'STALE').length, 1)
}
await race('help', { peer: owner.seat, rev: home.rev, plot: 0, crop: 's' })
await race('hunt', { peer: owner.seat, n: 0, move: 'attack' })
await race('play', { n: 0 })
const turn = { kind: 'rail', move: '1', n: 0, peer: owner.seat }
assert.equal((await send('festival', a.key, turn)).error, 'STALE')
for (const player of group) await send('presence', player.key, { home, place: 'rail', emote: '' })
await race('festival', turn)
const state = (await send('list', owner.key)).rooms['3']
assert.equal(state.festival.rail.moves, '1')
assert.equal(state.hunt.hp, 8)
assert.equal(state.tree.n, 1)
for (const player of group) await send('leave', player.key)
assert.equal((await send('play', a.key, { n: 1 })).error, 'LOST')
console.log('동시 6명, 만석 입장 제한, 농사·공격·나무 중복 처리 방지, 퇴장 후 권한 확인')
