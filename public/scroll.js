// 주문서 작업대. 장비를 올리고 주문서를 골라 바른다. 확률과 결과는 raid-core.js의 useScroll이 정한다.
window.Scrolls = (() => {
  const R = S.raid,
    { gear, slots, scrolls } = Raid
  const panel = document.createElement('dialog')
  panel.id = 'scroll'
  panel.setAttribute('aria-labelledby', 'scroll-label')
  document.body.append(panel)
  const comma = (n) => n.toLocaleString('ko-KR')
  const el = (parent, tag, cls = '', text) => {
    const e = document.createElement(tag)
    e.className = cls
    if (text != null) e.textContent = text
    parent.append(e)
    return e
  }
  const button = (parent, cls, text, run, ok = true) => {
    const b = el(parent, 'button', cls, text)
    b.type = 'button'
    b.disabled = !ok
    b.onclick = run
    return b
  }
  const words = { a: '공격', d: '방어', v: '체력' }
  const list = (sum, sign = true) => Object.entries(sum).filter(([k, n]) => words[k] && n).map(([k, n]) => words[k] + ' ' + (sign && n > 0 ? '+' : '') + n).join(' · ')
  let now = -1,
    pick = 's100',
    busy = false,
    said = null,
    sure = false,
    log = [],
    seen = -1
  const owned = () => Object.keys(R.items).map(Number).filter((i) => gear[i]).sort((a, b) => worn(b) - worn(a) || a - b)
  const worn = (i) => Raid.worn(R, gear[i].slot) === i
  const held = (k) => R.materials?.[k] || 0
  // 이 장비에 바르면 얻는 것
  function gain(i, k) {
    const s = scrolls[k],
      unit = Raid.scrollUnit(gear[i].slot)
    if (s.gain) return list(Object.fromEntries(Object.entries(unit).map(([key, n]) => [key, n * s.gain])))
    if (k === 'schaos') return Object.entries(unit).map(([key, n]) => words[key] + ' −' + 5 * n + '~+' + 5 * n).join(' · ')
    return { sclean: '잃은 횟수 1회 회복', sinno: '주문서 처음으로', shammer: '바를 횟수 +1', sward: '파괴 한 번 막기' }[k]
  }
  function store() {
    Actors.syncEquipment()
    save()
    render()
    dispatchEvent(new Event('outfit'))
  }
  function buy(k, n) {
    if (!Raid.buy(S, k, n)) return
    said = { kind: 'info', text: scrolls[k].name + ' ' + n + '장을 샀어요' }
    beep()
    store()
    paint()
  }
  async function use() {
    if (busy || now < 0) return
    const s = scrolls[pick]
    // 부서질 수 있는 주문서는 한 번 더 묻는다.
    if (s.boom && !Raid.scrollState(now, R.items[now]).ward && !sure) return (sure = true), paint()
    if (Raid.scrollBlock(S, now, pick) || !held(pick)) return
    busy = true
    sure = false
    const i = now,
      title = gear[i].name
    // 결과를 먼저 저장하고 장면을 보여 주어, 중간에 꺼도 달라지지 않는다.
    const result = Raid.useScroll(S, i, pick)
    store()
    const stage = panel.querySelector('.sc-stage'),
      still = Paint.still.matches
    panel.querySelectorAll('button').forEach((b) => (b.disabled = true))
    if (!still) {
      const paper = el(stage, 'span', 'sc-fly')
      paper.append(GearArt.good(pick))
      stage.classList.add('casting')
      await new Promise((r) => setTimeout(r, 850))
    }
    const kind = result.boom ? 'boom' : result.ok ? 'good' : 'bad'
    const gains = list(result.gains)
    const text = result.boom
      ? '장비가 부서졌어요…'
      : result.ok
        ? '성공! ' + (gains || (pick === 'schaos' ? '능력치가 그대로예요' : gain(i, pick)))
        : result.guarded
          ? '실패했지만 수호 부적이 장비를 지켰어요'
          : '실패 · ' + (s.gain || pick === 'schaos' ? '횟수가 한 번 줄었어요' : '아무 일도 없었어요')
    said = { kind, text }
    log = [{ kind, text: title + ' · ' + s.name + ' · ' + text }, ...log].slice(0, 5)
    beep()
    if (!still && stage.isConnected) {
      stage.classList.remove('casting')
      stage.classList.add('sc-' + kind)
      for (let n = 0; n < 14; n++) {
        const bit = el(stage, 'i', 'sc-bit')
        bit.style.setProperty('--turn', n * (360 / 14) + 'deg')
        bit.style.setProperty('--far', 60 + (n % 4) * 16 + 'px')
      }
      await new Promise((r) => setTimeout(r, 620))
    }
    busy = false
    if (result.boom && !R.items[i]) now = owned()[0] ?? -1
    if (panel.open) paint()
  }
  function paint() {
    const refocus = keepFocus(panel),
      top = panel.querySelector('.sc-body')?.scrollTop || 0,
      slid = panel.querySelector('.sc-gears')?.scrollLeft || 0
    seen = S.gold
    panel.replaceChildren()
    const head = el(panel, 'div', 'sc-head')
    head.append(GearArt.good('s60'))
    const label = el(head, 'div')
    el(label, 'h2', '', '주문서 작업대').id = 'scroll-label'
    el(label, 'small', 'sc-gold', comma(Math.floor(S.gold)) + '골드')
    button(head, 'grove-close', '×', () => !busy && panel.close()).ariaLabel = '주문서 작업대 닫기'
    const body = el(panel, 'div', 'sc-body')
    const all = owned()
    if (!all.length) {
      el(body, 'p', 'sc-empty', '주문서를 바를 장비가 아직 없어요.')
      button(body, 'green', '장비 만들러 가기', () => {
        panel.close()
        window.Armory.show('craft')
      })
      return
    }
    if (!all.includes(now)) now = all[0]
    const rail = el(body, 'div', 'sc-gears')
    for (const i of all) {
      const b = button(rail, i === now ? 'picked' : '', null, () => {
        now = i
        said = null
        sure = false
        paint()
      })
      const c = Raid.scrollState(i, R.items[i])
      b.append(Raid.gearArt(i))
      el(b, 'small', '', c.left + '회')
      b.title = b.ariaLabel = window.Armory.name(i) + ' · ' + c.left + '회 남음' + (worn(i) ? ' · 착용 중' : '')
      b.ariaPressed = String(i === now)
      if (worn(i)) el(b, 'em', '', '착용')
    }
    const item = R.items[now],
      c = Raid.scrollState(now, item),
      s = scrolls[pick]
    const desk = el(body, 'section', 'sc-desk')
    const stage = el(desk, 'div', 'sc-stage')
    el(stage, 'span', 'sc-ring')
    stage.append(Raid.gearArt(now))
    if (c.ward) stage.append(Object.assign(GearArt.good('sward'), { title: '수호 부적이 붙어 있어요' }))
    const info = el(desk, 'div', 'sc-info')
    el(info, 'small', '', slots[gear[now].slot] + (worn(now) ? ' · 착용 중' : ''))
    el(info, 'h3', '', window.Armory.name(now))
    el(info, 'span', 'sc-power', window.Armory.numbers(now).join(' · '))
    el(info, 'span', 'sc-plus', list(c) ? '주문서로 ' + list(c) : '아직 주문서 효과가 없어요')
    const pips = el(info, 'div', 'sc-pips')
    for (let n = 0; n < c.total; n++) el(pips, 'i', n < c.up ? 'up' : n < c.up + c.bad ? 'bad' : '')
    pips.role = 'img'
    pips.ariaLabel = '성공 ' + c.up + '회, 실패 ' + c.bad + '회, 남은 횟수 ' + c.left + '회'
    el(info, 'small', '', '업그레이드 가능 횟수 ' + c.left + ' · 성공 ' + c.up + ' · 실패 ' + c.bad + (c.ham ? ' · 망치 ' + c.ham + '/2' : ''))
    const line = el(body, 'p', 'sc-said' + (said ? ' sc-' + said.kind : ''), said?.text || '바를 주문서를 골라 주세요')
    line.role = 'status'
    const grid = el(body, 'div', 'sc-list')
    for (const k in scrolls) {
      const x = scrolls[k]
      const b = button(grid, (k === pick ? 'picked' : '') + (held(k) ? '' : ' none'), null, () => {
        pick = k
        sure = false
        said = null
        paint()
      })
      b.style.setProperty('--tone', x.color)
      b.append(GearArt.good(k))
      const t = el(b, 'span')
      el(t, 'b', '', x.name)
      el(t, 'small', '', gain(now, k))
      el(b, 'em', '', held(k) + '장')
      b.ariaPressed = String(k === pick)
    }
    const order = el(body, 'section', 'sc-order')
    const why = Raid.scrollBlock(S, now, pick)
    el(order, 'b', '', s.name + ' · 성공 ' + s.rate + '%')
    el(order, 'p', '', s.tip + (s.boom ? (c.ward ? '. 지금은 수호 부적이 지켜 줘요.' : '.') : '.'))
    if (s.boom) {
      const risk = el(order, 'div', 'sc-risk')
      for (const [cls, n] of [['ok', s.rate], ['no', c.ward ? 100 - s.rate : ((100 - s.rate) * (100 - s.boom)) / 100], ['boom', c.ward ? 0 : ((100 - s.rate) * s.boom) / 100]]) if (n) el(risk, 'i', cls, { ok: '성공 ', no: '실패 ', boom: '파괴 ' }[cls] + n + '%').style.flexGrow = n
    }
    const acts = el(order, 'div', 'sc-acts')
    if (!held(pick)) {
      button(acts, 'sc-main', '1장 사기 · ' + comma(Raid.price(pick)) + '골드', () => buy(pick, 1), S.gold >= Raid.price(pick))
      button(acts, '', '10장 · ' + comma(Raid.price(pick, 10)) + '골드', () => buy(pick, 10), S.gold >= Raid.price(pick, 10))
    } else {
      button(acts, 'sc-main' + (sure ? ' danger' : ''), why || (sure ? '부서질 수 있어요 · 바를까요?' : '바르기 · 남은 ' + held(pick) + '장'), use, !why)
      if (sure) button(acts, '', '그만두기', () => ((sure = false), paint()))
      else button(acts, '', '1장 더 사기', () => buy(pick, 1), S.gold >= Raid.price(pick))
    }
    if (log.length) {
      const old = el(body, 'ol', 'sc-log')
      for (const x of log) el(old, 'li', 'sc-' + x.kind, x.text)
    }
    const foot = el(body, 'div', 'sc-acts')
    button(foot, '', '인벤토리', () => {
      const i = now
      panel.close()
      window.Armory.limitHome(i)
    })
    button(foot, '', '강화소', () => {
      const i = now
      panel.close()
      Raid.anvil(i)
    })
    refocus()
    body.scrollTop = top
    rail.scrollLeft = slid
    const on = rail.querySelector('.picked')
    if (on && (on.offsetLeft < rail.scrollLeft || on.offsetLeft + on.offsetWidth > rail.scrollLeft + rail.clientWidth)) rail.scrollLeft = on.offsetLeft - (rail.clientWidth - on.offsetWidth) / 2
  }
  panel.addEventListener('cancel', (e) => busy && e.preventDefault())
  panel.addEventListener('close', () => {
    // 닫자마자 다시 연 창은 비우지 않는다.
    if (panel.open) return
    log = []
    panel.replaceChildren()
  })
  // 골드가 바뀌면 살 수 있는 단추를 고친다.
  setInterval(() => {
    if (panel.open && !busy && S.gold !== seen && !panel.matches(':active')) paint()
  }, 1000)
  function open(i, k) {
    if (i != null && R.items[i]) now = i
    else if (!R.items[now]) now = R.weapon
    if (scrolls[k]) pick = k
    said = null
    sure = false
    if (!panel.open) panel.showModal()
    paint()
  }
  return { open }
})()
