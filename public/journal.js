// 세 칸의 도전은 보상을 받을 때만 교체된다. 누적 수량은 도전 시작 시점부터 센다.
window.Journal = (() => {
  const panel = $('#journal')
  const F = S.forest
  const A = (S.album ??= {
    jobs: [0, 1, 2].map((id) => ({ id, value: 0 })),
    claimed: 0,
    deposits: [{}, {}, {}],
    decor: [false, false, false],
  })
  const quests = [
    // 열쇠, 목표, 수량, 보상, 아이콘, 이동할 화면
    ['harvest', '도토리 수확', 4, 20, 1, 'farm'],
    ['gather', '이끼숲에서 채집', 2, 25, 4, 3],
    ['orders', '마을 주문 납품', 1, 25, 5, 'orders'],
    ['bake', '쿠키 완성', 2, 35, 2, 'oven'],
    ['fish', '물고기 낚기', 2, 35, 9, 1],
    ['talk', '이웃과 대화', 3, 20, 14, 7],
    ['plant', '나무 직접 심기', 3, 20, 4, 'farm'],
    ['mine', '광물 채굴', 3, 35, 8, 2],
    ['happy', '만족한 손님 맞이', 2, 35, 13, 'town'],
    ['water', '나무에 물 주기', 5, 15, 3, 'farm'],
    ['crop', '텃밭 수확', 2, 30, 7, 4],
    ['gift', '이웃에게 선물', 1, 30, 14, 7],
    ['orders', '마을 주문 납품', 2, 40, 5, 'orders'],
    ['ranch', '목장 생산품 받기', 1, 45, 12, 5],
    ['cook', '공방에서 요리', 1, 55, 6, 6],
  ]
  const projects = [
    { name: '꽃길 화단', need: { nuts: 4, wood: 3, berry: 2 }, perk: '나무 한 그루당 도토리 +1개' },
    { name: '장터 이정표', need: { cookies: 2, wood: 5, ore: 3 }, perk: '주문서 납품마다 +10골드' },
    { name: '별빛 가로등', need: { gem: 2, gold: 3, corn: 2 }, perk: '마을 매력 +8' },
  ]
  const goods = [
    ['berry', 3, 36],
    ['ore', 4, 44],
    ['milk', 2, 82],
    ['wood', 6, 55],
    ['corn', 3, 72],
    ['gem', 1, 78],
    ['egg', 4, 100],
    ['gold', 2, 96],
  ]
  function offer(row) {
    const today = day()
    const [k, n, price] = goods[(today - 1) % goods.length]
    const sold = A.tradeDay === today
    row(
      '이동 상점 · ' + window.trailItems[k] + ' ' + n + '개',
      '하루 한 묶음 · 내일 새 상품',
      sold ? '오늘 품절' : price + '골드',
      !sold && S.gold >= price,
      () => {
        if (today !== day() || A.tradeDay === today || S.gold < price) return render()
        S.gold -= price
        A.tradeDay = today
        addItem(k, n)
        say(window.trailItems[k] + ' ' + n + '개를 배낭에 담았어요!')
        Paint.reward(book.querySelector('h2'))
      },
    )
  }
  function addItem(k, n) {
    F.items[k] = (F.items[k] || 0) + n
    F.found[k] = true
  }
  const balloon = document.createElement('button')
  balloon.append(Paint.prop(3))
  balloon.id = 'balloon'
  balloon.title = balloon.ariaLabel = '오늘의 선물 풍선 받기'
  balloon.onclick = () => {
    if (A.giftDay === day()) return
    A.giftDay = day()
    const k = ['berry', 'wood', 'herb', 'carrot'][(day() - 1) % 4]
    addItem(k, 2)
    S.gold += 10
    Paint.reward(balloon)
    say('풍선 선물! ' + window.trailItems[k] + ' 2개와 10골드')
  }
  main.append(balloon)
  const goals = button($('aside'), 14, '도전', () => open(0))
  goals.id = 'to-goals'
  const album = button($('.quests'), 15, '꾸미기', () => open(1))
  album.id = 'to-album'
  const source = ['nuts', 'cookies', 'wood', 'berry', 'ore', 'gem', 'gold', 'corn']
  const names = { ...window.trailItems, nuts: '도토리', cookies: '쿠키' }
  const stock = (k) => (k === 'nuts' || k === 'cookies' ? S : F.items)
  const owned = (k) => stock(k)[k] || 0
  const ready = (job) => job.value >= quests[job.id][2]
  const due = (i, k) => projects[i].need[k] - (A.deposits[i][k] || 0)
  const built = (i) => Object.keys(projects[i].need).every((k) => due(i, k) === 0)
  let current = -1,
    lastState = '',
    note = ''
  function track(key, n = 1) {
    for (const job of A.jobs) {
      const [type, , goal] = quests[job.id]
      if (type === key) job.value = Math.min(goal, job.value + n)
    }
  }
  function go(where) {
    panel.close()
    if (where === 'farm' || where === 'town') {
      moveTo(where === 'town')
    } else if (where === 'orders' || where === 'oven') openPage(where === 'orders' ? 0 : 1)
    else window.openTrail(where)
  }
  function show(where) {
    current = where
    note = ''
    draw()
    panel.scrollTop = 0
  }
  function open(where) {
    show(where)
    if (!panel.open) panel.showModal()
  }
  function finish(msg) {
    note = msg
    beep()
    save()
    render()
    draw()
    Paint.reward(panel.querySelector('.status'))
  }
  function claim(slot, job) {
    if (job !== A.jobs[slot] || !ready(job)) return
    const bonus = ++A.claimed % 5 === 0 ? 80 : 0
    const reward = quests[job.id][3] + bonus
    S.gold += reward
    A.jobs[slot] = { id: (job.id + 3) % quests.length, value: 0 }
    finish((bonus ? '도전 5개 달성! 보너스 포함 ' : '도전 완료! ') + '+' + reward + '골드')
  }
  function donate(i, k) {
    if (A.decor[i]) return
    const n = Math.min(due(i, k), owned(k))
    if (n <= 0) return
    stock(k)[k] -= n
    A.deposits[i][k] = (A.deposits[i][k] || 0) + n
    if (!built(i)) return finish(names[k] + ' ' + n + '개를 기부했어요.')
    A.decor[i] = true
    rebuild()
    finish(projects[i].name + ' 완성! ' + projects[i].perk)
  }
  function element(parent, tag, cls, txt) {
    const el = document.createElement(tag)
    if (cls) el.className = cls
    if (txt != null) el.textContent = txt
    parent.append(el)
    return el
  }
  function action(parent, label, fn, cls = '') {
    const b = element(parent, 'button', cls, label)
    b.onclick = fn
    return b
  }
  function draw() {
    const scroll = panel.scrollTop
    const focus = [...panel.querySelectorAll('button')].indexOf(document.activeElement)
    panel.replaceChildren()
    const top = element(panel, 'div', 'journal-head')
    top.append(Paint.item(10))
    element(top, 'h2', '', '숲지기 수첩')
    action(top, '닫기', () => panel.close())
    const tabs = element(panel, 'div', 'switches')
    ;['마을 도전', '마을 꾸미기'].forEach((name, i) => {
      const b = action(tabs, name, () => show(i), current === i ? 'selected' : '')
      b.ariaPressed = String(current === i)
      if (i) window.Way?.guard(b, 'album')
    })
    if (note) element(panel, 'div', 'status', note).role = 'status'
    if (!current) {
      const section = element(panel, 'div', 'pages')
      const heading = element(section, 'div', 'headline')
      heading.append(Paint.item(15))
      const intro = element(heading, 'div')
      element(intro, 'div', '', '도전 ' + (A.claimed % 5) + ' / 5')
      element(intro, 'small', '', '다섯 번 달성할 때마다 +80골드')
      A.jobs.forEach((job, index) => {
        const [, title, n, prize, id, destination] = quests[job.id]
        const box = element(section, 'div', 'challenge')
        box.append(Paint.item(id))
        const content = element(box, 'div')
        element(content, 'div', '', title)
        element(content, 'small', '', job.value + ' / ' + n + '　·　' + prize + '골드')
        const bar = element(content, 'progress')
        bar.max = n
        bar.value = job.value
        bar.ariaLabel = title
        if (ready(job)) action(box, '보상 받기', () => claim(index, job), 'green claim')
        else action(box, '이동', () => go(destination))
      })
      element(section, 'small', 'help', '시간 제한은 없어요. 보상을 받으면 새 도전이 열려요.')
      action(section, '오늘의 부탁과 배지 보기', () => go(10), 'mail')
    } else {
      const section = element(panel, 'div', 'pages')
      element(
        section,
        'small',
        'help',
        '재료를 누르면 필요한 만큼 기부해요. 기부한 재료는 돌려받을 수 없어요.',
      )
      projects.forEach(({ name, need, perk }, i) => {
        const box = element(section, 'section', 'project')
        const head = element(box, 'div', 'headline')
        head.append(Paint.prop(i))
        const desc = element(head, 'div')
        element(desc, 'div', '', name)
        element(desc, 'small', '', perk)
        if (A.decor[i]) {
          element(head, 'strong', '', '설치 완료')
          return
        }
        const grid = element(box, 'div', 'materials')
        for (const [k, n] of Object.entries(need)) {
          const rest = due(i, k),
            amount = Math.min(rest, owned(k))
          const b = action(
            grid,
            '',
            () => (amount ? donate(i, k) : window.Finder.fetch(k, { title: name, verb: '기부하러', want: Object.fromEntries(Object.keys(need).map((x) => [x, due(i, x)]).filter(([, left]) => left)), back: ['decor'] })),
            amount ? 'green' : '',
          )
          b.disabled = !rest
          b.append(k === 'nuts' || k === 'cookies' ? Paint.item(k === 'nuts' ? 1 : 2) : Art.icon(k))
          element(b, 'span', '', names[k] + ' ' + (n - rest) + '/' + n)
          element(b, 'small', '', !rest ? '완료' : amount ? amount + '개 기부' : '구하러 가기')
        }
      })
    }
    if (focus >= 0) panel.querySelectorAll('button')[focus]?.focus({ preventScroll: true })
    panel.scrollTop = scroll
    lastState = signature()
  }
  function signature() {
    return current ? source.map(owned).join('/') + A.decor.join() : JSON.stringify(A.jobs)
  }
  function tick() {
    balloon.hidden = A.giftDay === day() || swap >= 0
    goals.classList.toggle('alert', A.jobs.some(ready))
    album.classList.toggle(
      'alert',
      projects.some(
        ({ need }, i) => !A.decor[i] && Object.keys(need).every((k) => owned(k) >= due(i, k)),
      ),
    )
    if (panel.open && lastState !== signature()) draw()
  }
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.altKey || e.metaKey || e.repeat || document.querySelector('dialog[open]')) return
    const key = e.key.toLowerCase()
    if (key === 'escape' && swap >= 0) {
      swap = -1
      rebuild()
      render()
    }
    if (key === 'q') goals.click()
    if (key === 'd') album.click()
    if (key === 'm') $('#to-map').click()
    if (/^[1-6]$/.test(key)) document.querySelectorAll('footer button')[Number(key) - 1].click()
  })
  for (const modal of [book, panel, business, $('#wardrobe'), $('#profile'), $('#honors'), $('#orchard'), $('#status'), $('#friends'), $('#rest'), $('#tales'), $('#realm')]) {
    modal.addEventListener('click', (e) => {
      if (e.target !== modal) return
      const { left, top, right, bottom } = modal.getBoundingClientRect()
      if (e.clientX < left || e.clientX > right || e.clientY < top || e.clientY > bottom) modal.close()
    })
  }
  tick()
  save()
  // 오늘 이동 상인이 파는 재료. 이미 샀으면 비어 있다.
  const today = () => (A.tradeDay === day() ? '' : goods[(day() - 1) % goods.length][0])
  return { track, tick, offer, today }
})()
