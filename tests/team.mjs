import assert from 'node:assert/strict'
import { strike, encounter, teamwork, crew } from '../public/team.mjs'

assert.equal(crew({ tag: 'x', host: '0', 0: 'a', 3: 'b' }), 2)
assert.deepEqual([2, 3, 4, 5, 6].map((n) => teamwork(n).life), [15, 20, 25, 30, 35])
assert.deepEqual([2, 3, 4, 5, 6].map((n) => teamwork(n).power), [1, 1, 2, 2, 2])

// 인원과 단계마다 공격만 할 때와 강타를 막을 때를 끝까지 겨뤄 본다.
function duel(size, stage, plan) {
  let battle = stage ? { n: 1, stage: stage - 1, turn: 3, hp: 0, life: 1, move: 'attack', uid: 'x' } : undefined
  do battle = strike(battle, plan(encounter(battle, size)), size)
  while (battle.hp > 0 && battle.life > 0)
  assert.equal(battle.stage, stage)
  return battle
}
const rush = () => 'attack'
const careful = (e) => (e.turn % 3 === 0 && !e.combo ? 'guard' : 'attack')
for (let stage = 0; stage < 5; stage++) {
  let before
  for (let size = 2; size <= 6; size++) {
    // 둘이서 공격만 해도 모든 보스를 이기고, 막으면 체력이 더 남는다.
    const [a, b] = [rush, careful].map((plan) => duel(size, stage, plan))
    assert(a.hp <= 0 && b.hp <= 0 && b.life >= a.life, [stage, size].join())
    // 친구가 늘면 턴은 늘지 않고 남는 체력은 많아진다.
    if (before) assert(b.turn <= before.turn && b.life > before.life && a.life > before.rush)
    before = { ...b, rush: a.life }
  }
}
let battle = strike(undefined, 'guard', 2)
assert.throws(() => strike(battle, 'guard', 2))
assert.equal(strike(battle, 'attack', 2).hp, 10 - 2 - 4)
// 지고 나면 같은 단계에서 팀 체력을 모두 회복한다.
const lost = { n: 9, stage: 3, turn: 9, hp: 4, life: 0, move: 'attack' }
const retry = encounter(lost, 4)
assert.deepEqual([retry.stage, retry.life, retry.turn, retry.hp], [3, 25, 1, 22])
console.log('인원별 협동 보너스, 모든 단계 승리, 연속 방어 제한, 전멸 후 재도전 확인')
