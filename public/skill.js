// 황금 스킬트리. 골드로 가지를 키우면 효율이 오르고, 가지가 충분히 자라면 자동화가 열린다.
// 비용은 단계마다 일정 비율로 오르고 효과는 같은 폭으로 오른다. 수치는 아래 표만 고치면 된다.
window.Skill = (() => {
  const panel = $('#skill')
  const K = (S.skill ??= { lv: {}, off: {}, seed: 0, keep: 30, sum: {} })
  const T = window.Feats
  const branches = { farm: ['농사 가지', '#7fce52'], bake: ['제과 가지', '#f29a4b'], coin: ['금화 가지', '#ffd23f'] }
  // x는 가로 위치(%), row는 뿌리부터 센 줄. parent의 단계가 from 이상이면 찍을 수 있다.
  // 자동화(auto)는 가지의 단계 합계 branch도 채워야 한다.
  const nodes = [
    { id: 'seed', name: '씨앗의 힘', x: 50, row: 0, icon: 1, max: 5, base: 30, grow: 1.3, gives: { nut: 2, visit: 2 } },
    { id: 'grow', side: 'farm', name: '깊은 뿌리', x: 20, row: 1, icon: 4, max: 10, base: 50, grow: 1.28, gives: { grow: 1.5 }, parent: 'seed', from: 1 },
    { id: 'nut', side: 'farm', name: '주렁주렁', x: 16, row: 2, icon: 7, max: 20, base: 80, grow: 1.2, gives: { nut: 4 }, parent: 'grow', from: 3 },
    { id: 'reap', side: 'farm', name: '자동 수확', x: 19, row: 3, icon: 1, max: 1, base: 8000, auto: '익은 나무를 한 번에 모두 거두고 바로 다시 심어요', parent: 'nut', from: 5, branch: 20 },
    { id: 'risk', side: 'farm', name: '튼튼한 잎', x: 16, row: 4, icon: 3, max: 5, base: 900, grow: 1.35, gives: { risk: 8 }, parent: 'reap', from: 1 },
    { id: 'tend', side: 'farm', name: '자동 돌봄', x: 20, row: 5, icon: 14, max: 1, base: 40000, auto: '병충해를 무료로 치료하고, 심을 종자도 고를 수 있어요', parent: 'risk', from: 3, branch: 32 },
    { id: 'gild', side: 'farm', name: '황금 열매', x: 21, row: 6, icon: 13, max: 10, base: 5000, grow: 1.22, gives: { nut: 8 }, parent: 'tend', from: 1 },
    { id: 'bake', side: 'bake', name: '센 불', x: 50, row: 1, icon: 6, max: 10, base: 50, grow: 1.28, gives: { bake: 2 }, parent: 'seed', from: 1 },
    { id: 'batch', side: 'bake', name: '큰 반죽', x: 50, row: 2, icon: 2, max: 5, base: 300, grow: 1.6, more: '한 번에 굽는 쿠키', parent: 'bake', from: 3 },
    { id: 'oven', side: 'bake', name: '자동 화덕', x: 50, row: 3, icon: 6, max: 1, base: 12000, auto: '쉬지 않고 굽고, 나오는 쿠키가 두 배가 돼요', parent: 'batch', from: 3, branch: 13 },
    { id: 'charm', side: 'bake', name: '빵 향기', x: 50, row: 4, icon: 12, max: 10, base: 1200, grow: 1.25, gives: { charm: 3 }, parent: 'oven', from: 1 },
    { id: 'night', side: 'bake', name: '밤 장터', x: 50, row: 5, icon: 15, max: 1, base: 45000, auto: '쉬는 동안 손님 수입도 창고에 쌓여요', parent: 'charm', from: 5, branch: 22 },
    { id: 'rest', side: 'bake', name: '달빛 창고', x: 50, row: 6, icon: 15, max: 10, base: 4000, grow: 1.22, gives: { rest: 10 }, parent: 'night', from: 1 },
    { id: 'visit', side: 'coin', name: '단골 인사', x: 80, row: 1, icon: 14, max: 10, base: 50, grow: 1.28, gives: { visit: 4 }, parent: 'seed', from: 1 },
    { id: 'order', side: 'coin', name: '흥정 솜씨', x: 84, row: 2, icon: 5, max: 20, base: 80, grow: 1.2, gives: { order: 3 }, parent: 'visit', from: 3 },
    { id: 'ship', side: 'coin', name: '자동 납품', x: 81, row: 3, icon: 5, max: 1, base: 16000, auto: '설정한 보유량 이상이면 3초마다 주문 한 건을 자동 납품해요', parent: 'order', from: 5, branch: 20 },
    { id: 'market', side: 'coin', name: '시장 감각', x: 84, row: 4, icon: 7, max: 10, base: 1200, grow: 1.25, gives: { market: 4 }, parent: 'ship', from: 1 },
    { id: 'sell', side: 'coin', name: '자동 판매', x: 80, row: 5, icon: 0, max: 1, base: 50000, auto: '남겨 둘 만큼만 두고 도토리와 쿠키를 저절로 팔아요', parent: 'market', from: 5, branch: 34 },
    { id: 'purse', side: 'coin', name: '금화 비', x: 79, row: 6, icon: 0, max: 10, base: 5000, grow: 1.22, gives: { visit: 8 }, parent: 'sell', from: 1 },
    { id: 'crown', name: '황금 세계수', x: 50, row: 7, icon: 13, max: 10, base: 60000, grow: 1.3, gives: { nut: 10, visit: 10, order: 10, market: 10 } },
  ]
  // 트리 전체 단계가 이만큼 되면 모든 도토리와 손님 수입이 더 오른다.
  const marks = [15, 40, 70, 110, 151],
    markPower = 5
  const keeps = [10, 30, 100, 300]
  const find = (id) => nodes.find((n) => n.id === id)
  for (const n of nodes) {
    const v = Math.floor(Number(K.lv[n.id]) || 0)
    if (v > 0) K.lv[n.id] = Math.min(n.max, v)
    else delete K.lv[n.id]
  }
  if (!Orchard.seeds[K.seed]) K.seed = 0
  if (!keeps.includes(K.keep)) K.keep = 30
  const level = (id) => K.lv[id] || 0
  const sum = (side) => nodes.reduce((a, n) => a + (!side || n.side === side ? level(n.id) : 0), 0)
  const most = nodes.reduce((a, n) => a + n.max, 0)
  const autos = nodes.filter((n) => n.auto)
  const has = (id) => level(id) > 0
  const on = (id) => has(id) && !K.off[id]
  const price = (n, lv = level(n.id)) => (n.max === 1 ? n.base : Math.round((n.base * n.grow ** lv) / 5) * 5)
  // 아직 채우지 못한 조건과 진행
  const wants = (n) =>
    n.id === 'crown'
      ? [['자동화', autos.filter((a) => has(a.id)).length, autos.length]]
      : [n.parent && [find(n.parent).name + ' Lv.', level(n.parent), n.from], n.branch && [branches[n.side][0] + ' Lv.', sum(n.side), n.branch]].filter(Boolean)
  const open = (n) => has(n.id) || wants(n).every(([, a, b]) => a >= b)
  const full = (n) => level(n.id) >= n.max
  const can = (n) => !full(n) && open(n) && S.gold >= price(n)
  const reached = () => marks.filter((m) => sum() >= m).length
  let sums = {}
  function count() {
    sums = {}
    for (const n of nodes) for (const [k, v] of Object.entries(n.gives || {})) sums[k] = (sums[k] || 0) + v * level(n.id)
    for (const k of ['nut', 'visit']) sums[k] += reached() * markPower
  }
  count()
  const boost = (kind) => sums[kind] || 0
  // 고른 수만큼 살 수 있는 데까지 산다. 0이면 살 수 있는 만큼 모두다.
  function quote(n, times) {
    let got = 0,
      cost = 0
    const lv = level(n.id)
    while (lv + got < n.max && (!times || got < times)) {
      const next = price(n, lv + got)
      if (got && cost + next > S.gold) break
      cost += next
      got++
    }
    return { got, cost }
  }
  function buy(id, times = 1) {
    const n = find(id)
    if (!n || !can(n)) return 0
    const { got, cost } = quote(n, times)
    const before = reached()
    S.gold -= cost
    K.lv[id] = level(id) + got
    count()
    if (n.auto) delete K.off[id]
    say(n.auto ? '자동화 시작 · ' + n.name : n.name + ' Lv.' + level(id) + ' 달성!')
    if (reached() > before) say('숲의 축복! 도토리와 손님 수입 +' + markPower + '%')
    return got
  }

  // ── 자동화 ────────────────────────────────
  const gain = (key, n) => (K.sum[key] = (K.sum[key] || 0) + n)
  function pop(host, text, kind) {
    if (Paint.still.matches || document.hidden || !host?.offsetParent) return
    const e = document.createElement('span')
    e.className = 'sk-pop ' + kind
    e.textContent = text
    e.setAttribute('aria-hidden', 'true')
    // 밭과 재화 칸은 마지막 자식을 이름표로 쓰므로 그 안에 넣지 않고 화면 위에 띄운다.
    const r = host.getBoundingClientRect()
    e.style.left = r.left + r.width / 2 + 'px'
    e.style.top = (kind === 'coin' ? r.bottom - 6 : r.top + r.height * 0.3) + 'px'
    document.body.append(e)
    setTimeout(() => e.remove(), 1100)
  }
  // 납품 전 보유량 기준. 해당 주문이 소비하는 품목만 검사한다.
  const cargo=document.createElement('dialog')
  cargo.id='ship-config'
  cargo.setAttribute('aria-labelledby','ship-title')
  document.body.append(cargo)
  const clean=n=>Number.isInteger(n)&&n>=0&&n<=1e9?n:0
  const thresholds=K.shipMin={nuts:clean(K.shipMin?.nuts),cookies:clean(K.shipMin?.cookies),protect:K.shipMin?.protect===true}
  const heldForShip=k=>on('ship')&&thresholds.protect?thresholds[k]:0
  const qualifies=(o,v=thresholds)=>o.ok&&(!o.a||S.nuts>=v.nuts)&&(!o.b||S.cookies>=v.cookies)
  const shipmentLabel=()=>!has('ship')?'스킬 미해금':!on('ship')?'꺼짐':orders().some(o=>qualifies(o))?'자동 납품 대기':'재료 모으는 중'
  let preview=null
  function configureShipping(){
    if(cargo.open)return
    cargo.replaceChildren()
    const form=el(cargo,'form','ship-form')
    const head=el(form,'header')
    head.append(Paint.item(5))
    const title=el(head,'div')
    el(title,'small','','마을 주문서 · 자동화')
    el(title,'h2','','자동 납품 기준').id='ship-title'
    el(form,'p','','납품 직전 보유량이 기준 이상이면 주문 수량만큼 납품해요. 0은 제한 없음이에요.')
    const fields={}
    const current={}
    const meters={}
    const update=()=>{
      const v={}
      for(const k of ['nuts','cookies']){
        const value=fields[k].valueAsNumber
        v[k]=value
        current[k].textContent='보유 '+comma(S[k])+'개'
        meters[k].max=clean(value)||1
        meters[k].value=value===0?1:S[k]
      }
      const count=orders().filter(o=>qualifies(o,v)).length
      status.textContent=!has('ship')?'스킬트리에서 자동 납품을 열면 적용돼요.':!on('ship')?'자동 납품이 꺼져 있어요.':count?'지금 조건을 만족하는 주문 '+count+'건':'기준을 채울 때까지 기다려요.'
    }
    for(const [k,label,index] of [['nuts','도토리',1],['cookies','쿠키',2]]){
      const row=el(form,'section')
      const name=el(row,'label')
      name.append(Paint.item(index),label)
      name.htmlFor='ship-'+k
      current[k]=el(row,'small')
      const input=fields[k]=el(row,'input')
      Object.assign(input,{type:'number',inputMode:'numeric',min:'0',max:'1000000000',step:'1',required:true,value:thresholds[k],id:'ship-'+k})
      input.oninput=update
      input.onfocus=()=>input.select()
      meters[k]=el(row,'progress')
      const quick=el(row,'div','ship-presets')
      for(const n of [0,10,100,1000]){
        const b=el(quick,'button','',n?comma(n):'제한 없음')
        b.type='button'
        b.onclick=()=>{input.value=n;update()}
      }
    }
    const label=el(form,'label','ship-protect')
    const protect=el(label,'input')
    protect.type='checkbox'
    protect.checked=thresholds.protect
    label.append('자동 판매·손님 판매·자동 제과에서도 기준 수량 남기기')
    const status=el(form,'output')
    el(form,'small','','두 재료가 필요한 주문은 두 기준을 모두 확인해요. 수동 납품에는 적용되지 않아요.')
    const foot=el(form,'footer')
    const cancel=el(foot,'button','','취소')
    cancel.type='button'
    cancel.onclick=()=>cargo.close()
    el(foot,'button','green','저장하기').type='submit'
    form.onsubmit=e=>{
      e.preventDefault()
      for(const k in fields)thresholds[k]=fields[k].valueAsNumber
      thresholds.protect=protect.checked
      cargo.close()
      book.dataset.html=''
      say('자동 납품 기준을 저장했어요.')
      if(panel.open)paint()
    }
    preview=update
    cargo.onclose=()=>{if(!cargo.open)preview=null}
    update()
    cargo.showModal()
  }
  function shippingButton(root){
    const b=el(root,'button','ship-settings')
    b.type='button'
    b.append(Paint.item(5))
    const text=el(b,'span')
    el(text,'b','','자동 납품 설정 · '+shipmentLabel())
    el(text,'small','','도토리 '+comma(thresholds.nuts)+'개 · 쿠키 '+comma(thresholds.cookies)+'개 이상')
    b.append('›')
    b.onclick=configureShipping
  }
  function controls(root){
    const d=Orchard.data()
    const workers=staff.map((name,i)=>({name,owned:V.staff[i],active:onDuty(i),set:value=>{(V.offDuty??={})[i]=!value}}))
    workers.push({name:'방제 알바 두리',owned:d.hired,active:d.working,set:value=>{d.working=value}})
    const skills=autos.map(n=>({name:n.name,owned:has(n.id),active:on(n.id),set:value=>{K.off[n.id]=!value}}))
    function change(list,value){
      for(const entry of list)if(entry.owned)entry.set(value)
      book.dataset.html=''
      save()
      render()
      if(panel.open)paint()
    }
    const title=el(root,'div','control-title')
    title.append(Paint.item(6))
    const label=el(title,'div')
    el(label,'b','','직원과 자동화')
    el(label,'small','','고용·해금한 항목만 전환해요')
    function buttons(parent,list,all){
      const ready=list.filter(x=>x.owned)
      const count=ready.filter(x=>x.active).length
      if(!all)el(parent,'b','', (list===workers?'직원 ':'자동화 ')+count+' / '+ready.length)
      for(const value of [true,false]){
        const b=el(parent,'button',value?'work-on':'work-off',(all?'모두 ':'')+(value?'켜기':'끄기'))
        b.type='button'
        b.disabled=value?count===ready.length:!count
        b.onclick=()=>change(list,value)
      }
    }
    buttons(el(root,'div','work-all'),[...workers,...skills],true)
    for(const list of [workers,skills]){
      buttons(el(root,'div','work-group'),list,false)
      if(list===skills){
        const tray=el(root,'div','work-list')
        for(const s of skills){
          const b=el(tray,'button','',s.name)
          b.type='button'
          b.disabled=!s.owned
          b.ariaPressed=String(s.active)
          el(b,'small','',!s.owned?'잠김':s.active?'켜짐':'꺼짐')
          b.onclick=()=>change([s],!s.active)
        }
      }
    }
    el(root,'small','','두리 근무 시 자동 방제 1건당 7골드 · 자동 판매는 남길 개수 적용')
  }
  let shipping = 0
  function run() {
    if (main.inert || window.lessonActive || window.villageAccount.paused) return
    let changed = false
    if (on('tend') && Orchard.tend()) changed = true
    if (on('reap'))
      S.trees.forEach((t, i) => {
        if (t < 0 || t > now() || Grove.editing(i)) return
        if (t) {
          const n = Orchard.collect(i)
          gain('reap', n)
          pop(plots[i], '+' + n, 'nut')
          changed = true
        }
        if (Orchard.data().manual) return
        const id = on('tend') ? K.seed : 0
        changed = Orchard.plant(i, id, 'skill') || Orchard.plant(i, 0, 'skill') || changed
      })
    if (on('oven')) {
      if (S.oven && S.oven <= now()) {
        S.cookies += S.batch * 2
        recordTask('bake', S.batch * 2)
        gain('oven', S.batch * 2)
        S.oven = 0
        changed = true
      }
      // 화덕이 도토리를 다 써서 주문이 밀리지 않게 납품할 몫을 남긴다.
      const spare = Math.max(V.reserve, heldForShip('nuts'), on('ship') ? 12 : 0)
      if (!S.oven && S.nuts >= 3 + spare) {
        startOven(spare)
        changed = true
      }
    }
    if(cargo.open)preview?.()
    if (!cargo.open && on('ship') && now() >= shipping) {
      const i = orders().findIndex(o=>qualifies(o))
      if (i >= 0) {
        const paid = deliver(i)
        gain('ship', paid)
        pop(stats[0].parentElement, '+' + paid, 'coin')
        shipping = now() + 3000
        changed = true
      }
    }
    if (on('sell'))
      for (const [key, each] of [['nuts', 1], ['cookies', 4]]) {
        const extra = S[key] - Math.max(K.keep,heldForShip(key))
        // 한두 개씩 팔며 화면이 깜빡이지 않게 열 개씩 모아 판다.
        if (extra < 10) continue
        const paid = salePay(extra, each)
        S[key] -= extra
        S.gold += paid
        gain('sell', paid)
        pop(stats[0].parentElement, '+' + paid, 'coin')
        changed = true
      }
    if (changed) {
      save()
      render()
    }
  }
  setInterval(run, 1000)

  // ── 화면 ────────────────────────────────
  const el = (parent, tag, cls = '', text) => {
    const e = document.createElement(tag)
    e.className = cls
    if (text != null) e.textContent = text
    parent.append(e)
    return e
  }
  const ink = '#4a2e20'
  const comma = (n) => n.toLocaleString('ko-KR')
  const brief = (n) => (n >= 10000 ? new Intl.NumberFormat('ko-KR', { notation: 'compact', maximumFractionDigits: 1 }).format(n) : comma(n))
  const tidy = (n) => String(Math.round(n * 10) / 10)
  const padlock = `<svg viewBox="0 0 32 36" aria-hidden="true" stroke="${ink}" stroke-width="3" stroke-linejoin="round"><path d="M9 17V11Q9 4 16 4Q23 4 23 11V17" fill="none" stroke-width="7"/><path d="M9 17V11Q9 4 16 4Q23 4 23 11V17" fill="none" stroke="#dfe6ea" stroke-width="3"/><rect x="4" y="16" width="24" height="17" rx="5" fill="#ffc83d"/></svg>`
  const cog = (() => {
    const p = Array.from({ length: 48 }, (_, i) => {
      const a = (i * Math.PI) / 24,
        r = i % 4 < 2 ? 47 : 40
      return (50 + Math.cos(a) * r).toFixed(1) + ' ' + (50 + Math.sin(a) * r).toFixed(1)
    })
    return `<svg class="sk-cog" viewBox="0 0 100 100" aria-hidden="true"><path d="M${p.join('L')}Z" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/></svg>`
  })()
  const emblem = `<svg class="sk-emblem" viewBox="0 0 64 64" aria-hidden="true" stroke="${ink}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path d="M27 60Q30 46 29 36H36Q35 46 39 60Z" fill="#a9692e"/><path d="M32 46L18 34M33 44L47 33" fill="none" stroke-width="6"/><path d="M8 33Q2 22 13 18Q15 6 28 8Q36 0 45 8Q58 8 56 20Q63 30 52 35Q42 41 33 35Q19 42 8 33Z" fill="#6fbf4b"/><g fill="#ffd23f" stroke-width="2.4"><circle cx="19" cy="25" r="5"/><circle cx="34" cy="17" r="6"/><circle cx="47" cy="26" r="5"/></g></svg>`

  let tree, card, gold, chosen, times = 1, seen = ''
  const buttons = {}
  const top = 104,
    step = 128,
    height = top + step * 7 + 122
  const spot = (n, w) => ({ x: (n.x * w) / 100, y: height - 118 - n.row * step })

  function build() {
    panel.replaceChildren()
    const head = el(panel, 'div', 'sk-head')
    head.insertAdjacentHTML('beforeend', emblem)
    const words = el(head, 'div', 'sk-title')
    el(words, 'h2', '', '황금 스킬트리').id = 'skill-label'
    gold = el(words, 'span', 'sk-gold')
    gold.append(Paint.item(0), el(gold, 'b'))
    const desk=el(head,'button','sk-desk','일괄 관리')
    desk.onclick=()=>{panel.close();$('#to-staff').click()}
    const close = el(head, 'button', 'sk-close', '닫기')
    close.onclick = () => panel.close()
    el(panel, 'div', 'sk-bless')
    const view = el(panel, 'div', 'sk-view')
    view.tabIndex = -1
    tree = el(view, 'div', 'sk-tree')
    tree.style.height = height + 'px'
    for (const n of [...nodes].sort((a, b) => a.row - b.row || a.x - b.x)) {
      const b = el(tree, 'button', 'sk-node' + (n.auto ? ' sk-auto' : '') + (n.side ? '' : ' sk-main'))
      b.dataset.node = n.id
      b.style.left = n.x + '%'
      b.style.top = spot(n, 0).y + 'px'
      b.style.setProperty('--sap', n.side ? branches[n.side][1] : '#fff0a0')
      const disc = el(b, 'span', 'sk-disc')
      if (n.auto) disc.innerHTML = cog
      el(disc, 'i', 'sk-ring')
      disc.append(Paint.item(n.icon))
      el(disc, 'span', 'sk-lock').innerHTML = padlock
      el(disc, 'span', 'sk-up', '▲')
      if (n.auto) el(b, 'span', 'sk-tag', '자동')
      const sign = el(b, 'span', 'sk-sign')
      el(sign, 'b', '', n.name)
      el(sign, 'small')
      b.onclick = () => {
        chosen = n.id
        paint()
      }
      buttons[n.id] = b
    }
    card = el(panel, 'section', 'sk-card')
    card.ariaLive = 'polite'
  }
  // 줄기에서 갈라진 가지를 그린다. 찍은 가지에는 잎이 돋고 금빛 수액이 흐른다.
  function limbs() {
    const w = tree.clientWidth
    if (!w) return
    tree.querySelector('.sk-wood')?.remove()
    const at = (id) => spot(find(id), w)
    const base = height - 40
    const links = nodes.filter((n) => n.parent).map((n) => [n.parent, n.id])
    for (const id of ['gild', 'rest', 'purse']) links.push([id, 'crown'])
    const curve = ([a, b]) => {
      const p = at(a),
        q = at(b)
      return `M${p.x} ${p.y}C${p.x} ${p.y - step * 0.55} ${q.x} ${q.y + step * 0.5} ${q.x} ${q.y}`
    }
    const live = links.filter(([, b]) => has(b)),
      all = links.map(curve).join('')
    const leaf = (x, y, r, a, c) => `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a}) scale(${r})" d="M0 0Q7 -9 0 -20Q-7 -9 0 0Z" fill="${c}"/>`
    const greens = ['#5faf45', '#83cc55', '#a6df6a']
    let leaves = ''
    for (const n of nodes) {
      const { x, y } = spot(n, w)
      const many = Math.ceil((level(n.id) / n.max) * 9)
      for (let i = 0; i < many; i++) {
        const a = -118 + (i * 236) / 8 + ((n.row * 7) % 9),
          t = (a * Math.PI) / 180
        leaves += leaf(x + Math.sin(t) * 31, y - Math.cos(t) * 31, n.auto ? 1.25 : 1.05, a, n.id === 'crown' ? ['#ffd23f', '#ffe98a', '#f3b730'][i % 3] : greens[(i + n.row) % 3])
      }
    }
    // 배경의 나뭇잎 뭉치는 단계가 오를수록 진해진다.
    const puff = (x, y, r) => `<path d="M${x - r} ${y}q${-r * 0.3} ${-r * 0.5} ${r * 0.35} ${-r * 0.6}q${r * 0.15} ${-r * 0.55} ${r * 0.65} ${-r * 0.4}q${r * 0.5} ${-r * 0.2} ${r * 0.65} ${r * 0.35}q${r * 0.6} ${r * 0.1} ${r * 0.35} ${r * 0.65}q${-r * 0.2} ${r * 0.6} ${-r * 0.9} ${r * 0.42}q${-r * 0.8} ${r * 0.2} ${-r * 1.1} ${-r * 0.42}Z"/>`
    const grown = 0.22 + 0.5 * (sum() / most)
    const tufts = nodes.filter((n) => n.row > 1).map((n) => spot(n, w))
    const crown = tufts.map((p) => puff(p.x, p.y, w * 0.17)).join(''),
      shine = tufts.map((p) => puff(p.x - w * 0.03, p.y - w * 0.05, w * 0.1)).join('')
    const mid = w / 2,
      root = at('seed')
    tree.insertAdjacentHTML(
      'afterbegin',
      `<svg class="sk-wood" width="${w}" height="${height}" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <g fill="#2f7f56" opacity="${grown.toFixed(2)}">${crown}<g fill="#57a862">${shine}</g></g>
        <path d="M0 ${base + 6}Q${mid * 0.6} ${base - 22} ${mid} ${base - 12}T${w} ${base}V${height}H0Z" fill="#3f8a45" stroke="${ink}" stroke-width="3"/>
        <path d="M${mid - 58} ${base + 12}Q${mid - 22} ${base - 8} ${mid - 17} ${root.y}H${mid + 17}Q${mid + 22} ${base - 8} ${mid + 58} ${base + 12}Q${mid + 20} ${base + 2} ${mid} ${base + 16}Q${mid - 20} ${base + 2} ${mid - 58} ${base + 12}Z" fill="#8f5429" stroke="${ink}" stroke-width="4"/>
        <path d="${all}" stroke="${ink}" stroke-width="21"/><path d="${all}" stroke="#7a4a2a" stroke-width="14"/><path d="${all}" stroke="#a56d3c" stroke-width="4" transform="translate(-3 0)"/>
        <path d="${live.map(curve).join('')}" stroke="#ffcf45" stroke-width="7"/><path class="sk-sap" d="${live.map(curve).join('')}" stroke="#fffbe0" stroke-width="4" stroke-dasharray="3 24"/>
        <g stroke="${ink}" stroke-width="2">${leaves}</g></svg>`,
    )
  }
  const effect = (n, lv) =>
    n.auto
      ? n.auto
      : n.more
        ? n.more + ' +' + lv + '개'
        : n.id === 'crown'
          ? '도토리와 모든 골드 수입 +' + tidy(n.gives.nut * lv) + '%'
          : n.id === 'seed'
            ? '도토리와 손님 수입 +' + tidy(2 * lv) + '%'
            : Object.entries(n.gives).map(([k, v]) => T.effect(k, v * lv)).join(' · ')
  function choice(parent, label, list, now, pick) {
    const line = el(parent, 'div', 'sk-pick')
    line.role = 'group'
    line.ariaLabel = label
    el(line, 'span', '', label)
    for (const [value, text] of list) {
      const b = el(line, 'button', value === now ? 'green' : '', text)
      b.ariaPressed = String(value === now)
      b.onclick = () => {
        pick(value)
        save()
        paint()
      }
    }
  }
  function detail() {
    const n = find(chosen),
      lv = level(n.id)
    const refocus = keepFocus(card)
    card.replaceChildren()
    const face = el(card, 'div', 'sk-face')
    face.append(Paint.item(n.icon))
    const text = el(card, 'div', 'sk-text')
    const name = el(text, 'h3', '', n.name)
    el(name, 'small', '', n.auto ? '자동화' + (!has(n.id) ? '' : on(n.id) ? ' 켜짐' : ' 꺼짐') : 'Lv.' + lv + ' / ' + n.max)
    if (n.auto) el(text, 'p', '', n.auto)
    else if (full(n)) el(text, 'p', 'sk-now', effect(n, lv))
    else {
      const p = el(text, 'p')
      if (lv) el(p, 'span', 'sk-now', effect(n, lv))
      const step = quote(n, times)
      el(p, 'span', 'sk-next', (lv ? '→ ' : '') + (lv ? effect(n, lv + step.got).replace(/^.*?(?=[+−])/, '') : effect(n, step.got)))
    }
    const act = el(card, 'div', 'sk-act')
    if (!open(n)) {
      for (const [label, a, b] of wants(n)) {
        const line = el(act, 'div', 'sk-want' + (a >= b ? ' met' : ''))
        el(line, 'span', '', (a >= b ? '✓ ' : '') + label.replace(' Lv.', ''))
        el(line, 'b', '', (label.includes('Lv.') ? 'Lv.' : '') + Math.min(a, b) + ' / ' + b)
        const bar = el(line, 'progress')
        bar.max = b
        bar.value = a
        bar.ariaLabel = label.replace(' Lv.', '') + ' 조건'
      }
    } else if (n.auto && has(n.id)) {
      const total = K.sum[n.id]
      const goods = { reap: '도토리 ', oven: '쿠키 ' }[n.id]
      if (total) el(act, 'small', 'sk-total', '지금까지 ' + (goods ? goods + brief(total) + '개' : brief(total) + '골드'))
      if (n.id === 'tend') choice(act, '심을 종자', Orchard.seeds.map((s, i) => [i, s.name + (s.cost ? ' ' + s.cost + '골드' : '')]), K.seed, (v) => (K.seed = v))
      if (n.id === 'ship') shippingButton(act)
      if (n.id === 'sell') choice(act, '남길 개수', keeps.map((v) => [v, v + '개']), K.keep, (v) => (K.keep = v))
      const b = el(act, 'button', 'sk-switch' + (on(n.id) ? ' green' : ''), on(n.id) ? '켜짐 · 끄기' : '꺼짐 · 켜기')
      b.onclick = () => {
        if (K.off[n.id]) delete K.off[n.id]
        else K.off[n.id] = true
        save()
        paint()
      }
    } else if (full(n)) el(act, 'b', 'sk-done', '★ 최고 단계')
    else {
      if (n.max > 1) choice(act, '한 번에', [[1, '1단계'], [10, '10단계'], [0, '최대']], times, (v) => (times = v))
      const { got, cost } = quote(n, times)
      const b = el(act, 'button', 'sk-buy' + (can(n) ? ' green' : ''))
      b.append(Paint.item(0))
      el(b, 'span', '', can(n) ? won(cost) + ' · ' + (n.auto ? '자동화 열기' : '+' + got + '단계') : won(price(n)) + ' 필요 · ' + comma(price(n) - S.gold) + ' 부족')
      b.disabled = !can(n)
      b.onclick = () => take(n)
    }
    refocus()
  }
  function take(n) {
    const before = reached()
    if (!buy(n.id, times)) return paint()
    paint()
    limbs()
    const b = buttons[n.id]
    if (!Paint.still.matches) {
      b.classList.remove('sk-hit')
      void b.offsetWidth
      b.classList.add('sk-hit')
    }
    Paint.reward(b.querySelector('.sk-disc'), n.auto ? '' : 'Lv.' + level(n.id))
    if (n.auto) cheer(n)
    else if (reached() > before) panel.querySelector('.sk-bless').classList.add('sk-glow')
  }
  // 자동화가 처음 열릴 때 한 번 보여 주는 장면
  function cheer(n) {
    const box = el(panel, 'div', 'sk-fest')
    box.role = 'alertdialog'
    box.ariaLabel = n.name + ' 시작'
    el(box, 'i', 'sk-rays')
    const inner = el(box, 'div', 'sk-fest-in')
    const disc = el(inner, 'div', 'sk-disc')
    disc.innerHTML = cog
    disc.append(Paint.item(n.icon))
    el(inner, 'small', '', '자동화 ' + autos.filter((a) => has(a.id)).length + ' / ' + autos.length)
    el(inner, 'strong', '', n.name)
    el(inner, 'p', '', n.auto)
    const ok = el(inner, 'button', 'green', '좋아요')
    const rest = [...panel.children].filter((e) => e !== box)
    rest.forEach((e) => (e.inert = true))
    ok.onclick = () => {
      rest.forEach((e) => (e.inert = false))
      box.remove()
      card.querySelector('button')?.focus({ preventScroll: true })
    }
    ok.focus({ preventScroll: true })
  }
  const signature = () => [S.gold, JSON.stringify(K), chosen, times].join()
  function paint() {
    seen = signature()
    const total = sum()
    gold.lastChild.textContent = comma(S.gold)
    const bless = panel.querySelector('.sk-bless')
    const next = marks.find((m) => m > total)
    bless.replaceChildren()
    const label = el(bless, 'div')
    el(label, 'b', '', '트리 Lv.' + total)
    el(label, 'small', '', next ? 'Lv.' + next + '에 숲의 축복 +' + markPower + '%' : '모든 축복을 받았어요')
    const bar = el(bless, 'div', 'sk-bar')
    el(bar, 'i').style.width = (100 * total) / most + '%'
    for (const m of marks) el(bar, 'span', total >= m ? 'on' : '').style.left = (100 * m) / most + '%'
    for (const n of nodes) {
      const b = buttons[n.id],
        lv = level(n.id)
      b.classList.toggle('sk-shut', !open(n))
      b.classList.toggle('sk-can', can(n))
      b.classList.toggle('sk-full', full(n))
      b.classList.toggle('sk-off', n.auto && has(n.id) && !on(n.id))
      b.ariaPressed = String(n.id === chosen)
      b.style.setProperty('--fill', (100 * lv) / n.max + '%')
      const state = !open(n) ? '잠김' : n.auto ? (has(n.id) ? (on(n.id) ? '작동 중' : '꺼짐') : brief(price(n)) + ' G') : full(n) ? '최고' : lv + ' / ' + n.max
      const small = b.querySelector('.sk-sign small')
      if (small.textContent !== state) small.textContent = state
      b.ariaLabel = n.name + (n.auto ? ' 자동화' : '') + ' · ' + state.replace(' G', '골드') + (can(n) ? ' · 지금 찍을 수 있어요' : '')
    }
    detail()
  }
  function show(id) {
    if (!tree) build()
    chosen = find(id)?.id || (autos.find(can) || nodes.find(can) || nodes.find((n) => open(n) && !full(n)) || nodes[0]).id
    paint()
    if (!panel.open) panel.showModal()
    limbs()
    const view = panel.querySelector('.sk-view')
    view.scrollTop = spot(find(chosen), 0).y - view.clientHeight * 0.55
    card.querySelector('.sk-buy')?.focus({ preventScroll: true })
  }
  panel.addEventListener('close', () => {
    panel.querySelector('.sk-fest button')?.click()
    panel.querySelector('.sk-bless')?.classList.remove('sk-glow')
  })
  panel.addEventListener('click', (e) => {
    if (e.target !== panel) return
    const { left, top, right, bottom } = panel.getBoundingClientRect()
    if (e.clientX < left || e.clientX > right || e.clientY < top || e.clientY > bottom) panel.close()
  })
  addEventListener('resize', () => panel.open && limbs())

  // 경영 메뉴의 첫 줄과 단축키
  const entry = document.createElement('button')
  entry.id = 'open-skill'
  entry.innerHTML = emblem
  const words = el(entry, 'div', '', '황금 스킬트리')
  const line = el(words, 'small')
  const dot = el(entry, 'span', 'dot')
  entry.onclick = () => {
    business.close()
    show()
  }
  tasks.append(entry)
  document.addEventListener('keydown', (e) => {
    if (!e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && e.key.toLowerCase() === 'k' && !e.target.closest?.('input,textarea') && !main.inert && !$('dialog[open]')) show()
  })
  let pressed = false
  panel.addEventListener('pointerdown', () => (pressed = true))
  for (const type of ['pointerup', 'pointercancel']) addEventListener(type, () => setTimeout(() => (pressed = false), 60))
  function tick() {
    const ready = nodes.filter(can).length
    dot.hidden = !ready
    if (dot.textContent !== String(ready)) dot.textContent = ready
    const text = sum() ? 'Lv.' + sum() + ' · 자동화 ' + autos.filter((n) => has(n.id)).length + ' / ' + autos.length : '효율과 자동화를 키워요'
    if (line.textContent !== text) line.textContent = text
    // 누르는 도중에 다시 그리면 클릭이 사라진다.
    if (panel.open && !pressed && !panel.querySelector('.sk-fest') && seen !== signature()) paint()
  }
  tick()
  const effects = () => [sum() && '스킬트리 Lv.' + sum(), ...autos.filter((n) => on(n.id)).map((n) => n.name + ' · 스킬트리')].filter(Boolean)
  return { controls, shippingButton, heldForShip, nodes, level, sum, on, has, boost, price, wants, open, can, buy, show, tick, run, effects, ready: () => autos.some(can), marks }
})()
