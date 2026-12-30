// 한 차례의 결과만 저장한다. 둘이 같은 턴에 눌러도 서버는 먼저 도착한 한 수만 받는다.
export function encounter(last) {
  const finished = !last || last.hp <= 0 || last.life <= 0
  const stage = last ? (last.stage + Number(last.hp <= 0)) % 5 : 0
  return {
    stage,
    turn: finished ? 1 : last.turn + 1,
    hp: finished ? 10 + stage * 4 : last.hp,
    life: finished ? 10 : last.life,
    damage: !finished && last.move === 'guard' ? 3 : 2,
    finished,
    n: last?.n || 0,
  }
}
export function strike(last, move) {
  const { stage, turn, hp, life, damage, n } = encounter(last)
  const block = move === 'guard'
  if ((!block && move !== 'attack') || (block && damage === 3)) throw Error('STALE')
  const left = hp - (block ? 1 : damage)
  return {
    n: n + 1,
    move,
    stage,
    turn,
    hp: left,
    life: life - (block || left <= 0 ? 0 : turn % 3 === 0 ? 6 : 1),
  }
}
export function validHome(home) {
  return (
    /^[0-5]{6}$/.test(home.lots) &&
    /^[xepsw]{6}$/.test(home.farm) &&
    /^[0-9a-f]{16}$/.test(home.rev) &&
    /^(?:[0-9a-f]{16})?$/.test(home.ack) &&
    (!Object.hasOwn(home, 'honor') ||
      (Number.isInteger(home.honor) && home.honor >= 0 && home.honor <= 16)) &&
    typeof home.armed === 'boolean' &&
    ['lots', 'farm', 'rev', 'ack'].every((k) => typeof home[k] === 'string')
  )
}
