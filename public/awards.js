// 칭호 번호는 채널과 저장 파일에서 함께 사용한다. 추가할 때는 기존 번호를 유지한다.
window.Awards = (() => {
  const panel = $('#honors'),
    d = Orchard.data(),
    st = Orchard.stats()
  const made = () => Object.keys(S.raid.items).filter((i) => Raid.gear[i]?.crafted)
  const badges = [
    [1, '새싹 농부', '도토리 수확', 1, () => st.harvest],
    [
      2,
      '씨앗 수집가',
      '세 종자 직접 심기',
      3,
      () => [1, 2, 4].filter((bit) => st.varieties & bit).length,
    ],
    [3, '도토리 부자', '도토리 수확', 100, () => st.harvest],
    [4, '숲의 달인', '피해 없이 재배', 50, () => st.healthy],
    [5, '흙의 친구', '영양제 공급', 3, () => st.feed],
    [6, '잎새 파수꾼', '직접 병충해 예방', 5, () => st.prevent],
    [7, '나무 주치의', '직접 병충해 치료', 5, () => st.treat],
    [8, '방제 반장', '알바·방역권으로 피해 방지', 10, () => (st.jobs || 0) + (st.saved || 0)],
    [9, '단골 상인', '주문 납품', 10, () => S.sold],
    [10, '마을의 별', '만족한 손님', 50, () => V.happy],
    [11, '숲의 기록가', '숲지기 배지 수집', 3, () => S.forest.badges?.length],
    [12, '바다 길잡이', '항해 완료', 5, () => S.harbor.trips.reduce((x, y) => x + y, 0)],
    [13, '별빛 동료', '친구 나무에 물 주기', 1, () => S.teamHarvests],
    [14, '토벌 대장', '협동 토벌 승리', 3, () => S.teamWins],
    [15, '축제의 별', '서로 다른 축제 종목 승리', 5, () => Object.keys(S.fair?.wins || {}).length],
    [16, '숲의 수호자', '보스 다섯 종류 처치', 5, () => S.raid.progress.filter((x) => x.wins).length],
    [17, '재료 사냥꾼', '놀이 재료 종류 모으기', 12, () => Object.keys(S.armory?.found || {}).length],
    [18, '마을 대장장이', '장비 직접 제작', 10, () => made().length],
    [19, '멋쟁이 수집가', '장신구 종류 모으기', 5, () => new Set(made().map((i) => Raid.gear[i].slot).filter((s) => Raid.accessories.includes(s))).size],
    [20, '세트의 달인', '같은 세트 함께 착용', 4, () => Math.max(...Raid.contents.map((_, i) => Raid.pieces(S.raid, i)))],
    [21, '제단의 정복자', '첫 보스 원정 승리', 1, () => S.lair?.wins[0]],
    [22, '물룡 조련사', '두 번째 보스 원정 승리', 1, () => S.lair?.wins[1]],
    [23, '꿈결의 구원자', '마지막 보스 원정 승리', 1, () => S.lair?.wins[5]],
    [24, '별무리 원정대장', '보스 원정 여섯 보스 승리', 6, () => S.lair?.wins.filter(Boolean).length],
  ]
  // 칭호마다 조건을 채우러 가는 곳. badges와 순서가 같다.
  const ways = [
    'farm', 'farm', 'farm', 'farm', 'farm', 'farm', 'farm', 'farm', 'orders', 'town', 'mail', 'port',
    'visit', 'channel', 'channel', 'raid', 'vault', 'vault', 'vault', 'vault', 'lair0', 'lair1', 'lair5', 'lair',
  ]
  // 칭호 효과는 업적보다 훨씬 크지만 대표로 단 하나만 적용된다.
  const powers = [
    { nut: 6 },
    { grow: 8 },
    { nut: 12 },
    { nut: 25 },
    { risk: 25, nut: 5 },
    { risk: 40 },
    { risk: 40, grow: 8 },
    { risk: 60, grow: 12 },
    { order: 20 },
    { visit: 25, charm: 10 },
    { trail: 25 },
    { voyage: 25 },
    { rest: 25 },
    { attack: 20, hp: 10 },
    { market: 20, visit: 10 },
    { attack: 25, hp: 25, guard: 15 },
    { trail: 30, nut: 10 },
    { attack: 15, market: 20 },
    { charm: 20, visit: 20 },
    { hp: 25, guard: 10 },
    { attack: 28 },
    { hp: 40, guard: 12 },
    { guard: 25, hp: 20, rest: 20 },
    { attack: 35, hp: 35, guard: 20 },
  ]
  const effects = (id) => powers[id - 1] || {}
  const effectText = (id) => Object.entries(effects(id)).map(([k, n]) => window.Feats.effect(k, n)).join(' · ')
  const groups = ['재배', '관리', '경영', '모험', '공방', '원정']
  // 콘솔에서 칭호를 받으면 업적 수치와 관계없이 달성한 것으로 본다.
  const count = (b) => (d.given?.includes(b[0]) ? b[3] : Math.min(b[3], b[4]() || 0))
  const earned = (b) => count(b) >= b[3]
  const progress = (id) => {
    const [, name, label, goal] = badges[id - 1]
    return { name, label, goal, n: count(badges[id - 1]) }
  }
  const equipped = () => (d.honor && badges[d.honor - 1] && earned(badges[d.honor - 1]) ? d.honor : 0)
  const publicHonor = () => S.lair?.league?.badge || equipped()
  const title = (id) => badges[id - 1]?.[1] || window.LeagueSeasons?.title(id) || ''
  let known = badges.filter(earned),
    tab = 0,
    feats = false,
    isShop = false,
    choice = 0,
    last = ''
  function add(parent, tag, cls, label) {
    const item = document.createElement(tag)
    item.className = cls
    if (label != null) item.textContent = label
    parent.append(item)
    return item
  }
  function action(parent, cls, label, handler) {
    const b = add(parent, 'button', cls, label)
    b.onclick = handler
    return b
  }
  function drawShop(body) {
    const active = Orchard.active()
    const wallet = add(body, 'div', 'grove-pair')
    add(wallet, 'span', '', Orchard.timeLeft())
    add(wallet, 'span', '', '보유 ' + S.gold.toLocaleString('ko-KR') + '골드')
    const caption = add(body, 'div', 'grove-status')
    add(caption, 'div', '', '모든 밭 · 진딧물과 흰가루병 예방')
    add(
      caption,
      'small',
      '',
      '지금 자라는 나무와 이용 시간 안에 심은 나무를 수확까지 보호해요. 이미 익은 나무는 제외해요.',
    )
    const list = add(body, 'div', 'pass-list')
    Orchard.passes.forEach(([hours, cost], i) => {
      const b = action(list, '', null, () => {
        choice = i
        paint()
      })
      Grove.pixel(b, 5)
      add(b, 'span', '', hours + '시간')
      add(b, 'small', '', won(cost))
      b.setAttribute('aria-pressed', String(choice === i))
      b.disabled = active
    })
    const [hours, cost] = Orchard.passes[choice]
    add(
      body,
      'small',
      'grove-tip',
      '구매 즉시 시작해요. 접속을 끊어도 시간이 흐르고 자동 연장은 없어요. 방역 중에는 알바도 쉬어요.',
    )
    const b = action(
      body,
      'grove-submit green',
      active
        ? '방역 중 · ' + Orchard.timeLeft()
        : S.gold < cost
          ? won(cost - S.gold) + ' 부족'
          : hours + '시간 방역 시작 · ' + won(cost),
      () => {
        if (!Orchard.purchase(choice)) return paint()
        say('농장 전체 방역을 시작했어요')
        paint()
      },
    )
    b.disabled = active || S.gold < cost
    b.id = 'buy-pass'
    action(body, '', '방제 알바 알아보기', () => {
      panel.close()
      $('#to-staff').click()
    })
  }
  function drawTitles(body) {
    const current = equipped(),
      total = known.length
    const top = add(body, 'div', 'honor-top')
    top.append(Actors.sprite())
    const info = add(top, 'div', '')
    add(info, 'small', '', '대표 칭호 · 하나만 적용')
    add(info, 'span', '', title(current) || '칭호를 골라 보세요')
    if (current) add(info, 'small', 'honor-power', effectText(current))
    if (current) action(top, '', '해제', () => wear(0))
    const summary = add(body, 'div', 'grove-pair')
    add(summary, 'span', '', '칭호 ' + total + ' / ' + badges.length)
    const meter = add(summary, 'div', 'honor-meter')
    for (let n = 0; n < badges.length; n++) add(meter, 'i', n < total ? 'filled' : '')
    const nav = add(body, 'div', 'honor-tabs')
    groups.forEach((name, i) => {
      const b = action(nav, '', name, () => {
        tab = i
        paint()
      })
      b.setAttribute('aria-pressed', String(tab === i))
    })
    for (const badge of badges.slice(tab * 4, tab * 4 + 4)) {
      const [id, name, label, goal] = badge
      const n = count(badge)
      const row = add(body, 'div', 'honor-row' + (n === goal ? ' won' : ''))
      const image = [
        () => Paint.item(1),
        () => Grove.pixel(row, 2),
        () => Paint.item(7),
        () => Paint.prop(0),
        () => Grove.pixel(row, 4),
        () => Grove.pixel(row, 5),
        () => Art.icon('herb'),
        () => Paint.friend(4),
        () => Paint.item(5),
        () => Art.icon('heart'),
        () => Paint.item(10),
        () => Art.icon('compass'),
        () => Art.icon('star'),
        () => Paint.friend(2),
        () => Art.icon('gem'),
        () => Paint.friend(3),
        () => GearArt.part('meteor'),
        () => GearArt.item(12),
        () => GearArt.part('crimson'),
        () => GearArt.item(20),
        () => GearArt.part('heart'),
        () => GearArt.part('fang'),
        () => GearArt.part('dream'),
        () => BossArt.sprite(5),
      ][id - 1]()
      row.prepend(image)
      const text = add(row, 'div', 'honor-detail')
      const heading = add(text, 'div', 'honor-name', name)
      const friend = Actors.reward(id)
      if (friend) add(heading, 'span', 'honor-gift', friend + ' 해금')
      add(text, 'span', 'honor-effect', effectText(id))
      add(text, 'small', '', label + '  ' + n + '/' + goal)
      const bar = add(text, 'div', 'honor-track')
      add(bar, 'i', '').style.width = (n * 100) / goal + '%'
      const b = action(
        row,
        id === current ? 'green' : '',
        id === current ? '사용 중' : n === goal ? '달기' : '잠김',
        () => wear(id),
      )
      b.disabled = current === id
      // 아직 얻지 못한 칭호는 조건을 채우러 데려간다.
      if (n < goal) {
        b.textContent = '하러 가기'
        b.ariaLabel = title(id) + ' 조건 채우러 가기'
        b.onclick = () => window.Finder.visit(ways[id - 1])
      }
      b.dataset.title = id
    }
  }
  function wear(id) {
    if (id && !earned(badges[id - 1])) return
    d.honor = id
    say(id ? title(id) + ' 칭호를 달았어요' : '칭호를 해제했어요')
    paint()
    window.dispatchEvent(new Event('village-move'))
  }
  function key() {
    return isShop
      ? [S.gold, choice, Orchard.timeLeft()].join()
      : feats
        ? window.Feats.key()
      : [tab, equipped(), ...badges.map(count)].join()
  }
  function paint() {
    const scroll = panel.scrollTop,
      focus = [...panel.querySelectorAll('button')].indexOf(document.activeElement)
    panel.replaceChildren()
    last = key()
    const banner = add(panel, 'div', 'grove-banner')
    const heading = add(banner, 'div', 'grove-heading')
    add(heading, 'small', '', isShop ? '숲지기 상점' : '마을 명예의 전당')
    add(heading, 'h2', '', isShop ? '농장 방역권' : '업적과 칭호').id = 'honors-label'
    banner.append(Paint.friend(isShop ? 4 : 0))
    action(banner, 'grove-close', '닫기', () => panel.close()).autofocus = true
    const body = add(panel, 'div', 'grove-body')
    if (isShop) drawShop(body)
    else {
      const modes = add(body, 'div', 'honor-modes')
      ;[
        ['칭호', known.length + '/' + badges.length],
        ['업적', window.Feats.size() + '/' + window.Feats.total],
      ].forEach(([name, n], i) => {
        const b = action(modes, '', name, () => {
          feats = !!i
          paint()
          panel.scrollTop = 0
        })
        add(b, 'small', '', n)
        b.setAttribute('aria-pressed', String(feats === !!i))
      })
      if (feats) window.Feats.draw(body, paint)
      else drawTitles(body)
    }
    panel.querySelectorAll('button')[focus]?.focus({ preventScroll: true })
    panel.scrollTop = scroll
  }
  function open(shop = false) {
    isShop = shop
    choice = Orchard.active() ? (d.passId ?? 0) : 0
    feats = false
    if (!isShop && equipped()) tab = Math.floor((equipped() - 1) / 4)
    paint()
    panel.showModal()
    panel.scrollTop = 0
  }
  const profileBtn = $('#my-title')
  profileBtn.onclick = () => {
    $('#profile').close()
    open()
  }
  const shortcut = button(tasks, 10, '업적과 칭호', () => {
    business.close()
    open()
  })
  shortcut.id = 'titles'
  const toast = add(document.body, 'div', 'honor-toast')
  toast.role = 'status'
  // 열린 대화상자보다 위에 보이도록 최상위 레이어를 쓴다.
  toast.popover = 'manual'
  // 칭호와 업적이 한꺼번에 열려도 차례대로 보여 준다.
  const queue = []
  let showing = false
  function announce(text) {
    if (text) queue.push(text)
    if (showing || !queue.length) return
    // 원정 전투의 명령을 가리지 않게 전투가 끝난 뒤에 알린다.
    if ($('#lair .la-field')) return void setTimeout(announce, 1500)
    showing = true
    toast.textContent = queue.shift()
    toast.hidePopover()
    toast.showPopover()
    Perch.place(toast)
    setTimeout(() => {
      toast.hidePopover()
      showing = false
      announce()
    }, 3200)
  }
  function tick() {
    Actors.sync(progress)
    const unlocked = badges.filter(earned)
    if (unlocked.length !== known.length) {
      const fresh = unlocked.filter((b) => !known.includes(b))
      known = unlocked
      if (fresh.length) {
        if (!panel.open) tab = Math.floor((fresh[0][0] - 1) / 4)
        const friends = fresh.map((b) => Actors.reward(b[0])).filter(Boolean)
        announce(
          '새 칭호 · ' +
            fresh[0][1] +
            (fresh.length > 1 ? ' 외 ' + (fresh.length - 1) + '개' : '') +
            '   /   ' +
            (friends.length ? friends.join(', ') + ' 캐릭터 해금' : '경영에서 달기'),
        )
      }
    }
    const done = window.Feats?.check() || []
    if (done.length) {
      const { name, effect } = window.Feats.info(done.at(-1))
      announce('업적 달성 · ' + name + (done.length > 1 ? ' 외 ' + (done.length - 1) + '개' : '') + '   /   ' + effect)
    }
    const text = equipped() ? '대표 칭호 · ' + title(equipped()) : '업적과 칭호'
    if (profileBtn.textContent !== text) profileBtn.textContent = text
    if (panel.open && key() !== last) paint()
  }
  // 콘솔에서 정한 대표 칭호. 아직 열지 못한 칭호는 선물로 연다.
  function give(id) {
    if (id && !earned(badges[id - 1])) d.given = [...(d.given || []), id]
    d.honor = id
    window.dispatchEvent(new Event('outfit'))
  }
  // 운영자가 칭호를 클리어로 부여하거나 부여한 칭호를 거둔다. 기록으로 연 칭호는 거둘 수 없다.
  function grant(id, on) {
    if (!badges[id - 1]) return
    if (on && !earned(badges[id - 1])) d.given = [...(d.given || []), id]
    if (!on) d.given = (d.given || []).filter((x) => x !== id)
    window.dispatchEvent(new Event('outfit'))
  }
  const bits = () => badges.map((b) => (earned(b) ? 1 : 0)).join('')
  tick()
  return { ways, tick, equipped, publicHonor, title, titles: badges.map((b) => b[1]), effects, effectText, grant, bits, give, shop: () => open(true) }
})()
