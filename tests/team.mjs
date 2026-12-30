import assert from 'node:assert/strict'
import { strike, encounter } from '../public/team.mjs'

let battle
for (let stage = 0; stage < 5; stage++) {
  assert.equal(encounter(battle).stage, stage)
  do {
    const turn = encounter(battle).turn
    battle = strike(battle, turn % 3 === 0 ? 'guard' : 'attack')
    if (battle.move === 'guard' && battle.hp > 0) assert.throws(() => strike(battle, 'guard'))
    assert(battle.life > 0 && battle.turn < 20)
  } while (battle.hp > 0)
}
assert.equal(encounter(battle).stage, 0)
battle = undefined
while (!battle || battle.life > 0) {
  battle = strike(battle, 'attack')
  if (battle.hp <= 0) continue
}
const retry = encounter(battle)
assert.equal(retry.stage, battle.stage)
assert.equal(retry.life, 10)
assert.equal(retry.turn, 1)
console.log('협동 토벌 다섯 단계, 연속 방어 제한, 전멸 후 재도전 확인')
