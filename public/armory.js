// 장비 창고. 놀이에서 모은 재료로 장비를 만들고, 여덟 자리에 나눠 입고, 세트 효과를 살펴본다.
window.Armory = (() => {
  const panel = $('#vault'),
    R = S.raid
  const { gear, slots, contents, parts, elements, arms } = Raid
  // 만든 수와 모은 재료 수. 업적에 쓴다.
  const D = (S.armory ??= { found: {}, seen: [] })
  R.materials ??= {}
  R.wear ??= {}
  const ranks = ['기본', '일반', '고급', '희귀', '영웅', '전설', '희귀', '전설', '레전드', '초월', '신화']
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
  const owned = () => Object.keys(R.items).map(Number).filter((i) => gear[i])
  const crafted = () => owned().filter((i) => gear[i].crafted)
  const rank = (i,item=R.items[i]) => Raid.collectionRank(i,item)
  const statName={attack:'공격',defense:'방어',max:'체력'}
  function passiveLabel(i){
    const {stat,value}=Raid.collectionBonus(i,Raid.collectionItems(R)[i])
    return statName[stat]+' +'+value
  }
  const worn = (i) => Raid.worn(R, gear[i].slot) === i
  const name = (i, item = R.items[i]) => (item?.myth?'신화 ':'')+(Raid.stars(item)?'★'+Raid.stars(item)+' ':'')+gear[i].name + (item?.sc?.up ? ' (+' + item.sc.up + ')' : '') + (item?.level ? ' +' + item.level : '')
  // 재료 이름과 그림은 숲 재료, 토벌 소재, 놀이 재료를 한곳에서 찾는다.
  const quality = k => Number(String(k).split('_')[1]) || 0
  const itemName = (k) => (/^meal\d+$/.test(k)?Kitchen.recipes[+k.slice(4)]?.name:null) || window.Kitchen?.extras[k]?.[0] || Raid.mythDrops.find(r=>r.key===k)?.name || (quality(k) && parts[k.split('_')[0]] ? Raid.grades[quality(k)]+' '+parts[k.split('_')[0]].name : parts[k]?.name || Raid.materials[k]?.name || Raid.goods[k]?.name || Raid.scrolls[k]?.name || trailItems[k])
  function itemArt(k) {
    if(/^meal\d+$/.test(k))return Kitchen.plate(Kitchen.recipes[+k.slice(4)])
    if(window.Kitchen?.extras[k])return Kitchen.plate(Kitchen.recipes[k==='wildcap'?6:7])
    const relic=Raid.mythDrops.find(r=>r.key===k)
    if(relic)return Raid.relicArt(relic)
    if (quality(k) && parts[k.split('_')[0]]) {
      const art = GearArt.part(k.split('_')[0])
      art.classList.add('grade-'+quality(k))
      return art
    }
    if (parts[k]) return GearArt.part(k)
    if (Raid.goods[k] || Raid.scrolls[k]) return GearArt.good(k)
    if (!Raid.materials[k]) return Art.icon(k)
    const e = document.createElement('span')
    e.className = 'part-art'
    e.style.backgroundImage = 'url(art/' + k + '.svg)'
    return e
  }
  const boost = (kind) => sums[kind] || 0
  let sums = {}
  const count = () => (sums = Raid.effects(R))
  count()

  // ── 재료 얻기 ───────────────────────────
  const duties = { harvest: 'farm', fish: 'pond', gather: 'forest', mine: 'mine', crop: 'garden', ranch: 'garden', meal: 'cafe' }
  const toast = document.createElement('div')
  toast.id = 'loot-toast'
  toast.role = 'status'
  if ('popover' in toast) toast.popover = 'manual'
  document.body.append(toast)
  let hiding
  function announce(list) {
    // 열린 창 위에도 보이도록 맨 위층에 띄운다.
    if (!toast.showPopover)return
    if (toast.matches(':popover-open')) toast.hidePopover()
    toast.replaceChildren()
    for (const [k, n] of list) {
      const row = el(toast, 'span')
      row.append(itemArt(k))
      el(row, 'b', '', itemName(k) + ' +' + n)
    }
    toast.showPopover?.()
    Perch.place(toast)
    clearTimeout(hiding)
    hiding = setTimeout(() => toast.matches(':popover-open') && toast.hidePopover(), 2300)
  }
  function gain(list) {
    for (const [k, n] of list) D.found[k] = (D.found[k] || 0) + n
    if (list.length) announce(list)
  }
  function find(key, times = 1) {
    const food=window.Kitchen?.gather(key,times)
    const loot = Raid.harvest(S,key,times)
    if(food)loot.push(food)
    if (loot.length) gain(loot)
    return loot[0]?.[1] || 0
  }
  const task = (key) => duties[key] && find(duties[key])
  // 보스 재료는 원정에서 이겼을 때 받는다.
  function trophy(k, n) {
    R.materials[k] = (R.materials[k] || 0) + n
    gain([[k, n]])
  }

  // ── 화면 ────────────────────────────────
  const lanes = ['weapon', 'helm', 'armor', 'belt', 'ear', 'neck', 'ring', 'badge']
  let page = 'bag',
    filter = 'all',
    pick = -1,
    group = 0,
    lane = '',
    query = '',
    only = 'all',
    flash = '',
    last = ''
  const gems = (parent, g) => {
    const box = el(parent, 'span', 'ar-types')
    for (const k of [g.element, g.second]) if (k) box.append(GearArt.sign(k))
    box.ariaLabel = [g.element, g.second].filter(Boolean).map((k) => elements[k][0]).join('과 ') + ' 속성'
    return box
  }
  // 장비 한 칸. 등급은 테두리 빛깔과 별 수로 함께 알린다.
  function tile(parent, i, run, cls = '', item = R.items[i]) {
    const b = button(parent, 'ar-tile ar-rank-' + rank(i, item) + cls, null, run)
    b.append(Raid.gearArt(i, item?.level, item?.grade, Raid.stars(item), !!item?.myth))
    b.dataset.gear = i
    if (Raid.stars(item)) el(b,'span','asc-star','★'+Raid.stars(item))
    if (item?.level) el(b, 'span', 'ar-plus', '+' + item.level)
    b.ariaLabel = name(i, item) + ', ' + ranks[rank(i, item)] + ' ' + slots[gear[i].slot]
    return b
  }
  const power = (list) => Object.entries(list).map(([k, n]) => window.Feats.effect(k, n))
  function numbers(i, level = R.items[i]?.level || 0, item=R.items[i]) {
    const g = gear[i]
    if (g.weapon) return ['공격 ' + Raid.attr(i, level,item)]
    if (g.slot === 'armor' || g.slot === 'helm') return ['방어 ' + Raid.attr(i,level,item), '체력 +' + Raid.vitality(i,level,item)]
    const sc = item?.sc || {}
    return [...power(Raid.powers(i,level,item)), ...(sc.a ? ['공격 +' + sc.a] : []), ...(sc.v ? ['체력 +' + sc.v] : [])]
  }
  function commit(msg, i) {
    Actors.syncEquipment()
    flash = msg
    if (i != null) pick = i
    count()
    beep()
    save()
    render()
    paint()
    dispatchEvent(new Event('outfit'))
  }
  function wear(i) {
    if (worn(i)) {
      Raid.unequip(R, gear[i].slot)
      commit(gear[i].name + ' 벗어 두었어요', i)
    } else if (Raid.equip(R, i)) commit(gear[i].name + ' 착용!', i)
  }
  function make(i) {
    const more = !!R.items[i]
    if (!(Raid.acquire(S, i, 'craft'))) {
      if (more && born) commit(!Raid.roomy(R, i) ? '가방이 가득 찼어요. 안 쓰는 장비를 분해해 주세요' : '재료나 골드가 모자라요')
      return
    }
    birth(i, () => make(i))
    const q = quality2(i, born.item)
    commit(gear[i].name + ' 완성 · 능력치 ' + q.label + ' ' + q.n + '%' + (!more && worn(i) ? ' · 바로 착용했어요' : ' · 인벤토리에 넣었어요'), i)
    const target = panel.querySelector('[data-made="' + i + '"] .equipment')
    if (target) Paint.reward(target, '완성')
  }
  // 고른 장비를 모루에 올린 채로 강화소를 연다.
  function forge(i) {
    panel.close()
    Raid.anvil(i)
  }
  // 놀이의 재료를 얻으러 간다. 돌아올 때는 떠난 탭으로 온다.
  const from = (c) => (page === 'stock' ? ['stock'] : ['craft', contents.indexOf(c)])
  const seek = (c) => {
    const k = c.part?.[0]
    if (!k) {
      // 원정 재료는 아직 모자란 것부터 찾는다.
      const list = Raid.trophies.map(([t]) => t)
      const t = list.find((x) => c.ids.some((i) => !R.items[i] && (gear[i].recipe[x] || 0) > Raid.stock(S, x))) || list[0]
      return window.Finder.fetch(t, { title: c.set + ' 세트', verb: '제작하러', want: { [t]: Raid.stock(S, t) + 1 }, back: from(c) })
    }
    const goal = c.ids.filter((i) => !R.items[i]).map((i) => gear[i].recipe[k] || 0)
    window.Finder.fetch(k, { title: c.set + ' 세트', verb: '제작하러', want: { [k]: Math.max(Raid.stock(S, k) + 1, ...goal) }, back: from(c) })
  }

  // 한 부위의 장비를 세트와 상관없이 모아 본다.
  const here = (slot) => page === 'craft' && lane === slot
  function look(slot) {
    page = 'craft'
    lane = slot
    query = ''
    only = 'all'
    flash = ''
    expanded = false
    paint()
  }

  let sideView = false, expanded = false
  function mirror(body) {
    const side = el(body, 'section', 'ar-mirror')
    if (page !== 'bag') {
      const toggle = button(side, 'ar-peek', '', () => {
        expanded = !expanded
        side.classList.toggle('expanded', expanded)
        toggle.ariaExpanded = String(expanded)
      })
      side.classList.toggle('expanded', expanded)
      toggle.ariaExpanded = String(expanded)
      toggle.ariaLabel = '착용 장비와 추가 효과 보기'
    }
    const stage = el(side, 'div', 'ar-stage')
    const doll = el(stage, 'div', 'ar-doll')
    Actors.tag(doll)
    const model = Actors.sprite()
    const turn = button(doll, 'ar-turn', '↻', () => {
      sideView = !sideView
      face()
    })
    function face() {
      model.dataset.dir = sideView ? 'right' : 'front'
      turn.title = turn.ariaLabel = sideView ? '정면 보기' : '전투 옆모습 보기'
    }
    face()
    doll.append(model)
    for (const slot of lanes) {
      const i = Raid.worn(R, slot)
      if (i >= 0) {
        const b = tile(stage, i, () => look(slot), ' at-' + slot + (here(slot) ? ' picked' : ''))
        b.ariaLabel += ' · 누르면 ' + slots[slot] + ' 모두 보기'
        b.dataset.slot = slot
        if(page==='bag')el(b,'span','ar-slot-name',slots[slot])
      } else {
        const b = button(stage, 'ar-tile ar-none at-' + slot + (here(slot) ? ' picked' : ''), slots[slot], () => look(slot))
        b.ariaLabel = slots[slot] + ' 빈자리 · 누르면 ' + slots[slot] + ' 모두 보기'
        b.dataset.slot = slot
      }
    }
    const s = Raid.stats(R)
    const stat = el(side, 'dl', 'ar-stats')
    for (const [k, v] of [['공격', s.attack], ['방어', s.defense], ['체력', s.max]]) {
      const box = el(stat, 'div')
      el(box, 'dt', '', k)
      el(box, 'dd', '', comma(v))
    }
    if(page==='bag'){
      const sum=Raid.collection(R)
      const card=el(side,'section','ar-collection')
      const title=el(card,'div')
      el(title,'b','','✦ 보유 효과')
      el(title,'span','',owned().length+' / '+gear.length+'종 수집')
      const rail=el(card,'progress')
      rail.max=gear.length
      rail.value=owned().length
      rail.ariaLabel='장비 수집률'
      const totals=el(card,'div','ar-totals')
      for(const k of Object.keys(statName))el(totals,'strong','',statName[k]+' +'+comma(sum[k]))
      el(card,'small','','벗어도 유지 · 같은 장비는 최고 등급만 적용')
    }
    const bonus = power(sums)
    const line = el(side, 'p', 'ar-bonus', bonus.length ? bonus.join(' · ') : '장신구와 세트를 갖추면 효과가 붙어요')
    line.title = '장신구와 세트 효과'
    const sets = contents.map((c, k) => [c, Raid.pieces(R, k)]).filter(([, n]) => n)
    if (sets.length) {
      const row = el(side, 'div', 'ar-sets')
      const aura = SetWings.active(Outfit.snapshot(R),GearLight.read(GearLight.snapshot(R)).stars,R.weapon,R.items[R.weapon]?.grade)
      if(aura){
        const label=el(row,'div','set-glory')
        const crest=el(label,'img')
        crest.alt=''
        crest.src=StarArt.src(aura.n)
        el(label,'span','',contents[aura.group].set+' · '+aura.n+'성 '+StarArt.label(aura.n)+(aura.count===3?' 날개와 광륜':' 날개'))
      }
      for (const [c, n] of sets) {
        const chip = button(row, n >= c.steps[0] ? 'on' : '', c.set + ' ' + n + '/' + c.steps.at(-1), () => {
          page = 'craft'
          lane = query = ''
          group = contents.indexOf(c)
          flash = ''
          paint()
        })
        chip.ariaLabel = c.set + ' 세트 ' + n + '개 착용'
      }
    }
  }
  // 한계돌파. 무기와 방어구, 장신구가 같은 규칙으로 오르고, 초월 장비에서는 단계가 곧 별이다.
  function limitPanel(parent,i,done=commit){
    const p=Raid.limitPlan(S,i)
    if(!p)return
    const item=R.items[i],n=p.level
    const box=el(parent,'section','weapon-limit q'+p.grade)
    const head=el(box,'div','limit-head')
    head.append(Raid.gearArt(i))
    const text=el(head,'div')
    el(text,'small','','한계돌파 · '+(Raid.title(item)||'일반')+' '+slots[gear[i].slot])
    el(text,'b','',gear[i].name)
    el(head,'strong','',n===10?'MAX':n+' / 10')
    const rail=el(box,'div','limit-rail')
    rail.ariaLabel='한계돌파 '+n+'단계'
    for(let j=1;j<=10;j++){
      const stone=el(rail,'i',j<=n?'lit':j===n+1&&(p.ready||p.twins.length||p.spare)?'ready':'',j%5?'':j)
      stone.title=j+'단계 · 능력치 +'+Raid.limitBonus(j)+'%'
    }
    const stats=el(box,'div','limit-stats')
    const now=numbers(i), then=n<10?numbers(i,item.level,Raid.setStage({...item},n+1)):now
    now.forEach((t,k)=>el(stats,'span','',n<10?t+' → '+then[k].slice(then[k].lastIndexOf(' ')+1):t))
    el(stats,'b','',n===10?'최대 단계':(n+1)+'단계 · 능력치 +'+Raid.limitBonus(n+1)+'%')
    if(n===10)return
    el(box,'p','','실패 없이 한 단계 올라요. 5단계와 10단계에서 5%씩 더 강해져요.'+(p.grade===3?' 초월 장비는 단계만큼 별이 늘고 겉모습도 바뀌어요.':''))
    const needs=el(box,'div','limit-needs')
    for(const [key,count] of Object.entries(p.needs)){
      const have=Raid.stock(S,key)
      const chip=button(needs,have>=count?'enough':'missing',null,()=>{
        window.Finder.fetch(key,{title:gear[i].name+' 한계돌파',verb:'돌파하러',want:{...p.needs},back:['limit',i]})
      })
      chip.append(itemArt(key))
      el(chip,'span','',itemName(key)+' '+comma(have)+'/'+count)
    }
    const actions=el(box,'div','limit-actions')
    const go=how=>{
      if(!Raid.limitBreak(S,i,how))return
      const area=parent.closest('dialog')
      done(gear[i].name+' · 한계돌파 '+(n+1)+'단계!',i)
      const art=area?.querySelector('.limit-head .equipment')
      if(art)Paint.reward(art,(n+1)+'단계')
    }
    const craft=button(actions,'limit-create',null,()=>go('make'),p.ready)
    craft.dataset.limitGear=i
    el(craft,'b','','재료로 돌파')
    el(craft,'small','',comma(p.fee)+'골드')
    if(p.spare)button(actions,'limit-merge','예비 장비로 돌파 · '+p.spare+'점',()=>go('spare'))
    else {
      const twin=button(actions,'limit-merge',null,()=>go('twin'),p.twins.length>0)
      el(twin,'b','','같은 장비 합치기')
      el(twin,'small','',p.twins.length?'가방에 '+p.twins.length+'점':'같은 등급이 필요해요')
      twin.title='강화나 주문서를 쓰지 않은 같은 등급 장비 가운데 능력치가 낮은 것부터 써요'
    }
  }

  // ── 능력치의 높낮이 ───────────────────────
  const kinds2 = (i) => (gear[i].weapon ? 1 : gear[i].slot === 'armor' || gear[i].slot === 'helm' ? 2 : Math.min(2, Object.keys(gear[i].power || {}).length))
  function quality2(i, item) {
    const list = (item?.roll || [100, 100]).slice(0, kinds2(i))
    const n = Math.round(list.reduce((a, b) => a + b, 0) / list.length)
    return { n, label: !item?.roll ? '보통' : n >= 115 ? '최상' : n >= 106 ? '상' : n >= 95 ? '중' : n >= 86 ? '하' : '최하', key: !item?.roll ? 'mid' : n >= 115 ? 'top' : n >= 106 ? 'high' : n >= 95 ? 'mid' : 'low' }
  }
  const edge = (i, n, item) => numbers(i, item?.level || 0, { ...item, roll: [n, n] })
  // 만들 때 나올 수 있는 가장 낮은 값과 높은 값
  function range(i, item) {
    const low = edge(i, Raid.rollRange[0], item), high = edge(i, Raid.rollRange[1], item)
    return low.map((t, k) => t + ' ~ ' + high[k].slice(high[k].lastIndexOf(' ') + 1).replace(/^\+/, ''))
  }
  const amount = (t) => Number((t.slice(t.lastIndexOf(' ') + 1).match(/[\d.,]+/) || ['0'])[0].replace(/,/g, ''))
  // 능력치 줄. 나올 수 있는 범위에서 어디쯤인지 막대로, 견줄 장비와의 차이는 화살표로 보여 준다.
  function statLines(parent, i, item, other) {
    const box = el(parent, 'ul', 'iv-stats')
    const mine = numbers(i, item?.level || 0, item), low = edge(i, 80, item).map(amount), high = edge(i, 120, item).map(amount)
    const label = (t) => t.slice(0, t.lastIndexOf(' '))
    const rival = other ? numbers(other.i, other.item.level || 0, other.item) : []
    mine.forEach((t, k) => {
      const li = el(box, 'li')
      el(li, 'span', '', label(t))
      el(li, 'b', '', t.slice(t.lastIndexOf(' ') + 1))
      if (other) {
        const same = rival.find((x) => label(x) === label(t))
        const gap = Math.round((amount(t) - (same ? amount(same) : 0)) * 100) / 100
        el(li, 'em', gap > 0 ? 'up' : gap < 0 ? 'down' : '', gap ? (gap > 0 ? '▲' : '▼') + comma(Math.abs(gap)) : '같음')
      }
      if (k < kinds2(i) && high[k] > low[k]) {
        const bar = el(li, 'i', 'iv-range')
        bar.title = '나올 수 있는 값 ' + comma(low[k]) + ' ~ ' + comma(high[k])
        el(bar, 'i').style.width = Math.max(4, Math.min(100, ((amount(t) - low[k]) / (high[k] - low[k])) * 100)) + '%'
      }
    })
    for (const t of other ? rival.filter((x) => !mine.some((y) => label(y) === label(x))) : []) {
      const li = el(box, 'li', 'gone')
      el(li, 'span', '', label(t))
      el(li, 'b', '', '없음')
      el(li, 'em', 'down', '▼' + comma(amount(t)))
    }
  }
  // 방금 만든 장비. 누른 단추 바로 아래에 보여 주고, 마음에 안 들면 그 자리에서 다시 만든다.
  let born = null
  function reveal(parent, i, redraw) {
    if (born?.i !== i) return
    const { item } = born
    const at = R.items[i] === item ? -1 : Raid.bagOf(R).findIndex((c) => c.g === i && c.roll?.join() === item.roll?.join() && !c.level)
    if (at < 0 && R.items[i] !== item) return void (born = null)
    const q = quality2(i, item)
    const box = el(parent, 'section', 'iv-born iv-' + q.key)
    const art = el(box, 'span', 'iv-born-art')
    art.append(Raid.gearArt(i, 0, item.grade, 0, false))
    const text = el(box, 'div')
    const top = el(text, 'div', 'ar-name')
    el(top, 'b', '', '새로 만든 ' + gear[i].name)
    el(top, 'span', 'iv-grade', q.label + ' ' + q.n + '%')
    statLines(text, i, item, at >= 0 ? { i, item: R.items[i] } : null)
    el(text, 'small', '', at >= 0 ? '화살표는 지금 쓰는 같은 장비와의 차이예요' : '능력치는 80%부터 120%까지 무작위로 나와요')
    const acts = el(box, 'div', 'iv-acts')
    const again = born.again
    button(acts, 'green', '다시 만들기', () => again())
    if (at >= 0) {
      button(acts, '', '이걸로 바꾸기', () => {
        Raid.swap(R, at)
        born = null
        redraw(gear[i].name + ' 바꿨어요')
      })
      button(acts, '', '분해 +' + comma(Raid.salvageValue(i, item)), () => {
        const n = Raid.salvage(S, i, at)
        born = null
        redraw(gear[i].name + ' 분해 · ' + comma(n) + '골드')
      })
    }
  }
  const birth = (i, again) => (born = { i, item: Raid.made, again })
  function limitHome(i){
    if(!R.items[i])return show('bag')
    pick=i
    filter='all'
    sack='gear'
    spot=-1
    if(panel.open){page='bag';flash='';paint()}
    else show('bag')
    panel.querySelector('.weapon-limit')?.scrollIntoView({block:'center'})
  }
  // ── 인벤토리 ─────────────────────────────
  // 장비, 소비, 기타로 나누고 칸마다 한 점씩 놓는다. 누르면 입은 장비와 나란히 견준다.
  let sack = 'gear', order = 'rank', spot = -1, held2 = '', base = null, breaking = false
  const entries = () => [...owned().map((i) => ({ i, n: -1, item: R.items[i] })), ...Raid.bagOf(R).map((c, n) => ({ i: c.g, n, item: c }))].filter((e) => gear[e.i])
  const isWorn = (e) => e.n < 0 && worn(e.i)
  const sorts = {
    rank: ['등급순', (a, b) => Raid.score(b.item) - Raid.score(a.item) || a.i - b.i],
    slot: ['부위순', (a, b) => lanes.indexOf(gear[a.i].slot) - lanes.indexOf(gear[b.i].slot) || a.i - b.i || Raid.score(b.item) - Raid.score(a.item)],
    roll: ['능력치순', (a, b) => quality2(b.i, b.item).n - quality2(a.i, a.item).n],
    level: ['강화순', (a, b) => (b.item.level || 0) - (a.item.level || 0)],
  }
  // 가방에 있는 장비를 다루려면 먼저 대표 자리로 꺼낸다.
  function take(e) {
    if (e.n >= 0) Raid.swap(R, e.n)
    spot = -1
    pick = e.i
    base = null
  }
  function sheet(parent, e, other, title) {
    const { i, item } = e, g = gear[i], q = quality2(i, item), c = Raid.scrollState(i, item)
    const box = el(parent, 'section', 'iv-sheet ar-rank-' + rank(i, item))
    el(box, 'small', 'iv-tag', title)
    const head = el(box, 'div', 'iv-top')
    head.append(Raid.gearArt(i, item.level, item.grade, Raid.stars(item), !!item.myth))
    const text = el(head, 'div')
    el(text, 'b', '', name(i, item))
    const line = el(text, 'span', 'iv-kind')
    el(line, 'span', 'ar-rank', ranks[rank(i, item)])
    el(line, 'span', '', slots[g.slot])
    el(line, 'span', 'iv-grade iv-' + q.key, q.label + ' ' + q.n + '%')
    statLines(box, i, item, other)
    const more = el(box, 'dl', 'iv-more')
    for (const [k, v] of [['강화', '+' + (item.level || 0)], ['한계돌파', Raid.limitLevel(item) + ' / 10'], ['주문서', c.up + '회 성공 · ' + c.left + '회 남음']]) {
      el(more, 'dt', '', k)
      el(more, 'dd', '', v)
    }
    el(box, 'p', '', g.weapon ? g.skill + ' · ' + g.tip : g.crafted ? contents[g.group].set + ' 세트' : g.skill + ' · ' + g.tip)
    return box
  }
  function detail(body, e) {
    const { i, n, item } = e, g = gear[i]
    const mine = Raid.worn(R, g.slot)
    // 직접 고른 기준이 있으면 그것과, 없으면 입고 있는 장비와 견준다.
    if (base && (!entries().some((x) => x.item === base.item) || gear[base.i].slot !== g.slot)) base = null
    const other = base && base.item !== item ? base : mine >= 0 && !isWorn(e) ? { i: mine, n: -1, item: R.items[mine] } : null
    const pair = el(body, 'div', 'iv-pair' + (other ? ' two' : ''))
    if (other) sheet(pair, other, null, base === other ? '비교 기준' : '착용 중')
    const box = sheet(pair, e, other, isWorn(e) ? '착용 중' : other ? '고른 장비' : '보유')
    box.dataset.made = i
    el(box,'span','ar-passive','✦ 보유 효과 · '+passiveLabel(i))
    const acts = el(body, 'div', 'iv-acts')
    button(acts, isWorn(e) ? '' : 'green', isWorn(e) ? '벗기' : '착용', () => {
      if (isWorn(e)) return wear(i)
      take(e)
      Raid.equip(R, i)
      commit(g.name + ' 착용!', i)
    })
    const use = (run) => () => {
      const out = e.n >= 0
      take(e)
      if (out) {
        Actors.syncEquipment()
        save()
        dispatchEvent(new Event('outfit'))
      }
      run(i)
    }
    button(acts, '', '강화', use(forge))
    button(acts, 'iv-scroll', '주문서', use((i) => {
      panel.close()
      window.Scrolls.open(i)
    }))
    button(acts, '', '한계돌파', use(() => {
      flash = ''
      paint()
      panel.querySelector('.weapon-limit')?.scrollIntoView({ block: 'center' })
    }))
    if (Raid.source(i)) button(acts, '', '등급 제작', use((i) => openAsc(i)))
    button(acts, base?.item === item ? 'on' : '', base?.item === item ? '비교 해제' : '비교 기준', () => {
      base = base?.item === item ? null : e
      paint()
    }).title = '이 장비를 기준으로 다른 장비와 견줘요'
    button(acts, '', '새로 제작', () => {
      page = 'craft'
      lane = ''
      query = g.name
      flash = ''
      paint()
    })
    if (!isWorn(e)) {
      const value = Raid.salvageValue(i, item)
      button(acts, breaking ? 'danger' : '', breaking ? '정말 분해할까요?' : '분해 +' + comma(value), () => {
        if (!breaking) return (breaking = true), paint()
        breaking = false
        Raid.salvage(S, i, n)
        spot = -1
        commit(g.name + ' 분해 · ' + comma(value) + '골드')
      })
    }
  }
  const goodsList = () => [
    ['potion', '산딸기 물약', R.potions, '전투에서 체력 절반을 채워요', () => GearArt.good('potion'), 0],
    ['shard', '보호석', R.shards, '강화에 실패해도 단계가 내려가지 않아요', () => GearArt.good('shard'), 1],
    ...Object.keys(Raid.goods).map((k) => [k, Raid.goods[k].name, Raid.stock(S, k), Raid.goods[k].tip, () => GearArt.good(k), k === 'stone' ? 1 : 0]),
    ...Object.keys(Raid.scrolls).map((k) => [k, Raid.scrolls[k].name, Raid.stock(S, k), Raid.scrolls[k].tip, () => GearArt.good(k), 4]),
  ]
  function things(body, list, sub) {
    const has = list.filter((x) => x[2] > 0)
    const chosen = has.find((x) => x[0] === held2) || has[0]
    if (chosen) {
      const [k, title, n, tip, art, shelf] = chosen
      const box = el(body, 'section', 'iv-thing')
      box.append(art())
      const text = el(box, 'div')
      el(text, 'b', '', title)
      el(text, 'small', '', tip)
      el(text, 'span', '', '보유 ' + comma(n) + '개')
      const acts = el(box, 'div', 'iv-acts')
      if (Raid.scrolls[k]) button(acts, 'green', '장비에 바르기', () => {
        panel.close()
        window.Scrolls.open(null, k)
      })
      if (sub === 'use') button(acts, '', '상점에서 더 사기', () => {
        panel.close()
        window.Store.show(shelf)
      })
      else button(acts, '', '얻는 곳', () => window.Finder.ask(k, { title, verb: '인벤토리로', want: { [k]: n + 5 }, back: ['stock'] }))
    }
    const grid = el(body, 'div', 'iv-grid')
    for (const [k, title, n, , art] of has) {
      const b = button(grid, 'iv-cell' + (chosen[0] === k ? ' picked' : ''), null, () => {
        held2 = k
        paint()
      })
      b.append(art())
      el(b, 'span', 'iv-count', n > 9999 ? '9999+' : comma(n))
      b.title = b.ariaLabel = title + ' ' + comma(n) + '개'
      b.ariaPressed = String(chosen[0] === k)
    }
    for (let n = has.length; n < 24 || n % 6; n++) el(grid, 'i', 'iv-cell iv-blank')
  }
  function bag(body) {
    const all = entries()
    const nav = el(body, 'div', 'iv-tabs')
    for (const [k, label] of [['gear', '장비'], ['use', '소비'], ['etc', '기타']]) {
      const b = button(nav, '', label, () => {
        sack = k
        flash = ''
        paint()
      })
      b.ariaPressed = String(sack === k)
    }
    if (sack === 'use') return things(body, goodsList(), 'use')
    if (sack === 'etc') {
      const keys = [...new Set([...contents.flatMap((c) => c.keys || []), ...Object.keys(parts), ...Object.keys(Raid.materials), ...Raid.mythDrops.map((r) => r.key), ...Object.keys(trailItems)])]
      return things(body, keys.map((k) => [k, itemName(k), Raid.stock(S, k), parts[k.split('_')[0]] ? '등급 장비와 세트 장비를 만드는 재료예요' : '제작과 요리에 쓰는 재료예요', () => itemArt(k)]), 'etc')
    }
    const tools = el(body, 'div', 'iv-tools')
    const choose = (items, at, label, change) => {
      const node = el(tools, 'select')
      node.ariaLabel = label
      for (const [k, t] of items) {
        const option = el(node, 'option', '', t)
        option.value = k
        if (label !== '부위') continue
        const mine = all.filter((e) => k === 'all' || gear[e.i].slot === k)
        Picker.dress(option, { art: () => Raid.gearArt(mine[0]?.i ?? gear.findIndex((g) => g.crafted && (k === 'all' || g.slot === k))), big: mine.length + '점', sub: mine.length ? '' : '아직 없어요' })
      }
      node.value = at
      node.onchange = () => {
        change(node.value)
        paint()
      }
    }
    choose([['all', '모든 부위'], ...lanes.map((k) => [k, slots[k]])], filter, '부위', (v) => (filter = v))
    choose(Object.entries(sorts).map(([k, [t]]) => [k, t]), order, '정렬', (v) => (order = v))
    el(tools, 'span', '', '가방 ' + Raid.bagOf(R).length + ' / ' + Raid.bagSize)
    const list = all.filter((e) => filter === 'all' || gear[e.i].slot === filter).sort((a, b) => isWorn(b) - isWorn(a) || sorts[order][1](a, b))
    if (!list.length) {
      const empty = el(body, 'div', 'ar-empty')
      empty.append(GearArt.item(gear.findIndex((g) => g.crafted && (filter === 'all' || g.slot === filter))))
      el(empty, 'p', '', '아직 비어 있어요. 놀이에서 모은 재료로 장비를 만들어 보세요!')
      button(empty, 'green', '제작하러 가기', () => {
        page = 'craft'
        lane = filter === 'all' ? '' : filter
        paint()
      })
      return
    }
    const now = list.find((e) => e.i === pick && e.n === spot) || list[0]
    pick = now.i
    spot = now.n
    const rack=filter==='all'?el(body,'section','ar-rack'):null
    const groups=[
      ['weapon','무기',g=>g.slot==='weapon'],
      ['cloth','방어구',g=>g.slot==='armor'||g.slot==='helm'],
      ['jewel','장신구',g=>Raid.accessories.includes(g.slot)]
    ]
    if(rack){
      const selection=el(rack,'div','ar-selection')
      el(selection,'b','',(isWorn(now)?'착용 중 · ':'')+name(pick,now.item))
      el(selection,'span','','보유 '+passiveLabel(pick))
    }
    detail(body, now)
    const copies = {}
    for (const e of list) copies[e.i] = (copies[e.i] || 0) + 1
    for(const [key,label,matches] of rack?groups:[['','',()=>true]]){
      let grid
      const items=list.filter(e=>matches(gear[e.i]))
      if(rack){
        const row=el(rack,'section','ar-drawer ar-'+key)
        const title=el(row,'div','ar-drawer-title')
        el(title,'b','',label)
        el(title,'small','',items.length+'점')
        grid=el(row,'div','ar-strip')
        if(!items.length)button(grid,'ar-missing','제작소에서 찾기 ›',()=>look({weapon:'weapon',cloth:'armor',jewel:'ring'}[key]))
      }else grid=el(body,'div','iv-grid')
    for (const e of items) {
      const b = tile(grid, e.i, () => {
        pick = e.i
        spot = e.n
        flash = ''
        breaking = false
        paint()
      }, ' iv-cell' + (e === now ? ' picked' : '') + (base?.item === e.item ? ' pinned' : ''), e.item)
      const q = quality2(e.i, e.item)
      b.ariaPressed = String(e === now)
      if (e.item.roll && !isWorn(e)) el(b, 'span', 'iv-q iv-' + q.key, q.n + '%')
      if (isWorn(e)) el(b, 'span', 'ar-worn', '착용')
      else if (copies[e.i] > 1) b.ariaLabel += ' · 같은 장비 ' + copies[e.i] + '점'
      if (!D.seen.includes(e.i) && gear[e.i].crafted) el(b, 'i', 'ar-new', '!')
    }
    if(!rack)for (let n = list.length; n < 24 || n % 6; n++) el(grid, 'i', 'iv-cell iv-blank')
    }
    if (spot < 0) limitPanel(body, pick)
  }
  const job = (i) => ({ title: gear[i].name, verb: '제작하러', want: gear[i].recipe, back: ['craft', contents.findIndex((c) => c.ids.includes(i))], gear: i })
  const ready = (i) => !R.items[i] && Raid.canCraft(S, i) && S.gold >= Raid.craftCost(i)
  // ── 부위별 보기와 찾기 ─────────────────────
  Raid.values = trailValues
  const alias = { helm: '투구 헬멧', ear: '귀걸이', belt: '허리띠', badge: '배지', armor: '방어구 옷', neck: '장신구', ring: '장신구' }
  const fits = (i, words) => {
    const g = gear[i],
      c = contents[g.group]
    const text = [name(i), c?.set, c?.name, slots[g.slot], alias[g.slot], g.weapon && arms[g.kind]?.[0], ranks[rank(i)], g.skill, g.tip, ...[g.element, g.second].filter(Boolean).map((k) => elements[k][0] + '속성'), ...numbers(i), ...Object.keys(g.recipe || {}).map(itemName)].join(' ').replace(/\s/g, '').toLowerCase()
    return words.every((w) => text.includes(w))
  }
  const payable = (i) => !R.items[i] && (ready(i) || S.gold >= (Raid.quote(S, i)?.sum ?? Infinity) || S.gold >= (gear[i].special ? Infinity : gear[i].price))
  let zone
  function craft(body) {
    const field = el(body, 'label', 'ar-search')
    field.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6"/></svg>'
    const input = el(field, 'input')
    input.type = 'search'
    input.placeholder = '장비, 세트, 효과 찾기'
    input.ariaLabel = '장비 찾기'
    input.maxLength = 20
    input.autocomplete = 'off'
    input.enterKeyHint = 'search'
    input.value = query
    // 한글을 조합하는 동안 입력 칸은 그대로 두고 아래 목록만 바꾼다.
    input.oninput = () => {
      query = input.value
      // 찾기는 모든 부위에서 한다.
      if (query.trim() && lane) {
        lane = ''
        only = 'all'
        panel.querySelectorAll('.ar-stage .picked').forEach((e) => e.classList.remove('picked'))
      }
      nav.querySelectorAll('button').forEach((b) => (b.ariaPressed = String(!query.trim() && b.dataset.lane === (lane || 'set'))))
      fill()
    }
    input.onkeydown = (e) => {
      if (e.key === 'Enter' && !e.isComposing) input.blur()
    }
    const nav = el(body, 'div', 'ar-lanes')
    nav.ariaLabel = '부위 고르기'
    for (const slot of ['', ...lanes]) {
      const b = button(nav, '', null, () => look(slot))
      b.append(GearArt.item(slot ? gear.findIndex((g) => g.crafted && g.slot === slot) : 9))
      if (!slot) b.firstChild.replaceWith(Object.assign(new Image(), { src: 'art/expedition/vault.webp', alt: '' }))
      el(b, 'span', '', slot ? slots[slot] : '세트별')
      b.ariaPressed = String(!query.trim() && lane === slot)
      b.dataset.lane = slot || 'set'
    }
    zone = el(body, 'div', 'ar-zone')
    fill()
  }
  function fill() {
    zone.replaceChildren()
    const words = query.toLowerCase().split(/\s+/).filter(Boolean)
    if (!lane && !words.length) return setView(zone)
    const all = gear.map((g, i) => i).filter((i) => (!lane || gear[i].slot === lane) && fits(i, words))
    const tests = { all: () => true, want: (i) => !R.items[i], pay: payable }
    const head = el(zone, 'div', 'ar-section-title')
    el(head, 'b', '', (lane ? slots[lane] : '찾은 장비') + ' ' + all.length + '개')
    el(head, 'small', '', '보유 ' + all.filter((i) => R.items[i]).length + ' / ' + all.length)
    const nav = el(zone, 'div', 'ar-filters ar-only')
    for (const [key, label] of [['all', '전체'], ['want', '안 가진 것'], ['pay', '지금 살 수 있는 것']]) {
      const b = button(nav, '', label, () => {
        only = key
        fill()
      })
      b.ariaPressed = String(only === key)
    }
    // 입은 것, 만들 수 있는 것, 가진 것, 살 수 있는 것 순서로 놓는다.
    const turn = (i) => (worn(i) ? 0 : ready(i) ? 1 : R.items[i] ? 2 : payable(i) ? 3 : 4)
    const list = all.filter(tests[only]).sort((a, b) => turn(a) - turn(b) || (turn(a) === 2 ? rank(b) - rank(a) : rank(a) - rank(b)) || a - b)
    for (const i of list) card(zone, i, true)
    if (!list.length) el(zone, 'p', 'ar-none-found', words.length ? '‘' + query.trim() + '’에 맞는 장비가 없어요. 세트나 효과 이름으로도 찾아보세요.' : only === 'pay' ? '지금 골드로 살 수 있는 장비가 없어요.' : '모두 모았어요!')
  }
  // 모자란 재료까지 골드로 치르고 바로 갖는다.
  function shop(i, direct) {
    if (!(direct ? Raid.acquire(S, i, 'buy') : Raid.order(S, i))) return
    birth(i, () => shop(i, direct))
    commit(gear[i].name + ' 구매! ' + (worn(i) && R.items[i] === born.item ? '바로 착용했어요' : '인벤토리에 넣었어요'), i)
  }
  function setView(body) {
    const heading = el(body,'div','ar-section-title')
    el(heading,'b','','제작 세트')
    const jump = el(heading,'select','ar-jump')
    jump.ariaLabel = '제작 세트 선택'
    contents.forEach((set,i)=>{
      const option = el(jump,'option','',set.set+'  ·  '+set.ids.filter(id=>R.items[id]).length+'/'+set.ids.length)
      option.value = i
      option.selected = i === group
      Picker.dress(option, { art: () => (set.part ? GearArt.part(set.part[0]) : GearArt.item(57)), name: set.set, sub: set.name || '', big: set.ids.filter(id=>R.items[id]).length+'/'+set.ids.length })
    })
    jump.onchange = () => { group = Number(jump.value); flash = ''; paint() }
    const nav = el(body, 'div', 'ar-places')
    nav.ariaLabel = '세트별 보유 장비 수'
    contents.forEach((c, k) => {
      const b = button(nav, '', null, () => {
        group = k
        flash = ''
        paint()
      })
      b.style.setProperty('--tone',c.colors[0])
      const ownedCount = c.ids.filter(i=>R.items[i]).length
      b.classList.toggle('complete',ownedCount === c.ids.length)
      b.append(c.part ? GearArt.part(c.part[0]) : GearArt.item(57))
      el(b, 'span', '', c.set)
      el(b, 'small', '', '보유 '+ownedCount+'/'+c.ids.length)
      b.ariaLabel = c.set+' 세트 · '+c.ids.length+'개 중 '+ownedCount+'개 보유'+(c.ids.some(ready)?' · 제작 가능':'')
      if (c.ids.some(ready)) el(b, 'i', 'ar-new', '!')
      b.ariaPressed = String(group === k)
      b.dataset.set = c.key
    })
    const c = contents[group],
      on = Raid.pieces(R, group)
    if(c.part)gradesAt(body,c,c.ids[0],true)
    const head = el(body, 'section', 'ar-origin')
    head.style.setProperty('--tone', c.colors[0])
    if (c.part) head.append(GearArt.part(c.part[0]))
    else {
      const row = el(head, 'span', 'ar-trophies')
      Raid.trophies.forEach(([k]) => row.append(GearArt.part(k)))
    }
    const words = el(head, 'div')
    el(words,'span','ar-source',c.name)
    el(words, 'b', '', c.set + ' 세트')
    el(words, 'small', '', c.part ? c.how + ' ' + c.part[1] + '을 얻어요'.replace(/^을/, josa(c.part[1])) : '원정에서 이긴 보스마다 다른 재료를 줘요')
    if (c.part) el(words, 'span', 'ar-held', c.part[1]+' '+comma(Raid.stock(S,c.part[0]))+'개 보유')
    button(head, 'ar-go', '가기 ›', () => seek(c)).ariaLabel = c.name+' 가기'
    const info = el(body,'div','ar-step-label')
    el(info,'b','','세트 효과')
    el(info,'span','','착용 '+on+' / '+c.ids.length)
    const steps = el(body, 'ul', 'ar-steps')
    c.steps.forEach((n, k) => {
      const li = el(steps, 'li', on >= n ? 'on' : '')
      el(li, 'b', '', n + '개')
      el(li, 'span', '', power(c.bonus[k]).join(' · '))
    })
    const recipes = el(body,'div','ar-section-title')
    el(recipes,'b','','제작 장비')
    const available = c.ids.filter(ready).length
    el(recipes,'small','',available?'제작 가능 '+available+'개':'보유 '+c.ids.filter(i=>R.items[i]).length+' / '+c.ids.length)
    for (const i of c.ids) card(body, i)
  }
  function card(body, i, wide) {
    const g = gear[i],
      c = contents[g.group],
      have = !!R.items[i]
    const task = wide ? { ...job(i), back: ['part', g.slot === lane ? lane : '', query] } : job(i)
    const box = el(body, 'section', 'ar-card ar-rank-' + rank(i) + (have ? ' have' : ''))
    box.dataset.made = i
    const face = el(box, 'span', 'ar-face')
    face.append(Raid.gearArt(i))
    const text = el(box, 'div', 'ar-words')
    const top = el(text, 'div', 'ar-name')
    el(top, 'b', '', wide ? name(i) : g.name)
    el(top, 'span', 'ar-rank', g.weapon ? arms[g.kind]?.[0] || slots.weapon : slots[g.slot])
    if (g.element) gems(top, g)
    el(text, 'span', 'ar-power', have ? numbers(i).join(' · ') : range(i).join(' · '))
    el(text, 'small', '', wide && c ? c.set + ' 세트 · ' + c.name : g.story || g.skill + ' · ' + g.tip)
    const need = el(box, 'div', 'ar-need')
    if (!have) window.Finder.chips(need, task)
    const acts = el(box, 'div', 'ar-acts')
    if (c?.part && (!wide || have)) button(acts, '', '등급 제작', () => openAsc(i))
    if (have) {
      const count = 1 + Raid.bagOf(R).filter((e) => e.g === i).length
      const can = Raid.canCraft(S, i) && S.gold >= Raid.craftCost(i) && Raid.roomy(R, i)
      button(acts, 'ar-buy iv-more-make', '하나 더 제작 ' + won(Raid.craftCost(i)), () => make(i), can).title = '능력치가 ' + range(i).join(', ') + ' 사이에서 새로 나와요'
      if (!can) {
        const miss = window.Finder.lacking(g.recipe)
        if (miss.length) button(acts, '', '재료 얻으러', () => window.Finder.fetch(miss[0], { ...task, gear: undefined }))
      }
      button(acts,'','한계돌파',()=>limitHome(i))
      el(text, 'small', 'iv-have', '보유 ' + count + '점 · 새로 만들면 ' + range(i).join(' · '))
      if (wide && worn(i)) {
        button(acts, '', '벗기', () => wear(i))
        button(acts, 'green', '강화', () => forge(i))
      } else button(acts, worn(i) ? '' : 'green', worn(i) ? '착용 중' : '착용', () => wear(i), !worn(i))
      reveal(box, i, (msg) => commit(msg, i))
      return
    }
    const fee = Raid.craftCost(i),
      short = window.Finder.lacking(g.recipe),
      deal = short.length ? Raid.quote(S, i) : null
    if (!g.special && g.price) button(acts, 'ar-buy', '구매 ' + won(g.price), () => shop(i, true), S.gold >= g.price)
    else if (deal) button(acts, 'ar-buy', '바로 구매 ' + won(deal.sum), () => shop(i), S.gold >= deal.sum).title = '없는 재료 ' + Object.entries(deal.short).map(([k, n]) => itemName(k) + ' ' + n + '개').join(', ') + '를 사서 만들어요'
    if (!deal || !wide) button(acts, ready(i) ? 'green' : '', '제작 ' + won(fee), () => make(i), ready(i))
    // 모자란 재료 가운데 지금 갈 수 있는 곳부터 데려간다.
    const first = short.find((k) => !window.Finder.best(k).shut?.()) || short[0]
    if (first) button(acts, 'green ar-seek', '재료 얻으러', () => window.Finder.fetch(first, task)).ariaLabel = g.name + ' 재료 얻으러 가기'
    else if (S.gold < fee) button(acts, 'green ar-seek', '골드 벌러', () => window.Finder.ask('coin', { ...task, want: { coin: fee } }))
  }
  const josa = (word) => ((word.charCodeAt(word.length - 1) - 0xac00) % 28 ? '을' : '를')
  let ascSlot=0, tier=3
  function gradesAt(parent,c,i,compact=false,select) {
    const grid=el(parent,'div','quality-grid')
    for(const j of Raid.gradeOrder.slice(1)){
      const plan=Raid.plan(S,i,j)
      const have=Raid.stock(S,plan.key)
      const b=button(grid,'quality-card q'+j,null,()=>{
        if(select)return select(j)
        if(compact)return openAsc(i,j)
        tier=j
        flash=''
        paint()
      })
      if(!compact)b.ariaPressed=String(j===tier)
      b.append(compact?itemArt(plan.key):GearArt.item(i,j))
      el(b,'b','',Raid.grades[j])
      el(b,'small','',compact?Raid.rates[j]+'% · '+comma(have)+'개':comma(have)+' / '+plan.amount+'개')
      el(b,'span','',compact?'제작 보기':!plan.room?'가방 가득':plan.max?'제작 가능':comma(plan.fee)+'G')
      b.ariaLabel=Raid.grades[j]+' '+c.part[1]+' 보유 '+have+'개, '+plan.amount+'개와 '+plan.fee+'골드 필요'
    }
  }
  function gather(c,i,j){
    const plan=Raid.plan(S,i,j)
    window.Finder.fetch(plan.key,{title:Raid.grades[j]+' '+gear[i].name,verb:'제작하러',
      want:{[plan.key]:plan.amount},back:['asc',i,j]})
  }
  function openAsc(i,j=3) {
    group=gear[i].group
    ascSlot=contents[group].ids.indexOf(i)
    tier=j
    page='asc'
    flash=''
    paint()
  }
  function asc(body) {
    if(!contents[group]?.part) group=0
    const c=contents[group], i=c.ids[ascSlot], g=gear[i], item=R.items[i]
    const stock=k=>R.materials[k]||0
    const qty=c.amount*(R.seals?.[c.key]?2:1)
    const card=el(body,'section','asc-room')
    const top=el(card,'div','asc-head')
    const jump=el(top,'select','ar-jump')
    jump.ariaLabel='자원을 모을 모드'
    Raid.modes.forEach((mode,j)=>{
      const op=el(jump,'option','',mode.name+' · '+mode.set)
      op.value=j
      op.selected=j===group
      Picker.dress(op, { art: () => itemArt(mode.keys[3]), name: mode.name, sub: mode.set + ' · 보유 재료 ' + Raid.gradeOrder.reduce((n, q) => n + stock(mode.keys[q]), 0) + '개' })
    })
    jump.onchange=()=>{group=Number(jump.value);flash='';paint()}
    button(top,'', Raid.grades[tier]+' 수집',()=>gather(c,i,tier))
    const loot=el(card,'div','asc-table')
    Raid.gradeOrder.forEach(j=>{
      const k=c.keys[j]
      const cell=el(loot,'div','quality q'+j)
      cell.append(itemArt(k))
      el(cell,'small','',Raid.grades[j])
      el(cell,'b','',comma(stock(k))+'개')
      el(cell,'em','',Raid.rates[j]+'%')
    })
    el(card,'p','asc-rule',c.how+' '+c.part[1]+' '+qty+'개 확정 · 위 확률로 한 등급 '+qty+'개 추가')
    const guide=el(card,'details','asc-guide')
    el(guide,'summary','','12개 모드 획득량과 확률표')
    const table=el(guide,'table')
    const header=el(table,'tr')
    for(const label of ['모드','소재','기본','추가']) el(header,'th','',label)
    for(const mode of Raid.modes) {
      const tr=el(table,'tr',mode===c?'selected':'')
      const n=mode.amount*(R.seals?.[mode.key]?2:1)
      for(const text of [mode.name,mode.part[1],n+'개',n+'개'])el(tr,'td','',text)
    }
    el(guide,'p','',Raid.gradeOrder.map(j=>Raid.grades[j]+' '+Raid.rates[j]+'%').join(' · '))
    el(guide,'p','','활동 보상 1회당 일반 소재와 추가 소재를 모두 받아요. 추가 등급은 매번 독립 추첨하며 특별 아이템은 수량만 2배로 늘려요.')
    gradesAt(card,c,i)
    const picks=el(card,'div','asc-picks')
    c.ids.forEach((id,col)=>{
      const b=button(picks,'q'+tier,null,()=>{ascSlot=col;flash='';paint()})
      b.ariaPressed=String(i===id)
      b.append(GearArt.item(id,tier))
      el(b,'span','',slots[gear[id].slot])
      el(b,'small','',Raid.title(R.items[id]) || (R.items[id]?'보유':'미보유'))
    })
    const hero=el(card,'div','asc-hero q'+tier)
    const display=el(hero,'div','asc-halo')
    display.append(GearArt.item(i,tier))
    const words=el(hero,'div','asc-copy')
    const have=Raid.stars(item)
    const plan=Raid.plan(S,i,tier)
    const next={...item,grade:tier,myth:plan.more?false:item?.myth}
    if(!plan.more)Raid.setStage(next,Math.max(tier===3?1:0,Raid.limitLevel(item)))
    el(words,'small','',Raid.grades[tier]+' · '+c.set+' 세트'+(item?.level?' · +'+item.level+' 유지':''))
    el(words,'h3','',g.name)
    if(item)el(words,'span','','현재 '+numbers(i).join(' · '))
    if(plan.more)el(words,'b','','새로 만들면 '+range(i,{grade:tier}).join(' · '))
    else el(words,'b','',(tier===3?'★'+Raid.stars(next)+' ':'제작 후 ')+(item?numbers(i,item.level,next):range(i,next)).join(' · '))
    if(tier===3){
      const gallery=el(hero,'section','star-gallery')
      const caption=el(gallery,'div','star-caption')
      caption.setAttribute('aria-live','polite')
      const choices=el(gallery,'div','star-choices')
      let divine=!!item?.myth,preview=have||1
      const toggle=button(gallery,'my-preview','신화 외형',()=>{divine=!divine;show(preview)})
      const show=j=>{
        preview=j
        toggle.ariaPressed=String(divine)
        toggle.textContent=divine?'초월 외형 보기':'신화 외형 보기'
        display.replaceChildren(GearArt.item(i,tier,j,divine))
        caption.textContent=(divine?'신화':'초월')+'  ·  '+j+'성 '+(divine?MythArt.label(i,j):StarArt.label(j))+(have===j && divine===!!item?.myth?'  (현재)':'')
        Array.from(choices.children).forEach((b,k)=>b.setAttribute('aria-pressed',String(j===k+1)))
      }
      for(let j=1;j<=10;j++){
        const b=el(choices,'button')
        b.type='button'
        b.setAttribute('aria-label',j+'성 '+StarArt.label(j)+' 미리보기')
        const crest=el(b,'img')
        crest.alt=''
        crest.src=StarArt.src(j)
        el(b,'span','',j+'성')
        b.onclick=()=>show(j)
      }
      show(have||1)
      const meter=el(card,'div','asc-track')
      const stars=el(meter,'div','asc-stars')
      for(let j=1;j<=10;j++)el(stars,'span',have>=j?'lit':'','★')
      el(meter,'b','',have===10?'10성 달성':have?'한계돌파 '+have+'단계 · ★'+have:'만들면 한계돌파 1단계 · ★1')
      el(meter,'small','','별은 아래 한계돌파로 올려요. 한 단계에 별 하나예요.')
      el(meter,'small','','같은 세트 초월 2개 착용 시 날개와 오라 · 3개는 문장과 광륜 추가')
      el(meter,'small','','보스전에서 세트마다 궁극기 해금 · 3개 착용 시 궁극기 위력과 피해 상한 15% 증가')
      el(meter,'small','','궁극기 후 내 차례 3번 동안 변신 · 재사용 시 갱신 · 쓰러지면 해제')
    }
    const make=()=>{
      const fresh=plan.more||!item
      if(!Raid.shape(S,i,tier,1))return
      if(fresh)birth(i,()=>{
        const p=Raid.plan(S,i,tier)
        if(p.max)make()
        else commit(p.room?'재료나 골드가 모자라요':'가방이 가득 찼어요',i)
      })
      commit(g.name+' '+Raid.grades[tier]+(fresh?' 1점 제작 완료':' 승급!'),i)
      Paint.reward(panel.querySelector('.asc-halo'),'완성')
    }
    if(plan.room){
      const label=itemName(plan.key)
      el(card,'p','asc-cost',label+' '+plan.amount+'개 · '+comma(plan.fee)+'골드 / 1점')
      const actions=el(card,'div','asc-buttons')
      const short=stock(plan.key)<plan.amount
      button(actions,'',Raid.grades[tier]+' 재료 찾기',()=>gather(c,i,tier))
      button(actions,'asc-main',plan.max?(plan.more?'하나 더 제작':item?'등급 승급':'1점 제작'):short?'재료 '+(plan.amount-stock(plan.key))+'개 부족':'골드 부족',()=>make(),plan.max>0)
    } else el(card,'p','asc-cost','가방이 가득 찼어요. 인벤토리에서 안 쓰는 장비를 분해해 주세요.')
    reveal(card,i,msg=>commit(msg,i))
    if(item)limitPanel(card,i)
    if(item){
      const actions=el(card,'div','asc-buttons')
      button(actions,'',worn(i)?'착용 해제':'착용',()=>wear(i))
      button(actions,'','강화소',()=>forge(i))
      button(actions,'','주문서',()=>{panel.close();window.Scrolls.open(i)})
      if(R.weapon>=0)button(actions,'','월드 보스',()=>{panel.close();window.Lair.openWorld()})
    }
    if(tier===3){
      const {r,needs,fee,ready}=Raid.mythPlan(S,i)
      const myth=el(card,'section','myth-forge')
      myth.style.setProperty('--jewel',r.color)
      const head=el(myth,'div','myth-heading')
      head.append(Raid.relicArt(r))
      const text=el(head,'div')
      el(text,'small','',r.boss+' · '+(item?.myth?'제작 완료':'신화 제작'))
      el(text,'strong','','신화 · '+g.name)
      el(myth,'p','','초월 등급 보너스 +25% · 한계돌파와 강화, 주문서, 세트 기술 유지')
      if(!item?.myth){
        el(myth,'p','','초월 한계돌파 3단계 이상 필요 · 현재 '+Raid.stars(item)+'단계 / '+comma(fee)+'골드')
        const row=el(myth,'div','asc-buttons')
        for(const [key,n] of needs){
          const b=button(row,'',itemName(key)+' '+stock(key)+'/'+n,()=>{
            window.Finder.fetch(key,{title:'신화 · '+g.name,verb:'제작하러',want:Object.fromEntries(needs),back:['asc',i,3]})
          })
          b.prepend(itemArt(key))
        }
        button(myth,'myth-create',ready?'신화 장비 제작':'재료와 조건을 확인하세요',()=>{
          if(Raid.myth(S,i))commit('신화 · '+g.name+' 완성!',i)
        },ready)
      }else el(myth,'p','','한계돌파를 하면 신화 장비의 별도 올라가요.')
    }
    const extra=el(card,'section','asc-seal')
    const icon=el(extra,'img','asc-seal-icon')
    icon.alt=''
    icon.src='art/expedition/asc-seal-'+group+'.webp'
    const note=el(extra,'div')
    el(note,'b','',c.seal)
    el(note,'small','',c.name+' 확정 · 추가 소재 영구 2배')
    const recipe=Raid.sealRecipe(c)
    if(!R.seals?.[c.key])el(note,'small','',recipe.map(([k,n])=>Raid.grades[quality(k)]+' '+n+'개').join(' + '))
    button(extra,'',R.seals?.[c.key]?'적용 중':'제작',()=>{
      if(Raid.seal(S,c))commit(c.seal+' 완성 · 획득량 2배!')
    },!R.seals?.[c.key] && recipe.every(([k,n])=>stock(k)>=n))
    el(card,'h3','asc-sub','재료 정제')
    for(const [j,target,cost] of Raid.refining){
      const line=el(card,'div','asc-refine')
      el(line,'span','',Raid.grades[j]+' '+cost+'개 → '+Raid.grades[target]+' 1개')
      const available=Math.floor(stock(c.keys[j])/cost)
      const refine=n=>{if(Raid.refine(S,c,j,n))commit(itemName(c.keys[target])+' '+n+'개 정제 완료')}
      button(line,'','1회',()=>refine(1),available>0)
      if(available>1)button(line,'',Math.min(10,available)+'회',()=>refine(Math.min(10,available)))
    }
  }
  function stock(body) {
    el(body, 'p', 'ar-note', '놀이마다 재료가 달라요. 누르면 장비를 보여 주고, 가기를 누르면 바로 떠나요.')
    const grid = el(body, 'div', 'ar-parts')
    const row = (k, from, how, go, leave) => {
      const n = Raid.stock(S, k)
      const line = el(grid, 'div', 'ar-part')
      const b = button(line, n ? '' : 'none', null, go)
      button(line, 'ar-leave', '가기', leave).ariaLabel = itemName(k) + ' 얻으러 가기'
      b.append(itemArt(k))
      const t = el(b, 'span')
      el(t, 'b', '', itemName(k))
      el(t, 'small', '', from + ' · ' + how)
      el(b, 'em', '', comma(n))
      b.dataset.part = k
    }
    const open = (k) => () => {
      group = k
      lane = query = ''
      page = 'craft'
      paint()
    }
    contents.forEach((c, k) => c.part && row(c.part[0], c.name, c.how, open(k), () => seek(c)))
    Raid.trophies.forEach(([k], i) => row(k, window.Lair.bosses[i]?.short || '보스 원정', '원정에서 이기면', open(contents.length - 1), () => window.Finder.fetch(k, { title: itemName(k), verb: '창고로', want: { [k]: Raid.stock(S, k) + 1 }, back: ['stock'] })))
    el(body, 'h3', 'ar-sub', '함께 쓰는 재료')
    const more = el(body, 'div', 'ar-goods')
    const used = [...new Set(gear.flatMap((g) => (g.crafted ? Object.keys(g.recipe) : [])))].filter((k) => !parts[k])
    for (const k of [...used, ...Object.keys(Raid.materials)]) {
      const chip = button(more, '', null, () => window.Finder.ask(k, { title: '함께 쓰는 재료', verb: '창고로', want: { [k]: Raid.stock(S, k) + 5 }, back: ['stock'] }))
      chip.append(itemArt(k))
      chip.ariaLabel = itemName(k) + ' ' + Raid.stock(S, k) + '개 · 얻는 곳 보기'
      el(chip, 'span', '', itemName(k))
      el(chip, 'b', '', comma(Raid.stock(S, k)))
    }
    el(body, 'small', 'ar-note', '재료를 누르면 얻는 곳을 알려 줘요.')
  }
  // 골드는 손님이 올 때마다 바뀐다. 만들 수 있는 장비가 달라질 때만 화면을 다시 그린다.
  const makers = gear.map((g, i) => i).filter((i) => gear[i].crafted)
  const key = () => [page==='asc'?Math.min(512,Math.floor(S.gold/[1,1500,6000,20000,3200][tier])):0,makers.filter((i) => S.gold >= Raid.craftCost(i)).length, page === 'craft' ? gear.filter((g, i) => payable(i)).length : 0, JSON.stringify(R.materials), JSON.stringify(R.items), JSON.stringify(R.bag), R.potions, R.shards, JSON.stringify(S.forest.items), !!window.Admin?.on?.(), window.Awards.equipped(), window.Status.level()].join()
  function cash() {
    const text = won(S.gold)
    const at = panel.querySelector('.ar-coins')
    if (at && at.textContent !== text) at.textContent = text
  }
  // 누르거나 넘기는 동안 화면을 새로 그리면 손을 놓치므로 잠시 기다린다.
  let held = false,
    moved = 0
  for (const t of ['pointerdown', 'touchstart']) panel.addEventListener(t, () => (held = true), { passive: true })
  for (const t of ['pointerup', 'touchend', 'touchcancel']) addEventListener(t, () => (held = false))
  panel.addEventListener('scroll', () => (moved = performance.now()), { capture: true, passive: true })
  const busy = () => held || performance.now() - moved < 500
  function paint() {
    const refocus = keepFocus(panel)
    // 넓은 화면은 오른쪽 칸이, 좁은 화면은 창 전체가 움직이므로 두 곳을 모두 기억한다.
    const keep = panel.querySelector('.ar-page')?.scrollTop || 0,
      slid = panel.querySelector('.ar-body')?.scrollTop || 0,
      kept = panel.dataset.at,
      rail = panel.querySelector('.ar-places')?.scrollLeft || 0,
      cells = panel.querySelector('.iv-grid')?.scrollTop || 0
    last = key()
    panel.dataset.at = page + (page === 'craft' ? lane || group : page === 'bag' ? sack : '')
    panel.replaceChildren()
    const head = el(panel, 'div', 'ar-head')
    const mark = el(head, 'span', 'ar-mark')
    mark.innerHTML = chest
    const words = el(head, 'div')
    el(words, 'h2', '', '장비 창고').id = 'vault-label'
    const purse = el(words, 'small', 'ar-purse')
    el(purse,'span','','장비 '+owned().length+'점')
    el(purse,'span','ar-coins')
    cash()
    const nav = el(head, 'div', 'ar-tabs')
    for (const [k, label] of [['bag', '인벤토리'], ['craft', '제작'], ['stock', '재료'], ['asc','등급 제작']]) {
      const b = button(nav, '', label, () => {
        page = k
        flash = ''
        born = null
        breaking = false
        paint()
      })
      const icon = document.createElement('img')
      icon.alt = ''
      icon.src = 'art/expedition/'+({bag:'satchel',craft:'anvil',stock:'core',asc:'star'})[k]+'.webp'
      b.prepend(icon)
      b.ariaPressed = String(page === k)
      if (k === 'craft' && gear.some((g, i) => g.crafted && ready(i))) el(b, 'i', 'ar-new', '!')
    }
    button(head, 'grove-close', '×', () => panel.close()).ariaLabel = '장비 창고 닫기'
    const body = el(panel, 'div', 'ar-body')
    if(page!=='asc') mirror(body)
    const main = el(body, 'div', 'ar-page')
    if (flash) el(main, 'p', 'ar-flash', flash).role = 'status'
    ;({ bag, craft, stock, asc })[page](main)
    const same = kept === panel.dataset.at
    const selected=main.querySelector('.ar-strip .picked')
    if(selected)selected.parentNode.scrollLeft=selected.offsetLeft-10
    const rails = panel.querySelector('.ar-places')
    if (rails) {
      const on = rails.querySelector('[aria-pressed=true]')
      rails.scrollLeft = same ? rail : on.offsetLeft - (rails.clientWidth - on.offsetWidth)/2
    }
    main.scrollTop = same ? keep : 0
    if (same && panel.querySelector('.iv-grid')) panel.querySelector('.iv-grid').scrollTop = cells
    // 세트를 바꾸면 새 재료 안내부터 보여 준다.
    body.scrollTop = same ? slid : 0
    if (page === 'bag') D.seen = crafted()
    refocus()
  }
  const chest = '<img src="art/expedition/vault.webp" alt="">'
  function show(at, set, keepQuery=false) {
    if (panel.open) return
    if (at) page = at
    if(!at){page='bag';filter='all';sack='gear'}
    if (at === 'craft' && !keepQuery) lane = query = ''
    if (contents[set]) group = set
    if (at==='asc' && contents[set]?.part) ascSlot=0
    flash = ''
    born = null
    breaking = false
    count()
    paint()
    panel.showModal()
    const selected=panel.querySelector('.ar-strip .picked')
    if(selected)selected.parentNode.scrollLeft=selected.offsetLeft-10
    const rail = panel.querySelector('.ar-places')
    const active = rail?.querySelector('[aria-pressed=true]')
    if (active) rail.scrollLeft = active.offsetLeft - (rail.clientWidth - active.offsetWidth)/2
  }
  panel.addEventListener('close', () => !panel.open && panel.replaceChildren())
  panel.addEventListener('click', (e) => {
    if (e.target !== panel) return
    const { left, top, right, bottom } = panel.getBoundingClientRect()
    if (e.clientX < left || e.clientX > right || e.clientY < top || e.clientY > bottom) panel.close()
  })
  const launch = document.createElement('button')
  launch.id = 'to-vault'
  launch.type = 'button'
  launch.setAttribute('aria-controls', 'vault')
  launch.setAttribute('aria-haspopup', 'dialog')
  launch.innerHTML = chest + '<span>장비 창고</span>'
  launch.ariaLabel = launch.title = '장비 창고 (G)'
  launch.onclick = () => show()
  $('#to-status').after(launch)
  document.addEventListener('keydown', (e) => {
    if (!e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && 'gi'.includes(e.key.toLowerCase()) && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && !$('dialog[open]') && !main.inert) launch.click()
  })
  let outfit = ''
  function tick() {
    // 다른 화면에서 장비가 바뀌어도 효과를 바로 다시 센다.
    const now = JSON.stringify([R.weapon, R.armor, R.wear, Raid.wearing(R).map((i) => [R.items[i].level,R.items[i].grade,R.items[i].copies,R.items[i].myth,R.items[i].breakLevel,R.items[i].sc,R.items[i].roll])])
    if (now !== outfit) {
      outfit = now
      count()
    }
    if (!panel.open) return
    cash()
    for(const b of panel.querySelectorAll('[data-limit-gear]'))b.disabled=!Raid.limitPlan(S,Number(b.dataset.limitGear))?.ready
    if (key() === last || busy()) return
    // 찾는 말을 쓰는 중이면 목록만 새로 고친다.
    if (panel.querySelector('.ar-search input:focus')) (last = key()), fill()
    else paint()
  }
  function ascend(i,j=3){
    if(!Raid.source(i))return
    ascSlot=contents[gear[i].group].ids.indexOf(i)
    group=gear[i].group
    tier=Raid.gradeOrder.slice(1).includes(j)?j:3
    show('asc')
  }
  // 다른 화면에서 한 부위만 펼쳐 연다.
  function browse(slot, word = '') {
    if (!slots[slot] && !word) return show('craft')
    if (panel.open) return look(slot)
    page = 'craft'
    lane = slot || ''
    query = String(word)
    only = 'all'
    show('craft',undefined,true)
  }
  function effects(){
    const lines=power(sums).map(t=>'장비 · '+t)
    const passive=Raid.collection(R)
    for(const [k,n] of Object.entries(passive)){
      if(n)lines.push('장비 보유 · '+statName[k]+' +'+comma(n))
    }
    return lines
  }
  return { tick, boost, show, browse, ascend, gradesAt, limitPanel, limitHome, reveal, birth, range, statLines, quality: quality2, name, find, task, trophy, itemArt, itemName, tile, numbers, ranks, rank, crafted, effects, found: () => Object.values(D.found).reduce((a, b) => a + b, 0) }
})()
