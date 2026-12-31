// 별도 테스트용 시연 서버에서 실행한다. 새 방을 열고 입장과 퇴장을 확인한다.
import assert from 'node:assert/strict'
const addr = new URL('/_party', process.env.GAME_URL || 'http://127.0.0.1:3099/')
const send = async (action, key, data = {}) =>
  (
    await fetch(addr, {
      method: 'POST',
      body: JSON.stringify({ action, key, ...data }),
    })
  ).json()
const home = {
  lots: '123400',
  farm: 'sepexx',
  rev: '0000000000000001',
  ack: '',
  armed: true,
  honor: 0,
  level: 1,
  x: 20,
  y: 60,
  wear: '030',
  step: 0,
  action: 'idle',
  gems: 0,
}
const join = (create = null) =>
  send('join', null, { room: 'r3', tag: '1234567890abcdef', create, icon: '1', home })
assert.equal((await join()).error, 'STALE')
const creator = await join('tree')
assert.equal((await join('hunt')).error, 'STALE')
const group = [creator, ...(await Promise.all(Array.from({ length: 5 }, () => join())))]
assert.equal(new Set(group.map((g) => g.seat)).size, 6)
assert.equal((await join()).error, 'FULL')
const [owner, a, b] = group
assert.equal((await send('start', owner.key)).error, 'STALE')
assert.equal((await send('play', owner.key, { n: 0 })).error, 'STALE')
for (const guest of group.slice(1)) await send('ready', guest.key, { ready: true })
assert.equal((await send('start', a.key)).error, 'STALE')
assert.equal((await send('start', owner.key)).rooms.r3.started.host, '0')
assert.equal((await join()).error, 'STALE')
const race = async (action, data) => {
  const results = await Promise.all([a, b].map((player) => send(action, player.key, data)))
  assert.equal(results.filter((x) => x.error === 'STALE').length, 1)
}
await race('help', { peer: owner.seat, rev: home.rev, plot: 0, crop: 's' })
await race('hunt', { peer: owner.seat, n: 0, move: 'attack' })
await race('play', { n: 0 })
const turn = { kind: 'rail', move: '1', n: 0, peer: owner.seat }
assert.equal((await send('festival', a.key, turn)).error, 'STALE')
for (const player of group)
  await send('presence', player.key, { home, icon: '1', place: 'rail', emote: '' })
await race('festival', turn)
const state = (await send('list', owner.key)).rooms.r3
assert.equal(state.festival.rail.moves, '1')
assert.equal(state.hunt.hp, 6)
assert.equal(state.hunt.life, 34)
assert.equal(state.tree.n, 1)
for (const player of group) await send('leave', player.key)
assert.equal((await send('play', a.key, { n: 1 })).error, 'LOST')
assert.equal((await send('list')).rooms.r3, undefined)
console.log('동시 6명, 만석 입장 제한, 농사·공격·나무 중복 처리 방지, 퇴장 후 권한 확인')
