// 길찾기. 모자란 재료를 누르면 얻는 곳으로 바로 데려가고, 모으는 동안 진행 표시를 따라다니게 한다.
// 재료를 얻는 곳은 sources 한 곳에서만 정한다. 잠긴 곳은 way.js의 해금 조건 창으로 이어진다.
window.Finder = (() => {
  const el = (parent, tag, cls = '', text) => {
    const e = document.createElement(tag)
    e.className = cls
    if (text != null) e.textContent = text
    parent?.append(e)
    return e
  }
  const button = (parent, cls, text, run) => {
    const b = el(parent, 'button', cls, text)
    b.type = 'button'
    b.onclick = run
    return b
  }
  const comma = (n) => Math.floor(n).toLocaleString('ko-KR')
  const last = (word) => (word.charCodeAt(word.length - 1) - 0xac00) % 28
  const object = (word) => word + (last(word) ? '을' : '를')
  const flag = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22Q4 13.6 4 9.4A8 8 0 0 1 20 9.4Q20 13.6 12 22Z" fill="#e8553f" stroke="#4a2316" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="9.6" r="3" fill="#fff7dc"/></svg>`
  const check = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13L10 18L20 6" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`

  // ── 재료의 이름, 그림, 가진 수 ─────────────
  const cargo = ['산호', '호박석', '별조개']
  const special = { coin: ['골드', 0, () => S.gold], nuts: ['도토리', 1, () => S.nuts], cookies: ['쿠키', 2, () => S.cookies] }
  for(const [key,[label]] of Object.entries(window.Kitchen.extras)){
    special[key]=[label,0,()=>window.Kitchen.held(key)]
  }
  const boat = (k) => (/^cargo[0-2]$/.test(k) ? +k[5] : -1)
  const known = (k) => !!special[k] || boat(k) >= 0 || !!window.Armory.itemName(k)
  const name = (k) => special[k]?.[0] || cargo[boat(k)] || window.Armory.itemName(k)
  const held = (k) => (special[k] ? special[k][2]() : boat(k) >= 0 ? S.harbor.cargo[boat(k)] : Raid.stock(S, k)) || 0
  function art(k) {
    if(window.Kitchen.extras[k])return window.Kitchen.plate(window.Kitchen.recipes[k==='wildcap'?6:7])
    if (special[k]) return Paint.item(special[k][1])
    if (boat(k) >= 0) return Paint.portIcon(boat(k) + 1)
    return window.Armory.itemArt(k)
  }

  // ── 갈 수 있는 곳 ──────────────────────────
  function clear() {
    document.querySelectorAll('dialog[open]').forEach((d) => d.close())
  }
  const spot = (key) => {
    for (const [area, { spots }] of Roads.junctions.entries()) if (spots[key]) return { area, b: spots[key][0], name: spots[key][1] }
  }
  // 지도에 있는 곳: 닫힌 길이면 해금 조건을 보여 준다.
  const road = (key, title, arrive) => {
    const at = spot(key)
    return {
      name: title || at.name,
      art: () => Roads.copy(at.b.querySelector('.spot-art, .tales-art')),
      shut: () => window.Way.shut(at.b),
      needs: () => at.b.ariaDescription.replace('잠김 · ', ''),
      refuse: () => at.b.click(),
      go() {
        if (!arrive) return Roads.jump(at.area, key)
        Roads.jump(at.area)
        arrive()
      },
    }
  }
  const trail = (page, title, icon) => ({ name: title, art: () => Art.icon(icon), go: () => (Roads.jump(0), window.openTrail(page)) })
  const book = (page, title, icon) => ({ name: title, art: () => Paint.item(icon), go: () => (clear(), openPage(page)) })
  // 아직 이기지 못한 첫 보스. 모두 이겼다면 마지막에 보던 보스를 연다.
  const nextBoss = () => {
    const i = S.raid.progress.findIndex((p) => !p.wins)
    return i < 0 ? 4 : i
  }
  const places = {
    farm: { name: '도토리 농장', art: () => Paint.item(4), go: () => (clear(), moveTo(false)) },
    town: { name: '도토리 마을', art: () => Paint.shop(1), go: () => (clear(), moveTo(true)) },
    orders: book(0, '마을 주문서', 5),
    oven: book(1, '숲속 제과점', 6),
    stall: book(2, '오늘의 시장', 7),
    pond: trail(1, '물안개 연못', 'rod'),
    pit: trail(2, '수정 동굴 채굴', 'pick'),
    moss: trail(3, '이끼숲', 'herb'),
    garden: trail(4, '계절 텃밭', 'carrot'),
    ranch: trail(5, '햇살 목장', 'egg'),
    kitchen: trail(6, '숲 공방', 'soup'),
    neighbors: trail(7, '이웃 마당', 'heart'),
    mail: trail(10, '마을 우체통', 'star'),
    goals: { name: '마을 도전', art: () => Paint.item(15), go: () => (clear(), $('#to-goals').click()) },
    channel: { name: '채널', art: () => Paint.friend(0), go: () => (clear(), $('#to-party').click()) },
    vault: { name: '장비 창고', art: () => GearArt.part('heart'), go: () => (clear(), window.Armory.show('craft')) },
    visit: { name: '친구 농장', art: () => Paint.friend(1), go: () => (clear(), window.Visit.show()) },
    rest: road('rest'),
    cafe: road('cafe'),
    port: road('port'),
    cave: road('dungeon'),
    crystal: road('mine'),
    bazaar: road('market'),
    fortune: road('fortune'),
    sled: road('sled'),
    spa: road('spa'),
    smith: road('smith'),
    raid: road('raid', '보스 토벌', () => Raid.camp(nextBoss())),
    lair: road('lair'),
  }
  Raid.trophies.forEach((_, i) => {
    const place = road('lair', '', () => window.Lair.show(i))
    // 보스 이름은 전투 규칙을 불러온 뒤에 채워진다.
    Object.defineProperty(place, 'name', { enumerable: true, get: () => (window.Lair.bosses[i]?.short || '보스') + ' 원정' })
    places['lair' + i] = place
  })

  // ── 재료마다 얻는 곳. 앞에 적은 곳을 먼저 추천한다 ──
  const tradable = { gem: 'gem', gold: 'gold', ore: 'ore', wood: 'wood', cookies: 'cookie' }
  const basic = {
    wildcap:[['cave','수정 동굴 던전에서 두 층마다 수집해요']],
    kelp:[['port','배를 보내고 항해 보상을 받아요']],
    coin: [['orders', '주문을 납품하고 골드를 받아요'], ['crystal', '수정을 캐면 120골드를 받아요'], ['stall', '도토리와 쿠키를 팔아요']],
    nuts: [['farm', '다 자란 나무를 수확해요'], ['rest', '쉬는 동안 쌓인 도토리를 받아요']],
    cookies: [['oven', '도토리 3개로 한 개를 구워요']],
    fish: [['pond', '낚싯대로 낚아요']],
    trout: [['pond', '낚싯대로 낚아요']],
    moon: [['pond', '드물게 낚여요. 비가 오면 더 잘 나와요']],
    ore: [['pit', '바위를 캐요']],
    gold: [['pit', '바위 속에서 찾아요']],
    gem: [['crystal', '수정 10개를 캐면 받아요'], ['pit', '바위 속에서 찾아요'], ['cave', '깊이 내려가며 모아요']],
    wood: [['moss', '통나무길에서 채집해요']],
    berry: [['moss', '열매 덤불에서 채집해요']],
    herb: [['moss', '소나무숲에서 채집해요']],
    carrot: [['garden', '빈 밭에 심고 거둬요']],
    corn: [['garden', '빈 밭에 심고 거둬요']],
    pumpkin: [['garden', '빈 밭에 심고 거둬요']],
    egg: [['ranch', '병아리에게 먹이를 주고 받아요']],
    milk: [['ranch', '젖소에게 먹이를 주고 받아요']],
    pie: [['kitchen', '재료를 모아 요리해요']],
    soup: [['kitchen', '재료를 모아 요리해요']],
    ember: [['crystal', '수정 10개를 캐면 나와요', '30%'], ['raid', '보스를 이기면 나와요', '30%']],
    scale: [['crystal', '수정 10개를 캐면 나와요', '30%'], ['raid', '보스를 이기면 나와요', '30%']],
  }
  const play = { farm: 'farm', pond: 'pond', forest: 'moss', mine: 'pit', garden: 'garden', cafe: 'cafe', port: 'port', fair: 'channel', dungeon: 'cave', fortune: 'fortune', sled: 'sled', spa: 'spa' }
  function sources(k) {
    const mode=Raid.modes.find(c=>c.keys.includes(k))
    const part = Raid.parts[k] || (mode && Raid.parts[mode.part[0]])
    let list = basic[k] || []
    if (boat(k) >= 0) list = [['port', ['산호 여울', '노을 바위섬', '초승달 군도'][boat(k)] + '에 배를 보내요']]
    else if (part?.from === 'boss') list = [['lair' + part.boss, '원정에서 이기면 받아요']]
    else if (part) {
      list = [[play[part.from], part.how + ' 나와요', part.chance < 1 ? Math.round(part.chance * 100) + '%' : '']]
      if (part.from === 'garden') list.push(['ranch', '달걀이나 우유를 받으면 나와요', '확정'])
    }
    if(mode && k!==mode.keys[0]){
      const j=mode.keys.indexOf(k)
      list=list.map(([key,how])=>[key,how+' · '+Raid.grades[j]+' 추가 추첨',Raid.rates[j]+'%'])
    }
    list = list.map(([key, how, tag]) => ({ key, how, tag, ...places[key] }))
    // 월드 보스는 원정 입구에서 해당 보스로 바로 연결한다.
    const relic=Raid.mythDrops.find(r=>r.key===k || r.sets.some(c=>c.keys[3]===k))
    if(relic){
      const rare=relic.key===k
      const chance=(S.lair?.mythMiss?.[k]||0)>=4?100:30
      list.push({key:'world'+relic.id,mapKey:'lair',name:relic.boss,tag:rare?chance+'%':'확정',
        how:'월드 보스 승리 · '+relic.boss+' 격파',art:()=>Raid.relicArt(relic),
        go:()=>{clear();window.Lair.openWorld(relic.id)}})
    }
    // 그날의 상점에 나온 재료만 안내한다.
    if (window.Journal.today() === k) list.push({ key: 'stall', how: '이동 상인이 오늘 팔아요', tag: '오늘만', ...places.stall })
    if (tradable[k] && !places.bazaar.shut() && window.Realm.stalls().offers.includes(tradable[k])) list.push({ key: 'bazaar', how: '떠돌이 상인이 오늘 팔아요', tag: '오늘만', ...places.bazaar })
    return list
  }
  const best = (k) => {
    const list = sources(k)
    return list.find((s) => !s.shut?.()) || list[0]
  }

  // ── 찾는 중인 재료 ─────────────────────────
  // S.hunt: { k: 지금 찾는 재료, title: 만들 것, verb: 돌아가서 할 일, want: 필요한 재료, back: 돌아갈 곳, at: 향한 곳 }
  const homes = {
    meal:i=>window.Kitchen.show(i),
    relic: (i) => Raid.room(4, { design: i }),
    gear: (i) => Raid.room(1, { tab: Raid.gear[i]?.weapon ? 0 : 1 }),
    supply: () => Raid.room(3),
    store: (page) => window.Store.show(page),
    craft: (i) => window.Armory.show('craft', i),
    part: (slot, word) => window.Armory.browse(slot, word),
    stock: () => window.Armory.show('stock'),
    asc: (i,tier) => window.Armory.ascend(i,tier),
    limit: (i) => window.Armory.limitHome(i),
    trail: (i) => window.openTrail(i),
    decor: () => $('#to-album').click(),
    port: (i) => window.Port.show(i),
    book: (i) => openPage(i),
  }
  // 돌아갈 화면의 이름과 그 창
  const vaultArt = '<img src="art/expedition/vault.webp" alt="">'
  const roofs = {
    meal: ['주방', '#cafe'],
    limit: ['장비 창고', '#vault', vaultArt],
    relic: ['제작소', '#raid[data-room="4"]'],
    gear: ['장비점', '#raid[data-room="1"]'],
    supply: ['보급소', '#raid[data-room="3"]'],
    store: ['상점', '#store'],
    craft: ['장비 창고', '#vault', vaultArt],
    part: ['장비 창고', '#vault', vaultArt],
    asc: ['장비 창고', '#vault', vaultArt],
    stock: ['장비 창고', '#vault', vaultArt],
    trail: ['탐험', 'none'],
    decor: ['장식 공방', '#journal'],
    port: ['항구', '#harbor'],
    book: ['수첩', 'none'],
  }
  const arrow = '<svg class="fd-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M10 5 4 11l6 6M5 11h9a6 6 0 0 1 0 12h-2" transform="translate(0 -2)"/></svg>'
  const gathered = (want) => Object.keys(want).reduce((n, k) => n + Math.min(held(k), want[k]), 0)
  function valid(h) {
    return !!h && known(h.k) && !!h.want && typeof h.want === 'object' && h.k in h.want && Object.entries(h.want).every(([k, n]) => known(k) && n > 0) && !!homes[h.back?.[0]]
  }
  if (S.hunt && !valid(S.hunt)) delete S.hunt
  const lacking = (want) => Object.keys(want).filter((k) => held(k) < want[k])

  function travel(place) {
    if (place.shut?.()) return place.refuse()
    beep()
    place.go()
  }
  const visit = (key) => travel(places[key])
  // 모자란 재료를 얻으러 떠난다. 갈 수 있는 곳이 하나도 없으면 여는 조건을 알려 준다.
  function depart(k, job, place, origin) {
    if (place.shut?.()) return place.refuse()
    // 떠날 때 가진 양을 적어 두었다가, 하나도 모으지 않고 돌아오면 찾기도 거둔다.
    const start = S.hunt?.title === job.title && Number.isFinite(S.hunt.start) ? S.hunt.start : gathered(job.want)
    // 재료를 바꾸거나 다른 획득처로 이동해도 최초 출발 지도를 유지한다.
    S.hunt = { ...job, want: { ...job.want }, k, at: place.key, start, origin }
    save()
    open = true
    whole = false
    seen = ''
    // 같은 창을 닫았다 다시 열어도 그 위에 새로 띄운다.
    root.remove()
    travel(place)
    seat()
    destination = root.closest('dialog[open]')
    draw(true)
    fold(3600)
  }

  // ── 재료 이름표: 넉넉하면 표시만 하고, 모자라면 누를 수 있다 ──
  function chip(parent, k, job) {
    const n = job.want[k],
      own = held(k),
      ok = own >= n
    const c = ok ? el(parent, 'span', 'fd-chip ok') : button(parent, 'fd-chip', null, () => ask(k, job))
    c.append(art(k))
    el(c, 'span', 'fd-word', name(k))
    el(c, 'b', '', comma(Math.min(own, 99999)) + '/' + comma(n))
    if (!ok) c.insertAdjacentHTML('beforeend', flag)
    c.dataset.item = k
    c.ariaLabel = name(k) + ' ' + own + '개, ' + n + '개 필요' + (ok ? '' : ' · 얻는 곳 찾기')
    return c
  }
  function chips(parent, job) {
    const box = el(parent, 'span', 'fd-chips')
    for (const k in job.want) chip(box, k, job)
    return box
  }

  // 지도에서 같은 건물을 쓰는 세부 장소는 도착 버튼으로 구분한다.
  const entrances={pond:'trail',pit:'trail',moss:'trail',garden:'trail',ranch:'trail',kitchen:'trail',
    cave:'dungeon',crystal:'mine',bazaar:'market',orders:'town',stall:'town',oven:'farm',channel:'friends'}
  const entrance=place=>place.mapKey || entrances[place.key] || (/^lair\d+$/.test(place.key)?'lair':place.key)
  function fetch(k,job){
    if(!job || !known(k))return
    const origin=(job===S.hunt && job.origin)||Minimap.origin()
    Minimap.show('whole',{k,job,origin})
  }
  const ask=fetch
  let tracking=null
  function mapGuide(panel,route){
    tracking=null
    panel.classList.toggle('mm-guided',!!route)
    if(!route)return
    const {job,origin}=route
    const keys=Object.keys(job.want).filter(known)
    const sheet=el(null,'section','supply-chart')
    panel.querySelector('.mm-tabs').after(sheet)
    const head=el(sheet,'div','supply-head')
    el(head,'b','',job.title)
    const summary=el(head,'small')
    button(sheet,'supply-close','닫기',()=>panel.close())
    const belt=el(sheet,'div','supply-belt')
    const chips=keys.map(k=>{
      const pick=button(belt,'supply-choice',null,()=>{
        route.k=k
        drawGuide(true)
        Minimap.turn(0,true)
        center()
      })
      pick.append(art(k))
      const copy=el(pick,'span')
      el(copy,'b','',name(k))
      const count=el(copy,'span')
      const meter=el(pick,'progress')
      meter.max=job.want[k]
      meter.ariaLabel=name(k)+' 수집량'
      return {k,pick,count,meter}
    })
    const dock=el(panel,'section','supply-dock')
    const detail=el(dock,'div','supply-detail')
    detail.role='status'
    const options=el(dock,'div','supply-options')
    const pins=[...panel.querySelectorAll('[data-spot],[data-go]')].map(node=>({
      node,key:node.dataset.spot||node.dataset.go,label:node.ariaLabel||node.textContent,caption:node.querySelector('.mm-name'),original:node.querySelector('.mm-name')?.textContent
    }))
    function center(){
      const target=panel.querySelector('.mm-spot.supply-best')||panel.querySelector('.mm-spot.supply-target')
      const scroll=panel.querySelector('.mm-scroll')
      if(target&&scroll)scroll.scrollTop=target.offsetTop-scroll.clientHeight/2
    }
    let previous='',sourceKey='',choices=[]
    function go(place){
      if(place.shut?.())return place.refuse()
      panel.close()
      depart(route.k,job,place,origin)
    }
    function drawGuide(force=false){
      const k=route.k,needed=job.want[k],left=Math.max(0,needed-held(k))
      const sig=[k,...keys.map(held),window.Journal.today()].join(':')
      if(!force && previous===sig)return
      previous=sig
      const rest=lacking(job.want)
      summary.textContent='보유 / 필요 · '+(keys.length-rest.length)+'/'+keys.length+'종 완료'
      for(const {k:id,pick,count,meter} of chips){
        const have=held(id),need=job.want[id]
        pick.ariaPressed=String(id===k)
        pick.classList.toggle('enough',have>=need)
        pick.ariaLabel=name(id)+' 보유 '+comma(have)+' / 필요 '+comma(need)
        count.textContent=comma(have)+' / '+comma(need)+(have>=need?' ✓':'')
        meter.value=Math.min(have,need)
        if(force && id===k)belt.scrollLeft=pick.offsetLeft-(belt.clientWidth-pick.offsetWidth)/2
      }
      detail.replaceChildren()
      el(detail,'strong','',name(k)+' · '+(left?comma(left)+(k==='coin'?'골드':'개')+' 부족':'준비 완료'))
      const nextKey=[k,...rest,window.Journal.today()].join(':')
      if(!force && sourceKey===nextKey){
        el(detail,'small','',choices.length?'획득처 '+choices.length+'곳':'획득처 없음')
        return
      }
      sourceKey=nextKey
      const locations=keys.map(id=>({id,list:sources(id)}))
      choices=locations.find(row=>row.id===k)?.list||[]
      const bestPlace=choices.find(p=>!p.shut?.())
      for(const {node,key,label,caption,original} of pins){
        const matches=choices.filter(p=>entrance(p)===key)
        const active=matches.length>0
        const other=locations.filter(({id,list})=>id!==k&&rest.includes(id)&&list.some(p=>entrance(p)===key))
        node.querySelector('.supply-pin')?.remove()
        node.classList.toggle('supply-target',active)
        node.classList.toggle('supply-best',!!bestPlace&&matches.includes(bestPlace))
        node.classList.toggle('supply-secondary',!active&&!!other.length)
        node.ariaLabel=label
        if(caption)caption.textContent=matches.length&&matches.every(p=>p.mapKey==='lair')?'월드 보스':original
        if(!active&&!other.length)continue
        const pin=el(node,'span','supply-pin')
        pin.ariaHidden='true'
        pin.append(art(active?k:other[0].id))
        const text=active?matches.map(p=>p.name).join(' · '):name(other[0].id)
        node.ariaLabel=label+' · '+text+' · '+(active?name(k):'다른 필요 재료')
        if(active && node.dataset.spot)el(pin,'b','',matches.every(p=>p.shut?.())?'잠김':matches.includes(bestPlace)?'추천':'획득')
      }
      el(detail,'small','',choices.length?'획득처 '+choices.length+'곳':'획득처 없음')
      options.replaceChildren()
      for(const place of choices){
        const locked=place.shut?.()
        const row=button(options,'supply-place'+(locked?' locked':place===bestPlace?' best':''),null,()=>go(place))
        row.dataset.place=place.key
        const info=el(row,'span')
        el(info,'b','',(locked?'잠김 · ':place===bestPlace?'추천 · ':'')+place.name+(place.tag?'  '+place.tag:''))
        el(info,'small','',locked?place.needs():place.how)
        el(row,'em','',locked?'조건 ›':'가기 ›')
      }
    }
    function select(key){
      const hits=choices.filter(p=>entrance(p)===key)
      if(hits.length){
        if(hits.length===1)go(hits[0])
        else {
          const first=options.querySelector('[data-place="'+hits[0].key+'"]')
          first?.focus({preventScroll:true})
          options.scrollLeft=first.offsetLeft
        }
        return true
      }
      const next=lacking(job.want).find(id=>sources(id).some(p=>entrance(p)===key))
      if(!next)return false
      route.k=next
      drawGuide(true)
      return true
    }
    tracking={sheet,drawGuide,select}
    drawGuide(true)
    requestAnimationFrame(()=>{if(sheet.isConnected && panel.open)center()})
  }
  function pickOnMap(key){
    if(tracking?.sheet.isConnected)return tracking.select(key)
    return false
  }

  // ── 따라다니는 진행 표시 ───────────────────
  const root = el(null, 'div')
  root.id = 'hunt'
  if ('popover' in root) root.popover = 'manual'
  const knob = button(root, 'fd-knob', null, () => {
    if (dragged) return void (dragged = false)
    clearTimeout(folding)
    open = !open
    seen = ''
    draw()
  })
  // 접어 두어도 늘 남는 뒤로 단추
  const back = button(root, 'fd-back', null, backToMap)
  const ring = el(knob, 'span', 'fd-ring')
  const count = el(knob, 'b')
  const card = el(root, 'section', 'fd-card')
  card.ariaLabel = '찾는 재료'
  const live = el(root, 'span', 'fd-live')
  live.role = 'status'
  let open = false,
    whole = false,
    dragged = false,
    seen = '',
    kept = -1,
    folding
  function fold(time) {
    clearTimeout(folding)
    folding = setTimeout(() => {
      // 다 모은 안내는 직접 접을 때까지 남겨 둔다.
      if (!S.hunt || !lacking({ [S.hunt.k]: S.hunt.want[S.hunt.k] }).length) return
      open = false
      seen = ''
      draw()
      nestle()
    }, time)
  }
  // 휴대폰 뒤로가기와 Esc도 도착한 창을 실제로 닫았을 때만 출발 지도로 연결한다.
  // 튜토리얼, 전투 중 나가기 확인, 다른 팝업의 취소 처리는 그대로 둔다.
  let destination = null
  document.addEventListener('cancel', e => {
    const hunt = S.hunt
    if (!hunt || !destination || e.target !== destination || window.lessonActive) return
    const leaving = destination
    setTimeout(() => {
      if (hunt === S.hunt && !leaving.open && !document.querySelector('dialog[open]')) backToMap()
    }, 0)
  }, true)
  function stop() {
    destination = null
    clearTimeout(folding)
    delete S.hunt
    open = whole = false
    save()
    draw()
  }
  function backToMap() {
    if (!S.hunt) return
    const origin = S.hunt.origin
    stop()
    clear()
    beep()
    window.Minimap.restore(origin)
  }
  function home() {
    if (!S.hunt) return
    destination = null
    const { back, gear, want, start, origin } = S.hunt
    if (!lacking(want).length || gathered(want) <= start) delete S.hunt
    open = false
    save()
    beep()
    clear()
    if (typeof origin?.town === 'boolean' && origin.town !== view) moveTo(origin.town)
    homes[back[0]](back[1],back[2])
    seen = ''
    draw()
    land(gear)
  }
  // 보고 있던 장비를 화면 가운데로 데려와 한 번 반짝인다.
  function land(gear) {
    const spot = gear != null && [...document.querySelectorAll('dialog[open]')].at(-1)?.querySelector(`[data-made="${gear}"]`)
    if (!spot) return
    spot.scrollIntoView({ block: 'center' })
    spot.classList.add('fd-land')
    const first = spot.querySelector('.fd-chip:is(button)') || spot.querySelector('button:enabled')
    first?.focus({ preventScroll: true })
    setTimeout(() => spot.classList.remove('fd-land'), 1600)
  }
  function draw(fresh) {
    const h = S.hunt
    // 찾는 재료를 캐거나 심는 버튼이 빛나도록 화면에 알린다.
    const want = h && held(h.k) < h.want[h.k] ? h.k : ''
    if ((document.body.dataset.hunt || '') !== want) want ? (document.body.dataset.hunt = want) : delete document.body.dataset.hunt
    if (!h) {
      root.remove()
      root.hidden = true
      seen = ''
      kept = -1
      return
    }
    root.hidden = false
    const own = held(h.k),
      need = h.want[h.k],
      rest = lacking(h.want),
      full = own >= need
    const key = [h.k, need, rest.join(), Object.keys(h.want).map((k) => Math.min(held(k), h.want[k])), open].join()
    if (key === seen && !fresh) return
    seen = key
    ring.style.setProperty('--part', Math.min(1, own / need) * 360 + 'deg')
    ring.replaceChildren(art(h.k))
    count.textContent = full ? '완료' : comma(own) + '/' + comma(need)
    knob.classList.toggle('full', full)
    knob.ariaLabel = name(h.k) + ' ' + own + ' / ' + need + ' · ' + (open ? '접기' : '펼치기')
    knob.ariaExpanded = String(open)
    card.hidden = !open
    const [roof] = roofs[h.back[0]]
    back.innerHTML = arrow
    el(back, 'span', '', '지도')
    back.title = back.ariaLabel = '출발한 지도로 돌아가기'
    back.classList.toggle('full', !rest.length)
    const held2 = card.contains(document.activeElement)
    card.replaceChildren()
    if (!open) return
    const place = places[h.at]
    const top = el(card, 'div', 'fd-top')
    const way = button(top, 'fd-back', null, backToMap)
    way.innerHTML = back.innerHTML
    way.ariaLabel = back.ariaLabel
    const said = el(top, 'div')
    el(said, 'small', '', !rest.length ? h.title + ' · 준비 완료' : (fresh && place ? place.name : h.title) + ' · 보유 ' + comma(own) + ' / 필요 ' + comma(need))
    el(said, 'strong', '', !rest.length ? '재료를 모두 모았어요!' : full ? object(name(h.k)) + ' 다 모았어요!' : name(h.k) + ' ' + comma(need - own) + (h.k === 'coin' ? '골드' : '개') + ' 더')
    const list = Object.keys(h.want)
    if (list.length > 1) {
      const row = el(card, 'div', 'fd-list')
      for (const k of list) {
        const ok = held(k) >= h.want[k]
        const b = button(row, ok ? 'ok' : '', null, () => fetch(k, h))
        b.append(art(k))
        if (ok) b.insertAdjacentHTML('beforeend', check)
        else el(b, 'i', '', comma(h.want[k] - held(k)))
        b.disabled = ok
        b.ariaPressed = String(k === h.k)
        b.title = b.ariaLabel = name(k) + (ok ? ' 다 모음' : ' ' + (h.want[k] - held(k)) + '개 더 · 얻으러 가기')
      }
    }
    const acts = el(card, 'div', 'fd-acts')
    if (!rest.length) button(acts, 'green', h.verb + ' 돌아가기', home)
    else {
      button(acts, 'fd-source', roof + ' 열기', home)
      if (full) button(acts, 'green', '다음 · ' + name(rest[0]), () => fetch(rest[0], h))
      else if (sources(h.k).length > 1) button(acts, 'green', '획득 지도', () => ask(h.k, h))
      else button(acts, 'green', '획득 지도', () => fetch(h.k, h))
    }
    const foot = el(card, 'div', 'fd-foot')
    button(foot, 'fd-stop', '접어 두기', () => {
      open = false
      draw()
      nestle()
      knob.focus({ preventScroll: true })
    })
    button(foot, 'fd-stop', '그만 찾기', stop)
    if (held2) card.querySelector('button')?.focus({ preventScroll: true })
  }
  for (const type of ['click', 'pointerdown', 'pointerup', 'keydown']) root.addEventListener(type, (e) => (type !== 'keydown' || e.key !== 'Escape') && e.stopPropagation())

  // 가장 위에 열린 창으로 옮겨 다녀야 창 뒤에 가리지 않고 눌린다.
  const stack = []
  const inside = new MutationObserver(() => S.hunt && !root.isConnected && seat())
  function seat() {
    if (!S.hunt) return
    for (let i = stack.length; i--; ) if (!stack[i].open || !stack[i].isConnected) stack.splice(i, 1)
    for (const d of document.querySelectorAll('dialog[open]')) if (!stack.includes(d)) stack.push(d)
    const top = stack.at(-1) || document.body
    // 만들 곳에 돌아와 있으면 화면이 이미 재료를 보여 주므로 숨긴다.
    root.classList.toggle('home', !!top.matches(roofs[S.hunt.back[0]]?.[1] || 'none'))
    if (root.parentNode === top) return
    top.append(root)
    if (!chosen) requestAnimationFrame(nestle)
    inside.disconnect()
    inside.observe(top, { childList: true })
    if (root.showPopover && !root.matches(':popover-open')) root.showPopover()
  }
  new MutationObserver(seat).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] })

  // 버튼을 가리면 끌어서 옮길 수 있고, 놓으면 가까운 가장자리에 붙는다.
  let edge = { right: false, y: 0.8 },
    chosen = false // 직접 끌어 놓은 자리가 있으면 그대로 따른다.
  try {
    const old = JSON.parse(localStorage.getItem('acorn-hunt-spot'))
    if (old && Number.isFinite(old.y)) (chosen = true), edge = { right: !!old.right, y: Math.max(0, Math.min(1, old.y)) }
  } catch {}
  function settle() {
    root.classList.toggle('right', edge.right)
    root.style.setProperty('--y', edge.y)
  }
  settle()
  // 새 화면이 열리면 버튼을 가리지 않는 가장자리에 앉는다.
  function nestle() {
    if (!S.hunt || chosen || !root.isConnected) return
    const [right, y] = window.Perch.edge(66 + (back.offsetWidth || 130), 70, root)
    edge = { right, y: Math.max(0, Math.min(1, (y - 40) / Math.max(1, innerHeight - 80))) }
    settle()
  }
  addEventListener('resize', nestle)
  let from
  knob.onpointerdown = (e) => {
    dragged = false
    from = { x: e.clientX, y: e.clientY, box: knob.getBoundingClientRect() }
    knob.setPointerCapture(e.pointerId)
  }
  knob.onpointermove = (e) => {
    if (!from) return
    const dx = e.clientX - from.x,
      dy = e.clientY - from.y
    if (!dragged && Math.hypot(dx, dy) < 8) return
    dragged = true
    root.classList.add('moving')
    knob.style.translate = `${dx}px ${dy}px`
  }
  knob.onpointerup = knob.onpointercancel = (e) => {
    if (dragged && from) {
      const middle = from.box.y + from.box.height / 2 + e.clientY - from.y
      edge = { right: e.clientX > innerWidth / 2, y: Math.max(0, Math.min(1, (middle - 40) / Math.max(1, innerHeight - 80))) }
      chosen = true
      settle()
      try {
        localStorage.setItem('acorn-hunt-spot', JSON.stringify(edge))
      } catch {}
    }
    knob.style.translate = ''
    root.classList.remove('moving')
    from = null
  }

  // 찾는 재료가 나오는 버튼. data-get에 적힌 이름과 맞으면 빛난다.
  el(document.head, 'style').textContent =
    Object.keys({ ...basic, ...Raid.parts }).map((k) => `body[data-hunt='${k}'] [data-get~='${k}']:enabled`).join(',') + '{animation:fd-glow 1.3s ease-in-out infinite;outline:3px solid #ffb52e;outline-offset:2px}'

  function tick() {
    if(tracking?.sheet.isConnected && tracking.sheet.closest('dialog')?.open)tracking.drawGuide()
    const h = S.hunt
    if (!h) return
    // 불러온 기록이 바뀌었거나 이미 만든 장비라면 찾기를 끝낸다.
    if (!valid(h)) return stop()
    const rest = lacking(h.want),
      own = held(h.k)
    if (h.gear != null && S.raid.items[h.gear]) return stop()
    // 다 모은 뒤에 재료가 줄었다면 이미 쓴 것이다.
    if (whole && rest.length) return stop()
    if (kept >= 0 && own > kept && kept < h.want[h.k]) {
      knob.classList.remove('gain')
      void knob.offsetWidth
      knob.classList.add('gain')
      if (own >= h.want[h.k]) {
        clearTimeout(folding)
        open = true
        live.textContent = rest.length ? object(name(h.k)) + ' 다 모았어요' : '재료를 모두 모았어요'
        beep()
      }
    }
    kept = own
    whole = !rest.length
    seat()
    draw()
  }
  tick()

  return { mapGuide, pickOnMap, flag, places, sources, visit, backToMap, fetch, ask, chip, chips, lacking, held, name, art, best, tick, stop, home, kinds: () => Object.keys({ ...basic, ...Raid.parts }) }
})()
