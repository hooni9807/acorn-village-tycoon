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
  const rank = i => Raid.collectionRank(i,R.items[i])
  const statName={attack:'공격',defense:'방어',max:'체력'}
  function passiveLabel(i){
    const {stat,value}=Raid.collectionBonus(i,R.items[i])
    return statName[stat]+' +'+value
  }
  const worn = (i) => Raid.worn(R, gear[i].slot) === i
  const name = (i) => (R.items[i]?.myth?'신화 ':'')+(Raid.stars(R.items[i])?'★'+Raid.stars(R.items[i])+' ':'')+gear[i].name + (R.items[i]?.level ? ' +' + R.items[i].level : '')
  // 재료 이름과 그림은 숲 재료, 토벌 소재, 놀이 재료를 한곳에서 찾는다.
  const quality = k => Number(String(k).split('_')[1]) || 0
  const itemName = (k) => (/^meal\d+$/.test(k)?Kitchen.recipes[+k.slice(4)]?.name:null) || window.Kitchen?.extras[k]?.[0] || Raid.mythDrops.find(r=>r.key===k)?.name || (quality(k) && parts[k.split('_')[0]] ? Raid.grades[quality(k)]+' '+parts[k.split('_')[0]].name : parts[k]?.name || Raid.materials[k]?.name || Raid.goods[k]?.name || trailItems[k])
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
    if (Raid.goods[k]) return GearArt.good(k)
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
  const filters = [
    ['all', '전체', () => true],
    ['weapon', '무기', (g) => g.weapon],
    ['cloth', '방어구', (g) => g.slot === 'armor' || g.slot === 'helm'],
    ['jewel', '장신구', (g) => Raid.accessories.includes(g.slot)],
  ]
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
  function tile(parent, i, run, cls = '') {
    const b = button(parent, 'ar-tile ar-rank-' + rank(i) + cls, null, run)
    b.append(Raid.gearArt(i))
    b.dataset.gear = i
    if (Raid.stars(R.items[i])) el(b,'span','asc-star','★'+Raid.stars(R.items[i]))
    if (R.items[i]?.level) el(b, 'span', 'ar-plus', '+' + R.items[i].level)
    b.ariaLabel = name(i) + ', ' + ranks[rank(i)] + ' ' + slots[gear[i].slot]
    return b
  }
  const power = (list) => Object.entries(list).map(([k, n]) => window.Feats.effect(k, n))
  function numbers(i, level = R.items[i]?.level || 0, item=R.items[i]) {
    const g = gear[i]
    if (g.weapon) return ['공격 ' + Raid.attr(i, level,item)]
    if (g.slot === 'armor' || g.slot === 'helm') return ['방어 ' + Raid.attr(i,level,item), '체력 +' + Raid.vitality(i,level,item)]
    return power(Raid.powers(i,level,item))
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
    if (!(Raid.acquire(S, i, 'craft'))) return
    commit(gear[i].name + (worn(i) ? ' 완성! 바로 착용했어요' : ' 완성! 창고에 넣었어요'), i)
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
      el(card,'small','','벗어도 유지 · 같은 장비는 한 번만 적용')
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
  // 초월 성급 합성용 수량과 돌파용 예비 무기는 서로 차감하지 않는다.
  function limitPanel(parent,i,done=commit){
    const p=Raid.duplicatePlan(S,i)
    if(!p)return
    const item=R.items[i],n=p.level, grade=item.myth?'신화':Raid.grades[p.grade]
    const box=el(parent,'section','weapon-limit q'+p.grade)
    const head=el(box,'div','limit-head')
    head.append(Raid.gearArt(i))
    const text=el(head,'div')
    el(text,'small','',grade+' · 무기 한계돌파')
    el(text,'b','',gear[i].name)
    el(head,'strong','',n===10?'MAX':n+' / 10')
    const rail=el(box,'div','limit-rail')
    rail.ariaLabel='한계돌파 '+n+'단계'
    for(let j=1;j<=10;j++){
      const stone=el(rail,'i',j<=n?'lit':j<=n+p.copies?'ready':'',j%5?'':j)
      stone.title=j+'단계 · 공격 +'+Raid.limitBonus(j)+'% · 추가 +'+(j*2)
    }
    const stats=el(box,'div','limit-stats')
    const stat=j=>Raid.attr(i,item.level,{...item,breakLevel:j})
    el(stats,'span','','무기 공격 '+comma(stat(n))+(n<10?' → '+comma(stat(n+1)):''))
    el(stats,'b','',n===10?'최대 돌파':(n+1)+'단계 +'+Raid.limitBonus(n+1)+'% · +'+2*(n+1))
    if(n===10)return
    el(box,'p','','같은 무기·등급 1점으로 확정 돌파 · 단계마다 보스 피해 상한 +1% · 5·10단계 공격 추가 +5%')
    if(p.grade===5)el(box,'p','','신화 예비 무기에는 보스 전용 소재가 1개 필요해요.')
    else if(p.grade===3)el(box,'p','','초월 성급 합성과 별도예요. 별 수와 관계없이 초월 1점으로 돌파해요.')
    else if(Raid.source(i))el(box,'p','','승급 시 남은 예비 무기는 먼저 합성하고 돌파 단계를 이어받아요.')
    if(p.room){
      const needs=el(box,'div','limit-needs')
      for(const [key,count] of Object.entries(p.needs)){
        const have=Raid.stock(S,key)
        const chip=button(needs,have>=count?'enough':'missing',null,()=>{
          window.Finder.fetch(key,{title:gear[i].name+' 돌파',verb:'제작하러',want:{...p.needs},back:['limit',i]})
        })
        chip.append(itemArt(key))
        el(chip,'span','',itemName(key)+' '+comma(have)+'/'+count)
      }
    }
    const actions=el(box,'div','limit-actions')
    const create=()=>{
      if(Raid.duplicate(S,i))done(gear[i].name+' 예비 무기 제작 완료',i)
    }
    const merge=count=>{
      if(!Raid.mergeWeapon(R,i,count))return
      const area=parent.closest('dialog')
      done(gear[i].name+' · 한계돌파 '+(n+count)+'단계!',i)
      const art=area?.querySelector('.limit-head .equipment')
      if(art)Paint.reward(art,'돌파 +'+count)
    }
    if(p.room){
      const craft=button(actions,'limit-create',null,()=>create(),p.ready)
      craft.dataset.limitWeapon=i
      el(craft,'b','','예비 무기 제작')
      el(craft,'small','',comma(p.fee)+'골드')
    }
    button(actions,'limit-merge','합성 · 보유 '+p.copies+'점',()=>merge(1),p.copies>0)
    if(p.copies>1)button(actions,'limit-merge','모두 합성',()=>merge(p.copies))
  }
  function limitHome(i){
    if(!R.items[i])return show('bag')
    pick=i
    filter='weapon'
    if(panel.open){page='bag';flash='';paint()}
    else show('bag')
    panel.querySelector('.weapon-limit')?.scrollIntoView({block:'center'})
  }
  function detail(body, i) {
    const g = gear[i]
    const box = el(body, 'section', 'ar-detail ar-rank-' + rank(i))
    box.dataset.made = i
    box.append(Raid.gearArt(i))
    const text = el(box, 'div', 'ar-words')
    const head = el(text, 'div', 'ar-name')
    el(head, 'b', '', name(i))
    el(head, 'span', 'ar-rank', ranks[rank(i)] + ' ' + (g.kind && arms[g.kind] ? arms[g.kind][0] : slots[g.slot]))
    if (g.element) gems(head, g)
    const mine = Raid.worn(R, g.slot)
    const now = numbers(i)
    const line = el(text, 'span', 'ar-power', '착용 시 · '+now.join(' · '))
    if (mine >= 0 && mine !== i && !Raid.accessories.includes(g.slot)) {
      const diff = Raid.attr(i, R.items[i].level,R.items[i]) - Raid.attr(mine,R.items[mine].level,R.items[mine])
      if (diff) el(line, 'em', diff > 0 ? 'up' : 'down', (diff > 0 ? '▲' : '▼') + Math.abs(diff))
    }
    el(text, 'small', '', g.weapon ? g.skill + ' · ' + g.tip : g.story || g.skill + ' · ' + g.tip)
    el(text,'span','ar-passive','✦ 보유 중 · '+passiveLabel(i))
    const acts = el(box, 'div', 'ar-acts')
    button(acts, worn(i) ? '' : 'green', worn(i) ? '벗기' : '착용', () => wear(i))
    if(worn(i)) button(acts, '', '강화', () => forge(i))
    if(Raid.source(i)) button(acts,'','등급 제작',()=>openAsc(i))
  }
  function bag(body) {
    const nav = el(body, 'div', 'ar-filters')
    for (const [key, label, test] of filters) {
      const b = button(nav, '', label, () => {
        filter = key
        paint()
      })
      el(b, 'small', '', String(owned().filter((i) => test(gear[i])).length))
      b.ariaPressed = String(filter === key)
    }
    const test = filters.find(([k]) => k === filter)[2]
    const list = owned().filter((i) => test(gear[i])).sort((a, b) => rank(b) - rank(a) || a - b)
    if (!list.length) {
      const empty = el(body, 'div', 'ar-empty')
      empty.append(GearArt.item(gear.findIndex((g) => g.crafted && test(g))))
      el(empty, 'p', '', '아직 비어 있어요. 놀이에서 모은 재료로 첫 장비를 만들어 보세요!')
      button(empty, 'green', '제작하러 가기', () => {
        page = 'craft'
        paint()
      })
      return
    }
    if (!list.includes(pick)) pick = list.find(worn) ?? list[0]
    const rack=el(body,'section','ar-rack')
    const selection=el(rack,'div','ar-selection')
    selection.role='status'
    const inspect=el(body,'div','ar-inspect')
    function inspectItem(){
      selection.replaceChildren()
      el(selection,'b','',(worn(pick)?'착용 중 · ':'')+name(pick))
      el(selection,'span','','보유 '+passiveLabel(pick))
      inspect.replaceChildren()
      detail(inspect,pick)
      if(gear[pick].weapon)limitPanel(inspect,pick)
    }
    function choose(i){
      pick=i
      flash=''
      body.querySelector('.ar-flash')?.remove()
      for(const b of rack.querySelectorAll('[data-gear]')){
        const active=Number(b.dataset.gear)===pick
        b.classList.toggle('picked',active)
        b.ariaPressed=String(active)
      }
      inspectItem()
      if(filter!=='all')inspect.firstElementChild.scrollIntoView({block:'nearest'})
    }
    for(const [key,label,matches] of filters.slice(1)){
      if(filter!=='all' && filter!==key)continue
      const items=list.filter(i=>matches(gear[i])).sort((a,b)=>Number(worn(b))-Number(worn(a)))
      const row=el(rack,'section','ar-drawer ar-'+key)
      const title=el(row,'div','ar-drawer-title')
      el(title,'b','',label)
      el(title,'small','',items.length+'점')
      const shelf=el(row,'div',filter==='all'?'ar-strip':'ar-matrix')
      if(!items.length){
        button(shelf,'ar-missing','제작소에서 찾기 ›',()=>look({weapon:'weapon',cloth:'armor',jewel:'ring'}[key]))
        continue
      }
      for (const i of items) {
        const b=tile(shelf,i,()=>choose(i),i===pick?' picked':'')
        b.title=b.ariaLabel+' · 보유 효과 '+passiveLabel(i)
        b.ariaPressed=String(i===pick)
        if(worn(i))el(b,'span','ar-worn','착용')
        if(!D.seen.includes(i)&&gear[i].crafted)el(b,'i','ar-new','!')
      }
    }
    inspectItem()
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
    commit(gear[i].name + (worn(i) ? ' 구매! 바로 착용했어요' : ' 구매! 창고에 넣었어요'), i)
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
    el(text, 'span', 'ar-power', numbers(i).join(' · '))
    el(text, 'small', '', wide && c ? c.set + ' 세트 · ' + c.name : g.story || g.skill + ' · ' + g.tip)
    const need = el(box, 'div', 'ar-need')
    if (!have) window.Finder.chips(need, task)
    const acts = el(box, 'div', 'ar-acts')
    if (c?.part && (!wide || have)) button(acts, '', '등급 제작', () => openAsc(i))
    if (have) {
      if(g.weapon)button(acts,'','중복 제작 · 돌파',()=>limitHome(i))
      if (wide && worn(i)) {
        button(acts, '', '벗기', () => wear(i))
        button(acts, 'green', '강화', () => forge(i))
      } else button(acts, worn(i) ? '' : 'green', worn(i) ? '착용 중' : '착용', () => wear(i), !worn(i))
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
      el(b,'span','',compact?'제작 보기':!plan.room?'보유 완료':plan.max?'제작 가능':comma(plan.fee)+'G')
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
    const have=Raid.stars(item), copies=item?.copies||0
    const next={grade:tier,breakLevel:Raid.limitLevel(item)+(item?.grade!==tier?(item?.spare?.count||0):0),copies:tier===3?Math.min(512,have?2**have:1):0}
    el(words,'small','',Raid.grades[tier]+' · '+c.set+' 세트'+(item?.level?' · +'+item.level+' 유지':''))
    el(words,'h3','',g.name)
    if(item)el(words,'span','','현재 '+numbers(i).join(' · '))
    if(Raid.plan(S,i,tier).room>0) {
      el(words,'b','',(tier===3?'★'+Raid.stars(next)+' ':'제작 후 ')+numbers(i,item?.level||0,next).join(' · '))
    }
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
      el(meter,'b','',have===10?'10성 달성':(have?have+'성 → '+(have+1)+'성':'초월 1성')+' · '+copies+' / '+next.copies+'점')
      el(meter,'small','','같은 세트 초월 2개 착용 시 날개와 오라 · 3개는 문장과 광륜 추가')
      el(meter,'small','','완성 세트 우선 · 세트 내 가장 낮은 성급으로 표시')
      el(meter,'small','','보스전에서 세트마다 궁극기 해금 · 3개 착용 시 궁극기 위력과 피해 상한 15% 증가')
      el(meter,'small','','궁극기 후 내 차례 3번 동안 변신 · 재사용 시 갱신 · 쓰러지면 해제')
      const bar=el(meter,'progress')
      bar.max=next.copies
      bar.value=copies
      const inventory=Array.from({length:10},(_,j)=>copies & (1<<j)?(j+1)+'성':'').filter(Boolean)
      el(meter,'small','',inventory.length?'보유 '+inventory.join(' · ')+' 각 1점  /  최고 성급 적용':'같은 장비 두 점을 만들면 2성이 돼요.')
      el(meter,'small','','같은 성급 2점은 자동 합성 · 10성까지 1성 512점 필요')
    }
    const plan=Raid.plan(S,i,tier)
    const make=n=>{
      if(!Raid.shape(S,i,tier,n))return
      const after=Raid.stars(R.items[i])
      commit(g.name+' '+(after>have?'★'+after+' 달성!':Raid.grades[tier]+' '+n+'점 제작 완료'),i)
      Paint.reward(panel.querySelector('.asc-halo'),after>have?'★'+after:'완성')
    }
    if(plan.room){
      const label=itemName(plan.key)
      el(card,'p','asc-cost',label+' '+plan.amount+'개 · '+comma(plan.fee)+'골드 / 1점')
      const actions=el(card,'div','asc-buttons')
      const short=stock(plan.key)<plan.amount
      button(actions,'',Raid.grades[tier]+' 재료 찾기',()=>gather(c,i,tier))
      button(actions,'asc-main',plan.max?(copies?'1점 더 제작':item?'등급 승급':'1점 제작'):short?'재료 '+(plan.amount-stock(plan.key))+'개 부족':'골드 부족',()=>make(1),plan.max>0)
      const batch=Math.min(next.copies-copies,plan.max)
      if(tier===3 && batch>1)button(actions,'asc-main',batch+'점 · '+comma(batch*plan.fee)+'골드',()=>make(batch))
    } else el(card,'p','asc-cost',tier===3?'초월 합성 완료':'이미 이 등급 이상을 보유하고 있어요.')
    if(item){
      const actions=el(card,'div','asc-buttons')
      button(actions,'',worn(i)?'착용 해제':'착용',()=>wear(i))
      if(worn(i))button(actions,'','강화소',()=>forge(i))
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
      el(myth,'p','','초월 등급 보너스 +25% · 성급과 강화, 돌파, 세트 기술 유지')
      if(!item?.myth){
        el(myth,'p','','초월 3성 이상 필요 · 현재 '+Raid.stars(item)+'성 / '+comma(fee)+'골드')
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
      }else el(myth,'p','','초월 장비를 추가 제작하면 신화 장비의 성급이 올라가요.')
    }
    if(item && g.weapon && item.grade===tier)limitPanel(card,i)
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
  const key = () => [page==='asc'?Math.min(512,Math.floor(S.gold/[1,1500,6000,20000,3200][tier])):0,makers.filter((i) => S.gold >= Raid.craftCost(i)).length, page === 'craft' ? gear.filter((g, i) => payable(i)).length : 0, JSON.stringify(R.materials), JSON.stringify(R.items), JSON.stringify(S.forest.items), !!window.Admin?.on?.(), window.Awards.equipped(), window.Status.level()].join()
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
      rail = panel.querySelector('.ar-places')?.scrollLeft || 0
    last = key()
    panel.dataset.at = page + (page === 'craft' ? lane || group : '')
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
    for (const [k, label] of [['bag', '창고'], ['craft', '제작'], ['stock', '재료'], ['asc','등급 제작']]) {
      const b = button(nav, '', label, () => {
        page = k
        flash = ''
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
    // 세트를 바꾸면 새 재료 안내부터 보여 준다.
    body.scrollTop = same ? slid : 0
    if (page === 'bag') D.seen = crafted()
    refocus()
  }
  const chest = '<img src="art/expedition/vault.webp" alt="">'
  function show(at, set, keepQuery=false) {
    if (panel.open) return
    if (at) page = at
    if(!at){page='bag';filter='all'}
    if (at === 'craft' && !keepQuery) lane = query = ''
    if (contents[set]) group = set
    if (at==='asc' && contents[set]?.part) ascSlot=0
    flash = ''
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
    if (!e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && e.key.toLowerCase() === 'g' && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && !$('dialog[open]') && !main.inert) launch.click()
  })
  let outfit = ''
  function tick() {
    // 다른 화면에서 장비가 바뀌어도 효과를 바로 다시 센다.
    const now = JSON.stringify([R.weapon, R.armor, R.wear, Raid.wearing(R).map((i) => [R.items[i].level,R.items[i].grade,R.items[i].copies,R.items[i].myth,R.items[i].breakLevel])])
    if (now !== outfit) {
      outfit = now
      count()
    }
    if (!panel.open) return
    cash()
    for(const b of panel.querySelectorAll('[data-limit-weapon]'))b.disabled=!Raid.duplicatePlan(S,Number(b.dataset.limitWeapon))?.ready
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
  return { tick, boost, show, browse, ascend, gradesAt, limitPanel, limitHome, find, task, trophy, itemArt, itemName, tile, numbers, ranks, rank, crafted, effects, found: () => Object.values(D.found).reduce((a, b) => a + b, 0) }
})()
