import assert from 'node:assert/strict'
import { games, empty, allowed, advance, evaluate, fresh } from '../public/festival.mjs'
const one = { uid: 'amy', seat: '0', peer: '1' },
  two = { uid: 'bob', seat: '1', peer: '0' }
for (let n = 0; n < 300; n += 10) {
  for (const kind of Object.keys(games)) {
    let state = { ...empty(), n },
      clock = 500000
    for (let i = 0; i < 10; i++) {
      const v = evaluate(kind, state)
      const clue = v.clues?.[Math.floor(i / 2)]
      const answer = {
        kitchen: v.order?.[i],
        rail: v.stars?.[i],
        code: i % 2 ? clue?.key : clue?.sign,
        sail: v.weather?.[i] === 3 ? 1 : 0,
        derby: 2,
      }[kind]
      const self = i % 2 ? two : one
      state = advance(kind, state, self, String(answer), clock)
      assert(!allowed(kind, state, self.uid, clock + 499))
      if (kind !== 'derby') assert(!allowed(kind, state, self.uid, clock + 500))
      clock += 900
    }
    assert(evaluate(kind, state).won)
    assert(!fresh(state, clock))
    assert(fresh(state, clock + 5500))
    const next = advance(kind, state, one, '0', clock + 5500)
    assert.equal(next.moves, '0')
    assert.equal(next.n, n + 11)
    assert(fresh(next, next.at + 120000))
  }
}
let derby = advance('derby', null, one, '2', 500000)
derby = advance('derby', derby, one, '0', 501000)
assert.throws(() => advance('derby', derby, one, '1', 502000))
assert.equal(evaluate('derby', derby).scores['0'], 5)
assert.equal(evaluate('sail', { ...empty(), moves: '0000000000', n: 10 }).won, false)
console.log('5종 30회차씩 완주 가능, 재시작, 난파, 연속 낚시 제한 확인')
