// 칭호 번호는 채널과 저장 파일에서 함께 사용한다. 추가할 때는 기존 번호를 유지한다.
window.Awards = (() => {
  const panel = $('#honors'),
    d = Orchard.data(),
    st = Orchard.stats()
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
    [13, '별빛 동료', '별나무 함께 수확', 1, () => S.teamHarvests],
    [14, '토벌 대장', '협동 토벌 승리', 3, () => S.teamWins],
    [15, '축제의 별', '서로 다른 축제 종목 승리', 5, () => Object.keys(S.fair?.wins || {}).length],
    [16, '숲의 수호자', '보스 다섯 종류 처치', 5, () => S.raid.progress.filter((x) => x.wins).length],
  ]
  const groups = ['재배', '관리', '경영', '모험']
  // 콘솔에서 칭호를 받으면 업적 수치와 관계없이 달성한 것으로 본다.
  const count = (b) => (d.given?.includes(b[0]) ? b[3] : Math.min(b[3], b[4]() || 0))
  const earned = (b) => count(b) >= b[3]
  const progress = (id) => {
    const [, name, label, goal] = badges[id - 1]
    return { name, label, goal, n: count(badges[id - 1]) }
  }
  const equipped = () => (d.honor && badges[d.honor - 1] && earned(badges[d.honor - 1]) ? d.honor : 0)
  const title = (id) => badges[id - 1]?.[1] || ''
  let known = badges.filter(earned),
    tab = 0,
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
      openPage(7)
    })
  }
  function drawTitles(body) {
    const current = equipped(),
      total = known.length
    const top = add(body, 'div', 'honor-top')
    top.append(Actors.sprite())
    const info = add(top, 'div', '')
    add(info, 'small', '', '대표 칭호 · 채널에 표시')
    add(info, 'span', '', title(current) || '칭호를 골라 보세요')
    if (current) action(top, '', '해제', () => wear(0))
    const summary = add(body, 'div', 'grove-pair')
    add(summary, 'span', '', '업적 ' + total + ' / ' + badges.length)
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
      ][id - 1]()
      row.prepend(image)
      const text = add(row, 'div', 'honor-detail')
      const heading = add(text, 'div', 'honor-name', name)
      const friend = Actors.reward(id)
      if (friend) add(heading, 'span', 'honor-gift', friend + ' 해금')
      add(text, 'small', '', label + '  ' + n + '/' + goal)
      const bar = add(text, 'div', 'honor-track')
      add(bar, 'i', '').style.width = (n * 100) / goal + '%'
      const b = action(
        row,
        id === current ? 'green' : '',
        id === current ? '사용 중' : n === goal ? '달기' : '잠김',
        () => wear(id),
      )
      b.disabled = n < goal || current === id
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
    else drawTitles(body)
    panel.querySelectorAll('button')[focus]?.focus({ preventScroll: true })
    panel.scrollTop = scroll
  }
  function open(shop = false) {
    isShop = shop
    choice = Orchard.active() ? (d.passId ?? 0) : 0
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
  let timeout
  function tick() {
    Actors.sync(progress)
    const unlocked = badges.filter(earned)
    if (unlocked.length !== known.length) {
      const fresh = unlocked.filter((b) => !known.includes(b))
      known = unlocked
      if (fresh.length) {
        if (!panel.open) tab = Math.floor((fresh[0][0] - 1) / 4)
        const friends = fresh.map((b) => Actors.reward(b[0])).filter(Boolean)
        toast.textContent =
          '새 칭호 · ' +
          fresh.map((b) => b[1]).join(', ') +
          '   /   ' +
          (friends.length ? friends.join(', ') + ' 캐릭터 해금' : '경영에서 달기')
        toast.hidePopover()
        toast.showPopover()
        clearTimeout(timeout)
        timeout = setTimeout(() => toast.hidePopover(), 3500)
      }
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
  tick()
  return { tick, equipped, title, titles: badges.map((b) => b[1]), give, shop: () => open(true) }
})()
