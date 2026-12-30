// 농장 창에서 열어 본 값은 결제 시점에 다시 확인한다.
const Grove = (() => {
  const panel = document.querySelector('#orchard')
  const { seeds, costs, inspect, data } = Orchard
  let index = -1,
    choice = 0,
    signature = '',
    message = ''
  const editing = (i) => panel.open && i === index
  const signed = (n) => (n > 0 ? '+' : '') + n + '골드'
  const el = (parent, tag, cls, value) => {
    const e = document.createElement(tag)
    e.className = cls
    if (value != null) e.textContent = value
    parent.append(e)
    return e
  }
  function btn(parent, cls, label, action, disabled = false) {
    const b = el(parent, 'button', cls, label)
    b.disabled = disabled
    b.onclick = action
    return b
  }

  // 16칸 도트 도안. 종자 주머니, 물방울, 영양제, 잎 방패.
  const patterns = [
    [
      '....########....',
      '....#lmmmmm#....',
      '.....#lmmm#.....',
      '....#gggggg#....',
      '....########....',
      '...#llmmmmdm#...',
      '..#llmccccmmd#..',
      '..#lmccbbccmd#..',
      '.#llccbbbbccmd#.',
      '.#lmccggggccmd#.',
      '.#lmcchgggccmd#.',
      '.#lmmccggccmmd#.',
      '.#lmmdccccmddd#.',
      '..#mddddddddd#..',
      '...##########...',
    ],
    [
      '.......##.......',
      '......#ll#......',
      '......#lm#......',
      '.....#llmm#.....',
      '....#llmmmm#....',
      '...#llmmmmmm#...',
      '..#llmmmmmmmd#..',
      '..#lhhmmmmmmd#..',
      '.#llhmmmmmmmdd#.',
      '.#llhmmmmmmmdd#.',
      '.#llmmmmmmmddd#.',
      '..#lmmmmmmddd#..',
      '..#llmmmddddm#..',
      '...#llddddmm#...',
      '....##mmmm##....',
      '......####......',
    ],
    [
      '.....######.....',
      '.....#ggbb#.....',
      '....#llllll#....',
      '....#lmmmmh#....',
      '.....#lhmd#.....',
      '.....#lhmd#.....',
      '....#llhmmd#....',
      '...#lhhhhhmd#...',
      '..#lhhmmllmmd#..',
      '..#hlmmccmmmd#..',
      '..#lmccccccmd#..',
      '..#lmmmccmmmd#..',
      '..#lmmmccmmdd#..',
      '..#lmmmmmdddd#..',
      '...#lddddddd#...',
      '....########....',
    ],
    [
      '.......##.......',
      '.....##gg##.....',
      '...##gggggg##...',
      '.##ggggmmgggg##.',
      '.#gggmmmmmmggg#.',
      '.#ggmmmmmhmmgg#.',
      '.#ggmmmmhhmmgg#.',
      '.#ggmhmmhmmmgg#.',
      '..#gmhhhhmmmg#..',
      '..#ggmhhmmmgg#..',
      '...#ggmmmmgg#...',
      '...#bggmmggb#...',
      '....#bggggb#....',
      '.....#bggb#.....',
      '......#bb#......',
      '.......##.......',
    ],
  ]
  function pixel(parent, type) {
    const cv = el(parent, 'canvas', 'grove-pixel')
    cv.width = cv.height = 16
    const p = cv.getContext('2d')
    const [l, m, d] = [
      ['#ffe696', '#eeab46', '#bd6334'],
      ['#adffbe', '#47bf87', '#197066'],
      ['#f6bafa', '#bc77d5', '#733d9d'],
      ['#9cf9ff', '#42c4fc', '#2078cf'],
      ['#f6caff', '#bf65cd', '#883ea3'],
      ['#bbff9d', '#26916b', '#135248'],
    ][type]
    const colors = { l, m, d, '#': '#482732', g: '#ffc233', b: '#aa5128', c: '#fff2cd', h: '#fff' }
    patterns[Math.max(0, type - 2)].forEach((row, y) =>
      [...row].forEach((k, x) => {
        if (colors[k]) {
          p.fillStyle = colors[k]
          p.fillRect(x, y, 1, 1)
        }
      }),
    )
    cv.setAttribute('aria-hidden', 'true')
    return cv
  }
  function header(title, caption, stage) {
    const hero = el(panel, 'div', 'grove-banner')
    Actors.scene(hero, 'orchard')
    const titleBlock = el(hero, 'div', 'grove-heading')
    el(titleBlock, 'small', '', caption)
    el(titleBlock, 'h2', '', title).id = 'orchard-heading'
    if (stage != null) Paint.tree(el(hero, 'canvas', 'grove-tree'), stage)
    else hero.append(Paint.friend(0))
    btn(hero, 'grove-close', '닫기', () => panel.close()).autofocus = true
  }
  function balance(parent, level) {
    const row = el(parent, 'div', 'grove-meta')
    const label = el(row, 'div', 'grove-soil', '땅심 ' + level + '/3')
    for (let k = 0; k < 3; k++) el(label, 'i', k < level ? 'full' : '')
    const wallet = el(row, 'div', '', '보유 ' + S.gold.toLocaleString('ko-KR') + '골드')
    wallet.prepend(Paint.item(0))
  }
  function line(parent, iconId, name, detail, badge, handler, disabled = false) {
    const b = btn(parent, 'grove-row', '', handler, disabled)
    pixel(b, iconId)
    const text = el(b, 'div', '')
    el(text, 'span', '', name)
    el(text, 'small', '', detail)
    el(b, 'span', 'grove-cost', badge)
    return b
  }
  function sow(body, level) {
    const seed = seeds[choice]
    balance(body, level)
    const group = el(body, 'div', 'grove-seeds')
    seeds.forEach((s, id) => {
      const b = line(
        group,
        id,
        s.name,
        Orchard.duration(s) +
          '초 · ' +
          Orchard.potential(s, level) +
          '개 · 위험 ' +
          (Orchard.active() ? 0 : Orchard.risk(s)) +
          '%',
        s.cost ? s.cost + '골드' : '무료',
        () => {
          choice = id
          paint()
        },
      )
      el(b.querySelector('div span'), 'em', '', s.tag)
      b.setAttribute('aria-pressed', String(choice === id))
      b.dataset.seed = id
    })
    const box = el(body, 'div', 'grove-quote')
    const n = Orchard.potential(seed, level)
    const top = el(box, 'div', 'grove-pair')
    el(top, 'span', '', '오늘 시세 · 개당 ' + price() + '골드')
    el(top, 'span', 'grove-net', signed(n * price() - seed.cost))
    el(box, 'small', '', '피해가 없을 때 수확액에서 종자값을 뺀 금액이에요.')
    el(
      box,
      'small',
      'grove-note',
      Orchard.active()
        ? '방역 중 · ' + Orchard.timeLeft()
        : level < 2
          ? '땅심 부족으로 1개 감소 · 영양제로 회복 가능'
          : rain()
            ? '비 오는 날 · 성장 8초 단축, 위험 10%p 증가'
            : '병충해를 방치하면 최대 2개를 잃어요.',
    )
    const poor = S.gold < seed.cost
    btn(
      body,
      'grove-submit green',
      poor
        ? seed.cost - S.gold + '골드 부족'
        : seed.name + ' 심기  ·  ' + (seed.cost ? seed.cost + '골드' : '무료'),
      () => {
        if (signature !== key() || !Orchard.plant(index, choice)) return paint()
        message = ''
        Actors.act('plant', index)
        say(seed.name + ' 심기 완료')
        panel.scrollTop = 0
      },
      poor,
    )
  }
  function manage(body, v) {
    const { c, level, threat, ready, count, sick, checked, watered } = v
    balance(body, level)
    const forecast = el(body, 'div', 'grove-status' + (sick ? ' bad' : ''))
    const row = el(forecast, 'div', 'grove-pair')
    el(
      row,
      'span',
      '',
      ready
        ? '수확 가능'
        : sick
          ? threat.name + ' 발생'
          : !c
            ? '기존 나무'
            : c.protect
              ? '보호 중'
              : checked
                ? '건강해요'
                : threat.name + ' 위험 ' + c.risk + '%',
    )
    el(row, 'span', 'grove-clock')
    el(el(forecast, 'div', 'grove-track'), 'div', 'grove-fill')
    el(
      forecast,
      'small',
      '',
      sick
        ? threat.clue + (ready ? ' · 피해 확정' : ' · 치료할 수 있어요')
        : !c
          ? '기존 수확량을 유지해요.'
          : !checked && !c.protect
            ? '성장 45%에 확인 · 방치하면 최대 2개 감소'
            : c.protect === 'worker'
              ? '방제 알바가 치료했어요. 급여 7골드 지급'
              : c.protect === 'pass'
                ? '방역권 적용 · 수확까지 안전해요.'
                : '이번 수확은 병충해 피해가 없어요.',
    )
    const result = el(body, 'div', 'grove-pair grove-result')
    el(result, 'span', '', '예상 수확 ' + count + '개')
    el(result, 'small', '', '비용 ' + (c?.spent || 0) + '골드')
    el(result, 'span', 'grove-net', '시세 차익 ' + signed(count * price() - (c?.spent || 0)))
    if (ready) {
      btn(body, 'grove-submit green', '도토리 ' + count + '개 수확', () => {
        panel.close()
        farm(index)
      })
      return
    }
    const act = (key, symbol, title, detail, done) => {
      const cost = costs[key]
      const b = line(
        body,
        symbol,
        title,
        detail,
        done || (cost ? cost + '골드' : '무료'),
        () => {
          if (!Orchard.care(index, key)) return paint()
          Actors.act(key === 'water' ? 'water' : 'plant', index)
          message = title + ' 완료 · ' + (cost ? cost + '골드 사용' : '5초 단축')
          say(message)
        },
        !Orchard.allowed(index, key),
      )
      b.dataset.action = key
      if (!done && cost > S.gold) b.querySelector('.grove-cost').textContent = '잔액 부족'
      if (key === 'treat') b.classList.add('cure')
    }
    act('water', 3, '물 주기', '성장 5초 단축 · 한 번만', watered ? '완료' : '')
    if (c) {
      act(
        'feed',
        4,
        '뿌리 영양제',
        c.feed
          ? '땅심을 보충했어요'
          : level < 2
            ? '땅심 +2 · 수확량 1개 회복'
            : level === 3
              ? '지금은 영양이 충분해요'
              : '땅심 +1 · 다음 재배 준비',
        c.feed ? '완료' : level === 3 ? '충분' : '',
      )
      if (c.protect)
        act(
          'prevent',
          5,
          { worker: '알바 치료', pass: '방역권', treat: threat.treat, prevent: threat.prevent }[
            c.protect
          ],
          '이번 수확까지 보호',
          '완료',
        )
      else if (sick) act('treat', 5, threat.treat, threat.name + ' 피해 회복')
      else act('prevent', 5, threat.prevent, threat.name + ' 예방', checked ? '불필요' : '')
    }
    el(
      body,
      'div',
      'grove-message',
      sick
        ? data().working && S.gold < 7
          ? '방제 알바 급여 7골드가 부족해요.'
          : '수확하기 전에 치료하세요.'
        : message ||
            (c?.protect === 'pass'
              ? '수확하면 땅심이 1 줄어요.'
              : data().working
                ? '방제 알바 근무 중 · 건당 7골드'
                : '수확하면 땅심이 1 줄어요.'),
    ).role = 'status'
  }
  function ledgerBody(body) {
    const log = data().log
    el(body, 'div', 'grove-label', '밭을 눌러 관리해요')
    el(
      body,
      'small',
      'grove-tip',
      Orchard.timeLeft() + ' · 방제 알바 ' + (data().working ? '근무 중' : '휴식 중'),
    )
    el(
      body,
      'small',
      'grove-tip',
      '누적 방역권·채용비 ' +
        (data().fees || 0) +
        '골드 · 방제 ' +
        (Orchard.stats().jobs || 0) +
        '건',
    )
    const grid = el(body, 'div', 'grove-grid')
    S.trees.forEach((t, i) => {
      const v = inspect(i)
      const b = btn(
        grid,
        '',
        i + 1 + '번 밭',
        () => {
          if (v.ready) {
            panel.close()
            farm(i)
          } else open(i)
        },
        t < 0,
      )
      el(
        b,
        'small',
        '',
        t < 0
          ? '미개방'
          : v.ready
            ? '수확 +' + v.count
            : v.sick
              ? '치료 필요'
              : (t ? '성장 중' : '빈 밭') + ' · ' + v.level + '/3',
      )
    })
    if (V.staff[0]) {
      const b = btn(
        body,
        'grove-auto',
        '모리 자동 심기  ·  ' + (data().manual ? '꺼짐' : '켜짐'),
        () => {
          data().manual = !data().manual
          say(data().manual ? '모리가 수확만 맡아요' : '모리가 산도토리를 심어요')
        },
      )
      b.setAttribute('aria-pressed', String(!data().manual))
    }
    el(
      body,
      'small',
      'grove-tip',
      '수확하면 땅심이 1 줄고, 빈 밭으로 90초 쉬면 1 회복해요. 땅심이 2 미만이면 열매가 하나 줄어요.',
    )
    el(body, 'div', 'grove-label', '최근 수확 · 최대 8회')
    el(
      body,
      'small',
      'grove-tip',
      '수확 당시 판매가에서 종자와 관리 비용을 뺀 예상 차익이에요. 방역권과 채용비는 별도예요.',
    )
    if (!log.length) el(body, 'div', 'grove-message', '첫 수확을 기다리고 있어요.')
    for (const entry of log) {
      const row = el(body, 'div', 'grove-pair grove-log')
      const name = el(row, 'div', '', entry.i + 1 + '번 · ' + entry.name + ' ' + entry.count + '개')
      el(
        name,
        'small',
        '',
        entry.status + ' · 개당 ' + entry.price + '골드 · 비용 ' + entry.spent + '골드',
      )
      el(row, 'span', 'grove-net', signed(entry.count * entry.price - entry.spent))
    }
  }
  function clock(v) {
    const label = panel.querySelector('.grove-clock')
    if (!label) return
    const pct = Math.floor(100 * v.progress)
    label.textContent =
      pct + '% · ' + Math.max(0, Math.ceil((S.trees[index] - now()) / 1000)) + '초'
    panel.querySelector('.grove-fill').style.width = pct + '%'
  }
  function key() {
    if (index < 0)
      return JSON.stringify([
        S.trees.map((t, i) => {
          const v = inspect(i)
          return [t, v.ready, v.sick, v.level, v.c?.protect]
        }),
        Orchard.timeLeft(),
        data().manual,
        data().log,
      ])
    const v = inspect(index)
    return JSON.stringify([
      S.trees[index],
      v.ready,
      v.checked,
      v.level,
      v.c,
      S.gold,
      day(),
      choice,
      Orchard.timeLeft(),
    ])
  }
  function paint() {
    const focus = panel.contains(document.activeElement)
      ? Array.from(panel.querySelectorAll('button')).indexOf(document.activeElement)
      : -1
    const scroll = panel.scrollTop
    signature = key()
    panel.replaceChildren()
    const v = index < 0 ? null : inspect(index)
    if (!v) header('재배 수첩', '도토리 농장')
    else if (!S.trees[index])
      header('종자 고르기', index + 1 + '번 밭  ·  ' + (rain() ? '비' : '맑음'), 4)
    else
      header(
        v.c ? seeds[v.c.id].name : '도토리나무',
        index + 1 + '번 밭  ·  나무 관리',
        v.ready ? 4 : v.checked ? 3 : 2,
      )
    const body = el(panel, 'div', 'grove-body')
    if (!v) ledgerBody(body)
    else if (S.trees[index]) manage(body, v)
    else sow(body, v.level)
    clock(v)
    const target = panel.querySelectorAll('button')[focus]
    if (target && !target.disabled) target.focus({ preventScroll: true })
    panel.scrollTop = scroll
  }
  function open(i) {
    index = i
    choice = 0
    message = ''
    paint()
    if (!panel.open) panel.showModal()
    panel.scrollTop = 0
  }
  function tick() {
    if (!panel.open) return
    if (key() !== signature) paint()
    else if (index >= 0) clock(inspect(index))
  }
  function mark(plot, info) {
    const type = info.sick ? 'sick' : info.c?.protect && !info.ready ? 'safe' : ''
    plot.classList.toggle('infected', info.sick)
    if (plot.dataset.badge === type) return
    plot.dataset.badge = type
    plot.querySelector('.grove-marker')?.remove()
    if (!type) return
    const badge = document.createElement('i')
    badge.className = 'grove-marker'
    badge.setAttribute('aria-hidden', 'true')
    if (info.sick) badge.textContent = '!'
    else pixel(badge, 5)
    plot.lastChild.before(badge)
  }
  return { open, tick, editing, ledger: () => open(-1), pixel, mark }
})()
