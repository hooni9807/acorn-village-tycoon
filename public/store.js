// 전투 상점. 물약과 강화 도구를 사고, 장비를 마련하고, 세트 효과를 살펴 모자란 재료를 채운다.
// 값과 거래는 raid-core.js의 price와 buy가 정한다.
window.Store = (() => {
  const panel = $('#store'),
    R = S.raid
  const { gear, contents } = Raid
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
  const pages = [
    ['물약', () => GearArt.good('potion')],
    ['강화', () => GearArt.good('stone')],
    ['장비', () => GearArt.good('swords')],
    ['세트', () => GearArt.item(57)],
    ['주문서', () => GearArt.good('s60')],
  ]
  const shelf = {
    potion: { name: '산딸기 물약', tip: '체력 절반을 채워요', note: '모든 전투', art: () => GearArt.good('potion'), have: () => R.potions },
    tonic: { note: '보스전 첫 턴에 좋아요' },
    dew: { note: '독과 화상을 씻어요' },
    stone: { note: '실패해도 1개를 써요' },
    shard: { name: '보호석', tip: '강화에 실패해도 단계가 안 내려가요', note: '+3부터 필요해요', art: () => GearArt.good('shard'), have: () => R.shards },
  }
  for (const k in Raid.goods) shelf[k] = { ...Raid.goods[k], art: () => GearArt.good(k), have: () => R.materials?.[k] || 0, ...shelf[k] }
  for (const k in Raid.scrolls) {
    const s = Raid.scrolls[k]
    shelf[k] = { name: s.name, tip: s.tip, note: '성공 ' + s.rate + '%', art: () => GearArt.good(k), have: () => R.materials?.[k] || 0 }
  }
  const lines = [
    '전투 전에 물약은 넉넉히 챙겼나요?',
    '강화석을 쓰면 성공률이 최대 20%p 올라요.',
    '구매한 장비는 바로 입혀 드려요.',
    '같은 세트를 함께 입으면 힘이 솟아요!',
    '주문서는 장비마다 바를 수 있는 횟수가 있어요.',
  ]
  let page = 0,
    set = 0,
    flash = '',
    funds = [],
    purse,
    seen = -1

  const cash = (parent, cls, text, price, run, ok = true) => {
    const b = button(parent, cls, null, run, ok && S.gold >= price)
    el(b, 'span', '', text)
    const tag = el(b, 'b', 'mk-price', comma(price))
    tag.prepend(GearArt.good('coin'))
    if (ok) funds.push([b, price])
    b.ariaLabel = text + ' · ' + comma(price) + '골드'
    return b
  }
  function commit(msg, mark) {
    Actors.syncEquipment()
    flash = msg
    beep()
    save()
    render()
    paint(true)
    const art = mark && panel.querySelector(`[data-ware="${mark}"] .mk-art`)
    if (art) Paint.reward(art, '구매')
  }
  const purchase = (k, n, name) => {
    if (Raid.buy(S, k, n)) commit(name + ' ' + n + '개를 샀어요', k)
  }

  // ── 물약과 강화 도구 ────────────────────────
  function wares(body, keys) {
    const grid = el(body, 'div', 'mk-wares')
    for (const k of keys) {
      const w = shelf[k]
      const card = el(grid, 'article', 'mk-ware mk-' + k)
      card.dataset.ware = k
      const stand = el(card, 'div', 'mk-art')
      stand.append(w.art())
      el(stand, 'em', '', '보유 ' + comma(w.have()))
      const words = el(card, 'div', 'mk-words')
      el(words, 'h3', '', w.name)
      el(words, 'p', '', w.tip)
      el(words, 'small', '', w.note)
      const row = el(card, 'div', 'mk-buy')
      cash(row, 'green', '1개', Raid.price(k), () => purchase(k, 1, w.name))
      const pack = cash(row, 'mk-pack', '10개', Raid.price(k, 10), () => purchase(k, 10, w.name))
      el(pack, 'i', '', '10% 할인')
    }
  }
  const link = (body, art, title, note, run) => {
    const b = button(body, 'mk-link', null, run)
    b.append(art)
    const t = el(b, 'span')
    el(t, 'b', '', title)
    el(t, 'small', '', note)
    return b
  }
  const leave = (run) => () => {
    panel.close()
    run()
  }
  const rooms = [
    (body) => {
      wares(body, ['potion', 'tonic', 'dew'])
      el(body, 'p', 'mk-note', '물약은 여럿이 싸우면 2병, 혼자 싸우면 4병까지 써요.')
      link(body, GearArt.good('swords'), '보스와 싸우러 가기', '토벌과 원정에서 가방을 열어 써요', leave(() => $('.raid-launch').click()))
    },
    (body) => {
      wares(body, ['stone', 'shard'])
      el(body, 'p', 'mk-note', '강화석은 성공률을, 보호석은 지금 단계를 지켜요. 함께 쓸 수도 있어요.')
      link(body, GearArt.good('anvil'), '강화소로 가기', '무기, 방어구, 장신구를 강화해요', leave(() => Raid.room(2)))
    },
    (body) => {
      const grid = el(body, 'div', 'mk-gears')
      gear.forEach((g, i) => {
        if (g.special) return
        const card = el(grid, 'article', 'mk-gear')
        card.dataset.ware = 'gear' + i
        const stand = el(card, 'div', 'mk-art')
        stand.append(Raid.gearArt(i))
        el(card, 'h3', '', g.name+(R.items[i]?.level?' +'+R.items[i].level:''))
        el(card, 'small','mk-kind',g.weapon?'무기':'방어구')
        el(card, 'p', '', window.Armory.numbers(i, R.items[i]?.level || 0).join(' · '))
        const own = R.items[i],
          on = Raid.worn(R, g.slot) === i
        if (own)
          button(card, on ? '' : 'green', on ? '착용 중' : '착용', () => {
            Raid.equip(R, i)
            commit(g.name + ' 착용!')
            dispatchEvent(new Event('outfit'))
          }, !on)
        else
          cash(card, 'green', '구매', g.price, () => {
            if (!Raid.acquire(S, i, 'buy')) return
            commit(g.name + ', 바로 입었어요!', 'gear' + i)
            dispatchEvent(new Event('outfit'))
          })
      })
      link(body, GearArt.good('vault'), '장비 창고 열기', '입을 장비를 고르고 능력치를 봐요', leave(() => window.Armory.show()))
    },
    sets,
    (body) => {
      link(body, GearArt.good('s60'), '주문서 바르러 가기', '장비를 골라 주문서를 발라요', leave(() => window.Scrolls.open()))
      wares(body, Object.keys(Raid.scrolls))
      el(body, 'p', 'mk-note', '성공해도 실패해도 바를 수 있는 횟수가 한 번 줄어요. 보스를 이기면 주문서가 나오기도 해요.')
    },
  ]

  // ── 세트 효과 ─────────────────────────────
  function sets(body) {
    const count = (k) => contents[k].ids.filter((i) => R.items[i]).length
    const heading = el(body,'div','market-heading')
    el(heading,'b','','장비 세트')
    const jump = el(heading,'select','market-select')
    jump.ariaLabel = '세트 바로 선택'
    contents.forEach((c,k) => {
      const option = el(jump,'option','',c.set+' · '+count(k)+'/'+c.ids.length)
      option.value = k
      option.selected = k === set
      Picker.dress(option, { art: () => (c.part ? GearArt.part(c.part[0]) : GearArt.item(57)), name: c.set, sub: c.name || '', big: count(k) + '/' + c.ids.length })
    })
    jump.onchange = () => { set = Number(jump.value); flash = ''; paint() }
    const rail = el(body, 'div', 'mk-rail')
    contents.forEach((c, k) => {
      const b = button(rail, '', null, () => {
        set = k
        flash = ''
        paint(true)
      })
      b.style.setProperty('--tone', c.colors[0])
      b.append(c.part ? GearArt.part(c.part[0]) : GearArt.item(57))
      el(b, 'span', '', c.set)
      el(b, 'small', '', '보유 '+count(k) + '/' + c.ids.length)
      b.ariaPressed = String(k === set)
      if (Raid.pieces(R, k) >= c.steps[0]) b.classList.add('mk-live')
    })
    const c = contents[set],
      worn = Raid.pieces(R, set)
    const hero = el(body, 'div', 'mk-set')
    hero.style.setProperty('--tone', c.colors[0])
    el(hero, 'h3', '', c.set + ' 세트')
    el(hero, 'small', '', c.name + ' · 지금 ' + worn + '개 착용')
    const row = el(hero, 'div', 'mk-pieces' + (c.ids.length > 4 ? ' many' : ''))
    for (const i of c.ids) {
      const own = !!R.items[i],
        on = Raid.worn(R, gear[i].slot) === i
      const b = button(row, on ? 'on' : own ? 'own' : '', null, leave(() => Raid.room(4, { design: i })))
      b.append(Raid.gearArt(i))
      el(b, 'span', '', gear[i].name)
      el(b, 'small', '', on ? '착용' : own ? '보유' : '없음')
      b.ariaLabel = gear[i].name + (on ? ', 착용 중' : own ? ', 보유' : ', 없음') + ' · 제작소에서 보기'
    }
    el(hero,'b','mk-effects','세트 효과')
    const list = el(hero, 'ul', 'mk-steps')
    c.steps.forEach((n, k) => {
      const li = el(list, 'li', worn >= n ? 'on' : '')
      el(li, 'b', '', n + '개')
      el(li, 'span', '', Object.entries(c.bonus[k]).map(([key, v]) => window.Feats.effect(key, v)).join(' · '))
      el(li, 'small', '', worn >= n ? '발동 중' : n - worn + '개 더')
    })
    // 자리마다 하나씩만 입을 수 있으므로 보유한 것 가운데 빈자리와 다른 세트 자리를 채운다.
    const spare = c.ids.filter((i) => R.items[i] && Raid.worn(R, gear[i].slot) !== i)
    const acts = el(hero, 'div', 'mk-acts')
    button(acts, 'green', spare.length ? '가진 장비 모두 입기 · ' + spare.length : worn ? '가진 장비를 모두 입었어요' : '아직 가진 장비가 없어요', () => {
      spare.forEach((i) => Raid.equip(R, i))
      commit(c.set + ' 세트 ' + Raid.pieces(R, set) + '개 착용!')
      dispatchEvent(new Event('outfit'))
    }, spare.length > 0)
    if (c.part) {
      const [k, name] = c.part
      const pack = el(hero, 'div', 'mk-part')
      pack.dataset.ware = k
      const art = el(pack, 'div', 'mk-art')
      art.append(GearArt.part(k))
      const words = el(pack, 'div', 'mk-words')
      el(words, 'b', '', name)
      el(words, 'small', '', '세트를 만드는 재료 · 보유 ' + comma(Raid.stock(S, k)))
      cash(pack, 'green', '3개', Raid.price(k, 3), () => purchase(k, 3, name))
    } else el(hero, 'p', 'mk-note', '이 세트의 재료는 보스 원정에서만 얻어요.')
  }

  function paint(keep) {
    const refocus = keepFocus(panel)
    const old = panel.querySelector('.mk-body'),
      top = keep && old ? old.scrollTop : 0,
      slid = keep ? panel.querySelector('.mk-rail')?.scrollLeft : null
    panel.replaceChildren()
    funds = []
    const head = el(panel, 'div', 'mk-head')
    const keeper = el(head, 'span', 'mk-keeper')
    keeper.ariaHidden = 'true'
    keeper.append(GearArt.good('merchant'))
    const say = el(head, 'div', 'mk-say')
    el(say, 'h2', '', '전투 상점').id = 'store-label'
    const word = el(say, 'p', '', flash || lines[page])
    word.role = 'status'
    if (flash) word.className = 'mk-said'
    const money = el(head, 'span', 'mk-money')
    money.append(GearArt.good('coin'))
    purse = el(money, 'b', '', short(Math.floor(S.gold), 1e12))
    seen = S.gold
    button(head, 'grove-close', '×', () => panel.close()).ariaLabel = '전투 상점 닫기'
    const nav = el(panel, 'div', 'mk-nav')
    pages.forEach(([name, art], i) => {
      const b = button(nav, '', null, () => {
        page = i
        flash = ''
        paint()
      })
      b.append(art())
      el(b, 'span', '', name)
      b.ariaPressed = String(i === page)
    })
    const body = el(panel, 'div', 'mk-body')
    if(page!==3){
      const heading = el(body,'div','market-heading')
      el(heading,'b','',['전투 물약','강화 재료','기본 장비','','주문서'][page])
      el(heading,'small','',page===2?'구매 시 바로 착용':'10개 묶음은 10% 할인')
    }
    rooms[page](body)
    refocus()
    body.scrollTop = top
    const rail = body.querySelector('.mk-rail')
    if (rail) {
      if (slid != null) rail.scrollLeft = slid
      const on = rail.querySelector('[aria-pressed=true]')
      if (on.offsetLeft < rail.scrollLeft || on.offsetLeft + on.offsetWidth > rail.scrollLeft + rail.clientWidth) rail.scrollLeft = on.offsetLeft - (rail.clientWidth - on.offsetWidth) / 2
    }
  }
  function show(to = page) {
    page = Math.max(0, Math.min(pages.length - 1, to))
    flash = ''
    if (!panel.open) panel.showModal()
    paint()
  }
  // 골드는 계속 늘어나므로 숫자와 살 수 있는 단추를 함께 고친다.
  function tick() {
    if (!panel.open || S.gold === seen) return
    seen = S.gold
    purse.textContent = short(Math.floor(S.gold), 1e12)
    for (const [b, price] of funds) b.disabled = S.gold < price
  }
  return { show, tick }
})()
