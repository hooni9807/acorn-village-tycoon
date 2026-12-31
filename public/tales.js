// 숲 이야기: 출석 도장, 황금 도토리, 특별 손님 도감, 세계수 새싹(다시 시작하는 대신 얻는 영구 효과).
window.Tales = (() => {
  const panel = $('#tales')
  const T = (S.tales ??= { stamps: 0, last: '', golden: 0, buff: null, guests: {}, leaves: 0, cycles: 0, base: [0, 0, 0] })
  const st = Orchard.stats()
  const comma = (n) => Math.floor(n).toLocaleString('ko-KR')
  const el = (parent, tag, cls = '', text) => {
    const e = document.createElement(tag)
    e.className = cls
    if (text != null) e.textContent = text
    parent.append(e)
    return e
  }
  const button = (parent, cls, text, run, ok = true) => {
    const b = el(parent, 'button', cls, text)
    b.disabled = !ok
    b.onclick = run
    return b
  }
  const ink = '#4a2e20'

  // ── 세계수 ──────────────────────────────
  // 잎 하나마다 붙는 효과(%). 점수의 제곱근으로 늘려 오래 키울수록 완만하게 얻는다.
  const leafPower = 2,
    leafKinds = ['nut', 'order', 'visit'],
    leafScore = 400,
    firstLeaves = 3
  const record = () => [st.harvest || 0, S.sold, V.happy]
  // 운영자가 기록을 낮춰도 음수가 되지 않는다.
  const score = () => record().reduce((sum, n, i) => sum + Math.max(0, n - T.base[i]) * [1, 10, 3][i], 0)
  const harvestable = () => Math.floor(Math.sqrt(score() / leafScore))
  const stages = [
    [0, '작은 새싹'],
    [1, '어린 세계수'],
    [10, '푸른 세계수'],
    [30, '꽃피는 세계수'],
    [75, '황금빛 세계수'],
  ]
  const stage = () => stages.findLastIndex(([n]) => T.leaves >= n)
  function reborn() {
    const n = harvestable()
    if (n < firstLeaves) return false
    T.leaves += n
    T.cycles++
    T.base = record()
    T.buff = null
    Object.assign(S, { gold: 120, nuts: 2, cookies: 0, trees: [0, 0, 0, 0, -1, -1], up: [0, 0, 0], oven: 0, batch: 0, auto: false })
    Orchard.data().beds = S.trees.map(() => ({ soil: 3 }))
    Object.assign(V, { lots: [1, 2, 0, 3, 0, 0], staff: [false, false, false], reserve: 2, log: [] })
    // 창고에 남은 도토리는 지난 마을에서 모은 것이므로 함께 비운다.
    Object.assign(S.rest, { nuts: 0, time: 0, at: now() })
    swap = -1
    rebuild()
    save()
    render()
    return n
  }
  const tree = (level) => {
    const crown = [
      '',
      `<circle cx="50" cy="40" r="19" fill="#7fcb52"/><circle cx="43" cy="34" r="8" fill="#b7ec7c" stroke="none"/>`,
      `<circle cx="32" cy="46" r="17" fill="#5cae48"/><circle cx="68" cy="46" r="17" fill="#5cae48"/><circle cx="50" cy="32" r="22" fill="#7fcb52"/><circle cx="42" cy="25" r="8" fill="#b7ec7c" stroke="none"/>`,
      `<circle cx="28" cy="48" r="19" fill="#57a94a"/><circle cx="72" cy="48" r="19" fill="#57a94a"/><circle cx="50" cy="29" r="25" fill="#7fcb52"/><circle cx="40" cy="21" r="9" fill="#b7ec7c" stroke="none"/>` +
        [[24, 42], [45, 38], [62, 24], [74, 50], [36, 56]].map(([x, y]) => `<g stroke-width="1.5"><circle cx="${x}" cy="${y}" r="5.5" fill="#ffb3cf"/><circle cx="${x}" cy="${y}" r="2" fill="#fff2a8" stroke="none"/></g>`).join(''),
      `<circle cx="28" cy="48" r="20" fill="#e3a62c"/><circle cx="72" cy="48" r="20" fill="#e3a62c"/><circle cx="50" cy="28" r="26" fill="#ffd34f"/><circle cx="40" cy="20" r="10" fill="#fff0a3" stroke="none"/>` +
        [[22, 44], [46, 40], [64, 22], [78, 50], [38, 58]].map(([x, y]) => `<path d="M${x} ${y - 7}L${x + 2} ${y - 2}L${x + 7} ${y}L${x + 2} ${y + 2}L${x} ${y + 7}L${x - 2} ${y + 2}L${x - 7} ${y}L${x - 2} ${y - 2}Z" fill="#fffbe0" stroke="#b9781a" stroke-width="1"/>`).join(''),
    ][level]
    const body = level
      ? `<path d="M43 90Q46 72 41 55L48 60L50 48L53 60L60 54Q54 72 58 90Z" fill="#a8663a"/>${crown}<path d="M44 80Q50 76 56 80" fill="none" stroke-width="2"/>`
      : `<path d="M50 88Q51 72 50 60" fill="none" stroke="#4c8a3a" stroke-width="5"/><path d="M50 66Q30 66 28 48Q48 46 50 66Z" fill="#8fd65c"/><path d="M50 62Q70 60 73 41Q52 41 50 62Z" fill="#b2ea77"/>`
    return `<svg viewBox="0 0 100 100" aria-hidden="true" stroke="${ink}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><ellipse cx="50" cy="90" rx="31" ry="7" fill="#7a4b2b"/><ellipse cx="50" cy="87" rx="29" ry="6" fill="#8ac255" stroke="none"/>${body}</svg>`
  }
  const leaf = `<svg viewBox="0 0 40 40" aria-hidden="true" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><path d="M8 33Q3 11 33 6Q36 33 8 33Z" fill="#8fd65c"/><path d="M8 34Q17 22 26 14" fill="none"/></svg>`

  // ── 황금 도토리 ─────────────────────────
  const income = () => (sale().money * 1000) / visitGap()
  const growing = () => S.trees.filter((t) => t > now()).length
  const gifts = [
    { key: 'nut', name: '풍년', more: 200, text: '60초 동안 도토리 수확 3배!' },
    { key: 'visit', name: '손님 물결', more: 100, text: '60초 동안 손님 수입 2배!' },
    { key: 'rain', name: '성장 단비', text: '자라던 나무가 20초 빨라졌어요!', ok: growing },
    { key: 'gold', name: '행운 주머니' },
  ]
  const buff = () => (T.buff && T.buff.end > now() ? T.buff : null)
  const wait = () => 240000 + Math.random() * 180000
  let next = now() + 60000 + Math.random() * 60000,
    gone = 0
  const coin = document.createElement('button')
  coin.id = 'golden'
  coin.hidden = true
  coin.ariaLabel = coin.title = '황금 도토리 잡기'
  coin.innerHTML = `<svg viewBox="0 0 80 80" aria-hidden="true" stroke="#7a4309" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"><path class="rays" d="M40 2L45 17L58 7L56 22L73 20L63 33L78 40L63 47L73 60L56 58L58 73L45 63L40 78L35 63L22 73L24 58L7 60L17 47L2 40L17 33L7 20L24 22L22 7L35 17Z" fill="#fff2a0" stroke="#f2b431" stroke-width="2"/><path d="M22 37Q22 58 40 65Q58 58 58 37Z" fill="#ffc62e"/><path d="M18 38Q18 21 40 21Q62 21 62 38Q40 44 18 38Z" fill="#c67a18"/><path d="M40 21Q39 14 45 12" fill="none"/><path d="M29 45Q30 53 36 57" fill="none" stroke="#fff5bf" stroke-width="4"/><path d="M27 31Q33 27 40 27" fill="none" stroke="#efad48" stroke-width="3"/></svg>`
  coin.onclick = () => catchGold()
  main.append(coin)
  function appear() {
    // 버튼과 겹치지 않는 가운데 영역에서만 나온다.
    coin.style.left = 22 + Math.random() * 50 + '%'
    coin.style.top = 38 + Math.random() * 28 + '%'
    coin.hidden = false
    gone = now() + 15000
  }
  function catchGold(pick = Math.random()) {
    if (coin.hidden) return
    coin.hidden = true
    next = now() + wait()
    T.golden++
    const list = gifts.filter((g) => !g.ok || g.ok())
    const gift = list[Math.min(list.length - 1, Math.floor(pick * list.length))]
    let text = gift.text
    if (gift.more) T.buff = { key: gift.key, end: now() + 60000 }
    else if (gift.key === 'rain') S.trees = S.trees.map((t) => (t > now() ? Math.max(now(), t - 20000) : t))
    else {
      // 쌓아 둔 골드의 일부와 2분 수입 가운데 작은 쪽이라, 골드만 모아 두고 노리는 방법이 통하지 않는다.
      const n = 40 + Math.round(Math.min(S.gold * 0.15, income() * 120))
      S.gold += n
      text = '골드 +' + comma(n)
    }
    say('황금 도토리 · ' + gift.name + '! ' + text)
    return gift.key
  }

  // ── 출석 도장 ───────────────────────────
  // 날짜는 서버 시각으로 정한다. 하루를 빠뜨려도 도장은 사라지지 않고 이어진다.
  const today = () => {
    const d = new Date(Date.now() + (window.villageAccount.offset || 0))
    return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-')
  }
  const canStamp = () => T.last < today()
  const grow = () => 1 + Math.min(4, Math.floor(T.stamps / 7)) * 0.25
  const days = [
    [1, '도토리', 10, (n) => (S.nuts += n)],
    [0, '골드', 80, (n) => (S.gold += n)],
    [2, '쿠키', 4, (n) => (S.cookies += n)],
    [0, '골드', 160, (n) => (S.gold += n)],
    [1, '도토리', 40, (n) => (S.nuts += n)],
    [2, '쿠키', 12, (n) => (S.cookies += n)],
    [-1, '골드와 황금 도토리', 500, (n) => {
      S.gold += n
      next = 0
    }],
  ]
  const prize = (i) => Math.round(days[i][2] * grow())
  function stamp() {
    if (!canStamp()) return false
    const i = T.stamps % 7,
      n = prize(i)
    days[i][3](n)
    T.last = today()
    T.stamps++
    say(T.stamps + '번째 출석! ' + (i === 6 ? '골드 ' + comma(n) + '과 황금 도토리가 곧 나타나요' : days[i][1] + ' +' + n))
    return true
  }

  // ── 특별 손님 ───────────────────────────
  const season = () => Math.floor((day() - 1) / 4) % 4
  const has = (id) => V.lots.includes(id)
  const ranks = [
    ['흔함', 10, 20],
    ['귀함', 4, 60],
    ['전설', 1, 250],
  ]
  // 이름, 등급, 캐릭터, 옷차림, 소개, 만나는 조건, 확인, 세 번 만나면 받는 추억
  const guests = [
    ['우체부 도담', 0, 0, '310', '편지보다 소문을 더 빨리 배달해요', '언제든 들러요', () => true, '빛바랜 우표'],
    ['산책가 하늘', 0, 5, '200', '하루에 마을을 열두 바퀴 돌아요', '맑은 날', () => !rain(), '반질반질한 조약돌'],
    ['우산 장수 포포', 0, 4, '320', '비 오는 날만 기다리는 장사꾼', '비 오는 날', () => rain(), '작은 우산 손잡이'],
    ['꽃집 손님 나비', 0, 1, '501', '꽃향기를 맡으면 노래해요', '꽃밭이 있을 때', () => has(2), '말린 꽃갈피'],
    ['간식 탐정 뭉치', 0, 3, '130', '쿠키 부스러기를 뒤쫓아요', '카페가 있고 쿠키가 있을 때', () => has(3) && S.cookies > 0, '확대경 조각'],
    ['도토리 감정사 알밤', 0, 0, '420', '도토리 나이를 맞힐 수 있어요', '도토리 20개 이상', () => S.nuts >= 20, '감정 도장'],
    ['꿀 애호가 곰지', 0, 2, '210', '꿀단지 앞에서는 말이 없어져요', '벌꿀집이 있을 때', () => has(4), '빈 꿀단지'],
    ['봄나들이 새초롬', 1, 1, '032', '첫 꽃이 필 때만 여행해요', '봄', () => season() === 0, '분홍 꽃잎 병'],
    ['파도타기 서핑이', 1, 5, '330', '여름이면 바다 냄새가 나요', '여름', () => season() === 1, '조개 목걸이'],
    ['단풍 화가 노을', 1, 6, '123', '붉은색만 백 가지를 알아요', '가을', () => season() === 2, '물감 묻은 붓'],
    ['눈사람 친구 설탕', 1, 9, '301', '눈이 녹기 전에 꼭 인사해요', '겨울', () => season() === 3, '녹지 않는 눈송이'],
    ['전망대 별지기', 1, 7, '412', '낮에도 별자리를 찾아요', '전망대가 있을 때', () => has(5), '접이식 망원경'],
    ['항구 선장 바람돌이', 1, 7, '020', '모자를 다섯 번 바다에 빠뜨렸어요', '항해 3번 이상', () => S.harbor.trips.reduce((a, b) => a + b, 0) >= 3, '녹슨 나침반'],
    ['제빵 평론가 버터', 1, 8, '231', '별점이 짜기로 유명해요', '쿠키 10개 이상', () => S.cookies >= 10, '별점 수첩'],
    ['은퇴한 용사 바위', 1, 2, '103', '무릎이 쑤시면 비가 와요', '보스를 한 번 이상 처치', () => S.raid.progress.some((p) => p.wins), '낡은 훈장'],
    ['마을 사진가 찰칵', 1, 3, '222', '예쁜 마을만 찍어요', '마을 매력 60 이상', () => charm() >= 60, '흑백 사진'],
    ['달빛 악사 은하', 2, 3, '423', '달이 뜨면 길이 무대가 돼요', '달빛 모드일 때', () => !!S.harbor.moon, '은빛 하모니카'],
    ['황금 여우 금비', 2, 6, '232', '황금 도토리의 향기를 쫓아왔어요', '황금 도토리 10번 잡기', () => T.golden >= 10, '황금 꼬리털'],
    ['세계수 정령 이슬', 2, 4, '013', '잎이 돋는 소리를 들을 수 있어요', '세계수 잎 1장 이상', () => T.leaves > 0, '이슬 맺힌 씨앗'],
    ['여행하는 임금님 도리', 2, 8, '521', '왕관은 짐 가방 맨 아래에 있어요', '다른 손님 12명을 만난 뒤', () => found() >= 12, '비밀 초대장'],
  ].map(([name, rank, icon, wear, about, hint, ok, gift], id) => ({ id, name, rank, icon, wear, about, hint, ok, gift }))
  const count = (id) => T.guests[id] || 0
  const found = () => guests.filter((g) => count(g.id)).length
  const keepsakes = () => guests.filter((g) => count(g.id) >= 3).length
  const chance = 0.07
  // 손님이 다녀갈 때마다 조건에 맞는 특별 손님 가운데 하나가 가끔 찾아온다.
  function visit(lucky = Math.random(), pick = Math.random()) {
    if (lucky >= chance) return null
    const list = guests.filter((g) => g.ok())
    let point = pick * list.reduce((n, g) => n + ranks[g.rank][1], 0)
    const guest = list.find((g) => (point -= ranks[g.rank][1]) < 0) || list.at(-1)
    const n = (T.guests[guest.id] = count(guest.id) + 1)
    const tip = ranks[guest.rank][2]
    S.gold += tip
    logLine((n === 1 ? '새 특별 손님! ' : '특별 손님 ') + guest.name + ' · +' + tip + '골드' + (n === 3 ? ' · 추억 ‘' + guest.gift + '’' : ''))
    if (n === 1 || n === 3) fresh = true
    return guest
  }

  // 모든 계산식이 쓰는 보너스. 손님 도감은 다섯 명마다 매력, 추억은 하나마다 손님 수입을 올린다.
  function boost(kind) {
    const b = buff()
    return (
      (leafKinds.includes(kind) ? T.leaves * leafPower : 0) +
      (b && b.key === kind ? gifts.find((g) => g.key === kind).more : 0) +
      (kind === 'charm' ? Math.floor(found() / 5) * 2 : 0) +
      (kind === 'visit' ? keepsakes() * 0.5 : 0)
    )
  }

  // ── 화면 ────────────────────────────────
  let tab = 0,
    chosen = 0,
    sure = false,
    fresh = false,
    bloom = 0,
    seen = ''
  const launch = document.createElement('button')
  launch.id = 'to-tales'
  launch.onclick = () => open()
  launch.innerHTML = '<span class="tales-art"></span><span>숲 이야기</span>'
  main.append(launch)
  const caption = launch.lastChild
  const pill = el(main, 'div')
  pill.id = 'buff'
  pill.hidden = true
  function open(where) {
    tab = where ?? (canStamp() ? 0 : fresh ? 1 : tab)
    sure = false
    paint()
    if (!panel.open) panel.showModal()
    panel.scrollTop = 0
  }
  const signature = () =>
    [tab, today(), T.stamps, T.leaves, found(), keepsakes(), sure, chosen, tab === 2 && [harvestable(), Math.floor(score() / 40)], tab === 1 && count(chosen)].join()
  function drawStamps(body) {
    const at = T.stamps % 7,
      open = canStamp()
    // 오늘 일곱 번째를 찍었다면 다 채운 판을 보여 준다.
    const filled = !open && at === 0 && T.stamps ? 7 : at
    const top = el(body, 'div', 'tale-line')
    el(top, 'b', '', '출석 ' + T.stamps + '번')
    el(top, 'small', '', grow() > 1 ? '보상 ' + grow() + '배' : '7번마다 보상이 커져요')
    const grid = el(body, 'ol', 'stamp-card')
    days.forEach(([icon, name], i) => {
      const done = i < filled,
        now = open && i === at
      const cell = el(grid, 'li', (done ? 'done' : now ? 'now' : '') + (i === 6 ? ' grand' : ''))
      el(cell, 'small', '', i + 1 + '일')
      if (icon < 0) cell.insertAdjacentHTML('beforeend', coin.innerHTML)
      else cell.append(Paint.item(icon))
      el(cell, 'b', '', (i === 6 ? '골드 ' : '') + comma(prize(i)))
      cell.ariaLabel = i + 1 + '일 ' + name + ' ' + prize(i) + (done ? ' 받음' : now ? ' 받을 수 있음' : '')
      if (done) el(cell, 'i', 'stamp', '참 잘했어요').ariaHidden = 'true'
    })
    button(body, 'green tale-main', open ? '오늘 도장 찍기' : '내일 또 만나요', () => {
      if (!stamp()) return
      paint()
      const cell = panel.querySelector('.stamp-card .done:nth-child(' + (((T.stamps - 1) % 7) + 1) + ')')
      cell?.classList.add('fresh')
      Paint.reward(cell)
    }, open)
    el(body, 'small', 'sheet-note', '하루를 쉬어도 도장은 그대로 이어져요.')
    const gold = el(body, 'section', 'gold-guide')
    gold.insertAdjacentHTML('beforeend', coin.innerHTML)
    const text = el(gold, 'div')
    el(text, 'b', '', '황금 도토리')
    el(text, 'small', '', '4~7분마다 마을이나 농장에 15초 동안 나타나요. 누르면 수확 3배, 손님 수입 2배, 성장 단비, 골드 가운데 하나를 받아요.')
    el(text, 'span', '', '지금까지 ' + comma(T.golden) + '번 잡았어요')
  }
  const portrait = (g) => {
    const box = document.createElement('span')
    box.className = 'guest-face rank-' + g.rank + (count(g.id) ? '' : ' unknown')
    box.append(Actors.sprite({ icon: g.icon, wear: g.wear }))
    return box
  }
  function drawGuests(body) {
    const top = el(body, 'div', 'tale-line')
    el(top, 'b', '', '만난 손님 ' + found() + ' / ' + guests.length)
    el(top, 'small', '', '매력 +' + Math.floor(found() / 5) * 2 + ' · 추억 ' + keepsakes() + '개')
    const g = guests[chosen],
      n = count(chosen)
    const card = el(body, 'section', 'guest-card rank-' + g.rank)
    card.append(portrait(g))
    const text = el(card, 'div')
    el(text, 'small', 'guest-rank', ranks[g.rank][0])
    el(text, 'b', '', n ? g.name : '아직 못 만난 손님')
    el(text, 'span', '', n ? g.about : '힌트 · ' + g.hint)
    if (n) el(text, 'small', '', n + '번 방문 · ' + (n >= 3 ? '추억 ‘' + g.gift + '’ · 손님 수입 +0.5%' : '세 번 만나면 추억을 남겨요'))
    const grid = el(body, 'div', 'guest-grid')
    for (const one of guests) {
      const b = button(grid, '', null, () => {
        chosen = one.id
        paint()
      })
      b.ariaPressed = String(one.id === chosen)
      b.ariaLabel = count(one.id) ? one.name : '아직 못 만난 손님, 힌트 ' + one.hint
      b.append(portrait(one))
      if (count(one.id) >= 3) el(b, 'i', 'keepsake', '★').ariaHidden = 'true'
    }
    el(body, 'small', 'sheet-note', '마을에 손님이 다녀갈 때 가끔 특별 손님이 와요. 다섯 명을 새로 만날 때마다 마을 매력이 2 올라요.')
  }
  function drawTree(body) {
    const now = stage(),
      n = harvestable(),
      ready = n >= firstLeaves
    const yard = el(body, 'section', 'tree-yard' + (bloom ? ' bloom' : ''))
    yard.insertAdjacentHTML('beforeend', tree(now))
    if (bloom && !Paint.still.matches)
      for (let i = 0; i < 12; i++) {
        const petal = el(yard, 'i')
        petal.innerHTML = leaf
        petal.style.cssText = `left:${(i * 29 + 7) % 96}%;animation-delay:${(i % 6) * 0.16}s`
      }
    const sign = el(yard, 'div', 'tree-sign')
    el(sign, 'b', '', stages[now][1])
    const up = stages[now + 1]
    el(sign, 'small', '', up ? '다음 모습까지 잎 ' + (up[0] - T.leaves) + '장' : '마지막 모습이에요')
    const facts = el(body, 'dl', 'facts')
    for (const [k, v] of [
      ['세계수 잎', comma(T.leaves) + '장'],
      ['영구 효과', '+' + T.leaves * leafPower + '%'],
      ['새로 시작', T.cycles + '번'],
    ]) {
      const box = el(facts, 'div')
      el(box, 'dt', '', k)
      el(box, 'dd', '', v)
    }
    const aim = Math.max(firstLeaves, n + 1),
      goal = aim * aim * leafScore
    const grow = el(body, 'section', 'leaf-box')
    grow.insertAdjacentHTML('beforeend', leaf)
    const text = el(grow, 'div')
    el(text, 'b', '', ready ? '지금 새로 시작하면 잎 +' + n + '장' : '첫 잎 ' + firstLeaves + '장을 모으는 중')
    const bar = el(text, 'progress')
    bar.max = goal
    bar.value = Math.min(goal, score())
    bar.ariaLabel = '다음 잎까지'
    el(text, 'small', '', '마을 점수 ' + comma(score()) + ' / ' + comma(goal))
    el(body, 'small', 'sheet-note', '잎 한 장마다 도토리 수확, 납품 수입, 손님 수입이 영원히 ' + leafPower + '%씩 올라요. 점수는 수확 1개에 1점, 만족한 손님 3점, 납품 10점이에요.')
    const deal = el(body, 'div', 'tree-deal')
    for (const [cls, title, list] of [
      ['keep', '그대로 남아요', '칭호, 업적, 캐릭터, 장비, 보호석과 물약, 항구, 숲 탐험, 카페, 꾸미기, 창고 강화, 방역권, 친구'],
      ['lose', '처음으로 돌아가요', '골드, 도토리, 쿠키, 창고에 쌓인 도토리, 밭, 시설 강화, 마을 건물, 모리·보리·솔'],
    ]) {
      const box = el(deal, 'section', cls)
      el(box, 'b', '', title)
      el(box, 'span', '', list)
    }
    if (sure) {
      const ask = el(body, 'section', 'tree-ask')
      el(ask, 'b', '', '정말 마을을 새로 시작할까요?')
      el(ask, 'small', '', '골드 ' + comma(S.gold) + '과 도토리 ' + comma(S.nuts) + '개가 사라지고 되돌릴 수 없어요.')
      const row = el(ask, 'div')
      button(row, '', '더 키울래요', () => {
        sure = false
        paint()
      })
      button(row, 'danger', '잎 ' + n + '장 받고 시작', () => {
        const got = reborn()
        sure = false
        if (!got) return paint()
        bloom = 1
        say('세계수에 새 잎 ' + got + '장이 돋았어요!')
        paint()
        bloom = 0
        panel.scrollTop = 0
      })
    } else
      button(body, 'green tale-main', ready ? '새로 시작하고 잎 ' + n + '장 받기' : '점수 ' + comma(goal - score()) + '점 더 필요해요', () => {
        sure = true
        paint()
        panel.querySelector('.tree-ask').scrollIntoView({ block: 'nearest' })
      }, ready)
  }
  function paint() {
    const refocus = keepFocus(panel)
    const scroll = panel.scrollTop
    panel.replaceChildren()
    const hero = el(panel, 'div', 'grove-banner tales-banner')
    const heading = el(hero, 'div', 'grove-heading')
    el(heading, 'small', '', ['매일 찾아오는 선물', '마을을 찾은 특별한 이웃', '새로 시작할수록 강해져요'][tab])
    el(heading, 'h2', '', '숲 이야기').id = 'tales-label'
    const art = el(hero, 'span', 'tales-tree')
    art.innerHTML = tree(stage())
    button(hero, 'grove-close', '닫기', () => panel.close())
    const body = el(panel, 'div', 'sheet')
    const nav = el(body, 'div', 'honor-tabs')
    ;['출석', '손님 도감', '세계수'].forEach((name, i) => {
      const b = button(nav, [canStamp(), fresh, harvestable() >= firstLeaves && T.cycles === 0][i] ? 'news' : '', name, () => {
        tab = i
        sure = false
        paint()
        panel.scrollTop = 0
      })
      b.ariaPressed = String(tab === i)
    })
    if (tab === 1) fresh = false
    ;[drawStamps, drawGuests, drawTree][tab](body)
    seen = signature()
    refocus()
    panel.scrollTop = scroll
  }
  let look = ''
  function tick() {
    const b = buff()
    if (T.buff && !b) T.buff = null
    if (!coin.hidden && (now() >= gone || main.classList.contains('crossing'))) {
      coin.hidden = true
      next = now() + wait()
    }
    const quiet = !main.classList.contains('crossing') && !document.hidden && !main.inert && !window.lessonActive && !window.villageAccount.paused && !document.querySelector('dialog[open]')
    if (coin.hidden && now() >= next && quiet) appear()
    const name = b && gifts.find((g) => g.key === b.key).name
    const text = b ? name + ' ' + Math.ceil((b.end - now()) / 1000) + '초' : '숲 이야기'
    const news = canStamp() || fresh
    const state = [stage(), text, news].join()
    if (look !== state) {
      if (launch.dataset.stage !== String(stage())) {
        launch.querySelector('.tales-art').innerHTML = tree(stage())
        launch.dataset.stage = stage()
      }
      caption.textContent = canStamp() ? '오늘 출석 가능' : stages[stage()][1]
      pill.hidden = !b
      if (b) pill.textContent = text
      launch.classList.toggle('news', news)
      launch.ariaLabel = launch.title = '숲 이야기' + (b ? ' · ' + text : canStamp() ? ' · 오늘 출석 가능' : fresh ? ' · 새 손님' : '')
      look = state
    }
    if (panel.open && signature() !== seen) paint()
  }
  // 이전 저장에 남은 효과가 이상한 값이면 버린다.
  if (T.buff && !(T.buff.end - now() <= 60000)) T.buff = null
  tick()
  return {
    tick, boost, visit, stamp, canStamp, catchGold, appear, reborn, harvestable, score, found, keepsakes, guests, open,
    leaves: () => T.leaves,
    effects: () => [
      T.leaves && '세계수 잎 ' + T.leaves + '장 · 수확·납품·손님 +' + T.leaves * leafPower + '%',
      buff() && '황금 도토리 · ' + gifts.find((g) => g.key === buff().key).name,
      found() >= 5 && '손님 도감 · 매력 +' + Math.floor(found() / 5) * 2,
      keepsakes() && '손님의 추억 · 손님 수입 +' + keepsakes() * 0.5 + '%',
    ],
  }
})()
