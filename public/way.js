// 모험의 길: 농장에서 시작해 마을을 차례로 연다. 해금 조건은 steps 한 곳에서만 정한다.
// 한 번 열린 길은 다시 잠기지 않는다. 예전부터 쓰던 장소는 기록을 보고 그대로 열어 둔다.
window.Way = (() => {
  const panel = $('#way'),
    gate = $('#gate')
  const el = (parent, tag, cls = '', text) => {
    const e = document.createElement(tag)
    e.className = cls
    if (text != null) e.textContent = text
    parent.append(e)
    return e
  }
  const sum = (list) => list.reduce((a, b) => a + b, 0)
  const comma = (n) => Math.floor(n).toLocaleString('ko-KR')

  // 농장 레벨은 직접 거둔 도토리의 누적 수로 오른다. 다음 레벨까지 필요한 수가 조금씩 늘어난다.
  const needed = (level) => 10 * (level - 1) ** 2
  const harvest = () => Math.max(0, Orchard.stats().harvest || 0)
  const farmLevel = () => 1 + Math.floor(Math.sqrt(harvest() / 10))
  const wins = () => S.raid.progress.map((p) => p.wins)

  // 조건: [짧은 이름, 지금, 목표, 자세한 설명, 하러 갈 곳, 단위, 세밀한 진행률]
  const level = (n) => [
    '농장 Lv.',
    farmLevel,
    n,
    () => '도토리를 모두 ' + comma(needed(n)) + '개 거두면 돼요. 지금까지 ' + comma(harvest()) + '개',
    'farm',
    '',
    () => harvest() / needed(n),
  ]
  const orders = (n) => ['납품 ', () => S.sold, n, () => '경영 → 주문서에서 마을 주문을 납품해요', 'orders', '건']
  const trips = (n) => ['항해 ', () => sum(S.harbor.trips), n, () => '별빛 항구에서 배를 보내고 화물을 받아요', 'port', '번']
  const floor = (n) => ['던전 ', () => S.realm.best, n, () => `수정 동굴 던전에서 지하 ${n}층까지 내려가요`, 'dungeon', '층']
  const boss = (n) => [
    n > 1 ? '보스 ' : '첫 보스 ',
    () => wins().filter(Boolean).length,
    n,
    () => (n > 1 ? '용바위 마을의 다섯 보스를 모두 물리쳐요' : '용바위 마을에서 뿌리왕 그루의 결계와 본체를 물리쳐요'),
    'raid',
    '마리',
  ]
  const clear = () => ['던전 정복 ', () => S.realm.clears, 1, () => '수정 동굴 던전 10층을 끝까지 정복해요', 'dungeon', '번']

  const canvasOf = (draw) => {
    const cv = document.createElement('canvas')
    draw(cv)
    return cv
  }
  const html = (text) => {
    const e = document.createElement('span')
    e.innerHTML = text
    return e
  }
  const beast = (id) => {
    const e = document.createElement('span')
    e.className = 'monster'
    e.style.backgroundPosition = (id % 3) * 50 + '% ' + Math.floor(id / 3) * 100 + '%'
    return e
  }
  // used는 이 기능이 생기기 전에 이미 다니던 곳인지 확인한다.
  const steps = [
    { key: 'farm', name: '도토리 농장', bg: 'town', art: () => canvasOf((c) => Paint.tree(c, 4)), gives: '농사, 탐험 숲길, 마을 회관', needs: [] },
    { key: 'staff', name: '직원 사무소', bg: 'staff', art: () => Paint.friend(2), gives: '수확과 제빵을 맡길 직원 고용', needs: [level(2)], used: () => V.staff.some(Boolean) || !!Orchard.data().hired },
    { key: 'album', name: '마을 장식 공방', bg: 'friends', art: () => Paint.prop(0), gives: '수확과 납품을 늘리는 마을 장식', needs: [orders(2)], used: () => S.album.decor.some(Boolean) || S.album.deposits.some((d) => Object.keys(d).length) },
    { key: 'tales', name: '세계수', bg: 'trail', art: () => html($('#to-tales .tales-art').innerHTML), gives: '출석 도장과 특별 손님 도감', needs: [level(3)], used: () => S.tales.stamps > 0 || S.tales.leaves > 0 || S.tales.cycles > 0 },
    { key: 'cafe', name: '도토리 카페', bg: 'friends', art: () => Paint.shop(3), gives: '도토리 음료와 단골손님', needs: [orders(4)], used: () => S.cafe.served > 0 },
    { key: 'port', name: '별빛 항구', bg: 'port', art: () => Paint.portIcon(4), gives: '섬 항해와 동물 친구', needs: [level(4), orders(5)], used: () => sum(S.harbor.trips) > 0 || S.harbor.voyages.some(Boolean) || S.harbor.games > 0 },
    { key: 'crystal', name: '수정골', bg: 'cave', art: () => Realm.pic('gate'), gives: '여행 마차, 수정 동굴 던전, 반짝 광산', needs: [level(5), trips(1)], used: () => S.realm.best > 0 },
    { key: 'ember', name: '용바위 마을', bg: 'raid', art: () => beast(4), gives: '보스 토벌, 보스 원정, 대장간', needs: [floor(4)], used: () => Object.keys(S.raid.items).length > 0 || S.raid.progress.some((p) => p.trips) },
    { key: 'moon', name: '달빛 마을', bg: 'tales', art: () => Paint.portIcon(3), gives: '달빛 야시장과 별점 천막', needs: [boss(1)], used: () => !!S.realm.market || !!S.realm.card },
    { key: 'snow', name: '눈꽃 마을', bg: 'snow', art: () => Paint.portIcon(5, true), gives: '눈썰매 언덕과 노천 온천', needs: [floor(6)], used: () => S.realm.sled.best > 0 || S.realm.spa > 0 },
    { key: 'legend', name: '전설의 숲지기', bg: 'raid', art: () => Raid.badge(11), gives: '모든 길을 걸은 숲지기의 증표', needs: [clear(), boss(5)] },
  ]
  const chapters = { farm: ['1장', '농장을 일구다'], crystal: ['2장', '마차를 타고 멀리'], legend: ['3장', '숲의 전설'] }
  // 갈림길의 장소 이름과 여는 단계
  const doors = {
    staff: 'staff', album: 'album', cafe: 'cafe', tales: 'tales', port: 'port', world: 'crystal',
    crystal: 'crystal', dungeon: 'crystal', mine: 'crystal',
    ember: 'ember', raid: 'ember', smith: 'ember', lair: 'ember',
    moon: 'moon', market: 'moon', fortune: 'moon',
    snow: 'snow', sled: 'snow', spa: 'snow',
  }
  const find = (key) => steps.find((s) => s.key === key)
  // 새 마을은 앞 장의 초보자 퀘스트를 마쳐야 다음 길이 열린다.
  const tales = { staff: 'farm', album: 'staff', tales: 'trail', cafe: 'tales', port: 'cafe', crystal: 'port', ember: 'crystal', moon: 'ember', snow: 'moon', legend: 'snow' }
  for (const key in tales) {
    const need = window.Story.needs(tales[key])
    if (need) find(key).needs.push(need)
  }
  const met = (step) => step.needs.every(([, have, goal]) => have() >= goal)
  const W = (S.way ??= { open: steps.filter((s) => met(s) || s.used?.()).map((s) => s.key), fresh: [] })
  const open = (key) => W.open.includes(key)
  const next = () => steps.find((s) => !open(s.key))
  const count = ([, have, goal]) => Math.min(goal, Math.floor(have()))
  const short = (need) => need[0] + count(need) + ' / ' + need[2] + need[5]
  const ratio = ([, have, goal, , , , fine]) => Math.max(0, Math.min(1, fine ? fine() : have() / goal))
  const total = (step) => (step.needs.length ? sum(step.needs.map(ratio)) / step.needs.length : 1)

  // ── 그림 ────────────────────────────────
  const ink = '#4a2e20'
  const padlock = `<svg viewBox="0 0 60 70" aria-hidden="true" stroke="${ink}" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"><g class="shackle"><path d="M17 34V21Q17 6 30 6Q43 6 43 21V34" fill="none" stroke-width="13"/><path d="M17 34V21Q17 6 30 6Q43 6 43 21V34" fill="none" stroke="#dfe7ee" stroke-width="6"/></g><path d="M8 32H52Q55 32 55 36V56Q55 66 45 66H15Q5 66 5 56V36Q5 32 8 32Z" fill="#ffc83a"/><path d="M11 38H49" stroke="#fff0ae" stroke-width="4"/><path d="M23 48Q23 43 30 43Q37 43 37 48Z" fill="#9a5a1c" stroke-width="2.4"/><path d="M24 49H36Q36 57 30 60Q24 57 24 49Z" fill="#5a3418" stroke-width="2.4"/></svg>`
  const mist = '<svg class="mist" viewBox="0 0 120 40" aria-hidden="true"><path d="M8 34Q-2 24 12 20Q14 8 30 12Q42 -1 58 9Q74 0 84 13Q102 8 106 21Q120 24 112 34Z" fill="#f3f1ff" fill-opacity=".9"/><path d="M20 28Q32 21 44 27M66 25Q78 18 92 25" fill="none" stroke="#c9c6e6" stroke-width="3" stroke-linecap="round"/></svg>'
  const tick = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13L10 18L20 6" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  function medal(parent, step, shut = !open(step.key)) {
    const m = el(parent, 'span', 'way-medal' + (shut ? ' dim' : ''))
    el(m, 'i').style.backgroundImage = `url(art/roads/${step.bg}.webp)`
    const art = step.art()
    art.classList.add('medal-art')
    m.append(art)
    if (shut) el(m, 'span', 'way-lock').innerHTML = padlock
    return m
  }
  function needList(parent, step) {
    const list = el(parent, 'ul', 'way-needs')
    for (const need of step.needs) {
      const done = need[1]() >= need[2]
      const li = el(list, 'li', done ? 'done' : '')
      const line = el(li, 'div')
      const mark = el(line, 'i')
      if (done) mark.innerHTML = tick
      el(line, 'b', '', short(need))
      if (done) el(line, 'span', '', '달성')
      const bar = el(li, 'progress')
      bar.max = 1
      bar.value = ratio(need)
      bar.ariaLabel = short(need)
      if (!done) el(li, 'small', '', need[3]())
    }
    return list
  }

  // ── 할 일로 바로 가기 ────────────────────
  const errands = {
    farm: ['농장으로 가기', () => moveTo(false)],
    orders: ['주문서 보기', () => openPage(0)],
    port: ['항구로 가기', () => $('#port-launch').click()],
    dungeon: ['던전으로 가기', () => $('#to-dungeon').click()],
    story: ['이야기 보기', () => window.Story.show()],
    raid: ['토벌하러 가기', () => $('.raid-launch').click()],
  }
  // 조건이 여럿이면 아직 못 채운 것부터, 가야 할 곳이 잠겼다면 그곳을 여는 일부터 안내한다.
  function errand(step, seen = []) {
    const need = step.needs.find(([, have, goal]) => have() < goal)
    if (!need) return null
    const lock = doors[need[4]]
    if (lock && !open(lock) && !seen.includes(lock)) return errand(find(lock), [...seen, lock])
    return errands[need[4]]
  }
  function chore(parent, step) {
    const job = errand(step)
    if (!job) return null
    const b = el(parent, 'button', 'green', job[0])
    b.onclick = () => {
      document.querySelectorAll('dialog[open]').forEach((d) => d.close())
      job[1]()
    }
    return b
  }
  // 새로 열린 장소가 있는 지도로 데려간다.
  const maps = { tales: 0, port: 0, staff: 1, album: 1, cafe: 1, crystal: 2, ember: 2, moon: 2, snow: 2 }
  function visit(key) {
    document.querySelectorAll('dialog[open]').forEach((d) => d.close())
    if (key === 'farm') return moveTo(false)
    window.Roads.enter()
    window.Roads.show(maps[key] ?? 2)
    const spot = document.querySelector(`[data-road="${key}"]`)
    spot?.focus({ preventScroll: true })
    spot?.classList.add('glow')
    setTimeout(() => spot?.classList.remove('glow'), 3200)
  }

  // ── 잠긴 장소를 눌렀을 때와 새 길이 열렸을 때 ──────
  let shown = ''
  function closer(d, cls = 'way-close') {
    const b = el(d, 'button', cls, '닫기')
    b.onclick = () => d.close()
    return b
  }
  function refuse(key) {
    const step = find(key)
    shown = key
    gate.className = 'locked'
    gate.replaceChildren()
    const stage = el(gate, 'div', 'gate-stage')
    stage.style.backgroundImage = `linear-gradient(#1b1733b8, #1b1733d9), url(art/roads/${step.bg}.webp)`
    medal(stage, step)
    stage.insertAdjacentHTML('beforeend', mist + mist)
    const body = el(gate, 'div', 'gate-body')
    const title = el(body, 'h2', '', step.name)
    title.id = 'gate-label'
    el(body, 'p', '', '아직 길이 닫혀 있어요. 아래 조건을 채우면 열려요.')
    needList(body, step)
    const gift = el(body, 'div', 'gate-gives')
    el(gift, 'small', '', '열리면')
    el(gift, 'span', '', step.gives)
    const row = el(body, 'div', 'gate-actions')
    const map = el(row, 'button', '', '모험의 길')
    map.onclick = () => {
      gate.close()
      show()
    }
    chore(row, step)
    closer(gate)
    if (!gate.open) gate.showModal()
    row.querySelector('.green')?.focus()
  }
  function celebrate(key) {
    const step = find(key)
    shown = ''
    gate.className = 'opened'
    gate.replaceChildren()
    const stage = el(gate, 'div', 'gate-stage')
    stage.style.backgroundImage = `linear-gradient(#1b173320, #1b173366), url(art/roads/${step.bg}.webp)`
    el(stage, 'i', 'gate-rays')
    const m = medal(stage, step, false)
    el(m, 'span', 'way-lock').innerHTML = padlock
    for (let i = 0; i < 14; i++) {
      const bit = el(stage, 'i', 'gate-spark')
      const a = (i / 14) * Math.PI * 2
      bit.style.cssText = `--x:${Math.round(Math.cos(a) * (110 + (i % 3) * 32))}px;--y:${Math.round(Math.sin(a) * (74 + (i % 4) * 16))}px;--c:${['#ffe27a', '#fff6cf', '#ffb3cf', '#a6ecff'][i % 4]};animation-delay:${0.62 + (i % 5) * 0.04}s`
    }
    const body = el(gate, 'div', 'gate-body')
    const last = key === 'legend'
    el(body, 'small', 'gate-kicker', last ? '모험의 길 완주' : '새 길이 열렸어요')
    const title = el(body, 'h2', '', step.name)
    title.id = 'gate-label'
    el(body, 'p', '', step.gives)
    const after = next()
    if (after) el(body, 'small', 'gate-next', '다음 길 · ' + after.name + ' (' + after.needs.map(short).join(', ') + ')')
    const row = el(body, 'div', 'gate-actions')
    const later = el(row, 'button', '', last ? '닫기' : '나중에')
    later.onclick = () => gate.close()
    if (!last) {
      const b = el(row, 'button', 'green', '가 보기')
      b.onclick = () => visit(key)
    }
    beep()
    gate.showModal()
    ;(row.querySelector('.green') || later).focus()
  }

  // ── 모험의 길 지도 ───────────────────────
  function draw() {
    const refocus = keepFocus(panel)
    const scroll = panel.scrollTop
    panel.replaceChildren()
    const goal = next()
    const top = el(panel, 'div', 'way-head')
    const face = el(top, 'span', 'way-face')
    face.append(Actors.sprite())
    const words = el(top, 'div')
    const title = el(words, 'h2', '', '모험의 길')
    title.id = 'way-label'
    el(words, 'small', '', goal ? '열린 길 ' + W.open.length + ' / ' + steps.length : '모든 길을 열었어요!')
    const lv = farmLevel(),
      rise = el(words, 'div', 'way-level')
    el(rise, 'b', '', '농장 Lv.' + lv)
    const bar = el(rise, 'progress')
    bar.max = needed(lv + 1) - needed(lv)
    bar.value = harvest() - needed(lv)
    bar.ariaLabel = '다음 농장 레벨까지'
    el(words, 'small', '', '도토리 ' + comma(needed(lv + 1) - harvest()) + '개를 더 거두면 Lv.' + (lv + 1))
    const book = el(top, 'button', 'way-book', '이야기')
    book.onclick = () => {
      panel.close()
      window.Story.show()
    }
    closer(top)
    const path = el(panel, 'ol', 'way-path')
    steps.forEach((step, i) => {
      if (chapters[step.key]) {
        const flag = el(path, 'li', 'way-chapter')
        el(flag, 'b', '', chapters[step.key][0])
        el(flag, 'span', '', chapters[step.key][1])
      }
      const done = open(step.key),
        now = step === goal
      const li = el(path, 'li', 'way-step ' + (i % 2 ? 'right' : 'left') + (done ? ' done' : now ? ' now' : ' far'))
      li.dataset.step = step.key
      if (now) li.ariaCurrent = 'step'
      const m = medal(li, step)
      if (done) el(m, 'span', 'way-done').innerHTML = tick
      if (now) {
        const me = el(li, 'span', 'way-me')
        me.append(Actors.sprite())
      }
      const card = el(li, 'div', 'way-card')
      const head = el(card, 'div', 'way-name')
      el(head, 'b', '', step.name)
      el(head, 'small', '', done ? '열림' : now ? '다음 길' : '잠김')
      el(card, 'small', 'way-gives', step.gives)
      if (now) {
        needList(card, step)
        chore(card, step)
      } else if (!done) {
        const chips = el(card, 'div', 'way-chips')
        for (const need of step.needs) el(chips, 'span', need[1]() >= need[2] ? 'done' : '', short(need))
      } else if (i && step.key !== 'legend') {
        const b = el(card, 'button', '', '가 보기')
        b.ariaLabel = step.name + ' 가 보기'
        b.onclick = () => visit(step.key)
      }
    })
    refocus()
    trace(path)
    panel.scrollTop = scroll
  }
  // 메달에서 메달로 굽이치는 흙길. 앞으로 걸을 길은 옅은 점선으로 남긴다.
  function trace(path = panel.querySelector('.way-path')) {
    if (!path || !path.clientWidth) return
    path.querySelector('.way-trail')?.remove()
    const base = path.getBoundingClientRect()
    const dots = [...path.querySelectorAll('.way-step')].map((li) => {
      const r = li.querySelector('.way-medal').getBoundingClientRect()
      return { x: r.left - base.left + r.width / 2, y: r.top - base.top + r.height / 2, done: li.classList.contains('done') }
    })
    const line = (list) => list.map(([a, b]) => `M${a.x} ${a.y}C${a.x} ${a.y + (b.y - a.y) * 0.62} ${b.x} ${b.y - (b.y - a.y) * 0.62} ${b.x} ${b.y}`).join('')
    const pairs = dots.slice(1).map((b, i) => [dots[i], b])
    const walked = line(pairs.filter(([, b]) => b.done)),
      ahead = line(pairs.filter(([, b]) => !b.done))
    path.insertAdjacentHTML(
      'afterbegin',
      `<svg class="way-trail" aria-hidden="true" fill="none" stroke-linecap="round"><g stroke-width="22"><path d="${ahead}" stroke="#b9a27a66"/><path d="${walked}" stroke="#a9692e"/></g><path d="${walked}" stroke="#f3bd62" stroke-width="15"/><path d="${ahead}" stroke="#fff3cf" stroke-width="6" stroke-dasharray="1 17"/><path d="${walked}" stroke="#fff0c4aa" stroke-width="3" stroke-dasharray="7 15"/></svg>`,
    )
  }
  function show() {
    draw()
    if (!panel.open) panel.showModal()
    trace()
    const now = panel.querySelector('.now')
    panel.scrollTop = now ? now.offsetTop - panel.clientHeight * 0.32 : 0
  }
  for (const d of [panel, gate])
    d.addEventListener('click', (e) => {
      if (e.target !== d) return
      const { left, top, right, bottom } = d.getBoundingClientRect()
      if (e.clientX < left || e.clientX > right || e.clientY < top || e.clientY > bottom) d.close()
    })

  addEventListener('resize', () => panel.open && trace())

  // ── 화면에 늘 보이는 다음 목표 ─────────────
  const tracker = document.createElement('button')
  tracker.id = 'to-way'
  tracker.onclick = () => (window.Story.track() ? window.Story.show() : show())
  main.append(tracker)

  // 갈림길의 장소마다 자물쇠와 조건을 붙인다.
  const spots = Object.entries(doors).map(([road, key]) => {
    const b = document.querySelector(`[data-road="${road}"]`)
    const veil = document.createElement('span')
    veil.className = 'way-veil'
    veil.innerHTML = mist + '<span class="way-lock">' + padlock + '</span>'
    const sign = b.querySelector('.spot-sign')
    const needs = document.createElement('span')
    needs.className = 'spot-needs'
    sign.append(needs)
    b.append(veil)
    return { b, key, needs, veil }
  })
  const lockOf = (b) => {
    const key = b?.dataset.way || doors[b?.dataset.road]
    return key && !open(key) ? key : ''
  }
  // 단축키와 다른 화면의 바로가기도 모두 버튼의 click을 거치므로 여기 한 곳에서 막는다.
  addEventListener(
    'click',
    (e) => {
      const key = lockOf(e.target.closest?.('[data-road], [data-way]'))
      if (!key) return
      e.preventDefault()
      e.stopImmediatePropagation()
      refuse(key)
    },
    true,
  )
  // 다른 화면에서 만드는 버튼에도 같은 잠금을 건다.
  function guard(b, key) {
    b.dataset.way = key
    b.classList.toggle('way-shut', !open(key))
    return b
  }

  // 이름표가 길어지지 않게, 이야기 조건은 다른 조건을 채운 뒤에 보여 준다.
  const hints = (step) => {
    const rest = step.needs.filter((n) => n[4] !== 'story')
    return rest.some((n) => n[1]() < n[2]) ? rest : step.needs
  }

  let last = '',
    look = ''
  function update() {
    const found = steps.filter((s) => !open(s.key) && met(s))
    if (found.length) {
      W.open.push(...found.map((s) => s.key))
      W.fresh.push(...found.map((s) => s.key))
      save()
    }
    const goal = next(),
      tale = window.Story.track()
    const state = (tale?.key || '') +  W.open.join() + (goal ? goal.needs.map((n) => count(n) + ':' + ratio(n).toFixed(3)).join() : '') + steps.map((s) => s.needs.map(count)).join()
    if (state !== last) {
      const moved = look !== W.open.join()
      last = state
      look = W.open.join()
      for (const { b, key, needs } of spots) {
        const shut = !open(key)
        b.classList.toggle('shut', shut)
        const text = shut ? hints(find(key)).map(short) : []
        needs.replaceChildren(...text.map((t) => Object.assign(document.createElement('small'), { textContent: t })))
        b.ariaDescription = shut ? '잠김 · ' + text.join(', ') : ''
      }
      tracker.hidden = !goal && !tale
      tracker.classList.toggle('tale', !!tale)
      if (tale) {
        tracker.replaceChildren()
        medal(tracker, { key: 'farm', bg: tale.bg, art: tale.art }, false)
        const words = el(tracker, 'span', 'track-words')
        const name = el(words, 'b')
        el(name, 'span', '', tale.chapter)
        el(name, 'i', '', ' · ' + tale.name)
        el(words, 'small', '', tale.line)
        const bar = el(tracker, 'progress')
        bar.max = 1
        bar.value = tale.ratio
        bar.ariaLabel = '이야기 진행'
        tracker.ariaLabel = '마을 이야기 · ' + tale.chapter + ' ' + tale.name + ', ' + tale.line
      } else if (goal) {
        tracker.replaceChildren()
        el(medal(tracker, goal, false), 'span', 'way-lock').innerHTML = padlock
        const words = el(tracker, 'span', 'track-words')
        const name = el(words, 'b')
        el(name, 'span', '', '다음 길 · ')
        name.append(goal.name)
        el(words, 'small', '', hints(goal).map(short).join('  ·  '))
        const bar = el(tracker, 'progress')
        bar.max = 1
        bar.value = total(goal)
        bar.ariaLabel = goal.name + ' 해금까지'
        tracker.ariaLabel = '모험의 길 · 다음은 ' + goal.name + ', ' + goal.needs.map(short).join(', ')
      }
      if (panel.open) draw()
      if (shown && gate.open) open(shown) ? gate.close() : refuse(shown)
      if (moved) dispatchEvent(new Event('way'))
    }
    // 다른 창이나 이동 장면이 끝난 뒤에 하나씩 알린다.
    if (W.fresh.length && !main.inert && !document.querySelector('dialog[open], .journey')) {
      const key = W.fresh.shift()
      save()
      celebrate(key)
    }
  }
  update()
  return {
    tick: update,
    show,
    guard,
    steps,
    needed,
    level: farmLevel,
    opened: open,
    // 이야기 조건을 뺀다. 검사와 운영에 쓴다.
    release() {
      for (const s of steps) s.needs = s.needs.filter((n) => n[4] !== 'story')
      update()
    },
    locked: (road) => !!doors[road] && !open(doors[road]),
    shut: (b) => !!lockOf(b),
    // 검사와 운영에 쓴다. 이미 연 길은 그대로 둔다.
    unlock(keys = steps.map((s) => s.key)) {
      for (const key of keys) if (!open(key)) W.open.push(key)
      W.fresh = []
      update()
      save()
    },
  }
})()
