;(() => {
  const panel = $('#raid'),
    R = (S.raid ??= Raid.fresh()),
    { bosses, gear, stats, status } = Raid
  const gold = (n) => n.toLocaleString('ko-KR') + '골드'
  const node = (tag, cls = '', label) => {
    let el = document.createElement(tag)
    el.className = cls
    if (label != null) el.textContent = label
    return el
  }
  function add(root, tag, cls, label) {
    let el = node(tag, cls, label)
    root.append(el)
    return el
  }
  function btn(root, label, fn, cls = '', ok = true) {
    const b = add(root, 'button', cls, label)
    b.type = 'button'
    b.disabled = !ok
    b.onclick = () => {
      if (!b.disabled && b.isConnected) fn()
    }
    return b
  }
  function picture(key, creature = false) {
    const el = node('span', creature ? 'monster' : 'equipment')
    let cols = creature ? 3 : 4
    el.style.backgroundPosition =
      ((key % cols) * 100) / (cols - 1) +
      '% ' +
      (Math.floor(key / cols) * 100) / (creature ? 1 : 2) +
      '%'
    el.setAttribute('aria-hidden', 'true')
    return el
  }
  Raid.boost = boost
  Raid.badge = (key) => picture(key)
  function emblem(art) {
    const icon = node('span', 'equipment relic-art')
    icon.style.backgroundImage = 'url(art/' + art + '.svg)'
    icon.ariaHidden = 'true'
    return icon
  }
  const itemArt = (i) => (gear[i].special ? emblem(gear[i].art) : picture(i))
  const successLabel = (item) => '강화 성공률 ' + Raid.odds(item).success + '%'
  function equipment(i) {
    return i < 0 ? '미착용' : gear[i].name + ' +' + R.items[i].level
  }
  const launch = btn($('.quests'), '토벌', open, 'raid-launch')
  launch.prepend(picture(0))
  launch.title = '수호단 본부 열기 (B)'
  let area = 0,
    index = Math.max(0, R.progress.findLastIndex((p) => p.wins) + 1) % 5,
    tab = 0,
    forge = 0,
    design = Raid.relics[0],
    protect = false,
    flash = '',
    confirmExit = false,
    body
  let funds = [],
    lastGold
  function cashButton(root, label, fn, price, possible, cls = '') {
    const b = btn(root, label, fn, cls, possible && S.gold >= price)
    if (possible) funds.push({ b, price })
    return b
  }
  function open() {
    if ($('dialog[open]')) return
    if (R.run) index = R.run.i
    else if (R.last) index = R.last.i
    area = 0
    flash = ''
    confirmExit = false
    panel.showModal()
    paint()
  }
  document.addEventListener('keydown', (e) => {
    if (!e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && e.key.toLowerCase() === 'b') open()
  })
  function visit(a) {
    R.last = null
    area = a
    flash = ''
    confirmExit = false
    protect = false
    save()
    paint()
  }
  function commit(msg = '') {
    flash = msg
    beep()
    save()
    render()
    paint(true)
  }
  window.raidTick = () => {
    launch.classList.toggle('ongoing', !!R.run)
    if (!panel.open || S.gold === lastGold) return
    const cash = panel.querySelector('.raid-cash')
    if (cash) cash.textContent = gold(S.gold)
    for (const { b, price } of funds) b.disabled = S.gold < price
    lastGold = S.gold
  }
  addEventListener('dungeon-reward', () => {
    if (panel.open && !R.run) paint(true)
  })
  function paint(keep = false) {
    let y = keep ? panel.scrollTop : 0
    const refocus = keepFocus(panel)
    panel.replaceChildren()
    funds = []
    lastGold = null
    const bar = add(panel, 'div', 'raid-head')
    add(bar, 'h2', '', R.run ? '보스 토벌' : '수호단 본부')
    const wallet = add(bar, 'div', 'raid-wallet')
    wallet.append(Paint.item(0), node('span', 'raid-cash', gold(S.gold)))
    const close = btn(bar, '×', () => panel.close(), 'raid-close')
    close.ariaLabel = R.run ? '전투 저장하고 닫기' : '닫기'
    if (!R.run) {
      const group = add(panel, 'div', 'raid-nav')
      ;['토벌대', '장비점', '강화소', '보급소', '제작소'].forEach((s, i) => {
        const b = btn(group, s, () => visit(i), area === i ? 'chosen' : '')
        b.prepend(i === 4 ? emblem('ember') : picture([11, 5, 9, 8][i]))
        b.ariaPressed = String(area === i)
      })
    }
    body = add(panel, 'div', 'raid-body')
    if (R.run) battle()
    else if (R.last) result()
    else [lobby, shop, smith, supplies, workshop][area]()
    refocus()
    panel.scrollTop = y
  }
  function field(i, both = false) {
    const el = add(body, 'div', 'arena landscape-' + i)
    if (both) {
      const items = add(el, 'div', 'kit')
      items.append(itemArt(R.weapon))
      if (R.armor >= 0) items.append(itemArt(R.armor))
      const hero = add(el, 'div', 'fighter hero')
      hero.append(Actors.sprite())
    }
    const boss = add(el, 'div', 'fighter boss')
    boss.append(picture(i, true))
    if (!R.progress[i].phase && !R.last) boss.classList.add('sealed')
    return el
  }
  function info(parent, label, txt) {
    const line = add(parent, 'div', 'raid-info')
    add(line, 'strong', '', label)
    add(line, 'span', '', txt)
  }
  function meter(root, label, value, max, cls) {
    const box = add(root, 'div', 'life ' + cls)
    const desc = add(box, 'div', 'life-label')
    add(desc, 'span', '', label)
    add(desc, 'span', '', value + ' / ' + max)
    add(add(box, 'div', 'gauge'), 'div', 'fill').style.width = (value / max) * 100 + '%'
  }
  function worn() {
    const s = stats(R)
    const strip = add(body, 'div', 'worn')
    ;[R.weapon, R.armor].forEach((i, sn) => {
      let b = btn(strip, '', () => {
        tab = sn
        visit(1)
      })
      b.append(itemArt(i >= 0 ? i : sn ? 5 : 0))
      const txt = add(b, 'span', '', i >= 0 ? equipment(i) : sn ? '방어구 마련' : '무기 마련')
      add(txt, 'small', '', sn ? '방어 ' + s.defense + ' · 체력 ' + s.max : '공격 ' + s.attack)
    })
  }
  function lobby() {
    const i = index,
      p = R.progress[i],
      b = bosses[i],
      st = status(R, i)
    const el = field(i)
    const name = add(el, 'div', 'boss-title')
    add(name, 'span', '', i + 1 + '단계 · ' + b.place)
    add(name, 'h3', '', b.name)
    add(name, 'span', 'mode', p.wins ? '재도전 ' + p.wins + '회차' : '첫 토벌')
    const stages = add(body, 'div', 'stages')
    R.progress.forEach((v, j) => {
      const unlocked = status(R, j).unlocked
      const button = btn(
        stages,
        '',
        () => {
          index = j
          paint()
        },
        i === j ? 'selected' : '',
      )
      button.ariaLabel = j + 1 + '단계 ' + bosses[j].name
      button.ariaPressed = String(i === j)
      button.append(
        picture(j, true),
        node(
          'small',
          '',
          v.wins ? '승리 ' + v.wins : !unlocked ? '잠김' : v.phase ? '본체' : j + 1 + '단계',
        ),
      )
      if (!unlocked) button.classList.add('locked')
    })
    meter(body, p.phase ? '본체 체력' : '외곽 결계', st.hp, st.max, p.phase ? 'red' : 'blue')
    add(body, 'p', 'strategy', b.tip)
    worn()
    const text = !st.unlocked
      ? '앞 단계 보스를 먼저 쓰러뜨리세요.'
      : !p.phase
        ? '먼저 결계를 깨고 귀환하세요. 본체는 다음 출전부터 상대해요.'
        : '결계가 사라졌어요. 본체를 처치하면 보호석 ' + (i + 1) + '개를 받아요.'
    add(body, 'p', 'raid-guide', text)
    if (R.weapon < 0)
      btn(
        body,
        '장비점에서 첫 무기 마련하기',
        () => {
          tab = 0
          visit(1)
        },
        'major',
      )
    else
      cashButton(
        body,
        !st.unlocked
          ? '아직 잠긴 단계'
          : (p.phase ? '본체 토벌' : '결계 돌파') + '  ·  ' + (st.fee ? gold(st.fee) : '무료'),
        () => {
          if (Raid.start(S, i)) {
            beep()
            save()
            render()
            paint()
          }
        },
        st.fee,
        st.unlocked,
        'major',
      )
    add(body, 'small', 'foot', '출전당 8턴 · 피해 누적 · 한 번에 최대 ⅓ 피해')
    add(body, 'small', 'foot', '본체 처치 시 ' + Raid.lootGuide)
  }
  function notice() {
    if (flash) add(body, 'div', 'raid-note', flash).role = 'status'
  }
  function shop() {
    const category = add(body, 'div', 'filters')
    ;['무기 5종', '방어구 4종'].forEach((k, j) =>
      btn(
        category,
        k,
        () => {
          tab = j
          flash = ''
          paint()
        },
        tab === j ? 'active' : '',
      ),
    )
    notice()
    gear.forEach((g, i) => {
      if (g.weapon === !!tab) return
      const owned = R.items[i],
        equipped = R.weapon === i || R.armor === i
      const card = add(body, 'div', 'gear-card')
      card.append(itemArt(i))
      const col = add(card, 'div', 'gear-text')
      add(col, 'strong', '', owned ? equipment(i) : g.name)
      add(col, 'span', 'attr', (g.weapon ? '공격 ' : '방어 ') + Raid.attr(i, owned?.level || 0))
      add(col, 'small', '', g.skill + ' · ' + g.tip)
      if (owned) add(col, 'small', 'gear-chance', successLabel(owned))
      if (!owned && !g.special)
        add(
          col,
          'small',
          'ingredients',
          Object.entries(g.recipe)
            .map(([k, n]) => trailItems[k] + ' ' + (S.forest.items[k] || 0) + '/' + n)
            .join(' · '),
        )
      const options = add(col, 'div', 'options')
      if (owned) {
        btn(
          options,
          equipped ? '착용 중' : '착용',
          () => {
            if (Raid.equip(R, i)) commit(g.name + ' 착용 완료')
          },
          'green',
          !equipped,
        )
        btn(options, '강화하기', () => {
          forge = i
          visit(2)
        })
      } else if (g.special) {
        btn(
          options,
          '제작소 전용 · 재료 보기',
          () => {
            design = i
            visit(4)
          },
          'green',
        )
      } else {
        const take = (how) => {
          if (Raid.acquire(S, i, how)) commit(g.name + ' 착용 완료!')
        }
        cashButton(options, '구매 ' + gold(g.price), () => take('buy'), g.price, true, 'green')
        const n = Raid.craftCost(i)
        cashButton(
          options,
          '제작 ' + gold(n),
          () => take('craft'),
          n,
          Raid.enough(S.forest.items, g.recipe),
        )
      }
    })
    add(
      body,
      'small',
      'foot',
      '탐험의 채집과 채굴에서 재료를 얻어요. 구매하거나 제작하면 바로 착용해요.',
    )
  }
  function smith() {
    let list = Object.keys(R.items).map(Number)
    if (!list.length) {
      add(body, 'p', '', '장비점에서 무기나 방어구를 먼저 마련하세요.')
      btn(body, '장비점으로', () => visit(1), 'major')
      return
    }
    if (!list.includes(forge)) forge = list[0]
    const select = add(body, 'div', 'gear-picker')
    list.forEach((i) => {
      let b = btn(
        select,
        '',
        () => {
          forge = i
          protect = false
          flash = ''
          paint()
        },
        i === forge ? 'selected' : '',
      )
      b.append(
        itemArt(i),
        node('small', '', '+' + R.items[i].level),
        node('span', 'next-rate', Raid.odds(R.items[i]).success + '%'),
      )
      b.title = equipment(i) + ' · ' + successLabel(R.items[i])
      b.ariaPressed = String(forge === i)
      b.ariaLabel = b.title
    })
    const i = forge,
      item = R.items[i],
      o = Raid.odds(item),
      g = gear[i]
    const card = add(body, 'div', 'anvil')
    card.append(itemArt(i))
    add(card, 'strong', '', equipment(i) + ' → +' + (item.level + 1))
    add(
      card,
      'small',
      '',
      (g.weapon ? '공격 ' : '방어 ') +
        Raid.attr(i, item.level) +
        ' → ' +
        Raid.attr(i, item.level + 1) +
        (g.weapon ? '' : ' · 체력 +8'),
    )
    notice()
    if (!o.drop || !R.shards) protect = false
    const breakdown = [o.success, o.stay + (protect ? o.drop : 0), protect ? 0 : o.drop]
    const rates = add(body, 'div', 'forge-chance')
    add(rates, 'strong', '', successLabel(item))
    add(
      rates,
      'small',
      '',
      item.miss >= 4 ? '확정 강화' : item.miss ? '연속 실패 보정 적용' : '다음 단계',
    )
    const bar = add(body, 'div', 'chance-meter')
    bar.ariaHidden = 'true'
    breakdown.forEach((n) => {
      add(bar, 'i').style.width = n + '%'
    })
    const odds = add(body, 'div', 'odds')
    ;[
      '성공 ' + o.success + '%',
      '유지 ' + breakdown[1] + '%',
      '하락 ' + breakdown[2] + '%',
    ].forEach((t) => add(odds, 'span', '', t))
    const shield = btn(
      body,
      '보호석 사용 ' + (protect ? '켜짐' : '꺼짐') + ' · 보유 ' + R.shards + '개',
      () => {
        protect = !protect
        paint(true)
      },
      protect ? 'ward green' : 'ward',
      o.drop > 0 && R.shards > 0,
    )
    shield.prepend(picture(10))
    shield.ariaPressed = String(protect)
    add(
      body,
      'p',
      'raid-guide',
      item.miss >= 4
        ? '다음 강화는 반드시 성공해요.'
        : '연속 실패 ' + item.miss + '/4 · 네 번 실패하면 다음은 확정 성공!',
    )
    cashButton(
      body,
      '강화 ' + o.success + '%  ·  ' + gold(o.cost),
      () => {
        const outcome = Raid.enhance(S, i, protect)
        if (outcome === null) return
        let msg =
          outcome > 0
            ? '강화 성공!'
            : outcome === 0
              ? '강화 실패 · 단계 유지'
              : '강화 실패 · 1단계 하락'
        if (protect) msg += ' · 보호석 1개 소모'
        protect = false
        commit(msg)
        const center = panel.querySelector('.anvil .equipment')
        center?.scrollIntoView({ block: 'nearest' })
        if (outcome === 1) Paint.reward(center, '+' + item.level)
        else if (!Paint.still.matches)
          center.animate([{ translate: '-5px' }, { translate: '5px' }, { translate: '0' }], {
            duration: 120,
            iterations: 2,
          })
      },
      o.cost,
      true,
      'major',
    )
    add(body, 'small', 'foot', '강화 상한 없음 · +3부터 하락 가능 · 보호석은 시도마다 1개 소모')
  }
  function workshop() {
    const i = design,
      g = gear[i],
      item = R.items[i],
      equipped = R.weapon === i || R.armor === i
    const pattern = add(body, 'div', 'patterns')
    for (const id of Raid.relics) {
      const b = btn(
        pattern,
        '',
        () => {
          design = id
          flash = ''
          paint()
        },
        id === i ? 'active' : '',
      )
      b.ariaPressed = String(id === i)
      b.append(itemArt(id), node('span', '', gear[id].name))
    }
    const hero = add(body, 'div', 'relic-show ' + g.art)
    const display = add(hero, 'div', 'relic-stage')
    display.append(itemArt(i))
    const summary = add(hero, 'div', 'relic-copy')
    add(summary, 'small', '', '제작소 전용  ·  ' + (g.weapon ? '무기' : '방어구'))
    add(summary, 'h3', '', item ? equipment(i) : g.name)
    add(
      summary,
      'span',
      'base-stat',
      (g.weapon ? '공격 ' : '방어 ') +
        Raid.attr(i, item?.level || 0) +
        (g.weapon ? '' : ' · 체력 +' + (20 + 8 * (item?.level || 0))),
    )
    add(summary, 'strong', '', g.skill)
    add(summary, 'small', '', g.tip)
    notice()
    const title = add(body, 'div', 'pattern-title')
    add(title, 'h3', '', item ? '보유 장비' : '필요 소재')
    add(title, 'span', '', item ? successLabel(item) : '제작 성공률 100%')
    const rows = add(body, 'div', 'recipe-supplies')
    for (const [key, n] of Object.entries(g.recipe)) {
      const material = Raid.materials[key]
      const held = Raid.stock(S, key)
      const row = add(rows, 'div', 'supply' + (held >= n ? ' ready' : ''))
      row.append(material ? emblem(key) : Art.icon(key))
      const text = add(row, 'div', '')
      add(text, 'span', '', material ? material.name : trailItems[key])
      add(text, 'small', '', material ? '던전·토벌 · ' + material.chance + '%' : '수정 던전 · 확정')
      add(row, 'span', 'quantity', held + ' / ' + n)
      const progress = add(row, 'div', 'recipe-track')
      add(progress, 'i').style.width = Math.min(100, (held / n) * 100) + '%'
    }
    if (item) {
      const controls = add(body, 'div', 'relic-controls')
      btn(
        controls,
        equipped ? '착용 중' : '착용하기',
        () => {
          if (Raid.equip(R, i)) commit(g.name + ' 착용 완료')
        },
        'green',
        !equipped,
      )
      btn(controls, '강화소로', () => {
        forge = i
        visit(2)
      })
    } else {
      const fee = Raid.craftCost(i)
      const ready = Raid.canCraft(S, i)
      cashButton(
        body,
        '제작하고 착용  ·  ' + gold(fee),
        () => {
          if (!Raid.acquire(S, i, 'craft')) return
          commit(g.name + ' 제작 완료! 바로 착용했어요.')
          Paint.reward(panel.querySelector('.relic-stage .equipment'), '완성')
        },
        fee,
        ready,
        'major make-relic',
      )
      add(
        body,
        'small',
        'craft-help',
        !ready
          ? '수정 던전에서 소재와 달수정을 모으세요.'
          : S.gold < fee
            ? '제작에 필요한 골드가 부족해요.'
            : '제작 시 위 소재와 골드를 사용해요.',
      )
    }
    const supply = add(body, 'div', 'material-stock')
    add(supply, 'span', '', '소재함')
    for (const [key, m] of Object.entries(Raid.materials)) {
      const count = add(supply, 'span', '', m.name + ' ' + Raid.stock(S, key))
      count.prepend(emblem(key))
    }
  }
  function supplies() {
    notice()
    const supplies = [
      [8, '산딸기 물약 × ' + R.potions, '체력 55% 회복 · 한 번 출전할 때 최대 2개', 95, 'potion'],
      [
        10,
        '보호석 × ' + R.shards,
        '강화 단계 하락을 한 번 막아요. 보스 처치로도 얻어요.',
        550,
        'shard',
      ],
    ]
    for (const [id, title, desc, price, k] of supplies) {
      const card = add(body, 'div', 'gear-card')
      card.append(picture(id))
      const col = add(card, 'div', 'gear-text')
      add(col, 'strong', '', title)
      add(col, 'small', '', desc)
      const opts = add(col, 'div', 'options')
      const buy = (method) => {
        if (Raid.supply(S, method)) commit((method === 'shard' ? '보호석' : '물약') + ' 1개 획득')
      }
      cashButton(opts, '구매 ' + gold(price), () => buy(k), price, true, 'green')
      if (k === 'potion') {
        cashButton(
          opts,
          '제작 20골드',
          () => buy('brew'),
          20,
          Raid.enough(S.forest.items, { berry: 2, herb: 1 }),
        )
        add(
          col,
          'small',
          'ingredients',
          '산딸기 ' +
            (S.forest.items.berry || 0) +
            '/2 · 솔잎 ' +
            (S.forest.items.herb || 0) +
            '/1',
        )
      }
    }
    add(body, 'h3', 'summary', '수호단 기록')
    const trophies = add(body, 'div', 'trophies')
    R.progress.forEach((p, i) => {
      const slot = add(trophies, 'div', p.wins ? 'earned' : '')
      slot.append(picture(i, true), node('small', '', p.wins ? p.wins + '승' : '미획득'))
      slot.title = bosses[i].name
    })
    info(body, '트로피 효과', '마을 매력 +' + 3 * R.progress.filter((p) => p.wins).length)
    info(body, '총 출전', R.progress.reduce((a, p) => a + p.trips, 0) + '회')
    info(body, '토벌 성공', R.progress.reduce((a, p) => a + p.wins, 0) + '회')
    info(body, '누적 투자', gold(R.spent))
    add(
      body,
      'p',
      'raid-guide',
      '승리한 보스는 더 강해져 돌아와요. 재도전할 때마다 체력이 50%, 위력이 20%씩 늘어요.',
    )
  }
  function battle() {
    const f = R.run,
      i = f.i,
      st = status(R, i),
      p = R.progress[i],
      s = stats(R),
      b = bosses[i]
    const area = field(i, true)
    const badges = add(area, 'div', 'duel')
    meter(badges, '수호자 ' + Actors.names[Actors.profile().icon], f.hp, s.max, 'greenbar')
    meter(badges, b.name + (p.phase ? '' : ' · 결계'), st.hp, st.max, p.phase ? 'red' : 'blue')
    add(area, 'span', 'round', f.turn + ' / 8턴')
    const plan = Raid.intent(R),
      next = Raid.damage(R, 'attack')
    const warn = add(body, 'div', 'next' + (plan.special || plan.smash ? ' danger' : ''))
    add(warn, 'strong', '', '다음 행동 · ' + plan.name)
    add(warn, 'span', '', '일반 공격 시 피해 ' + next.taken)
    add(
      body,
      'small',
      'raid-tip',
      plan.special
        ? b.tip
        : plan.smash
          ? '강타가 와요. 방어하면 받는 피해가 크게 줄어요.'
          : '방어하면 기력 +2 · 공격하면 +1 · 필살기는 2 소모',
    )
    const mp = add(body, 'div', 'focus')
    add(mp, 'span', '', equipment(R.weapon))
    add(mp, 'span', '', '기력 ' + f.focus + '/4')
    for (let j = 0; j < 4; j++) add(mp, 'em', j < f.focus ? 'on' : '')
    const moves = add(body, 'div', 'moves')
    const actions = [
      ['attack', '공격', R.weapon],
      ['guard', '방어', 7],
      ['skill', gear[R.weapon].skill, R.weapon],
      ['heal', '물약 ' + Math.min(2 - f.used, R.potions), 8],
    ]
    for (const [k, label, id] of actions) {
      const d = Raid.damage(R, k)
      const but = btn(moves, '', () => turn(k), k, d.ok)
      but.append(k === 'attack' || k === 'skill' ? itemArt(id) : picture(id))
      const desc = add(but, 'span', '', label)
      add(
        desc,
        'small',
        '',
        !d.ok && k === 'skill'
          ? '기력 2 필요'
          : (d.heal ? '회복 ' + d.heal : '공격 ' + d.dealt) + ' · 받음 ' + d.taken,
      )
    }
    const log = add(body, 'div', 'turn-log', f.log[0])
    log.role = 'status'
    const end = add(body, 'div', 'leave')
    if (confirmExit) {
      btn(end, '귀환 확정', () => turn('leave'))
      btn(
        end,
        '계속 싸우기',
        () => {
          confirmExit = false
          paint(true)
        },
        'green',
      )
    } else {
      add(end, 'small', '', '닫으면 전투를 저장해요.')
      btn(end, '조기 귀환', () => {
        confirmExit = true
        paint(true)
      })
    }
  }
  function turn(k) {
    const outcome = Raid.act(S, k)
    if (!outcome) return
    Actors.act(k === 'heal' ? 'gather' : k === 'guard' ? 'wave' : 'attack')
    confirmExit = false
    beep()
    save()
    render()
    paint(!!R.run)
    if (R.run && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const scene = body.querySelector('.arena')
      Actors.pose(
        scene.querySelector('.hero .actor'),
        k === 'heal' ? 'gather' : k === 'guard' ? 'wave' : 'attack',
      )
      if (outcome.heal) {
        const heal = add(scene, 'span', 'damage recover', '+' + outcome.heal)
        heal.style.color = '#afffaf'
      }
      for (let [selector, amount, delay] of [
        ['.hero', outcome.taken, 220],
        ['.boss', outcome.dealt, 0],
      ]) {
        const actor = scene.querySelector(selector),
          hero = selector === '.hero'
        actor.animate(
          [{ translate: '0' }, { translate: hero ? '12%' : '-12%' }, { translate: '0' }],
          {
            duration: 240,
            delay: hero ? 0 : 210,
          },
        )
        if (amount > 0) {
          const color = hero
            ? '#ff7836'
            : (['#53e0fc', '#ff7434', '#bdf130', '#cb78ff'][R.weapon] ?? '#ffb247')
          const hit = hero ? 320 : 100
          actor
            .querySelector('.monster,.actor')
            .animate([{ filter: 'brightness(3)' }, { filter: 'brightness(1)' }], {
              duration: 195,
              delay: hit,
            })
          for (let j = 0; j < (k === 'skill' ? 14 : 7); j++) {
            const spark = add(scene, 'span', 'raid-spark')
            const a = j * 2.4,
              d = 27 + (j % 4) * 12
            spark.style.cssText = 'left:' + (hero ? 24 : 73) + '%;top:59%;color:' + color
            spark.animate(
              [
                { transform: 'translate(0,0) scale(1)' },
                {
                  opacity: 0,
                  transform:
                    'translate(' + Math.cos(a) * d + 'px,' + Math.sin(a) * d + 'px) scale(.25)',
                },
              ],
              { duration: 320, delay: hit, fill: 'both', easing: 'ease-out' },
            )
          }
        }
        const t = add(
          scene,
          'span',
          'damage ' + (hero ? 'left' : ''),
          amount ? '−' + amount : '방어',
        )
        t.style.animationDelay = delay + 'ms'
      }
    }
  }
  function result() {
    const { i, result, amount, log } = R.last,
      st = status(R, i),
      p = R.progress[i]
    const won = result === 'win',
      seal = result === 'seal'
    const title = {
      win: '토벌 성공!',
      seal: '결계 돌파!',
      timeout: '8턴 종료',
      down: '구조 완료',
      leave: '마을로 귀환',
    }[result]
    const scene = field(i)
    let card = add(scene, 'div', 'boss-title')
    add(card, 'span', '', bosses[i].name)
    add(card, 'h3', '', title)
    if (won) {
      card.append(picture(11))
      Paint.reward(card.lastChild, '승리')
    }
    if (won && R.last.loot?.length)
      add(body, 'div', 'raid-note', '추가 획득 · ' + R.last.loot.join(' · '))
    if (won && p.wins === 1) add(body, 'div', 'raid-note', '첫 토벌 트로피 획득 · 마을 매력 +3')
    add(
      body,
      'p',
      'strategy',
      won
        ? '보호석 ' +
            amount +
            '개 획득 · ' +
            (i < 4
              ? '다음 단계에 도전할 수 있어요.'
              : '용왕 격파! 다섯 수호자의 시련을 모두 마쳤어요.')
        : seal
          ? '결계가 무너졌어요. 다음 출전에서 본체에 도전하세요.'
          : '피해 기록은 남고 다음 출전 때 체력을 모두 회복해요.',
    )
    if (!won) meter(body, p.phase ? '남은 본체 체력' : '남은 결계', st.hp, st.max, 'blue')
    add(body, 'div', 'turn-log', log[0])
    const next = won && i < 4 ? i + 1 : i
    btn(
      body,
      won && i < 4 ? '다음 보스 보기' : '토벌대로 돌아가기',
      () => {
        index = next
        visit(0)
      },
      'major',
    )
    const details = add(body, 'details', 'raid-record')
    add(details, 'summary', '', '전투 기록')
    log.slice(0, -1).forEach((t) => add(details, 'small', '', t))
  }
  save()
})()
