// 한 종목당 최근 열 수만 저장한다. 같은 기록을 재생하면 모든 기기가 같은 결과를 얻는다.
export const games = {
  kitchen: ['숲속 주방', '주문 두 개 완성', '쿠키 3개'],
  rail: ['도토리 열차', '별을 잇는 철길', '도토리 8개'],
  sail: ['산호섬 항해', '뗏목 생존 원정', '산호 2개'],
  code: ['달빛 유적', '둘이 푸는 암호', '보호석 1개'],
  derby: ['노을 낚시 대회', '실시간 점수 경쟁', '항구의 별 1개'],
}
export const kinds = Object.keys(games)
export const empty = () => ({ n: 0, moves: '', trail: '', at: 0, started: 0 })
export function fresh(state, now) {
  return !state.n || now - state.at >= (state.moves.length === 10 ? 5500 : 120000)
}
export function allowed(kind, state, uid, now) {
  return (
    fresh(state, now) ||
    (state.moves.length < 10 &&
      now - state.at >= 500 &&
      (uid !== state.uid || (kind === 'derby' && state.chain === 1)))
  )
}
export function advance(kind, old, actor, move, now, stamp = now) {
  const s = old || empty()
  if (!kinds.includes(kind) || !['0', '1', '2'].includes(move) || !allowed(kind, s, actor.uid, now))
    throw Error('STALE')
  const start = fresh(s, now)
  return {
    ...actor,
    n: s.n + 1,
    at: stamp,
    started: start ? stamp : s.started,
    move,
    moves: (start ? '' : s.moves) + move,
    trail: (start ? '' : s.trail) + actor.seat,
    chain: !start && s.uid === actor.uid ? 2 : 1,
  }
}
export const recipes = [
  ['산딸기 파이', '02120'],
  ['우유 푸딩', '11201'],
  ['산딸기 수플레', '20102'],
  ['구름 케이크', '12100'],
  ['노을 타르트', '02211'],
]
export function evaluate(kind, state) {
  const { moves, trail, n, started, at } = state
  const step = moves.length,
    round = n - step,
    done = step === 10
  let seed = (round + 17) * 7919
  const pick = (count) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return Math.floor((seed / 4294967296) * count)
  }
  const seq = [...moves].map(Number)
  const summary = (points, goal, text, meta) => ({
    done,
    points,
    goal,
    text,
    won: done && points >= goal,
    ...meta,
  })
  if (kind === 'kitchen') {
    const a = pick(5),
      b = (a + 1 + pick(4)) % 5,
      tickets = [recipes[a], recipes[b]]
    const order = tickets.map((x) => x[1]).join('')
    const points = seq.filter((x, i) => x === +order[i]).length
    return summary(points, 8, points + '개 성공 · 8개 필요', {
      order,
      tickets,
      quick: done && at - started <= 60000 && points === 10,
    })
  }
  if (kind === 'rail') {
    let y = 1
    const stars = Array.from({ length: 10 }, () => (y = Math.min(2, Math.max(0, y + pick(3) - 1))))
    const rocks = stars.map((y) => (y + 1 + pick(2)) % 3)
    const route = [1]
    let score = 0,
      hits = 0
    seq.forEach((lane, i) => {
      const valid = Math.abs(route.at(-1) - lane) <= 1 && rocks[i] !== lane
      route.push(valid ? lane : route.at(-1))
      if (!valid) hits++
      if (valid && stars[i] === lane) score++
    })
    return summary(Math.max(0, score - hits), 7, '별 ' + score + '개 · 충돌 ' + hits + '회', {
      route,
      rocks,
      stars,
    })
  }
  if (kind === 'sail') {
    // 같은 구간에 폭풍이 몰리지 않도록 세 턴마다 한 번씩 배치한다.
    const weather = [1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
    for (let i = 0; i < 9; i += 3) {
      const j = i + pick(3)
      weather[j] = 3
      weather[i + ((j - i + 1) % 3)] = 0
    }
    let hull = 6,
      wood = 1,
      distance = 0
    for (const [i, m] of seq.entries()) {
      if (!hull) break
      if (m === 0) {
        distance += weather[i] === 0 ? 3 : 2
        hull = Math.max(0, hull - weather[i])
      }
      if (m === 1) wood += 2
      if (m === 2 && wood) {
        wood--
        hull = Math.min(6, hull + 4)
      }
    }
    return summary(
      hull ? distance : 0,
      16,
      '항해 ' + distance + ' / 16리 · 선체 ' + hull + ' / 6 · 목재 ' + wood,
      { weather, hull, wood, distance },
    )
  }
  if (kind === 'code') {
    const clues = Array.from({ length: 5 }, () => {
      const sign = pick(3),
        shift = 1 + pick(2)
      return { sign, shift, key: (sign + shift) % 3 }
    })
    const points = clues.filter((c, i) => seq[2 * i + 1] === c.key).length
    return summary(points, 4, '봉인 ' + points + '개 해제 · 4개 필요', { clues })
  }
  if (kind !== 'derby') throw Error('GAME')
  const scores = {}
  seq.forEach((v, i) => {
    scores[trail[i]] = (scores[trail[i]] || 0) + [0, 2, 5][v]
  })
  const rank = Object.entries(scores).sort((a, b) => b[1] - a[1])
  const total = Object.values(scores).reduce((a, b) => a + b, 0)
  return summary(total, 12, '합계 ' + total + '점 · 12점 필요', { rank, scores })
}
