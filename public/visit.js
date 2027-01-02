// 친구 농장 놀러 가기. 실제 농장을 걸어 다니며 물을 주고, 선물과 방명록을 남기고, 특산 과일을 얻는다.
// 주인이 접속하지 않아도 마지막 모습의 농장에 갈 수 있고, 손님이 준 물은 주인의 수확을 늘린다.
window.Visit = (() => {
  const panel = $('#visit')
  const T = (S.visit ??= { gate: 1, date: '', can: 0, hosts: {}, fruits: [0, 0, 0, 0, 0], stamps: 0, seen: 0 })
  const cans = 18,
    pay = 10,
    stampPay = 40,
    fruitPay = 30
  const gates = [
    ['닫기', '아무도 들어오지 못해요'],
    ['친구만', '친구로 등록한 숲지기만 놀러 와요'],
    ['모두', '모든 숲지기의 목록에 보여요'],
  ]
  const notes = ['잘 놀다 가요!', '농장이 정말 예뻐요', '물 듬뿍 주고 가요', '다음에 또 올게요', '선물 두고 가요', '우리 농장에도 놀러 와요', '나무가 무럭무럭 컸어요', '함께 놀아서 즐거웠어요']
  const fruits = [
    ['사과', '#ef5344', '#8c1f1c'],
    ['복숭아', '#ffb09a', '#c4553f'],
    ['체리', '#d42a52', '#76122c'],
    ['배', '#d9d857', '#7d7a1c'],
    ['오렌지', '#ff9d2e', '#a9530a'],
  ]
  const goods = { nuts: ['도토리', 5], cookies: ['쿠키', 2], ...Object.fromEntries(Object.entries(trailItems).map(([k, v]) => [k, [v, 1]])) }
  const fruitOf = (id) => [...id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7) % 5
  const stock = (k) => (k in S && k !== 'visit' ? S[k] : S.forest.items[k] || 0)
  function add(k, n) {
    if (k === 'nuts' || k === 'cookies') S[k] += n
    else {
      S.forest.items[k] = stock(k) + n
      if (n > 0) S.forest.found[k] = true
    }
  }
  const el = (parent, tag, cls = '', text) => {
    const e = document.createElement(tag)
    e.className = cls
    if (text != null) e.textContent = text
    parent.append(e)
    return e
  }
  const ink = '#4a2e20'
  const fruitArt = (i) => `<svg class="vi-fruit" viewBox="0 0 40 40" aria-hidden="true" stroke="${fruits[i][2]}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">${
    i === 2
      ? `<path d="M13 25Q16 10 25 5Q27 14 28 24" fill="none" stroke="#4d7d2d"/><circle cx="13" cy="28" r="8" fill="${fruits[2][1]}"/><circle cx="28" cy="27" r="8" fill="${fruits[2][1]}"/>`
      : `<path d="${i === 3 ? 'M20 9Q26 9 26 17Q35 24 31 31Q27 38 20 37Q13 38 9 31Q5 24 14 17Q14 9 20 9Z' : 'M20 12Q29 7 34 15Q38 26 29 34Q24 38 20 35Q16 38 11 34Q2 26 6 15Q11 7 20 12Z'}" fill="${fruits[i][1]}"/><path d="M20 12Q19 6 23 3" fill="none" stroke="#5d3a1c"/><path d="M22 8Q27 2 33 5Q29 11 22 8Z" fill="#7fc24b" stroke="#3f7a2a"/>`
  }<path d="M11 21Q11 17 14 16" fill="none" stroke="#fff" opacity=".8"/></svg>`
  const box = `<svg viewBox="0 0 60 60" aria-hidden="true" stroke="${ink}" stroke-width="3" stroke-linejoin="round"><path d="M8 25H52V54H8Z" fill="#ff9d7a"/><path d="M4 17H56V29H4Z" fill="#ffc2a0"/><path d="M25 17H35V54H25Z" fill="#fff0b8"/><path d="M30 17Q12 15 15 6Q22 0 30 17Q38 0 45 6Q48 15 30 17Z" fill="#ffe27a"/></svg>`
  const bookArt = `<svg viewBox="0 0 90 90" aria-hidden="true" stroke="${ink}" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"><path d="M40 50H50V86H40Z" fill="#a9692e"/><path d="M27 86H63" stroke-width="7"/><path d="M8 26L45 34L82 26V54L45 62L8 54Z" fill="#8f5429"/><path d="M12 19Q30 14 45 26Q60 14 78 19V48Q60 44 45 55Q30 44 12 48Z" fill="#fff8df"/><path d="M45 26V55M20 27Q30 25 38 31M20 36Q30 34 38 40M70 27Q60 25 52 31M70 36Q60 34 52 40" fill="none" stroke-width="2.4"/></svg>`
  const tableArt = `<svg viewBox="0 0 130 90" aria-hidden="true" stroke="${ink}" stroke-width="3.4" stroke-linejoin="round"><path d="M16 42L12 86H24L28 46M114 42L118 86H106L102 46" fill="#8f5429"/><path d="M6 32H124V46H6Z" fill="#c98645"/><path d="M12 32H118L112 60Q102 52 92 60Q82 52 72 60Q62 52 52 60Q42 52 32 60Q24 52 17 60Z" fill="#fff0c8"/></svg>`
  const canArt = `<svg viewBox="0 0 48 44" aria-hidden="true" stroke="${ink}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path d="M28 14Q44 6 43 22Q42 32 30 33" fill="none"/><path d="M12 14H31L34 39H9Z" fill="#66c2d8"/><path d="M10 26L3 12L8 10" fill="none" stroke-width="5"/><path d="M14 14Q21 4 29 14" fill="none"/></svg>`

  const fields = document.querySelectorAll('.plot')
  let api,
    state = null,
    connecting = false,
    retry = 0
  let home = {}, // 친구 농장의 미리 보기
    peeked = 0
  let trip = null, // 지금 있는 농장
    data = {},
    tray = '',
    busy = false,
    message = '',
    signature = ''
  const comma = (n) => n.toLocaleString('ko-KR')
  const clock = () => now() + (state?.offset || 0)
  const today = () => new Date().toLocaleDateString('sv-SE')
  // 물뿌리개와 도장, 특산 과일은 실제 날짜가 바뀌면 다시 채워진다.
  function daily() {
    const d = today()
    if (T.date === d) return
    T.date = d
    T.can = 0
    T.hosts = {}
  }
  const host = (id) => (T.hosts[id] ??= {})
  const errors = {
    CLOSED: '지금은 문이 닫혀 있어요. 친구가 문을 열면 놀러 갈 수 있어요.',
    FULL: '손님이 가득 찼어요. 조금 뒤에 다시 와 주세요.',
    OFFLINE: '연결이 끊겼어요. 다시 연결되면 시도해 주세요.',
    ALREADY: '아직 친구가 열어 보지 않은 선물이 있어요.',
  }

  // ── 연결과 내 농장 알리기 ───────────────────
  async function connect() {
    if (api || connecting) return
    connecting = true
    try {
      const { farms } = await import(window.villageAccount.preview ? './visit-preview.js' : './realtime.js')
      api = await farms(receive)
    } catch {
      retry = now() + 15000
    } finally {
      connecting = false
      paint()
    }
  }
  const look = () => ({ name: window.Friends.me().name, ...Actors.profile(), kit: Actors.gearCode(), glints: GearLight.snapshot(S.raid), honor: window.Awards.equipped(), level: Math.min(999, window.Status.level()) })
  function mine() {
    const beds = {}
    S.trees.forEach((t, i) => {
      const c = Orchard.inspect(i).c
      const planted = t > 0
      beds[i] = {
        kind: t < 0 ? 'x' : !t ? 'e' : c ? String(c.id) : '3',
        id: Orchard.treeId(i),
        from: planted ? Math.max(0, c?.start || t - 42000) : 0,
        to: planted ? t : 0,
      }
    })
    const { name, icon, wear, honor, level, kit, glints } = look()
    return { gate: T.gate, name, icon, wear, honor, level, kit, glints, lots: V.lots.join(''), decor: [0, 1, 2].map((i) => Number(hasDecor(i))).join(''), beds }
  }
  let sent = '',
    sentAt = 0,
    sending = false
  const company = () => Object.keys(state?.own.guests || {}).some((id) => id !== state.uid)
  async function announce(force) {
    if (!api || !state?.connected || sending || !window.Friends.me()) return
    const next = mine(),
      key = JSON.stringify(next)
    // 손님이 있을 때는 바로, 없을 때는 30초마다 농장의 모습을 올린다.
    if (key === sent || (!force && now() - sentAt < (company() || trip?.id === state.uid ? 1500 : 30000))) return
    sending = true
    const shift = state.offset
    const beds = Object.fromEntries(Object.entries(next.beds).map(([i, b]) => [i, { ...b, from: b.from && Math.max(1, Math.round(b.from + shift)), to: b.to && Math.max(1, Math.round(b.to + shift)) }]))
    try {
      await api.home({ ...next, beds })
      sent = key
    } catch {
      /* 다음 차례에 다시 올린다. */
    } finally {
      sentAt = now()
      sending = false
    }
  }
  // 이름을 정하지 않은 예전 계정도 읽기 좋은 닉네임으로 보여 준다.
  function polite(farm) {
    for (const p of [farm.home, ...['guests', 'gifts', 'book'].flatMap((k) => Object.values(farm[k] || {}))]) if (p?.name) p.name = Actors.nick(p.name)
    return farm
  }
  const nameOf = (id) => state?.own.guests?.[id]?.name || state?.own.book?.[id]?.name || window.Friends.list().find((f) => f.id === id)?.card?.name || '친구'
  let known = null
  function receive(next) {
    state = next
    const { own, uid } = next
    polite(own)
    for (const p of Object.values(next.open || {})) p.name = Actors.nick(p.name)
    if (own.ready) {
      // 손님이 준 물을 지금 자라는 나무에 새긴다.
      const helped = new Map()
      for (const [plot, by] of Object.entries(own.water || {}))
        for (const [guest, id] of Object.entries(by || {}))
          if (S.trees[plot] !== undefined && Orchard.bless(+plot, id, guest)) helped.set(guest, (helped.get(guest) || 0) + 1)
      const here = Object.keys(own.guests || {}).filter((id) => id !== uid)
      const came = known ? here.filter((id) => !known.includes(id)) : []
      const first = !known
      known = here
      if (helped.size) {
        save()
        const [guest] = helped.keys()
        say(nameOf(guest) + (helped.size > 1 ? ' 외 ' + (helped.size - 1) + '명이' : '님이') + ' 나무에 물을 줬어요! 수확 +' + [...helped.values()].reduce((a, b) => a + b, 0))
      }
      if (came.length || (first && here.length)) greeting = { id: came[0] || here[0], until: now() + 25000 }
      if (came.length && !helped.size) say(nameOf(came[0]) + '님이 농장에 놀러 왔어요!')
    }
    window.Friends.badge()
    chatter()
    yard()
    paint()
  }
  const fresh = () => Object.values(state?.own.book || {}).filter((b) => b.at > T.seen).length
  const news = () => Object.keys(state?.own.gifts || {}).length + fresh()

  // ── 농장 장면 ──────────────────────────────
  const W = 1000,
    H = 1300
  const plotAt = (i) => [235 + (i % 3) * 265, i < 3 ? 745 : 935]
  const places = { book: [270, 1190], gifts: [730, 1190], tree: [880, 1285], gate: [500, 1265], rest: [120, 1275] }
  let view, stage, hud, bar, toast, me, frame, last
  const walkers = new Map()
  const still = () => Paint.still.matches
  function put(parent, tag, cls, x, y, w) {
    const e = el(parent, tag, 'vi-thing ' + cls)
    e.style.cssText = `left:${x}px;top:${y}px;width:${w}px;z-index:${Math.round(y)}`
    return e
  }
  function build() {
    panel.replaceChildren()
    panel.className = 'vi-scene'
    walkers.clear()
    hud = el(panel, 'div', 'vi-hud')
    view = el(panel, 'div', 'vi-view')
    view.role = 'group'
    view.ariaLabel = '농장 · 바닥을 누르거나 방향키로 걸어요'
    stage = el(view, 'div', 'vi-world')
    toast = el(panel, 'p', 'vi-toast')
    toast.role = 'status'
    toast.hidden = true
    bar = el(panel, 'div', 'vi-bar')
    const d = `M500 1330V1075Q500 1040 460 1040H140Q75 1040 75 975V655Q75 575 150 575H850Q925 575 925 655V975Q925 1040 860 1040H500M500 575V505`
    stage.insertAdjacentHTML(
      'beforeend',
      `<svg class="vi-ground" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round"><defs><pattern id="vi-sand" width="460" height="40" patternUnits="userSpaceOnUse"><image href="art/roads/sand.webp" width="460" height="40"/></pattern></defs><path d="${d}" stroke="#6d9b34" stroke-width="86"/><path d="${d}" stroke="#a9692e" stroke-width="76"/><path d="${d}" stroke="url(#vi-sand)" stroke-width="66"/><rect x="118" y="632" width="764" height="358" rx="42" fill="#6fae3b66" stroke="#5d9431" stroke-width="5" stroke-dasharray="4 16"/></svg>`,
    )
    // 숲이 농장을 둘러싼다.
    for (const [x, y, w] of [[40, 150, 210], [205, 95, 190], [375, 80, 200], [560, 82, 200], [750, 92, 200], [945, 150, 220], [-5, 420, 170], [1008, 430, 170], [5, 1120, 150], [1000, 1080, 150]]) {
      const t = put(stage, 'img', 'vi-oak', x, y, w)
      t.src = 'art/roads/oak.webp'
      t.alt = ''
    }
    // 핀 꽃
    for (let i = 0; i < 34; i++) {
      const f = el(stage, 'i', 'vi-flower')
      f.style.cssText = `left:${(i * 173 + 60) % 960}px;top:${130 + ((i * 311) % 1130)}px;--c:${['#fff', '#ffd1e0', '#ffe27a', '#d9c8ff'][i % 4]}`
    }
    const { home: h } = data
    for (let i = 0; i < 6; i++) {
      const e = put(stage, 'span', 'vi-shop', 200 + (i % 3) * 300, i < 3 ? 305 : 525, 172)
      e.append(Paint.shop(+h.lots[i]))
      e.title = types[+h.lots[i]]
    }
    if (+h.decor[0]) for (const x of [160, 840]) put(stage, 'span', '', x, 1135, 88).append(Paint.prop(0))
    if (+h.decor[1]) put(stage, 'span', '', 590, 1175, 84).append(Paint.prop(1))
    if (+h.decor[2]) for (const x of [395, 610]) put(stage, 'span', '', x, 1090, 46).append(Paint.prop(2))
    put(stage, 'span', 'vi-balloon', ...places.gate, 118).append(Paint.prop(3))
    for (let i = 0; i < 6; i++) {
      const [x, y] = plotAt(i)
      const b = put(stage, 'button', 'vi-plot', x, y, 200)
      b.dataset.plot = i
      b.append(document.createElement('canvas'))
      el(b, 'span', 'vi-stars')
      el(b, 'span', 'vi-sign')
      b.onclick = () => walk(x, y + 34, () => water(i))
    }
    const thing = (key, w, art, label, act) => {
      const [x, y] = places[key]
      const b = put(stage, 'button', 'vi-' + key, x, y, w)
      b.innerHTML = art
      el(b, 'span', 'vi-sign', label)
      b.onclick = () => walk(x + (x > 500 ? -70 : 70), y + 6, act)
      return b
    }
    thing('book', 112, bookArt, '방명록', () => open('book'))
    thing('gifts', 150, tableArt, '선물 탁자', () => open('gift'))
    const kind = fruitOf(trip.id)
    const tree = thing('tree', 230, '<img src="art/roads/oak.webp" alt="">', fruits[kind][0] + '나무', shake)
    for (const [x, y] of [[24, 30], [48, 14], [72, 28], [36, 44], [62, 45]]) {
      const f = el(tree, 'i', 'vi-hang')
      f.style.cssText = `left:${x}%;top:${y}%`
      f.innerHTML = fruitArt(kind)
    }
    const rest = put(stage, 'span', 'vi-rest', ...places.rest, 104)
    rest.append(Actors.sprite(h))
    el(rest, 'span', 'vi-sign', '')
    el(rest, 'i', 'vi-zzz', 'Z')
    view.onclick = (e) => {
      if (e.target.closest('button')) return
      const r = stage.getBoundingClientRect(),
        k = r.width / W
      walk((e.clientX - r.left) / k, (e.clientY - r.top) / k)
    }
    signature = ''
    last = 0
    cancelAnimationFrame(frame)
    frame=0
    wake()
  }
  function wake(){
    if(!frame && trip && stage?.isConnected)frame=requestAnimationFrame(step)
  }
  // 걸음과 카메라. 다른 숲지기도 받은 도착점까지 같은 빠르기로 걷는다.
  addEventListener('resize',wake)
  function step(t) {
    frame=0
    let moving=false
    if (!trip || !stage?.isConnected) return
    const dt = Math.min(0.05, (t - (last || t)) / 1000)
    last = t
    const vw=view.clientWidth,vh=view.clientHeight
    for (const w of walkers.values()) {
      const dx = w.tx - w.x,
        dy = w.ty - w.y,
        far = Math.hypot(dx, dy)
      const go = still() ? far : 330 * dt * (far > 700 ? 2 : 1)
      if (far > 0.5) {
        if(far>go)moving=true
        const k = Math.min(1, go / far)
        w.x += dx * k
        w.y += dy * k
        if (!still() && t > (w.pace || 0)) {
          Actors.walk(w.actor, dx, dy, 260)
          w.pace = t + 170
        }
      }
      if (far <= Math.max(0.5, go) && w.then) {
        const f = w.then
        w.then = null
        f()
      }
      if(w.px!==w.x||w.py!==w.y){
        w.px=w.x;w.py=w.y
        w.node.style.transform = 'translate('+w.x+'px,'+w.y+'px) translate(-50%,-100%)'
        w.node.style.zIndex = Math.round(w.y)
      }
    }
    const self = walkers.get(state.uid)
    if (self) {
      const k = Math.max(vw / W, vh / H, Math.min(0.95, Math.max(0.64, vw / 900)))
      const x = Math.max(vw - W * k, Math.min(0, vw / 2 - self.x * k)),
        y = Math.max(vh - H * k, Math.min(0, vh * 0.55 - (self.y - 50) * k))
      stage.style.transform = `translate(${x}px,${y}px) scale(${k})`
    }
    if(moving)wake()
    else last=0
  }
  let beat = 0
  function share(change = {}) {
    if (!trip) return
    Object.assign(me, change, { step: (me.step + 1) % 1000000 })
    beat = now()
    api.move({ ...me }).catch(() => {})
  }
  function walk(x, y, then) {
    const self = walkers.get(state.uid)
    if (!self) return
    self.tx = Math.round(Math.max(50, Math.min(W - 50, x)))
    self.ty = Math.round(Math.max(330, Math.min(H - 8, y)))
    self.then = then || null
    wake()
    share({ x: self.tx, y: self.ty, act: 'walk' })
  }
  function pose(w, act) {
    if (act !== 'idle' && act !== 'walk') Actors.pose(w.actor, act, 1350)
  }
  function crowd() {
    return Object.entries(data.guests || {}).filter(([id, g]) => id === state.uid || clock() - g.at < 90000)
  }
  function people() {
    const list = crowd()
    for (const [id, w] of walkers)
      if (id !== state.uid && !list.some(([x]) => x === id)) {
        w.node.remove()
        walkers.delete(id)
      }
    for (const [id, g] of list.some(([id]) => id === state.uid) ? list : [...list, [state.uid, me]]) {
      const self = id === state.uid
      const p = self ? me : g
      let w = walkers.get(id)
      if (!w) {
        const node = el(stage, 'div', 'vi-walker' + (self ? ' vi-me' : ''))
        const actor = self ? Actors.sprite() : Actors.sprite(p)
        node.append(actor)
        el(node, 'small', '', '')
        w = { node, actor, x: p.x, y: p.y, tx: p.x, ty: p.y, step: p.step, look: Actors.lookKey(p) }
        walkers.set(id, w)
        wake()
      }
      if (w.look !== Actors.lookKey(p)) {
        w.look = Actors.lookKey(p)
        Actors.redress(w.actor, self ? undefined : p)
      }
      if (w.rank !== p.level + ':' + p.honor) {
        w.rank = p.level + ':' + p.honor
        w.actor.after(Actors.tag(w.node, p))
      }
      w.node.lastChild.textContent = self ? '나' : (id === trip.id ? '★ ' : '') + p.name
      if (!self && w.step !== p.step) {
        w.step = p.step
        wake()
        w.tx = p.x
        w.ty = p.y
        const { act } = p
        w.then = act === 'walk' ? null : () => pose(w, act)
      }
    }
  }
  const sparkles = (i) => {
    const bed = data.home.beds?.[i]
    return bed?.id ? Object.entries(data.water?.[i] || {}).filter(([, id]) => id === bed.id).map(([g]) => g) : []
  }
  const own = () => trip?.id === state?.uid
  const canWater = (i) => {
    const bed = data.home.beds?.[i]
    return !own() && !!bed?.id && !sparkles(i).includes(state.uid)
  }
  function plots() {
    for (const b of stage.querySelectorAll('.vi-plot')) {
      const i = +b.dataset.plot
      const { kind, from, to, id } = data.home.beds?.[i] || { kind: 'x' }
      const part = id ? (clock() - from) / Math.max(1, to - from) : 0
      const k = kind === 'x' ? -1 : !id ? 0 : part >= 1 ? 4 : part < 0.22 ? 1 : part < 0.6 ? 2 : 3
      if (b.dataset.k !== String(k)) {
        b.dataset.k = k
        Paint.tree(b.firstChild, k)
      }
      const by = sparkles(i),
        n = Math.min(5, by.length)
      const stars = n ? '✦'.repeat(n) : ''
      if (b.children[1].textContent !== stars) b.children[1].textContent = stars
      // 함께 있는 친구가 물을 주면 내 화면에서도 물방울이 떨어진다.
      if (b.wet?.id === id && by.some((g) => g !== state.uid && !b.wet.by.includes(g))) drip(b)
      b.wet = { id, by }
      const text = kind === 'x' ? '잠긴 밭' : !id ? '빈 밭' : own() ? (n ? '수확 +' + n : k === 4 ? '다 자람' : '자라는 중') : by.includes(state.uid) ? '물 줬어요' : '물 주기'
      if (b.lastChild.textContent !== text) b.lastChild.textContent = text
      b.classList.toggle('vi-can', canWater(i) && T.can < cans)
      const label = i + 1 + '번 밭 · ' + text + (n ? ' · 손님 물 ' + n + '번' : '')
      if (b.ariaLabel !== label) b.ariaLabel = label
    }
  }
  function tell(text) {
    message = text
    toast.textContent = text
    toast.hidden = !text
    clearTimeout(tell.timer)
    tell.timer = setTimeout(() => {
      message = ''
      if (toast) toast.hidden = true
    }, 3600)
  }
  async function attempt(task) {
    if (busy || !trip) return false
    busy = true
    const at = trip
    try {
      await task()
      return at === trip
    } catch (e) {
      if (at === trip) tell(errors[e.message] || (e.code === 'PERMISSION_DENIED' ? '농장이 조금 바뀌었어요. 다시 해 볼까요?' : '전하지 못했어요. 잠시 뒤 다시 시도해 주세요.'))
      return false
    } finally {
      busy = false
      paint()
    }
  }
  function drip(b) {
    if (still()) return
    for (let i = 0; i < 9; i++) {
      const d = el(b, 'i', 'vi-drop')
      d.style.cssText = `left:${22 + ((i * 29) % 58)}%;animation-delay:${i * 0.07}s`
      setTimeout(() => d.remove(), 1500)
    }
    b.append(b.querySelector('.vi-sign'))
  }
  async function water(i) {
    if (own()) return tell('내 밭은 농장 화면에서 돌봐요. 손님이 준 물만 반짝임이 돼요.')
    const bed = data.home.beds?.[i]
    if (!bed?.id) return tell(bed?.kind === 'e' ? '아직 아무것도 심지 않은 밭이에요.' : '아직 열리지 않은 밭이에요.')
    if (!canWater(i)) return tell('이 나무에는 이미 물을 줬어요. 새로 심으면 또 줄 수 있어요.')
    daily()
    if (T.can >= cans) return tell('물뿌리개가 비었어요. 내일 다시 가득 채워져요.')
    const self = walkers.get(state.uid)
    pose(self, 'water')
    share({ act: 'water' })
    if (!(await attempt(() => api.water(i, bed.id)))) return
    T.can++
    S.gold += pay
    S.teamHarvests = (S.teamHarvests || 0) + 1
    save()
    beep()
    drip(stage.querySelector(`[data-plot="${i}"]`))
    tell('나무가 반짝여요! 친구의 수확 +1 · 나는 ' + pay + '골드')
    paint()
  }
  function shake() {
    const kind = fruitOf(trip.id)
    if (own()) return tell('우리 농장 특산 과일은 ' + fruits[kind][0] + '! 놀러 온 친구가 따 갈 수 있어요.')
    daily()
    const h = host(trip.id)
    if (h.fruit) return tell('오늘은 이미 땄어요. 내일 다시 열려요.')
    h.fruit = 1
    const first = !T.fruits[kind]
    T.fruits[kind]++
    S.gold += fruitPay
    pose(walkers.get(state.uid), 'gather')
    share({ act: 'gather' })
    let text = fruits[kind][0] + ' 하나를 땄어요! +' + fruitPay + '골드'
    if (first && T.fruits.every(Boolean)) {
      S.gold += 500
      text = '특산 과일 다섯 가지를 모두 모았어요! +' + (fruitPay + 500) + '골드'
    } else if (first) text = '처음 만난 ' + text
    const tree = stage.querySelector('.vi-tree')
    if (!still()) {
      tree.classList.remove('vi-shake')
      void tree.offsetWidth
      tree.classList.add('vi-shake')
    }
    save()
    beep()
    tell(text)
    paint()
  }
  async function leaveGift(k) {
    const [name, n] = goods[k]
    if (stock(k) < n) return
    if (!(await attempt(() => api.gift({ item: k, n, name: me.name })))) return
    add(k, -n)
    save()
    beep()
    pose(walkers.get(state.uid), 'gather')
    share({ act: 'gather' })
    tray = ''
    tell(name + ' ' + n + '개를 선물 탁자에 두었어요!')
    paint()
  }
  async function write(note) {
    const { name, icon, wear } = me
    if (!(await attempt(() => api.note({ name, icon, wear, note })))) return
    daily()
    const h = host(trip.id)
    let text = '방명록을 남겼어요!'
    if (!h.stamp) {
      h.stamp = 1
      T.stamps++
      S.gold += stampPay
      text = '방문 도장 쾅! +' + stampPay + '골드'
    }
    save()
    beep()
    tray = ''
    tell(text)
    paint()
  }
  async function claim(guest) {
    let gift
    busy = true
    try {
      gift = await api.claim(guest)
    } catch {
      gift = null
    }
    busy = false
    if (gift && goods[gift.item]) {
      const n = Math.min(5, Math.max(1, Math.floor(gift.n)))
      add(gift.item, n)
      save()
      render()
      beep()
      const text = gift.name + '님의 선물 · ' + goods[gift.item][0] + ' ' + n + '개!'
      trip ? tell(text) : say(text)
    }
    paint()
  }
  function open(name) {
    tray = tray === name ? '' : name
    if (name === 'book' && own()) {
      T.seen = clock()
      save()
      window.Friends.badge()
    }
    paint()
  }
  // 놀러 간 농장과 손님이 있는 우리 농장에서 이야기를 나눈다.
  const talks = new Set()
  function chatter() {
    if (!api || !state) return
    const here = new Map()
    const look = ([id, g]) => [id, { name: g.name, icon: g.icon, wear: g.wear }]
    if (company()) here.set(state.uid, Object.entries(state.own.guests).filter(([, g]) => clock() - g.at < 90000))
    if (trip) here.set(trip.id, crowd())
    for (const id of talks)
      if (!here.has(id)) {
        talks.delete(id)
        window.Chat.part('farm' + id)
      }
    for (const [id, list] of here) {
      if (!talks.has(id)) {
        talks.add(id)
        window.Chat.join('farm' + id, {
          uid: state.uid,
          front: trip?.id === id,
          title: id === state.uid ? '우리 농장' : data.home.name + '네 농장',
          name: () => window.Friends.me()?.name || '숲지기',
          mood: () => 'farm',
          open: (hear) => api.talk(id, hear),
        })
      }
      window.Chat.crowd('farm' + id, list.map(look))
    }
  }
  addEventListener('chat-say', (e) => {
    const w = trip ? walkers.get(e.detail.uid) : porch.get(e.detail.uid)
    if (!w || !w.node.offsetParent) return
    window.Chat.bubble(w.node, e.detail)
    if (e.detail.uid !== state.uid || e.detail.mark != null) pose(w, 'wave')
    e.preventDefault()
  })

  // ── 장면 위의 안내와 도구 ──────────────────
  function button(parent, cls, text, act, off = false) {
    const b = el(parent, 'button', cls, text)
    b.disabled = off
    b.onclick = act
    return b
  }
  function drawHud() {
    hud.replaceChildren()
    const plate = el(hud, 'div', 'vi-plate')
    const { home: h } = data
    const f = el(plate, 'span', 'vi-face')
    f.append(Actors.sprite(h))
    const words = el(plate, 'div')
    el(words, 'h2', '', (own() ? '우리' : h.name + '네') + ' 농장').id = 'visit-label'
    const list = crowd()
    const there = list.some(([id]) => id === trip.id)
    const guests = list.filter(([id]) => id !== trip.id).length
    el(words, 'small', '', own() ? (guests ? '손님 ' + guests + '명과 노는 중' : '손님을 기다리는 중') : 'Lv.' + h.level + ' · ' + (there ? '주인과 함께 있어요' : playing(trip.id) ? '주인은 마을 일을 보는 중이에요' : '주인은 쉬는 중이에요'))
    button(hud, 'vi-exit', own() ? '돌아가기' : '집으로', () => goHome())
    const rest = stage.querySelector('.vi-rest')
    rest.hidden = there
    if (rest.dataset.look !== Actors.lookKey(h)) {
      Actors.redress(rest.querySelector('.actor'),h)
      rest.dataset.look = Actors.lookKey(h)
    }
    rest.querySelector('.vi-sign').textContent = h.name
    rest.classList.toggle('vi-busy', !there && playing(trip.id))
  }
  function drawTable() {
    const table = stage.querySelector('.vi-gifts')
    table.querySelector('.vi-boxes')?.remove()
    const gifts = Object.entries(data.gifts || {})
    if (!gifts.length) return
    const pile = el(table, 'span', 'vi-boxes')
    gifts.slice(0, 4).forEach(() => (el(pile, 'i').innerHTML = box))
  }
  function person(parent, p, title, text) {
    const line = el(parent, 'div', 'vi-line')
    const f = el(line, 'span', 'vi-face')
    if (p.icon) f.append(Actors.sprite(p))
    else f.innerHTML = box
    const w = el(line, 'div')
    el(w, 'b', '', title)
    el(w, 'small', '', text)
    return line
  }
  function ago(at) {
    const m = Math.floor((clock() - at) / 60000)
    return m < 1 ? '방금 전' : m < 60 ? m + '분 전' : m < 1440 ? Math.floor(m / 60) + '시간 전' : Math.floor(m / 1440) + '일 전'
  }
  function drawBook(root) {
    const list = Object.entries(data.book || {}).sort(([, a], [, b]) => b.at - a.at)
    if (!own()) {
      el(root, 'h3', '', '방명록 남기기')
      const grid = el(root, 'div', 'vi-notes')
      notes.forEach((n, i) => button(grid, '', n, () => write(i), busy))
      el(root, 'small', '', host(trip.id).stamp ? '오늘의 방문 도장을 받았어요.' : '오늘 첫 인사를 남기면 방문 도장과 ' + stampPay + '골드를 받아요.')
    } else el(root, 'h3', '', '방명록')
    for (const [id, b] of list.slice(0, 20)) {
      const line = person(root, b, '“' + (notes[b.note] || '') + '”', b.name + ' · ' + ago(b.at))
      if (own()) button(line, 'vi-small', '지우기', () => attempt(() => api.erase(id)), busy)
    }
    if (!list.length) el(root, 'p', 'vi-none', own() ? '친구가 다녀가면 이곳에 인사가 남아요.' : '첫 번째 인사를 남겨 보세요.')
  }
  function drawGift(root) {
    if (own()) {
      el(root, 'h3', '', '받은 선물')
      const list = Object.entries(data.gifts || {})
      for (const [id, g] of list) button(person(root, {}, (goods[g.item]?.[0] || '선물') + ' ' + g.n + '개', g.name + ' · ' + ago(g.at)), 'green vi-small', '받기', () => claim(id), busy)
      if (!list.length) el(root, 'p', 'vi-none', '탁자가 비어 있어요. 친구가 선물을 두고 가면 여기서 받아요.')
      return
    }
    el(root, 'h3', '', '무엇을 선물할까요?')
    if (data.gifts?.[state.uid]) return void el(root, 'p', 'vi-none', '내가 둔 선물이 아직 있어요. 친구가 받으면 또 줄 수 있어요.')
    const grid = el(root, 'div', 'vi-goods')
    const have = Object.keys(goods).filter((k) => stock(k) >= goods[k][1])
    for (const k of have) {
      const b = button(grid, '', '', () => leaveGift(k), busy)
      b.append(k === 'nuts' ? Paint.item(1) : k === 'cookies' ? Paint.item(2) : Art.icon(k))
      el(b, 'span', '', goods[k][0] + (goods[k][1] > 1 ? ' ' + goods[k][1] + '개' : ''))
      el(b, 'small', '', comma(stock(k)) + '개 있어요')
    }
    if (!have.length) el(root, 'p', 'vi-none', '줄 만한 물건이 없어요. 탐험 숲길에서 모아 올까요?')
  }
  function gatePicker(root) {
    const line = el(root, 'div', 'vi-gate')
    line.role = 'group'
    line.ariaLabel = '농장 문'
    gates.forEach(([name], i) => {
      const b = button(line, T.gate === i ? 'green' : '', name, () => {
        T.gate = i
        save()
        announce(true)
        paint()
      })
      b.ariaPressed = String(T.gate === i)
    })
    el(root, 'small', 'vi-hint', gates[T.gate][1])
  }
  function drawGate(root) {
    el(root, 'h3', '', '농장 문')
    gatePicker(root)
    const guests = crowd().filter(([id]) => id !== state.uid)
    for (const [id, g] of guests) button(person(root, g, g.name, '놀러 온 손님'), 'vi-small', '배웅하기', () => attempt(() => api.kick(id)), busy)
  }
  function drawBar() {
    const refocus = keepFocus(bar)
    const scroll = bar.querySelector('.vi-tray')?.scrollTop || 0
    bar.replaceChildren()
    if (tray) {
      const root = el(bar, 'div', 'vi-tray')
      ;({ book: drawBook, gift: drawGift, gate: drawGate })[tray](root)
      root.scrollTop = scroll
    }
    const tools = el(bar, 'div', 'vi-tools')
    const tool = (name, art, label, count, act) => {
      const b = button(tools, name && tray === name ? 'on' : '', '', act || (() => open(name)))
      const i = el(b, 'span', 'vi-icon')
      typeof art === 'string' ? (i.innerHTML = art) : i.append(art)
      el(b, 'span', '', label)
      if (count) el(b, 'span', 'dot', count)
      if (name) b.ariaExpanded = String(tray === name)
      return b
    }
    if (own()) tool('gate', Paint.item(12), '농장 문')
    else {
      const left = Math.max(0, cans - T.can)
      tool('', canArt, '물 ' + left + '번', 0, () => {
        const self = walkers.get(state.uid)
        const near = [0, 1, 2, 3, 4, 5].filter(canWater).sort((a, b) => Math.hypot(plotAt(a)[0] - self.x, plotAt(a)[1] - self.y) - Math.hypot(plotAt(b)[0] - self.x, plotAt(b)[1] - self.y))[0]
        if (near == null) tell('지금은 물이 필요한 나무가 없어요.')
        else stage.querySelector(`[data-plot="${near}"]`).click()
      }).ariaLabel = '가까운 나무에 물 주기 · ' + left + '번 남음'
    }
    tool('gift', box, own() ? '선물함' : '선물', own() ? Object.keys(data.gifts || {}).length : 0)
    tool('book', Paint.item(10), '방명록', own() ? fresh() : 0)
    tool('', Paint.friend(0), '채팅', 0, () => window.Chat.show('farm' + trip.id))
    refocus()
  }

  const playing = (id) => window.Friends.list().some((f) => f.id === id && f.online)

  // ── 손님이 온 우리 농장 화면 ───────────────
  // 주인이 방문 장면을 열지 않고 농장을 가꾸는 동안에도 서로의 걸음을 실시간으로 본다.
  const porch = new Map()
  const lawn = document.createElement('section')
  lawn.id = 'lawn'
  lawn.ariaLabel = '놀러 온 친구'
  main.append(lawn)
  const invite = document.createElement('button')
  invite.id = 'to-guest'
  invite.hidden = true
  invite.onclick = () => {
    greeting = null
    show()
    connectThen(() => go(state.uid, look()))
  }
  main.append(invite)
  let greeting = null,
    grid = null,
    seatMe = null,
    seatAt = 0,
    greeted = ''
  // 농장 장면의 좌표와 화면의 밭 위치를 서로 맞춘다. 좌표가 같으면 두 화면에서 같은 나무 옆에 선다.
  // 밭의 자리는 화면 크기가 바뀔 때만 달라지므로 한 번 잰 값을 잠시 쓴다.
  let gauge = null,
    gaugeAt = 0
  function measure() {
    const key = innerWidth + 'x' + innerHeight
    if (gauge?.key === key && performance.now() - gaugeAt < 5000) return gauge
    const box = main.getBoundingClientRect()
    const at = [0, 2, 3].map((i) => fields[i].getBoundingClientRect())
    if (!at[0].width) return null
    const x0 = at[0].left + at[0].width / 2 - box.left,
      x1 = at[1].left + at[1].width / 2 - box.left,
      y0 = at[0].bottom - box.top,
      y1 = at[2].bottom - box.top
    const [vx0, vy0] = plotAt(0),
      [vx1] = plotAt(2),
      [, vy1] = plotAt(3)
    // 밭 위와 아래는 화면마다 길이가 달라, 농장의 끝과 화면의 끝을 맞추고 그 사이를 고르게 나눈다.
    const farm = [330, vy0, vy1, H - 8],
      yard = [Math.min(box.height * 0.27, y0 - 20), y0, y1, Math.max(box.height * 0.8, y1 + 20)]
    gaugeAt = performance.now()
    return (gauge = { key, x0, kx: (x1 - x0) / (vx1 - vx0), ky: (y1 - y0) / (vy1 - vy0), vx0, farm, yard, w: box.width, tall: $('#my-actor').offsetHeight || 80 })
  }
  const between = (v, from, to) => {
    const k = v < from[1] ? 0 : v < from[2] ? 1 : 2
    const part = Math.max(0, Math.min(1, (v - from[k]) / (from[k + 1] - from[k])))
    return to[k] + part * (to[k + 1] - to[k])
  }
  const toScreen = (x, y) => [Math.max(30, Math.min(grid.w - 30, grid.x0 + (x - grid.vx0) * grid.kx)), between(y, grid.farm, grid.yard)]
  const toFarm = (x, y) => [Math.round(Math.max(50, Math.min(W - 50, grid.vx0 + (x - grid.x0) / grid.kx))), Math.round(between(y, grid.yard, grid.farm))]
  const outside = () => !main.classList.contains('town') && !main.inert && !document.hidden
  const guestsHere = () => Object.entries(state?.own.guests || {}).filter(([id, g]) => id !== state.uid && clock() - g.at < 90000)
  function yard() {
    const list = guestsHere()
    const home = outside() && !trip && !busy
    grid = home && list.length ? measure() : null
    for (const [id, w] of porch)
      if (!grid || !list.some(([x]) => x === id)) {
        w.node.remove()
        porch.delete(id)
      }
    if (grid) for (const [id, g] of list) stroll(id, g)
    seat(home && list.length > 0 && !!grid)
    // 어느 화면에 있든 손님을 바로 만나러 갈 수 있다.
    const open = list.length && !trip && !main.inert && (home || (greeting && now() < greeting.until))
    if (invite.hidden !== !open) invite.hidden = !open
    const face = open ? list.find(([id]) => id === greeting?.id) || list[0] : null
    const key = face ? JSON.stringify([face[0], face[1].name, face[1].icon, face[1].wear, face[1].kit, face[1].glints, list.length]) : ''
    if (key && key !== greeted) {
      invite.replaceChildren()
      el(invite, 'span', 'vi-face').append(Actors.sprite(face[1]))
      el(invite, 'b', '', '만나기')
      if (list.length > 1) el(invite, 'span', 'dot', list.length)
      invite.ariaLabel = invite.title = face[1].name + (list.length > 1 ? '님 외 ' + (list.length - 1) + '명이' : '님이') + ' 놀러 왔어요. 만나러 가기'
    }
    greeted = key
  }
  function stroll(id, g) {
    const [x, y] = toScreen(g.x, g.y)
    let w = porch.get(id)
    if (!w) {
      const node = el(lawn, 'div', 'lawn-guest')
      const actor = Actors.sprite(g)
      node.append(actor)
      el(node, 'small', '', g.name)
      w = { node, actor, x, y, step: g.step, look: Actors.lookKey(g), from: [x, y], t0: 0, t1: 0 }
      porch.set(id, w)
      place(w, x, y, 0)
      return
    }
    if (w.look !== Actors.lookKey(g)) {
      w.look = Actors.lookKey(g)
      Actors.redress(w.actor, g)
    }
    if (w.node.lastChild.className !== 'ch-bubble' && w.node.querySelector('small').textContent !== g.name) w.node.querySelector('small').textContent = g.name
    const moved = w.step !== g.step
    if (!moved && Math.hypot(w.x - x, w.y - y) < 2) return
    w.step = g.step
    // 걷던 중에 새 도착점이 오면 지금 있는 자리에서 이어 걷는다.
    const part = w.t1 > w.t0 ? Math.min(1, (performance.now() - w.t0) / (w.t1 - w.t0)) : 1
    const px = w.from[0] + (w.x - w.from[0]) * part,
      py = w.from[1] + (w.y - w.from[1]) * part
    const far = Math.hypot((x - px) / grid.kx, (y - py) / grid.ky)
    const ms = still() || far < 3 ? 0 : (far / 330) * 1000
    place(w, x, y, ms, px, py)
    if (ms) Actors.walk(w.actor, x - px, y - py, ms)
    clearTimeout(w.after)
    if (moved && g.act !== 'walk') w.after = setTimeout(() => pose(w, g.act), ms)
  }
  function place(w, x, y, ms, px = x, py = y) {
    Object.assign(w, { x, y, from: [px, py], t0: performance.now(), t1: performance.now() + ms })
    w.node.style.transitionDuration = ms + 'ms'
    w.node.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`
    w.node.style.zIndex = Math.round(y)
  }
  // 내 자리도 손님 화면에 올린다. 도착점만 보내고 걸음은 상대 화면이 같은 빠르기로 잇는다.
  function seat(on, act) {
    if (!api?.host) return
    if (!on) {
      if (seatMe) api.host(null).catch(() => {})
      seatMe = null
      return
    }
    const [px, py] = Actors.place()
    const size = grid.tall
    const [x, y] = toFarm((px * innerWidth) / 100, (py * innerHeight) / 100 + size / 2)
    const next = { ...look(), x, y, say: 0 }
    const same = seatMe && Object.keys(next).every((k) => k === 'x' || k === 'y' ? Math.abs(next[k] - seatMe[k]) < 4 : next[k] === seatMe[k])
    if (same && !act && now() - seatAt < 25000) return
    seatMe = { ...next, act: act || (same ? 'idle' : 'walk'), step: ((seatMe?.step ?? Math.floor(Math.random() * 9e5)) + 1) % 1000000 }
    seatAt = now()
    api.host(seatMe).catch(() => {})
  }
  addEventListener('actor-move', () => grid && seat(true))
  addEventListener('actor-work', (e) => {
    if (!grid || !['water', 'gather', 'plant', 'fish'].includes(e.detail)) return
    // 나무 옆까지 걸어간 뒤에 동작이 보이도록 걸음을 먼저 알린다.
    seat(true)
    setTimeout(() => grid && seat(true, e.detail), 90)
  })
  addEventListener('resize', () => grid && yard())
  addEventListener('village-move', () => setTimeout(yard))

  // ── 어디로 갈지 고르는 화면 ────────────────
  async function lookAround() {
    if (!api || now() - peeked < 4000) return
    peeked = now()
    const ids = window.Friends.list().map((f) => f.id)
    const list = await Promise.all(ids.map(api.peek))
    home = Object.fromEntries(ids.map((id, i) => [id, list[i]]))
    paint()
  }
  function farmCard(parent, id, card, online, h) {
    const row = el(parent, 'li', 'vi-farm' + (h || h === undefined ? '' : ' vi-closed'))
    const f = el(row, 'span', 'vi-face' + (online ? ' vi-online' : ''))
    if (card) f.append(Actors.sprite({ icon: card.icon, wear: card.wear }))
    const w = el(row, 'div')
    el(w, 'b', '', (card?.name || '친구') + '네 농장')
    const thirsty = h ? Object.values(h.beds || {}).filter((b) => b.id).length : 0
    const line = el(w, 'small', '', h ? 'Lv.' + h.level + ' · ' + (thirsty ? '나무 ' + thirsty + '그루' : '빈 밭') : h === null ? '문이 닫혀 있어요' : card ? 'Lv.' + card.level : '불러오는 중')
    const kind = el(line, 'span', 'vi-kind')
    kind.innerHTML = fruitArt(fruitOf(id))
    kind.title = '특산 과일 · ' + fruits[fruitOf(id)][0]
    const b = button(row, 'green', '놀러 가기', () => go(id, card), busy || h === null)
    b.ariaLabel = (card?.name || '친구') + '네 농장에 놀러 가기'
  }
  function drawPort() {
    const refocus = keepFocus(panel)
    const scroll = panel.scrollTop
    panel.className = 'vi-port'
    panel.replaceChildren()
    const hero = el(panel, 'div', 'vi-hero')
    hero.append(Paint.prop(3))
    const heading = el(hero, 'div')
    el(heading, 'small', '', '열기구 나루')
    el(heading, 'h2', '', '친구 농장 놀러 가기').id = 'visit-label'
    button(hero, 'grove-close', '닫기', () => panel.close())
    const body = el(panel, 'div', 'sheet')
    if (!state?.connected || !window.Friends.me()) {
      el(body, 'p', 'vi-none', api || connecting ? '하늘길을 확인하고 있어요.' : '연결하지 못했어요. 잠시 뒤 다시 시도할게요.')
      return
    }
    if (message) el(body, 'p', 'vi-note', message).role = 'status'
    if (window.villageAccount.preview) el(body, 'small', 'sheet-note', '체험 화면이에요. 예시 친구의 농장을 보여 줘요.')
    daily()
    const mineBox = el(body, 'section', 'vi-mine')
    const top = el(mineBox, 'div', 'vi-line')
    const f = el(top, 'span', 'vi-face')
    f.append(Actors.sprite())
    const w = el(top, 'div')
    el(w, 'b', '', '우리 농장')
    const guests = Object.keys(state.own.guests || {}).filter((id) => id !== state.uid).length
    const gifts = Object.keys(state.own.gifts || {}).length
    el(w, 'small', '', [guests ? '손님 ' + guests + '명' : '', gifts ? '선물 ' + gifts + '개' : '', fresh() ? '새 방명록 ' + fresh() + '개' : ''].filter(Boolean).join(' · ') || '아직 새 소식이 없어요')
    const b = button(top, 'green', '손님 맞이', () => go(state.uid, look()), busy)
    if (news()) el(b, 'span', 'dot', news())
    gatePicker(mineBox)
    const friends = window.Friends.list()
    const pals = el(body, 'section', 'pal-group')
    el(pals, 'h3', '', '친구 농장')
    const ul = el(pals, 'ul')
    for (const p of friends) farmCard(ul, p.id, p.card, p.online, home[p.id])
    if (!friends.length) {
      el(ul, 'li', 'vi-none', '친구를 등록하면 서로 놀러 갈 수 있어요.')
      button(pals, 'vi-wide', '친구 등록하기', () => {
        panel.close()
        $('#to-friends').click()
      })
    }
    const others = Object.entries(state.open || {}).filter(([id]) => id !== state.uid && !friends.some((p) => p.id === id)).sort(([, a], [, b]) => b.at - a.at)
    if (others.length) {
      const all = el(body, 'section', 'pal-group')
      el(all, 'h3', '', '모두에게 연 농장')
      const list = el(all, 'ul')
      for (const [id, card] of others.slice(0, 12)) farmCard(list, id, card, false)
    }
    const log = el(body, 'section', 'vi-pass')
    el(log, 'b', '', '여행 수첩')
    el(log, 'small', '', '방문 도장 ' + T.stamps + '개 · 오늘 물 ' + Math.max(0, cans - T.can) + '번 남음')
    const row = el(log, 'div', 'vi-fruits')
    fruits.forEach(([name], i) => {
      const cell = el(row, 'span', T.fruits[i] ? '' : 'vi-yet')
      cell.innerHTML = fruitArt(i)
      el(cell, 'small', '', T.fruits[i] ? name + ' ' + T.fruits[i] : '???')
    })
    refocus()
    panel.scrollTop = scroll
  }

  // ── 오가기 ─────────────────────────────────
  function flight(name) {
    if (still()) return Promise.resolve()
    const sky = el(panel, 'div', 'vi-sky')
    for (let i = 0; i < 7; i++) el(sky, 'i', 'vi-cloud').style.cssText = `top:${(i * 37 + 8) % 88}%;--s:${0.6 + (i % 3) * 0.4};animation-delay:-${i * 0.31}s`
    const ride = el(sky, 'div', 'vi-ride')
    ride.append(Paint.prop(3), Actors.sprite())
    el(sky, 'b', '', name)
    el(sky, 'small', '', '눌러서 건너뛰기')
    return new Promise((done) => {
      const end = () => {
        clearTimeout(timer)
        sky.remove()
        done()
      }
      const timer = setTimeout(end, 2300)
      sky.onclick = end
    })
  }
  async function go(id, card) {
    if (busy || !api) return
    busy = true
    message = ''
    if (!panel.open) panel.showModal()
    paint()
    const self = id === state.uid
    if (self) await announce(true)
    me = { ...look(), x: 500, y: 1180, step: 0, act: 'idle', say: 0 }
    const mark = { id, missing: 0 }
    let first
    const ready = new Promise((resolve) => (first = resolve))
    try {
      await api.enter(
        id,
        { ...me },
        (next) => {
          if (trip && trip !== mark) return
          // 문이 닫히거나 주인이 배웅하면 농장을 떠난다. 재연결 중의 빈자리는 잠시 기다린다.
          if (!next.home) return lost(mark)
          if (next.guests?.[state.uid]) mark.missing = 0
          else mark.missing ||= now()
          data = polite(next)
          first()
          if (trip) paint()
        },
        () => lost(mark),
      )
      await Promise.race([ready, new Promise((_, no) => setTimeout(() => no(Error('CLOSED')), 8000))])
      await flight(self ? '우리 농장으로' : (card?.name || data.home.name) + '네 농장으로')
      if (!panel.open) {
        await api.leave()
        busy = false
        return
      }
      trip = mark
      tray = ''
      build()
      busy = false
      paint()
      share()
      tell(self ? '우리 농장이에요. 손님이 오면 함께 놀아요!' : '도착했어요! 파란 팻말의 나무에 물을 주세요.')
    } catch (e) {
      await api.leave().catch(() => {})
      trip = null
      busy = false
      message = errors[e.message] || '놀러 가지 못했어요. 잠시 뒤 다시 시도해 주세요.'
      home[id] = null
      paint()
    }
  }
  function lost(mark) {
    if (trip && trip !== mark) return
    if (!trip) return
    goHome('농장 문이 닫혀서 집으로 돌아왔어요.')
  }
  function goHome(text = '') {
    if (!trip) return
    trip = null
    tray = ''
    chatter()
    cancelAnimationFrame(frame)
    walkers.clear()
    stage = null
    api.leave().catch(() => {})
    message = text
    signature = ''
    peeked = 0
    if (panel.open) {
      paint()
      lookAround()
    }
    save()
    render()
  }
  function paint() {
    if (!panel.open) return
    if (!trip) {
      const sig = JSON.stringify([state?.connected, state?.own.guests && Object.entries(state.own.guests).map(([id,g]) => [id,Actors.lookKey(g)]), state?.own.gifts, fresh(), state?.open, home, T, message, busy, connecting, window.Friends.list(), window.Friends.me(), Actors.profile()])
      if (sig === signature || panel.querySelector('.vi-sky')) return
      signature = sig
      return drawPort()
    }
    if (!stage || !data.home) return
    people()
    plots()
    chatter()
    const sig = JSON.stringify([data.home.name, Actors.lookKey(data.home), data.home.lots, data.home.gate, crowd().map(([id, g]) => [id, g.name, Actors.lookKey(g)]), playing(trip.id), data.gifts, data.book, tray, T, busy, tray === 'gift' && Object.keys(goods).map(stock)])
    if (sig === signature) return
    signature = sig
    drawHud()
    drawTable()
    drawBar()
  }
  function show() {
    message = ''
    if (!panel.open) panel.showModal()
    signature = ''
    connect()
    api?.browse(true)
    paint()
    lookAround()
    panel.scrollTop = 0
  }
  panel.addEventListener('close', () => {
    api?.browse(false)
    if (trip) goHome()
    panel.replaceChildren()
    signature = ''
    message = ''
  })
  panel.addEventListener('keydown', (e) => {
    if (!trip || e.target.closest('.vi-tray')) return
    Actors.controls(e, (dx, dy) => {
      const self = walkers.get(state.uid)
      walk(self.x + dx * 75, self.y + dy * 75)
    })
  })
  function tick() {
    if (!window.villageAccount.paused && !main.inert && !api && window.Friends.me() && now() > retry) connect()
    announce()
    if (api) yard()
    if (panel.open && !trip && api) {
      api.browse(true)
      // 친구가 문을 열거나 닫으면 목록에도 곧 나타난다.
      if (now() - peeked > 10000 || (!Object.keys(home).length && window.Friends.list().length)) lookAround()
    }
    if (!trip) return
    const kit = Actors.gearCode()
    const glints = GearLight.snapshot(S.raid)
    if (me && (me.kit !== kit || me.glints !== glints)) share({kit,glints})
    else if (now() - beat > 25000) share()
    if (trip.missing && now() - trip.missing > 5000 && state.connected) return lost(trip)
    paint()
  }
  document.addEventListener('visibilitychange', () => document.hidden && announce(true))
  // 밭에는 손님이 준 물의 반짝임을 표시한다.
  function shine() {
    fields.forEach((b, i) => {
      const n = Orchard.sparkle(i)
      const text = n ? '✦ +' + n : ''
      if ((b.dataset.gift || '') === text) return
      if (text) b.dataset.gift = text
      else delete b.dataset.gift
    })
  }
  return { show, go: (id, card) => (show(), connectThen(() => go(id, card))), tick: () => (shine(), tick()), news, active: () => !!trip, fruitOf, where: () => trip?.id, leave: async () => (trip ? api.leave() : api?.host?.(null)) }
  function connectThen(f) {
    if (api && state) return f()
    const timer = setInterval(() => {
      if (!panel.open) return clearInterval(timer)
      if (!api || !state) return
      clearInterval(timer)
      f()
    }, 200)
  }
})()
