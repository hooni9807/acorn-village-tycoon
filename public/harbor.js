// 별빛 항구. 비용은 출발할 때만 내고, 귀항한 화물은 수령할 때까지 배에 남는다.
window.Port = (() => {
  const state = (S.harbor ??= {
    cargo: [0, 0, 0],
    trips: [0, 0, 0],
    voyages: [null, null, null],
    ships: 1,
    pets: [null, null, null, null, null, null],
    companion: -1,
    stars: 0,
    games: 0,
    best: [null, null],
    game: null,
    beacon: 0,
    shows: 0,
    spent: 0,
    sponsored: 0,
  })
  const routes = [
    { title: '산호 여울', item: '산호', open: 500, fare: 120, fast: 160, time: 30 },
    { title: '노을 바위섬', item: '호박석', open: 2400, fare: 260, fast: 380, time: 65 },
    { title: '초승달 군도', item: '별조개', open: 6900, fare: 480, fast: 760, time: 105 },
  ]
  // 동행 효과는 forest.js에서 각 활동을 시작하거나 보상을 받을 때 적용한다.
  const animals = [
    ['수달 소라', '낚시 성공 구간 8%p 확대', 'fish', 750],
    ['물범 뭉치', '한 번에 광물 +1개', 'trout', 1500],
    ['고슴도치 솔방', '이끼숲 채집량 +1개', 'berry', 2800],
    ['아기사슴 단비', '텃밭 성장 시간 30% 단축', 'carrot', 4900],
    ['올빼미 보름', '목장 대기 시간 절반', 'corn', 8200],
    ['눈여우 설이', '선물 호감도 +2', 'milk', 12500],
  ]
  const works = [
    ['바람개비 부두', 1000, [3, 0, 0], 2, '앞으로 출항하는 배의 항해 시간 20% 단축'],
    ['해안 쉼터', 4500, [4, 3, 0], 4, '동물에게 먹이를 줄 때 별 1개 추가'],
    ['화물 승강기', 9000, [6, 5, 3], 8, '앞으로 출항하는 배의 화물 +1개'],
    ['등대 전망실', 18000, [8, 8, 6], 12, '마을에 등대 설치 · 카드 완주 시 별 2개 추가'],
    ['오로라 등불', 32000, [12, 10, 10], 18, '불꽃 축제와 마을의 달빛 모드 개방'],
  ]
  const pane = $('#harbor'),
    launch = document.createElement('button')
  launch.id = 'port-launch'
  launch.title = '별빛 항구 열기 (H)'
  launch.append(Paint.portIcon(0), '항구')
  $('nav').append(launch)
  const money = (n) => n.toLocaleString('ko-KR') + '골드'
  const ready = (i) => state.voyages[i] && state.voyages[i].end <= now()
  const busy = () => state.voyages.filter(Boolean).length
  const resident = () => state.pets.filter(Boolean).length
  const cargoText = (need) =>
    need
      .map((n, i) => (n ? routes[i].item + ' ' + state.cargo[i] + '/' + n : ''))
      .filter(Boolean)
      .join(' · ')
  const beacon = Paint.portIcon(4)
  function paint(ctx, w, h) {
    if (state.beacon < 4) return
    const narrow = w / h < 1.2
    const size = Math.round(Math.min(h * 0.17, w * 0.131))
    ctx.drawImage(
      beacon,
      Math.round(w * (narrow ? 0.5 : 0.098) - size / 2),
      Math.round(h * (narrow ? 0.275 : 0.79) - size),
      size,
      size,
    )
  }
  function el(parent, tag, cls = '', label) {
    const node = document.createElement(tag)
    node.className = cls
    if (label != null) node.textContent = label
    parent.append(node)
    return node
  }
  function btn(parent, label, fn, enabled = true, cls = 'green') {
    const b = el(parent, 'button', cls, label)
    b.disabled = !enabled
    b.onclick = () => {
      if (b.isConnected && !b.disabled && pane.open) fn()
    }
    return b
  }
  let tab = 0,
    note = '',
    pack = false,
    last = '',
    root
  function changeTab(i) {
    tab = i
    note = ''
    draw()
    pane.scrollTop = 0
  }
  launch.onclick = () => {
    note = ''
    if (state.voyages.some((v, i) => ready(i))) tab = 0
    draw()
    pane.showModal()
    pane.scrollTop = 0
  }
  document.addEventListener('keydown', (e) => {
    if (
      !e.ctrlKey &&
      !e.altKey &&
      !e.metaKey &&
      !e.repeat &&
      e.key.toLowerCase() === 'h' &&
      !document.querySelector('dialog[open]')
    )
      launch.click()
  })
  function signature() {
    if (tab === 2 && state.game) return 'game'
    return JSON.stringify([tab, S.gold, S.cookies, day(), state.voyages.map((v, i) => !!ready(i))])
  }
  function tick() {
    launch.classList.toggle(
      'alert',
      state.voyages.some((v, i) => ready(i)),
    )
    if (!pane.open) return
    if (last !== signature()) draw()
    else updateTime()
    pane.querySelector('.port-money').textContent = money(S.gold)
  }
  function updateTime() {
    pane.querySelectorAll('[data-ship]').forEach((node) => {
      const trip = state.voyages[node.dataset.ship]
      if (!trip) return
      node.querySelector('progress').value = Math.min(1, (now() - trip.start) / (trip.end - trip.start))
      node.querySelector('span').textContent = Math.max(0, Math.ceil((trip.end - now()) / 1000)) + '초'
    })
  }
  function draw() {
    const scroll = pane.scrollTop
    const active = [...pane.querySelectorAll('button')].indexOf(document.activeElement)
    pane.replaceChildren()
    const bar = el(pane, 'div', 'port-bar')
    const close = btn(bar, '닫기', () => pane.close(), true, 'port-close')
    close.ariaLabel = '항구 닫기'
    el(bar, 'h2', '', '별빛 항구')
    el(bar, 'span', 'port-money', money(S.gold))
    if (tab === 0) el(pane, 'div', 'port-sky')
    const nav = el(pane, 'div', 'port-tabs')
    ;['섬 항해', '보호구역', '오락실', '등대 축제'].forEach((label, i) => {
      const b = btn(nav, label, () => changeTab(i), true, tab === i ? 'current' : '')
      b.ariaPressed = String(tab === i)
      b.prepend(Paint.portIcon([0, 0, 5, 4][i], i === 1))
      if (i === 0 && state.voyages.some((v, j) => ready(j))) b.classList.add('alert')
    })
    root = el(pane, 'div', 'port-page')
    const bag = el(root, 'div', 'port-bag')
    routes.forEach((r, i) => el(bag, 'span', '', r.item + ' ' + state.cargo[i]))
    el(bag, 'span', 'light', '★ ' + state.stars)
    if (note) el(root, 'div', 'port-note', note).role = 'status'
    ;[docks, sanctuary, arcade, lighthouse][tab]()
    last = signature()
    updateTime()
    if (active >= 0) pane.querySelectorAll('button')[active]?.focus({ preventScroll: true })
    pane.scrollTop = scroll
  }
  function finish(message, flash = false) {
    note = message
    save()
    beep()
    draw()
    render()
    if (flash) Paint.reward(pane.querySelector('.port-note'))
  }
  function pay(price) {
    if (S.gold < price) return false
    S.gold -= price
    state.spent += price
    return true
  }
  function docks() {
    const opts = el(root, 'div', 'port-options')
    el(opts, 'strong', '', '사용 중 ' + busy() + ' / ' + state.ships + '척')
    const supplies = btn(
      opts,
      '쿠키 2개 싣기 · 화물 +2',
      () => {
        pack = !pack
        draw()
      },
      true,
      pack ? 'green' : '',
    )
    supplies.ariaPressed = String(pack)
    supplies.prepend(pack ? '✓ ' : '＋ ')
    el(
      root,
      'small',
      'port-help',
      pack
        ? '보유 쿠키 ' + S.cookies + '개 · 출항마다 쿠키 2개를 사용해요.'
        : '첫 개척 비용에 왕복 운임이 포함돼요. 귀항 후 화물을 받으세요.',
    )
    routes.forEach((route, i) => {
      const v = state.voyages[i],
        unlocked = state.trips[i] > 0
      const row = el(root, 'div', 'sea-row')
      row.append(Paint.portIcon(i + 1))
      const info = el(row, 'div', 'sea-info')
      el(info, 'strong', '', route.title)
      const duration = faster(route.time * (state.beacon >= 1 ? 0.8 : 1), 'voyage')
      const qty = 3 + Number(state.beacon >= 3) + (pack ? 2 : 0)
      if (v) {
        el(info, 'small', '', route.item + ' × ' + v.qty + (ready(i) ? ' · 귀항 완료' : ''))
        if (ready(i)) btn(row, '화물 받기', () => collect(i, false), true, 'green unload')
        else {
          const timer = el(info, 'div', 'sail-time')
          timer.dataset.ship = i
          const progress = el(timer, 'progress')
          progress.max = 1
          progress.ariaLabel = route.title + ' 항해 진행률'
          el(timer, 'span')
          btn(
            row,
            '즉시 귀항\n' + money(route.fast),
            () => collect(i, true),
            S.gold >= route.fast,
            'rush',
          )
        }
        return
      }
      const cost = unlocked ? route.fare : route.open
      const locked = i > 0 && !state.trips[i - 1]
      el(info, 'small', '', route.item + ' × ' + qty + ' · ' + duration + '초')
      if (locked) el(info, 'small', 'need', routes[i - 1].title + ' 첫 귀항 필요')
      else if (busy() >= state.ships) el(info, 'small', 'need', '배가 모두 출항했어요')
      else if (pack && S.cookies < 2) window.Finder.chips(info, { title: route.title + ' 항해', verb: '출항하러', want: { cookies: 2 }, back: ['port', 0] })
      btn(
        row,
        (unlocked ? '출항' : '개척') + '\n' + money(cost),
        () => {
          if (
            state.voyages[i] ||
            busy() >= state.ships ||
            locked ||
            (pack && S.cookies < 2) ||
            !pay(cost)
          )
            return draw()
          if (pack) S.cookies -= 2
          const start = now()
          state.voyages[i] = { start, end: start + duration * 1000, qty }
          finish(route.title + ' 출발! 남은 시간 동안 다른 일을 해도 돼요.')
        },
        !locked && busy() < state.ships && S.gold >= cost && (!pack || S.cookies >= 2),
        'green depart',
      )
    })
    const yard = el(root, 'div', 'port-options shipyard')
    el(yard, 'span', '', '누적 귀항 ' + state.trips.reduce((x, y) => x + y, 0) + '회')
    if (state.ships < 3) {
      const price = [0, 3200, 9700][state.ships]
      btn(
        yard,
        '배 한 척 추가 · ' + money(price),
        () => {
          if (state.ships >= 3 || !pay(price)) return
          state.ships++
          finish('이제 서로 다른 섬에 배 ' + state.ships + '척을 보낼 수 있어요!', true)
        },
        S.gold >= price,
        'buy-ship',
      )
    } else el(yard, 'strong', '', '선단 완성 · 3척')
  }
  function collect(i, rush) {
    const v = state.voyages[i]
    if (!v) return
    if (!ready(i) && (!rush || !pay(routes[i].fast))) return draw()
    state.cargo[i] += v.qty
    state.trips[i]++
    state.voyages[i] = null
    window.Armory?.find('port')
    finish(routes[i].item + ' ' + v.qty + '개 도착! 보호구역과 등대 축제에서 사용하세요.', true)
  }
  function sanctuary() {
    el(
      root,
      'p',
      'port-copy',
      '친구 ' + resident() + '/6 · 함께 걷는 친구 한 마리의 능력이 탐험에 적용돼요.',
    )
    const pen = el(root, 'div', 'port-animals')
    animals.forEach(([name, skill, food, cost], i) => {
      const pet = state.pets[i],
        island = Math.floor(i / 2),
        qty = i % 2 ? 6 : 3
      const card = el(pen, 'div', 'animal-card' + (travelsWith(i) ? ' walking' : ''))
      card.append(Paint.portIcon(i, true))
      el(card, 'strong', '', name)
      el(card, 'small', '', skill)
      if (!pet) {
        window.Finder.chips(card, { title: name + ' 초대', verb: '초대하러', want: { ['cargo' + island]: qty }, back: ['port', 1] })
        btn(
          card,
          '초대 ' + money(cost),
          () => {
            if (state.pets[i] || state.cargo[island] < qty || !pay(cost)) return
            state.cargo[island] -= qty
            state.pets[i] = { love: 0, fed: 0 }
            state.companion = i
            animateTown()
            finish(name + ' 합류! ' + skill, true)
          },
          S.gold >= cost && state.cargo[island] >= qty,
          'green adopt',
        )
      } else {
        const stock = S.forest.items[food] || 0
        const fed = pet.fed === day()
        el(card, 'small', 'love', '♥ ' + pet.love + (stock || fed ? ' · ' + window.trailItems[food] + ' ' + stock + '개' : ''))
        if (!stock && !fed) window.Finder.chips(card, { title: name + '의 먹이', verb: '먹이 주러', want: { [food]: 1 }, back: ['port', 1] })
        btn(
          card,
          fed ? '오늘 돌봄 완료' : '먹이 1개 주기',
          () => {
            if (pet.fed === day() || !S.forest.items[food]) return
            S.forest.items[food]--
            pet.fed = day()
            pet.love++
            const stars = 1 + Number(state.beacon >= 2) + (pet.love % 3 === 0 ? 2 : 0)
            state.stars += stars
            finish(name + ' 돌봄 완료 · 별 +' + stars, true)
          },
          !fed && stock > 0,
          'green feed',
        )
        btn(
          card,
          travelsWith(i) ? '동행 중 · 쉬기' : '함께 걷기',
          () => {
            state.companion = travelsWith(i) ? -1 : i
            animateTown()
            finish(travelsWith(i) ? name + ' 동행 · ' + skill : '보호구역에서 쉬고 있어요.')
          },
          true,
          'travel',
        )
      }
    })
    el(
      root,
      'small',
      'port-help',
      '탐험 배낭의 먹이를 하루 한 번 주세요. 세 번째 돌봄마다 별 2개를 더 받아요.',
    )
  }
  const modes = [
    { pairs: 6, limit: 13, cost: 120 },
    { pairs: 8, limit: 16, cost: 360 },
  ]
  const faces = animals.map((a) => a[0]).concat(['돛단배', '등대'])
  function arcade() {
    const g = state.game
    if (!g) {
      const welcome = el(root, 'div', 'game-intro')
      welcome.append(Paint.portIcon(5))
      el(welcome, 'h3', '', '파도 짝 맞추기')
      el(
        welcome,
        'p',
        '',
        '카드를 두 장씩 뒤집어 같은 그림을 찾아보세요. 시간 제한 없이 이어서 할 수 있어요.',
      )
      if (!state.games) el(welcome, 'strong', 'need', '첫 판은 무료예요!')
      modes.forEach(({ pairs, limit, cost }, i) => {
        const fee = state.games ? cost : 0
        const box = el(root, 'div', 'sea-row')
        box.append(Paint.portIcon(i ? 3 : 1))
        const info = el(box, 'div', 'sea-info')
        el(info, 'strong', '', (i ? '깊은 바다' : '잔잔한 바다') + ' · ' + pairs + '쌍')
        el(
          info,
          'small',
          '',
          limit + '번 도전 · 최고 ' + (state.best[i] ? state.best[i] + '번 만에 완성' : '기록 없음'),
        )
        btn(
          box,
          fee ? money(fee) : '무료 입장',
          () => {
            if (state.game || !pay(fee)) return
            const cards = Array.from({ length: pairs * 2 }, (_, j) => j % pairs)
            for (let k = cards.length - 1; k > 0; k--) {
              const other = Math.floor(Math.random() * (k + 1))
              ;[cards[k], cards[other]] = [cards[other], cards[k]]
            }
            state.game = { mode: i, cards, matched: [], open: [], turns: 0, until: 0 }
            state.games++
            finish('')
          },
          S.gold >= fee,
          'green play-cards',
        )
      })
      el(
        root,
        'small',
        'port-help',
        '두 쌍마다 별 1개를 받아요. 모두 찾으면 쉬운 판은 별 2개, 어려운 판은 별 6개를 더 받아요.',
      )
      return
    }
    const { pairs, limit } = modes[g.mode]
    const score = el(root, 'div', 'port-options play-score')
    el(score, 'strong', '', '짝 ' + g.matched.length + ' / ' + pairs)
    el(score, 'span', '', '남은 시도 ' + (limit - g.turns) + '번')
    const grid = el(root, 'div', 'port-deck')
    g.cards.forEach((id, i) => {
      const found = g.matched.includes(id)
      const visible = found || g.open.includes(i)
      const b = btn(
        grid,
        '',
        () => flip(i),
        true,
        visible ? (found ? 'found' : 'flipped') : 'back',
      )
      // disabled를 쓰면 뒤집은 카드에서 키보드 초점이 사라진다.
      b.ariaDisabled = String(visible || !!g.until)
      b.ariaLabel = i + 1 + '번 카드 · ' + (visible ? faces[id] : '뒤집기')
      if (visible) b.append(id < 6 ? Paint.portIcon(id, true) : Paint.portIcon(id === 6 ? 0 : 4))
      else b.append(Paint.item(1))
    })
    el(root, 'small', 'port-help', '화면을 닫아도 진행 중인 판이 저장돼요.')
  }
  function flip(index) {
    const g = state.game
    if (!g || g.until || g.matched.includes(g.cards[index]) || g.open.includes(index)) return
    g.open.push(index)
    if (g.open.length === 2) {
      g.turns++
      const [a, b] = g.open
      if (g.cards[a] === g.cards[b]) {
        g.matched.push(g.cards[a])
        g.open = []
      }
      const mode = modes[g.mode]
      if (g.open.length || g.turns >= mode.limit || g.matched.length === mode.pairs) {
        g.until = now() + 780
        setTimeout(settle, 800)
      }
    }
    finish('')
  }
  function settle() {
    const g = state.game
    if (!g?.until || now() < g.until) return
    g.open = []
    g.until = 0
    const mode = modes[g.mode],
      won = g.matched.length === mode.pairs
    if (won || g.turns >= mode.limit) {
      const stars =
        Math.floor(g.matched.length / 2) + (won ? (g.mode ? 6 : 2) + (state.beacon >= 4 ? 2 : 0) : 0)
      if (won) state.best[g.mode] = Math.min(state.best[g.mode] ?? Infinity, g.turns)
      state.stars += stars
      state.game = null
      note = (won ? '전부 찾았어요! ' : g.matched.length + '쌍 발견! ') + '별 +' + stars
    }
    save()
    if (pane.open && tab === 2) {
      draw()
      if (won) Paint.reward(pane.querySelector('.port-note'))
    }
  }
  function lighthouse() {
    const top = el(root, 'section', 'light-hero')
    top.append(Paint.portIcon(4))
    const desc = el(top, 'div')
    el(desc, 'strong', '', '별빛 등대 ' + state.beacon + ' / 5단계')
    el(desc, 'small', '', '항구 누적 지출 ' + money(state.spent))
    const progress = el(desc, 'progress')
    progress.max = works.length
    progress.value = state.beacon
    progress.ariaLabel = '등대 건설 진행도'
    works.forEach(([label, cost, need, stars, effect], i) => {
      const active = state.beacon === i,
        done = state.beacon > i
      const row = el(root, 'div', 'sea-row' + (active ? ' next-work' : ''))
      const info = el(row, 'div', 'sea-info')
      el(info, 'strong', '', (done ? '✓ ' : i + 1 + '. ') + label)
      el(info, 'small', '', effect)
      if (active) {
        el(info, 'small', 'need', cargoText(need) + ' · 별 ' + state.stars + '/' + stars)
        const enough = () =>
          state.beacon === i && state.stars >= stars && need.every((v, k) => state.cargo[k] >= v)
        btn(
          row,
          '건설\n' + money(cost),
          () => {
            if (!enough() || !pay(cost)) return
            need.forEach((n, k) => (state.cargo[k] -= n))
            state.stars -= stars
            state.beacon++
            animateTown()
            finish(label + ' 완공! ' + effect, true)
          },
          enough() && S.gold >= cost,
          'green build-light',
        )
      } else el(row, 'small', '', done ? '완료' : money(cost))
    })
    if (state.beacon < works.length) {
      el(
        root,
        'small',
        'port-help',
        '섬에서 화물을, 동물 돌봄과 오락실에서 별을 모아요. 등대는 한 단계씩 지을 수 있어요.',
      )
      return
    }
    const festival = el(root, 'section', 'festival')
    el(festival, 'strong', '', '별밤 축제 · 개최 ' + state.shows + '회')
    el(
      festival,
      'small',
      '',
      '후원 총액 ' + money(state.sponsored) + ' · 축제마다 마을 이웃 모두의 호감도가 올라요.',
    )
    const controls = el(festival, 'div', 'sponsor')
    ;[1200, 6000, 25000].forEach((cost, i) => {
      const bond = [1, 6, 30][i]
      btn(
        controls,
        ['꽃비', '은하수', '오로라'][i] + '  ♥ +' + bond + '\n' + money(cost),
        () => {
          if (state.beacon < 5 || !pay(cost)) return
          state.shows++
          state.sponsored += cost
          S.forest.bond = S.forest.bond.map((x) => x + bond)
          pane.close()
          if (!view) moveTo(true)
          say('별밤 축제 ' + state.shows + '회 · 모든 이웃 호감도 +' + bond)
          fireworks(i)
        },
        S.gold >= cost,
        'show',
      )
    })
    btn(
      festival,
      state.moon ? '낮 풍경으로' : '달빛 모드 켜기',
      () => {
        state.moon = !state.moon
        main.classList.toggle('moon', state.moon)
        finish(state.moon ? '달빛 아래 마을을 둘러보세요.' : '햇살이 돌아왔어요.')
      },
      true,
      'night-mode',
    )
  }
  // 불꽃 연출은 한 번에 하나만 실행한다. 모션 감소 설정에서는 보상만 적용한다.
  let showId = 0
  async function fireworks(tier) {
    if (Paint.still.matches) return
    const token = ++showId
    const img = new Image()
    img.src = 'art/firework-burst.png'
    try {
      await img.decode()
    } catch {
      return
    }
    if (token !== showId) return
    const cv = el(main, 'canvas', 'night-show')
    cv.ariaHidden = 'true'
    const w = (cv.width = Math.min(innerWidth, 1440))
    const h = (cv.height = Math.round((innerHeight * w) / innerWidth))
    const ctx = cv.getContext('2d')
    const num = [4, 8, 14][tier]
    const start = performance.now()
    function frame(time) {
      const elapsed = time - start
      const left = 3600 + (num - 1) * 570 - elapsed
      if (token !== showId || left < 0) {
        cv.remove()
        return
      }
      ctx.clearRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'source-over'
      ctx.fillStyle = 'rgba(27,17,63,' + Math.max(0, Math.min(0.54, elapsed / 1000, left / 1000)) + ')'
      ctx.fillRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'lighter'
      for (let j = 0; j < num; j++) {
        const index = Math.floor((elapsed - j * 570) * 0.03)
        if (index < 0 || index >= 109) continue
        const size = Math.min(w * 0.7, h * (0.55 + (j % 3) * 0.12))
        const x = w * (0.22 + ((j * 7 + 3) % 11) * 0.055),
          y = h * (0.2 + (j % 4) * 0.09)
        ctx.filter = 'hue-rotate(' + ((tier * 98 + j * 77) % 360) + 'deg)'
        ctx.drawImage(
          img,
          (index % 11) * 240,
          Math.floor(index / 11) * 248,
          240,
          248,
          x - size / 2,
          y - size * 0.4,
          size,
          (size * 248) / 240,
        )
      }
      ctx.filter = 'none'
      requestAnimationFrame(frame)
    }
    requestAnimationFrame(frame)
  }
  main.classList.toggle('moon', !!state.moon)
  save()
  return {
    tick: () => {
      settle()
      tick()
    },
    paint,
    show(i) {
      if (pane.open) return
      launch.click()
      changeTab(i)
    },
    perk: () => animals[state.companion]?.slice(0, 2),
  }
})()
animateTown()
window.Port.tick()
