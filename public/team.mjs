// 함께 출발한 인원이 많을수록 팀 체력과 공격력이 오른다. 데이터베이스 규칙도 같은 식으로 검사한다.
export const crew = (started) => [0, 1, 2, 3, 4, 5].filter((k) => started?.[k]).length
export function teamwork(size) {
  const n = Math.min(6, Math.max(2, size || 0))
  return { size: n, life: 5 + 5 * n, power: n >= 4 ? 2 : 1 }
}
// 강타 피해와, 자리를 비운 친구 대신 이어서 행동할 수 있을 때까지의 시간
export const smash = 4
export const patience = 8000

// 한 차례의 결과만 저장한다. 둘이 같은 턴에 눌러도 서버는 먼저 도착한 한 수만 받는다.
export function encounter(last, size) {
  const finished = !last || last.hp <= 0 || last.life <= 0
  const stage = last ? (last.stage + Number(last.hp <= 0)) % 5 : 0
  const { life, power } = teamwork(size)
  return {
    stage,
    turn: finished ? 1 : last.turn + 1,
    hp: finished ? 10 + stage * 4 : last.hp,
    life: finished ? life : last.life,
    combo: !finished && last.move === 'guard',
    damage: (!finished && last.move === 'guard' ? 3 : 2) + power,
    counter: 1 + power,
    finished,
    n: last?.n || 0,
  }
}
export function strike(last, move, size) {
  const { stage, turn, hp, life, damage, counter, combo, n } = encounter(last, size)
  const block = move === 'guard'
  if ((!block && move !== 'attack') || (block && combo)) throw Error('STALE')
  const left = hp - (block ? counter : damage)
  return {
    n: n + 1,
    move,
    stage,
    turn,
    hp: left,
    life: life - (block || left <= 0 ? 0 : turn % 3 === 0 ? smash : 1),
  }
}
export function validHome(home) {
  return (
    /^[0-5]{6}$/.test(home.lots) &&
    /^[xepsw]{6}$/.test(home.farm) &&
    /^[0-9a-f]{16}$/.test(home.rev) &&
    /^(?:[0-9a-f]{16})?$/.test(home.ack) &&
    (!Object.hasOwn(home, 'honor') ||
      (Number.isInteger(home.honor) && home.honor >= 0 && home.honor <= 24)) &&
    (!Object.hasOwn(home, 'level') ||
      (Number.isInteger(home.level) && home.level >= 1 && home.level <= 999)) &&
    typeof home.armed === 'boolean' &&
    ['lots', 'farm', 'rev', 'ack'].every((k) => typeof home[k] === 'string')
  )
}
