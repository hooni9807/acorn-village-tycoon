import { games, kinds, empty, allowed, evaluate, fresh } from './festival.mjs'

const ingredients = ['산딸기', '우유', '달걀'],
  foods = ['berry', 'milk', 'egg']
const signs = ['달', '별', '잎'],
  keys = ['산호', '사파이어', '호박석']
const weatherNames = { 0: '순풍', 1: '잔물결', 3: '폭풍' }
const stages = {
  kitchen: '주문 순서대로 재료를 넣어요. 60초 안에 모두 맞히면 80골드 추가!',
  rail: '다음 칸으로 한 줄씩 이동해요. 별 7개를 모으세요. 바위에 부딪히면 별 하나를 잃어요.',
  sail: '열 번 안에 배를 지켜 16리를 가세요. 전진하면 순풍은 3리, 나머지는 2리예요.',
  code: '한 명은 벽화를 보고 신호를 보내고, 다음 친구는 해독표로 보석을 골라요.',
  derby:
    '금빛 구간 5점, 초록 구간 2점. 열 번 던져 함께 12점 이상이면 성공! 연속 두 번까지 가능해요.',
}
export function createFair(el, button) {
  const ledger = (S.fair ??= { wins: {}, paid: {}, medal: false })
  let joined = {},
    notes = {},
    startNext = {}
  const stampCount = () => kinds.filter((k) => ledger.wins[k]).length
  function join(events) {
    joined = Object.fromEntries(kinds.map((k) => [k, events?.[k]?.n || 0]))
    notes = {}
    startNext = {}
  }
  function settle(events, room, seat, tag) {
    for (const kind of kinds) {
      const s = events?.[kind]
      if (!s || s.moves.length !== 10 || s.n <= joined[kind]) continue
      const key = room + '-' + kind
      if (ledger.paid[key]?.tag === tag && ledger.paid[key].n >= s.n) continue
      const since = Math.max(0, joined[kind] - (s.n - 10))
      if (!s.trail.slice(since).includes(seat)) continue
      const result = evaluate(kind, s)
      ledger.paid[key] = { tag, n: s.n }
      if (!result.won) {
        save()
        continue
      }
      const winner = kind === 'derby' && result.scores[seat] === result.rank[0][1]
      let gold = 120 + (winner || result.quick ? 80 : 0)
      ledger.wins[kind] = (ledger.wins[kind] || 0) + 1
      window.Armory?.find('fair')
      if (kind === 'kitchen') S.cookies += 3
      if (kind === 'rail') S.nuts += 8
      if (kind === 'sail') S.harbor.cargo[0] += 2
      if (kind === 'code') S.raid.shards++
      if (kind === 'derby') S.harbor.stars++
      let bonus = ''
      if (!ledger.medal && stampCount() === 5) {
        ledger.medal = true
        S.harbor.stars += 5
        gold += 1000
        bonus = ' · 축제 완주! 별 5개 포함'
      }
      S.gold += gold
      notes[kind] = {
        n: s.n,
        text: gold.toLocaleString('ko-KR') + '골드 · ' + games[kind][2] + bonus,
      }
      say(games[kind][0] + ' 성공! ' + notes[kind].text)
    }
  }
  function art(root, kind) {
    const box = el(root, 'div', 'fair-scene scene-' + kind)
    if (kind === 'derby') Art.paint(el(box, 'canvas'), 'pond', 2)
    else el(box, 'i')
    return box
  }
  function hall(root, others, select, events, time) {
    const header = el(root, 'div', 'fair-head')
    el(header, 'h3', '', '숲속 축제')
    el(header, 'span', 'stamp-count', ledger.medal ? '축제 명인' : '도장 ' + stampCount() + ' / 5')
    const cards = el(root, 'div', 'fair-cards')
    for (const kind of kinds) {
      const [name, sub] = games[kind]
      const group = others.filter(([, p]) => p.place === kind)
      const card = button(cards, '', () => select(kind), 'fair-card card-' + kind)
      const banner = art(card, kind)
      const event = events?.[kind]
      const progress =
        event && !fresh(event, time) && event.moves.length < 10
          ? ' · ' + event.moves.length + '/10'
          : ''
      if (group.length) el(banner, 'span', 'fair-here', group.length + '명 참여 중' + progress)
      if (ledger.wins[kind]) el(banner, 'span', 'fair-wins', ledger.wins[kind] + '승')
      const text = el(card, 'div', 'card-label')
      el(text, 'span', '', name)
      el(text, 'small', '', sub)
    }
    el(
      root,
      'small',
      'fair-reward',
      ledger.medal
        ? '다섯 종목 완주 · 축제 명인 도장 획득'
        : '다섯 종목을 모두 깨면 1,000골드와 항구의 별 5개!',
    )
  }
  function kitchen(root, s, v) {
    const ticket = el(root, 'div', 'fair-flex tickets')
    v.tickets.forEach(([title, recipe], j) => {
      const row = el(ticket, 'div', 'ticket')
      el(row, 'small', '', title)
      const line = el(row, 'div', 'fair-flex')
      ;[...recipe].forEach((digit, i) => {
        const t = i + j * 5
        const food = el(
          line,
          'div',
          t === s.moves.length
            ? 'needed'
            : t > s.moves.length
              ? ''
              : s.moves[t] === digit
                ? 'good'
                : 'bad',
        )
        food.append(Art.icon(foods[digit]))
        food.title = ingredients[digit]
      })
    })
    if (!v.done) {
      const note = el(
        root,
        'small',
        'tip-line timer-note',
        '다음 재료 · ' + ingredients[v.order[s.moves.length]] + '   /   완벽 조리 보너스 ',
      )
      const clock = el(note, 'time', '', '60초')
      if (s.started) clock.dataset.start = s.started
    }
    return ingredients
  }
  function rail(root, s, v) {
    const board = el(root, 'div', 'rail-grid')
    board.ariaLabel = '철로 지도'
    for (let y = 0; y < 3; y++)
      for (let x = 0; x <= 10; x++) {
        const active = x === s.moves.length + 1
        const tile = el(
          board,
          'div',
          'track' + (active ? ' next-col' : '') + (v.route[x] === y ? ' path' : ''),
        )
        tile.ariaLabel =
          x +
          1 +
          '열 ' +
          (y + 1) +
          '행 ' +
          (v.route[x] === y
            ? '철로'
            : y === v.stars[x - 1]
              ? '별'
              : y === v.rocks[x - 1]
                ? '바위'
                : '잔디')
        if (x === s.moves.length && y === v.route[x]) el(tile, 'span', 'engine', '▶')
        else if (v.route[x] !== y && x && (y === v.stars[x - 1] || y === v.rocks[x - 1]))
          tile.append(Art.icon(y === v.stars[x - 1] ? 'star' : 'ore'))
      }
    if (!v.done)
      el(root, 'small', 'tip-line', '노란 칸에 철로를 놓으세요. 한 번에 한 줄만 이동할 수 있어요.')
    return ['위쪽', '가운데', '아래쪽']
  }
  function sail(root, s, v) {
    const map = el(root, 'div', 'forecast-row')
    v.weather.forEach((w, i) => {
      const tile = el(
        map,
        'div',
        'wind wind-' + w + (i === s.moves.length ? ' live' : i < s.moves.length ? ' past' : ''),
        w === 0 ? '순' : w === 1 ? '물' : '폭',
      )
      tile.title = weatherNames[w]
    })
    if (!v.done) {
      const w = v.weather[s.moves.length]
      el(
        root,
        'small',
        'tip-line',
        v.hull
          ? weatherNames[w] + ' · 전진 시 선체 −' + w + ' / 수리는 목재 1개로 선체 +4'
          : '난파됐어요. 남은 차례에 구조 신호를 보내세요.',
      )
    }
    return v.hull ? ['전진', '목재 +2', '수리'] : ['구조 신호', '구조 신호', '구조 신호']
  }
  function code(root, s, v, uid) {
    const row = el(root, 'div', 'seals fair-flex')
    v.clues.forEach((c, i) => {
      const hit = s.moves[i * 2 + 1]
      const tile = el(
        row,
        'span',
        hit === undefined ? '' : +hit === c.key ? 'good' : 'bad',
        hit === undefined ? i + 1 : +hit === c.key ? '해제' : '실패',
      )
      if (Math.floor(s.moves.length / 2) === i) tile.classList.add('needed')
    })
    const step = s.moves.length
    if (v.done) return []
    const { sign, shift } = v.clues[Math.floor(step / 2)]
    const decoding = step % 2
    const text =
      s.uid === uid
        ? '친구가 ' + (decoding ? '신호를 해독' : '벽화를 확인') + '하고 있어요.'
        : decoding
          ? '받은 신호 〈' + signs[s.moves.at(-1)] + '〉 · 해독표에서 보석을 찾으세요.'
          : '벽화의 문양은 〈' + signs[sign] + '〉입니다. 친구에게 같은 신호를 보내세요.'
    el(root, 'p', 'cipher-message', text)
    if (decoding && s.uid !== uid)
      el(
        root,
        'small',
        'tip-line',
        signs.map((name, i) => name + ' → ' + keys[(i + shift) % 3]).join('　'),
      )
    return decoding ? keys : signs
  }
  function derby(root, s, v, others) {
    const ranks = el(root, 'div', 'scoreboard')
    for (const [k, points] of v.rank) {
      const player = others.find(([key]) => key === k)
      const item = el(ranks, 'span', '', +k + 1 + '번 ' + points + '점')
      if (player) item.prepend(Actors.sprite(player[1]))
    }
    if (!v.done) {
      const track = el(root, 'div', 'catch-track')
      const middle = 30 + ((s.n * 23 + 20) % 41)
      track.style.setProperty('--middle', middle + '%')
      const needle = el(track, 'i')
      needle.style.animationDelay = '-' + (Date.now() % 3000) + 'ms'
    }
    return ['찌 당기기']
  }
  function tick(now) {
    const clock = document.querySelector('#party .timer-note time')
    if (clock?.dataset.start)
      clock.textContent =
        Math.max(0, 60 - Math.floor((now - Number(clock.dataset.start)) / 1000)) + '초'
  }
  function draw(root, ctx) {
    const { mode: k, others, uid, seat, select, events, now, connected, busy, submit } = ctx
    if (k === 'fair') return hall(root, others, select, events, now)
    const last = events?.[k] || empty()
    const completed = last.moves.length === 10
    const expired = fresh(last, now)
    const s =
      expired && (!completed || joined[k] >= last.n || startNext[k] === last.n)
        ? { ...empty(), n: last.n }
        : last
    const v = evaluate(k, s)
    const peer = others.find(([, p]) => p.uid !== uid && p.place === k)
    const me = others.find(([key]) => key === seat)?.[1]
    const ready = connected && !busy && !!peer && me?.place === k && allowed(k, last, uid, now)
    const header = el(root, 'div', 'fair-head')
    button(header, '‹ 축제', () => select('fair'), 'fair-back')
    el(header, 'h3', '', games[k][0])
    el(header, 'span', 'stamp-count', s.moves.length + ' / 10')
    const scene = art(root, k)
    el(scene, 'span', 'score-label', v.text)
    const opts = { kitchen, rail, sail, code, derby }[k](root, s, v, k === 'code' ? uid : others)
    if (v.done) {
      const note = notes[k]?.n === s.n ? notes[k].text : '다음 판에서 함께해요.'
      const outcome = el(
        root,
        'p',
        'fair-outcome',
        v.won ? '성공! ' + note : '아깝게 실패했어요. 한 번 더 도전해요!',
      )
      outcome.role = 'status'
      button(
        root,
        expired ? '다음 판 준비' : '결과 확인 중',
        () => {
          startNext[k] = s.n
          select(k)
        },
        'cooperate green',
        expired,
      )
      return
    }
    const waiting = last.uid === uid && !expired && (k !== 'derby' || last.chain === 2)
    const turn = !peer
      ? '친구가 같은 종목을 선택하면 시작해요.'
      : waiting
        ? '다른 친구 차례예요.'
        : k === 'derby'
          ? '찌가 금빛 구간에 왔을 때 당기세요.'
          : '내 차례예요!'
    el(root, 'div', 'turn-note' + (ready ? ' can-act' : ''), turn).role = 'status'
    const actions = el(root, 'div', 'fair-flex fair-actions')
    opts.forEach((label, i) => {
      const usable =
        k === 'rail'
          ? Math.abs(i - v.route.at(-1)) <= 1
          : k === 'sail'
            ? v.hull
              ? i !== 2 || (v.wood && v.hull < 6)
              : i === 0
            : true
      const b = button(
        actions,
        label,
        () => {
          let choice = i
          if (k === 'derby') {
            const track = root.querySelector('.catch-track')
            const marker = track.firstChild.getBoundingClientRect(),
              box = track.getBoundingClientRect()
            const delta = Math.abs(
              ((marker.left + marker.width / 2 - box.left) * 100) / box.width -
                parseFloat(track.style.getPropertyValue('--middle')),
            )
            choice = delta <= 7 ? 2 : delta <= 21 ? 1 : 0
          }
          submit(k, last.n, peer[0], String(choice))
        },
        'green fair-choice',
        !!(ready && usable),
      )
      if (k === 'kitchen') b.prepend(Art.icon(foods[i]))
    })
    el(root, 'small', 'fair-help', stages[k])
    el(
      root,
      'small',
      'fair-reward',
      '참여 보상 · 성공 시 120골드와 ' + games[k][2] + (k === 'derby' ? ' · 1위 +80골드' : ''),
    )
    tick(now)
  }
  function key(mode, events, now, uid) {
    if (mode === 'fair')
      return kinds.map((k) => {
        const s = events?.[k]
        return s ? [s.n, fresh(s, now)] : 0
      })
    if (!kinds.includes(mode)) return null
    const s = events?.[mode] || empty()
    return [s.n, allowed(mode, s, uid, now), fresh(s, now), startNext[mode], notes[mode]?.n]
  }
  return { join, settle, draw, key, tick }
}
