;(() => {
  const panel = $('#raid'),
    R = (S.raid ??= Raid.fresh()),
    { bosses, gear, stats, status } = Raid
  // 전투는 Lair가 맡는다. 예전 방식으로 싸우던 기록은 정리한다.
  for(const item of Object.values(R.items)){
    if(item?.level>Raid.maxLevel){
      item.priorLevel=item.level
      item.level=Raid.maxLevel
    }
  }
  // 같은 장비를 여러 점 담는 가방
  R.bag = (Array.isArray(R.bag) ? R.bag : []).filter((c) => c && gear[c.g])
  delete R.run
  delete R.last
  for (const p of R.progress) {
    delete p.phase
    delete p.lost
  }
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
    if (creature && key < bosses.length) {
      el.style.background = 'center / contain no-repeat url(art/expedition/boss-' + (6 + key) + '.webp)'
      el.style.imageRendering = 'auto'
      el.ariaHidden = 'true'
      return el
    }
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
  const itemArt = (i, level = R.items[i]?.level, grade = R.items[i]?.grade, stars, myth) => GearLight.icon(GearArt.item(i,grade,stars,myth), i, level)
  Raid.art = picture
  Raid.gearArt = itemArt
  const successLabel = (item) => item.level>=Raid.maxLevel ? '최대 강화 +99' : '강화 성공률 ' + Raid.odds(item).success + '%'
  function equipment(i) {
    return i < 0 ? '미착용' : [Raid.title(R.items[i]),gear[i].name,'+'+R.items[i].level,Raid.limitLevel(R.items[i])&&!Raid.stars(R.items[i])?'돌파 '+Raid.limitLevel(R.items[i]):''].filter(Boolean).join(' ')
  }
  const launch = btn($('.quests'), '토벌', open, 'raid-launch')
  launch.prepend(itemArt(0))
  launch.title = '수호단 본부 열기 (B)'
  let area = 0,
    index = Math.max(0, R.progress.findLastIndex((p) => p.wins) + 1) % 5,
    tab = 0,
    forge = 0,
    design = Raid.relics[0],
    protect = false,
    boostOn = false, // 강화석을 함께 쓸지
    flash = '',
    body
  let funds = [],
    lastGold
  function cashButton(root, label, fn, price, possible, cls = '') {
    const b = btn(root, label, fn, cls, possible && S.gold >= price)
    if (possible) funds.push({ b, price })
    return b
  }
  // 전투에서 돌아올 때는 보던 보스와 방을 연다.
  Raid.camp = (i, room = 0) => {
    index = i
    open(null, room)
  }
  // 길찾기에서 보던 장비로 돌아온다.
  Raid.anvil = (i) => {
    forge = i
    open(null, 2)
  }
  Raid.room = (room, { design: d = design, tab: t = tab } = {}) => {
    design = d
    tab = t
    open(null, room)
  }
  function open(_, room = 0) {
    if ($('dialog[open]')) return
    area = room
    flash = ''
    panel.showModal()
    paint()
  }
  document.addEventListener('keydown', (e) => {
    if (!e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && e.key.toLowerCase() === 'b' && !$('dialog[open]')) launch.click()
  })
  function visit(a) {
    area = a
    flash = ''
    protect = false
    save()
    paint()
  }
  function commit(msg = '') {
    Actors.syncEquipment()
    flash = msg
    beep()
    save()
    render()
    paint(true)
  }
  window.raidTick = () => {
    launch.classList.toggle('ongoing', !!window.Lair?.mine())
    if (!panel.open || S.gold === lastGold) return
    const cash = panel.querySelector('.raid-cash')
    if (cash) cash.textContent = gold(S.gold)
    for (const { b, price } of funds) b.disabled = S.gold < price
    for(const b of panel.querySelectorAll('[data-limit-gear]'))b.disabled=!Raid.limitPlan(S,Number(b.dataset.limitGear))?.ready
    lastGold = S.gold
  }
  addEventListener('dungeon-reward', () => {
    if (panel.open) paint(true)
  })
  function paint(keep = false) {
    let y = keep ? panel.scrollTop : 0
    const refocus = keepFocus(panel)
    panel.replaceChildren()
    funds = []
    panel.dataset.room = area
    lastGold = null
    const bar = add(panel, 'div', 'raid-head')
    const heading = add(bar, 'h2', '', ['수호단 본부','장비점','장비 강화','보급소','제작소'][area])
    if (area) heading.prepend(GearArt.good(['swords','market','anvil','potion','vault'][area]))
    const wallet = add(bar, 'div', 'raid-wallet')
    wallet.append(GearArt.good("coin"), node('span', 'raid-cash', gold(S.gold)))
    const close = btn(bar, '×', () => panel.close(), 'raid-close')
    close.ariaLabel = '닫기'
    const group = add(panel, 'div', 'raid-nav')
    ;['토벌대', '장비점', '강화소', '보급소', '제작소'].forEach((s, i) => {
      const b = btn(group, s, () => visit(i), area === i ? 'chosen' : '')
      b.prepend(GearArt.good(['swords','market','anvil','potion','vault'][i]))
      b.ariaPressed = String(area === i)
    })
    body = add(panel, 'div', 'raid-body')
    ;[lobby, shop, smith, supplies, workshop][area]()
    refocus()
    panel.scrollTop = y
  }
  function field(i) {
    const el = add(body, 'div', 'arena landscape-' + i)
    const boss = add(el, 'div', 'fighter boss')
    boss.append(picture(i, true))
    return el
  }
  function info(parent, label, txt) {
    const line = add(parent, 'div', 'raid-info')
    add(line, 'strong', '', label)
    add(line, 'span', '', txt)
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
          v.wins ? '승리 ' + v.wins : !unlocked ? '잠김' : j + 1 + '단계',
        ),
      )
      if (!unlocked) button.classList.add('locked')
    })
    const facts = add(body, 'div', 'boss-facts')
    info(facts, '체력', String(st.max))
    info(facts, '위력', String(st.power))
    info(facts, '특기', b.skill)
    add(body, 'p', 'strategy', b.tip)
    worn()
    const text = !st.unlocked
      ? '앞 단계 보스를 먼저 쓰러뜨리세요.'
      : '한 번 떠나면 쓰러뜨릴 때까지 싸워요. 이기면 보호석 ' + (i + 1) + '개를 받아요.'
    add(body, 'p', 'raid-guide', text)
    const going = window.Lair.mine()
    if (going)
      btn(
        body,
        (window.Lair.bosses[going.boss]?.short || '보스') + ' 전투로 돌아가기',
        () => {
          panel.close()
          window.Lair.resume()
        },
        'major',
      )
    else if (R.weapon < 0)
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
          : '혼자 토벌하기' + '  ·  ' + (st.fee ? gold(st.fee) : '무료'),
        () => {
          panel.close()
          if (!window.Lair.duel(i)) Raid.camp(i)
        },
        st.fee,
        st.unlocked,
        'major',
      )
    add(body, 'small', 'foot', '번갈아 움직이는 턴제 전투 · 물약은 네 병까지')
    add(body, 'small', 'foot', '이기면 ' + Raid.lootGuide)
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
      if (g.weapon === !!tab || g.crafted) return
      const owned = R.items[i],
        equipped = R.weapon === i || R.armor === i
      const card = add(body, 'div', 'gear-card')
      card.append(itemArt(i))
      const col = add(card, 'div', 'gear-text')
      add(col, 'strong', '', owned ? equipment(i) : g.name)
      add(col, 'span', 'attr', (g.weapon ? '공격 ' : '방어 ') + Raid.attr(i, owned?.level || 0,owned))
      add(col, 'small', '', g.skill + ' · ' + g.tip)
      if (owned) add(col, 'small', 'gear-chance', successLabel(owned))
      if (!owned && !g.special)
        window.Finder.chips(col, { title: g.name, verb: '제작하러', want: g.recipe, back: ['gear', i], gear: i })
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
        btn(options,'한계돌파',()=>{panel.close();window.Armory.limitHome(i)})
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
    btn(body, '제작소에서 놀이 장비 만들기 · ' + Raid.contents.flatMap((c) => c.ids).length + '종', () => visit(4), 'to-vault')
    add(
      body,
      'small',
      'foot',
      '탐험의 채집과 채굴에서 재료를 얻어요. 구매하거나 제작하면 바로 착용해요.',
    )
  }
  // 강화할 장비의 갈래. 장신구도 무기와 방어구처럼 강화한다.
  const racks = [
    ['전체', () => true],
    ['무기', (g) => g.weapon],
    ['방어구', (g) => g.slot === 'armor' || g.slot === 'helm'],
    ['장신구', (g) => Raid.accessories.includes(g.slot)],
  ]
  let rack = 0,
    shelfLeft = 0
  const wearing = (i) => Raid.worn(R, gear[i].slot) === i
  function smith() {
    // 입은 장비를 앞에 놓고, 가진 장비는 모두 강화한다.
    const owned = Object.keys(R.items).map(Number).filter(i=>gear[i] && Raid.forgeable(i)).sort((a,b)=>wearing(b)-wearing(a)||a-b)
    if (!owned.length) {
      add(body, 'p', '', '장비를 마련하면 이곳에서 강화할 수 있어요.')
      btn(body,'장비 만들러 가기',()=>{panel.close();window.Armory.show('craft')},'major')
      btn(body, '장비점으로', () => visit(1), 'major')
      return
    }
    if (!owned.includes(forge)) forge = owned[0]
    if (!racks[rack][1](gear[forge])) rack = 0
    const list = owned.filter((i) => racks[rack][1](gear[i]))
    const choose = (i) => {
      forge = i
      protect = false
      flash = ''
      paint(true)
    }
    const tools = add(body,'div','market-heading')
    add(tools,'b','','가진 장비 · '+owned.length+'개')
    const jump = add(tools,'select','market-select')
    jump.ariaLabel = '장비 바로 선택'
    list.forEach(i=>{
      const opt = add(jump,'option','',equipment(i)+(wearing(i)?' · 착용':''))
      opt.value=i
      opt.selected=i===forge
      const item=R.items[i], tier=window.Armory.ranks[window.Armory.rank(i,item)], n=Raid.limitLevel(item)
      Picker.dress(opt,{art:()=>itemArt(i),name:gear[i].name,group:Raid.slots[gear[i].slot],big:'+'+(item.level||0),
        tags:[...(wearing(i)?[['착용','착용']]:[]),[tier,tier],...(n?[['★'+n,'']]:[])],sub:window.Armory.numbers(i).join(' · ')})
    })
    jump.onchange=()=>choose(Number(jump.value))
    const nav = add(body, 'div', 'forge-racks')
    racks.forEach(([name, test], k) => {
      const ids = owned.filter((i) => test(gear[i]))
      const b = btn(nav, name, () => {
        rack = k
        shelfLeft = 0
        choose(ids.includes(forge) ? forge : ids[0])
      }, rack === k ? 'active' : '', ids.length > 0)
      add(b, 'small', '', String(ids.length))
      b.ariaPressed = String(rack === k)
    })
    const select = add(body, 'div', 'gear-picker')
    list.forEach((i) => {
      const b = btn(select, '', () => choose(i), i === forge ? 'selected' : '')
      b.append(itemArt(i), node('small', '', '+' + R.items[i].level), node('span', 'next-rate', R.items[i].level>=Raid.maxLevel?'MAX':Raid.odds(R.items[i]).success + '%'))
      if (wearing(i)) b.append(node('i', 'in-use', '착용'))
      b.title = equipment(i) + ' · ' + successLabel(R.items[i])
      b.ariaPressed = String(forge === i)
      b.ariaLabel = b.title
    })
    select.scrollLeft = shelfLeft
    const active = select.querySelector('.selected')
    if (active && (active.offsetLeft < select.scrollLeft || active.offsetLeft + active.offsetWidth > select.scrollLeft + select.clientWidth)) {
      select.scrollLeft = active.offsetLeft - (select.clientWidth-active.offsetWidth)/2
    }
    select.onscroll = () => (shelfLeft = select.scrollLeft)
    const i = forge,
      item = R.items[i],
      stones = R.materials?.stone || 0,
      dull = Raid.odds(item).success >= 100
    if (!stones || dull) boostOn = false
    const o = Raid.odds(item, boostOn)
    const card = add(body, 'div', 'anvil')
    const display = add(card,'div','forge-display')
    display.append(itemArt(i))
    const caption = add(card,'div','forge-caption')
    add(caption,'small','',Raid.title(item)+' '+Raid.slots[gear[i].slot]+(wearing(i)?' · 착용 중':''))
    add(caption, 'strong', '', gear[i].name)
    const climb = add(caption, 'div', 'climb')
    const current = add(climb, 'span', '', '+' + item.level)
    if(o.maxed){
      add(climb,'b','','MAX')
      add(card,'div','growth',window.Armory.numbers(i).join(' · '))
      add(body,'p','raid-guide forge-said','+99 최대 강화 달성 · 더 이상 골드나 강화석이 소모되지 않아요.')
      window.Armory.limitPanel(body,i,commit)
      return
    }
    const nextLight = add(climb, 'b', '', '+' + (item.level + 1))
    if (item.level) current.style.setProperty('--shine', GearLight.tone(item.level)[0])
    nextLight.style.setProperty('--shine', GearLight.tone(item.level+1)[0])
    // 다음 단계에서 달라지는 능력치를 나란히 보여 준다.
    const change = add(card, 'dl', 'growth')
    const after = window.Armory.numbers(i, item.level + 1)
    window.Armory.numbers(i, item.level).forEach((text, k) => {
      const cut = text.lastIndexOf(' ')
      const line = add(change, 'div')
      add(line, 'dt', '', text.slice(0, cut))
      const value = add(line, 'dd', '', text.slice(cut + 1))
      add(value, 'b', '', after[k].slice(cut + 1))
    })
    if (!o.drop || !R.shards) protect = false
    const breakdown = [o.success, o.stay + (protect ? o.drop : 0), protect ? 0 : o.drop]
    const chance = add(body,'section','forge-panel')
    const rates = add(chance, 'div', 'forge-chance')
    add(rates, 'strong', '', '강화 성공률 ' + o.success + '%')
    add(
      rates,
      'small',
      '',
      item.miss >= 4 ? '확정 강화' : boostOn ? '강화석 +'+(o.success-Raid.odds(item).success)+'%p' : item.miss ? '연속 실패 보정 적용' : '다음 단계',
    )
    const bar = add(chance, 'div', 'chance-meter')
    bar.ariaHidden = 'true'
    breakdown.forEach((n) => {
      add(bar, 'i').style.width = n + '%'
    })
    const odds = add(chance, 'div', 'odds')
    ;[
      '성공 ' + o.success + '%',
      '유지 ' + breakdown[1] + '%',
      '하락 ' + breakdown[2] + '%',
    ].forEach((t) => add(odds, 'span', '', t))
    const {three,five}=Raid.great
    add(chance,'small','asc-odds','성공 시  +1 '+(100-three-five)+'%   ·   대성공 +3 '+three+'%   ·   초대성공 +5 '+five+'% · 최대 +99')
    const aidLabel = add(body,'div','market-heading')
    add(aidLabel,'b','','강화 보조')
    add(aidLabel,'small','','사용 시 1개씩 소모')
    const aids = add(body, 'div', 'forge-aids')
    const spark = btn(aids, '', () => {
      boostOn = !boostOn
      paint(true)
    }, boostOn ? 'ward green' : 'ward', stones > 0 && !dull)
    spark.append(GearArt.good('stone'))
    const stoneText=add(spark,'div','aid-copy')
    add(stoneText,'b','','강화석 · '+stones)
    add(stoneText,'small','',dull?'이미 성공률 100%':!stones?'보유량 없음':'성공률 +'+(Raid.odds(item,true).success-Raid.odds(item).success)+'%p')
    spark.ariaPressed = String(boostOn)
    const shield = btn(
      aids,
      '',
      () => {
        protect = !protect
        paint(true)
      },
      protect ? 'ward green' : 'ward',
      o.drop > 0 && R.shards > 0,
    )
    shield.append(GearArt.good('shard'))
    const wardText=add(shield,'div','aid-copy')
    add(wardText,'b','','보호석 · '+R.shards)
    add(wardText,'small','',!o.drop?'하락 위험 없음':!R.shards?'보유량 없음':'단계 하락 방지')
    shield.ariaPressed = String(protect)
 // 결과는 누른 버튼 바로 위에 알린다. 화면을 옮기지 않아도 보인다.
    const said = add(
      body,
      'p',
      'raid-guide forge-said',
      flash || (item.miss >= 4
        ? '다음 강화는 반드시 성공해요.'
        : '연속 실패 ' + item.miss + '/4 · 네 번 실패하면 다음은 확정 성공!'),
    )
    said.role = 'status'
    if (flash) said.dataset.said = flash.includes('성공') ? 'good' : 'bad'
    cashButton(
      body,
      '강화 ' + o.success + '%  ·  ' + gold(o.cost),
      () => {
        const outcome = Raid.enhance(S, i, protect, Math.random, boostOn)
        if (outcome === null) return
        let msg =
          outcome > 0
            ? (outcome===5?'초대성공! +5':outcome>=3?'대성공! +'+outcome:'강화 성공! +'+outcome)+' · 현재 +'+item.level
            : outcome === 0
              ? '강화 실패 · 단계 유지'
              : '강화 실패 · 1단계 하락'
        if (protect) msg += ' · 보호석 1개 소모'
        protect = false
        commit(msg)
        const center = panel.querySelector('.anvil .equipment')
        if (outcome > 0) {
          Paint.reward(center, '+' + item.level)
          GearLight.celebrate(center)
        } else if (!Paint.still.matches)
          center.animate([{ translate: '-5px' }, { translate: '5px' }, { translate: '0' }], {
            duration: 120,
            iterations: 2,
          })
      },
      o.cost,
      true,
      'major',
    )
    add(body, 'small', 'foot', '무기, 방어구, 장신구 모두 강화해요 · 최대 +99 · +10마다 하락 방지 · 보호석과 강화석은 시도마다 1개 소모')
    btn(body, '강화석과 보호석 사러 가기', () => {
      panel.close()
      window.Store.show(1)
    }, 'to-vault')
    btn(body, '이 장비에 주문서 바르기', () => {
      panel.close()
      window.Scrolls.open(i)
    }, 'to-vault')
    window.Armory.limitPanel(body,i,commit)
  }
  // 제작소의 선반. 수호단 전용 장비와 놀이 재료로 만드는 세트를 한곳에서 고른다.
  const shelves = () => [{ set: '수호단', ids: Raid.relics }, {set:'기본 무기',ids:[0,1,2,3]}, ...Raid.contents]
  const craftable = (i) => !R.items[i] && Raid.canCraft(S, i) && S.gold >= Raid.craftCost(i)
  let slid = 0
  function pickDesign(id) {
    design = id
    flash = ''
    paint(true)
  }
  // 같은 장비를 한 점 더 만든다. 능력치가 새로 나온다.
  function remake(i) {
    if (!Raid.acquire(S, i, 'craft')) return commit(Raid.roomy(R, i) ? '재료나 골드가 모자라요' : '가방이 가득 찼어요')
    window.Armory.birth(i, () => remake(i))
    commit(gear[i].name + ' 하나 더 제작 완료!')
  }
  function finish(i) {
    commit(gear[i].name + (Raid.worn(R, gear[i].slot) === i ? ' 제작 완료! 바로 착용했어요.' : ' 제작 완료! 창고에 넣었어요.'))
    Paint.reward(panel.querySelector('.relic-stage .equipment'), '완성')
  }
  function workshop() {
    const i = design,
      g = gear[i],
      item = R.items[i],
      equipped = Raid.worn(R, g.slot) === i
    const all = shelves(),
      now = all.find((c) => c.ids.includes(i))
    const ready = all.flatMap((c) => c.ids).filter(craftable)
    const lead = add(body, 'div', 'forge-lead')
    add(lead, 'h3', '', '장비 도안')
    const jump = add(lead,'select','market-select')
    jump.ariaLabel = '제작할 장비 바로 선택'
    for (const c of all) {
      const group = add(jump,'optgroup')
      group.label = c.set
      for (const id of c.ids) {
        const option = add(group,'option','', gear[id].name + (R.items[id] ? ' · 보유' : craftable(id) ? ' · 제작 가능' : ''))
        option.value = id
        option.selected = i === id
        Picker.dress(option, { art: () => itemArt(id), name: gear[id].name, tags: R.items[id] ? [['보유', '']] : craftable(id) ? [['제작 가능', '가능']] : [], sub: Raid.slots[gear[id].slot] + ' · ' + (R.items[id] ? window.Armory.numbers(id) : window.Armory.range(id)).join(' · ') })
      }
    }
    jump.onchange = () => pickDesign(Number(jump.value))
    if (ready.length) btn(lead, '바로 제작 ' + ready.length + '점', () => pickDesign(ready[(ready.indexOf(design) + 1) % ready.length]), 'green').ariaLabel = '지금 만들 수 있는 장비 ' + ready.length + '점 차례로 보기'
    else add(lead, 'span', '', '보유 ' + all.flatMap(c => c.ids).filter(id => R.items[id]).length + '점')
    const rail = add(body, 'div', 'forge-sets')
    for (const c of all) {
      const on = c === now
      const b = btn(rail, '', () => !on && pickDesign(c.ids.find(craftable) ?? c.ids.find((k) => !R.items[k]) ?? c.ids[0]), on ? 'active' : '')
      b.ariaPressed = String(on)
      b.append(c === all[0] ? emblem('ember') : c===all[1] ? itemArt(0) : GearArt.part(c.part?.[0] || 'heart'), node('span', '', c.set))
      add(b, 'small', '', c.ids.filter((k) => R.items[k]).length + '/' + c.ids.length)
      if (c.ids.some(craftable)) add(b, 'i', 'ar-new', '!')
    }
    rail.scrollLeft = slid
    const spot = rail.querySelector('.active')
    if (spot.offsetLeft < rail.scrollLeft || spot.offsetLeft + spot.offsetWidth > rail.scrollLeft + rail.clientWidth) rail.scrollLeft = spot.offsetLeft - (rail.clientWidth-spot.offsetWidth)/2
    slid = rail.scrollLeft
    rail.onscroll = () => rail.isConnected && (slid = rail.scrollLeft)
    const pattern = add(body, 'div', 'patterns' + (now.ids.length>2 ? ' many' : ''))
    for (const id of now.ids) {
      const b = btn(pattern, '', () => pickDesign(id), (id === i ? 'active' : '') + (R.items[id] ? ' own' : ''))
      b.ariaPressed = String(id === i)
      b.dataset.gear = id
      b.append(itemArt(id), node('span', '', gear[id].name))
      if (R.items[id]) add(b, 'em', '', Raid.worn(R, gear[id].slot) === id ? '착용' : '보유')
      else if (craftable(id)) add(b, 'i', 'ar-new', '!')
    }
    if(now.part)window.Armory.gradesAt(body,now,i,true,j=>{
      panel.close()
      window.Armory.ascend(i,j)
    })
    const hero = add(body, 'div', 'relic-show ' + (g.art || 'crafted'))
    if (g.crafted) {
      hero.style.setProperty('--tone', g.colors[0])
      hero.style.setProperty('--aura', g.colors[0])
    }
    const display = add(hero, 'div', 'relic-stage')
    display.append(itemArt(i))
    const summary = add(hero, 'div', 'relic-copy')
    add(summary, 'small', '', g.crafted ? now.set + ' 세트  ·  ' + Raid.slots[g.slot] : now.set+'  ·  '+Raid.slots[g.slot])
    add(summary, 'h3', '', item ? equipment(i) : g.name)
    add(summary, 'span', 'base-stat', (item ? window.Armory.numbers(i) : window.Armory.range(i)).join(' · '))
    if (g.weapon || !g.crafted) add(summary, 'strong', '', g.skill)
    add(summary, 'small', '', g.crafted && !g.weapon ? g.story : g.tip)
    notice()
    const title = add(body, 'div', 'pattern-title')
    const materials = Object.entries(g.recipe)
    const filled = materials.filter(([key,n]) => Raid.stock(S,key) >= n).length
    add(title, 'h3', '', item ? '보유 장비' : '소재 준비  ' + filled + ' / ' + materials.length)
    add(title, 'span', '', item ? successLabel(item) : '제작 성공률 100%')
    const rows = add(body, 'div', 'recipe-supplies')
    for (const [key, n] of item ? [] : materials) {
      const title = window.Armory.itemName(key)
      const held = Raid.stock(S, key)
      const row = add(rows, 'div', 'supply' + (held >= n ? ' ready' : ''))
      row.append(window.Armory.itemArt(key))
      const text = add(row, 'div', '')
      add(text, 'span', '', title)
      // 가까운 곳 하나를 추천하고, 다른 곳도 고를 수 있다.
      const places = window.Finder.sources(key),
        near = window.Finder.best(key)
      add(text, 'small', '', near.name + (near.tag ? ' · ' + near.tag : '') + (places.length > 1 ? ' · 외 ' + (places.length - 1) + '곳' : ''))
      const qty = add(row, 'span', 'quantity', held + ' / ' + n)
      add(qty,'small','', held >= n ? '준비 완료' : (n-held)+'개 부족')
      if (!item && held < n) {
        const job = { title: g.name, verb: '제작하러', want: g.recipe, back: ['relic', i], gear: i }
        const go = add(row, 'div', 'fd-fetch')
        const b = btn(go, near.shut?.() ? '여는 조건 보기' : '얻으러 가기', () => window.Finder.fetch(key, job), 'green')
        b.insertAdjacentHTML('afterbegin', window.Finder.flag)
        b.ariaLabel = title + ' ' + b.textContent
        if (places.length > 1) btn(go, '다른 곳', () => window.Finder.ask(key, job)).ariaLabel = title + ' 얻는 다른 곳'
      }
      const progress = add(row, 'div', 'recipe-track')
      add(progress, 'i').style.width = Math.min(100, (held / n) * 100) + '%'
    }
    if (item) {
      rows.remove()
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
      const fee = Raid.craftCost(i)
      cashButton(body, '하나 더 제작  ·  ' + gold(fee), () => remake(i), fee, Raid.canCraft(S, i) && Raid.roomy(R, i), 'major')
      add(body, 'small', 'craft-help', '능력치는 ' + window.Armory.range(i).join(' · ') + ' 사이에서 새로 나와요.')
      if (!Raid.canCraft(S, i)) window.Finder.chips(body, { title: g.name, verb: '제작하러', want: g.recipe, back: ['relic', i] })
      window.Armory.reveal(body, i, commit)
      window.Armory.limitPanel(body,i,commit)
    } else {
      const fee = Raid.craftCost(i)
      const full = Raid.canCraft(S, i)
      cashButton(
        body,
        (Raid.worn(R, g.slot) < 0 || !g.crafted ? '제작하고 착용  ·  ' : '바로 제작  ·  ') + gold(fee),
        () => {
          if (!Raid.acquire(S, i, 'craft')) return
          window.Armory.birth(i, () => remake(i))
          finish(i)
        },
        fee,
        full,
        'major make-relic',
      )
      add(
        body,
        'small',
        'craft-help',
        !full
          ? '얻으러 가기를 누르면 바로 데려다줘요.'
          : S.gold < fee
            ? '제작에 필요한 골드가 부족해요.'
            : '제작 시 위 소재와 골드를 사용해요.',
      )
      if (full && S.gold < fee) window.Finder.chips(body, { title: g.name, verb: '제작하러', want: { coin: fee }, back: ['relic', i], gear: i })
    }
    if (g.crafted) return
    const supply = add(body, 'div', 'material-stock')
    add(supply, 'span', '', '소재함')
    for (const [key, m] of Object.entries(Raid.materials)) {
      const count = add(supply, 'span', '', m.name + ' ' + Raid.stock(S, key))
      count.prepend(emblem(key))
    }
  }
  function supplies() {
    notice()
    btn(body, '전투 상점에서 더 많은 물품 보기', () => {
      panel.close()
      window.Store.show(0)
    }, 'to-vault')
    const supplies = [
      ['산딸기 물약 × ' + R.potions, '전투에서 체력 절반 회복 · 한 번 출전할 때 최대 2개', 95, 'potion'],
      [
        '보호석 × ' + R.shards,
        '강화 단계 하락을 한 번 막아요. 보스 처치로도 얻어요.',
        550,
        'shard',
      ],
    ]
    for (const [title, desc, price, k] of supplies) {
      const card = add(body, 'div', 'gear-card')
      card.append(GearArt.good(k))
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
        window.Finder.chips(col, { title: '산딸기 물약', verb: '만들러', want: { berry: 2, herb: 1 }, back: ['supply'] })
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
      '승리한 보스는 더 강해져 돌아와요. 재도전할 때마다 체력이 40%, 위력이 15%씩 늘어요.',
    )
  }
  save()
})()
