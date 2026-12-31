// 접속하지 않은 동안 수확단이 도토리를 창고에 모은다.
// 한 그루씩 재현하지 않고 '초당 수확량 × 효율 × 쉰 시간'으로 계산하며 창고 시간만큼만 쌓인다.
window.Rest = (() => {
  const panel = $('#rest')
  const R = (S.rest ??= { at: 0, time: 0, nuts: 0, room: 0, lamp: 0 })
  const rooms = [2, 4, 6, 8],
    roomCost = [600, 2400, 7000]
  const lamps = [20, 25, 30, 35, 40],
    lampCost = [500, 1500, 4000, 9000]
  // 새로고침이나 잠깐 다른 앱을 본 시간은 세지 않는다.
  const shortest = 180
  const limit = () => rooms[R.room] * 3600
  const full = () => R.time >= limit()
  const amount = () => Math.floor(R.nuts)
  // 산도토리만 쉬지 않고 심고 거둘 때의 평균이다. 땅심이 바닥난 상태와 병충해 확률을 반영한다.
  function flow() {
    const seed = Orchard.seeds[0]
    const fields = S.trees.filter((t) => t >= 0).length
    const seconds = (seed.time - (S.auto ? 8 : 0) - 8 / 3) * (1 - boost('grow') / 100)
    const healthy = Math.max(1, Orchard.potential(seed, 0))
    const risk = Orchard.active() ? 0 : ((seed.risk + 10 / 3) / 100) * (1 - boost('risk') / 100)
    const each = (healthy * (1 - risk) + Math.max(1, healthy - 2) * risk) * (1 + boost('nut') / 100)
    // 수확단은 6초에 한 그루를 돌본다. 스킬트리의 자동 수확은 모든 밭을 한 번에 돌본다.
    const trips = window.Skill?.on('reap') ? fields / (seconds + 1) : Math.min(1 / 6, fields / seconds)
    return { fields, seconds, each, second: trips * each }
  }
  const second = () => ((flow().second * lamps[R.lamp]) / 100) * (1 + boost('rest') / 100)
  // 스킬트리의 밤 장터를 열면 손님 수입도 같은 효율로 쌓인다.
  const coins = () => (window.Skill?.on('night') ? (window.Status.income() * lamps[R.lamp]) / 100 : 0)
  const span = (s) => {
    const h = Math.floor(s / 3600),
      m = Math.floor((s % 3600) / 60)
    return (h ? h + '시간' : '') + (h && m ? ' ' : '') + (m || !h ? m + '분' : '')
  }
  function store(seconds) {
    if (!(seconds >= shortest)) return 0
    const time = Math.min(seconds, limit() - R.time)
    if (time <= 0) return 0
    const before = amount()
    R.nuts += time * second()
    R.gold = (R.gold || 0) + time * coins()
    R.time += time
    return amount() - before
  }
  const el = (parent, tag, cls = '', text) => {
    const e = document.createElement(tag)
    e.className = cls
    if (text != null) e.textContent = text
    parent.append(e)
    return e
  }
  const ink = '#4a2e20'
  // 창고 지붕의 달은 쉬는 동안 일한다는 표시다.
  const barn = `<svg viewBox="0 0 64 64" aria-hidden="true" stroke="${ink}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
    <path d="M11 29H53V57H11Z" fill="#d9784a"/><path d="M11 47H53V57H11Z" fill="#b9562f" stroke="none"/><path d="M11 29H53V57H11Z" fill="none"/>
    <path d="M6 31L16 15H48L58 31Z" fill="#2c7f6e"/><path d="M19 19H45" stroke="#6fc4a0" stroke-width="2.5"/>
    <path d="M23 57V41Q23 35 32 35Q41 35 41 41V57Z" fill="#5a3020"/>
    <path d="M25 57Q26 47 32 47Q38 47 39 57Z" fill="#f0a53c" stroke-width="2"/>
    <path d="M52 3Q46 9 51 15Q56 19 61 14Q60 22 52 21Q43 19 44 11Q46 4 52 3Z" fill="#ffe27a" stroke-width="2.4"/></svg>`
  const lampArt = `<svg viewBox="0 0 64 64" aria-hidden="true" stroke="${ink}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
    <circle cx="32" cy="35" r="25" fill="#ffd65a55" stroke="none"/><path d="M22 18Q22 6 32 6Q42 6 42 18" fill="none"/>
    <path d="M18 18H46L43 25H21Z" fill="#2c7f6e"/><path d="M21 25H43L46 49H18Z" fill="#fff0b0"/><path d="M16 49H48V57H16Z" fill="#2c7f6e"/>
    <path d="M32 29Q41 39 32 46Q23 39 32 29Z" fill="#ff9d3a" stroke-width="2.4"/></svg>`
  const launch = document.createElement('button')
  launch.id = 'to-rest'
  launch.innerHTML = barn + '<span>창고</span>'
  launch.onclick = () => open()
  $('aside').append(launch)

  let greeting = 0,
    seen = ''
  function row(parent, art, name, now, next, cost, buy) {
    const line = el(parent, 'div', 'rest-up')
    line.innerHTML = art
    const text = el(line, 'div')
    el(text, 'b', '', name)
    el(text, 'small', '', next ? now + ' → ' + next : now + ' · 최고 단계')
    const b = el(line, 'button', next && S.gold >= cost ? 'green' : '', next ? won(cost) : '완료')
    b.disabled = !next || S.gold < cost
    b.onclick = () => {
      if (S.gold < cost) return paint()
      S.gold -= cost
      buy()
      say(name + ' 완료!')
      paint()
    }
  }
  const signature = () => [amount(), Math.floor(R.time / 60), R.room, R.lamp, S.gold, second(), coins(), R.gold].join()
  function paint() {
    const refocus = keepFocus(panel)
    const scroll = panel.scrollTop
    seen = signature()
    panel.replaceChildren()
    const night = el(panel, 'div', 'rest-night')
    el(night, 'i', 'rest-moon')
    for (let i = 0; i < 9; i++) {
      const star = el(night, 'i', 'rest-star')
      star.style.cssText = `left:${(i * 37 + 9) % 97}%;top:${(i * 23 + 7) % 46}%;animation-delay:-${i * 0.7}s`
    }
    const me = Actors.sprite()
    me.classList.add('sleeper')
    night.append(me)
    el(night, 'span', 'rest-z', 'Z')
    const helper = Actors.sprite({ icon: 2, wear: '020' })
    helper.classList.add('worker')
    helper.dataset.pose = 'gather'
    night.append(helper)
    const words = el(night, 'div', 'rest-words')
    el(words, 'small', '', greeting ? '어서 와요! ' + span(greeting) + ' 쉬었어요' : '쉬는 동안 자동 수확')
    el(words, 'h2', '', '도토리 창고').id = 'rest-label'
    const close = el(night, 'button', 'grove-close', '닫기')
    close.onclick = () => panel.close()

    const body = el(panel, 'div', 'sheet')
    const crate = el(body, 'section', 'rest-crate')
    const jar = el(crate, 'div', 'rest-jar')
    jar.setAttribute('aria-hidden', 'true')
    el(jar, 'i').style.height = Math.max(4, (100 * R.time) / limit()) + '%'
    jar.append(Paint.item(1))
    const text = el(crate, 'div')
    el(text, 'small', '', amount() ? '수확단이 모은 도토리' : '아직 비어 있어요')
    const total = el(text, 'strong', 'rest-total', amount().toLocaleString('ko-KR') + '개')
    const bar = el(text, 'progress')
    bar.max = limit()
    bar.value = R.time
    bar.ariaLabel = '창고에 쌓인 시간'
    el(text, 'small', full() ? 'full' : '', span(R.time) + ' / ' + rooms[R.room] + '시간' + (full() ? ' · 가득 찼어요' : ''))
    const take = el(body, 'button', 'green rest-take', amount() ? '도토리 ' + amount().toLocaleString('ko-KR') + '개' + (R.gold >= 1 ? '와 ' + won(Math.floor(R.gold)) : '') + ' 받기' : '접속을 마치면 모으기 시작해요')
    take.disabled = !amount()
    take.onclick = claim
    if (greeting && amount() && !Paint.still.matches) count(total, amount())

    const facts = el(body, 'dl', 'facts')
    for (const [k, v] of [
      ['시간당', '약 ' + Math.round(second() * 3600).toLocaleString('ko-KR') + '개'],
      ['수확 효율', lamps[R.lamp] + '%'],
      ['가득 차면', Math.floor(second() * limit()).toLocaleString('ko-KR') + '개'],
      ...(coins() ? [['시간당 손님 수입', '약 ' + won(Math.round(coins() * 3600))]] : []),
    ]) {
      const box = el(facts, 'div')
      el(box, 'dt', '', k)
      el(box, 'dd', '', v)
    }
    row(body, barn, '창고 넓히기', rooms[R.room] + '시간', rooms[R.room + 1] && rooms[R.room + 1] + '시간', roomCost[R.room], () => R.room++)
    row(body, lampArt, '야간 등불', '효율 ' + lamps[R.lamp] + '%', lamps[R.lamp + 1] && lamps[R.lamp + 1] + '%', lampCost[R.lamp], () => R.lamp++)
    el(body, 'small', 'sheet-note', '밭, 비옥한 흙, 자동 급수기를 갖출수록 더 많이 모아요. 3분 넘게 쉬면 쌓여요. 받은 양은 창고 업적에만 더해져요.')
    refocus()
    panel.scrollTop = scroll
  }
  function count(target, goal) {
    const start = performance.now()
    const step = (t) => {
      if (!target.isConnected) return
      const k = Math.min(1, Math.max(0, (t - start) / 900))
      target.textContent = Math.round(goal * (1 - (1 - k) ** 3)).toLocaleString('ko-KR') + '개'
      if (k < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }
  function claim() {
    const n = amount()
    if (!n) return
    S.nuts += n
    const g = Math.floor(R.gold || 0)
    S.gold += g
    R.total = (R.total || 0) + n
    R.gold = R.nuts = R.time = greeting = 0
    say('창고에서 도토리 ' + n.toLocaleString('ko-KR') + '개' + (g ? '와 ' + won(g) : '') + '를 받았어요')
    paint()
    Paint.reward(panel.querySelector('.rest-jar'), '+' + n.toLocaleString('ko-KR'))
    panel.querySelector('.grove-close').focus({ preventScroll: true })
  }
  function open() {
    paint()
    if (!panel.open) panel.showModal()
    panel.scrollTop = 0
  }
  panel.addEventListener('close', () => (greeting = 0))
  function arrive(seconds) {
    store(seconds)
    // 창고가 이미 가득 차서 더 쌓이지 않았어도 받을 것이 있으면 알린다.
    if (!(seconds >= shortest) || !amount()) return
    greeting = seconds
    save()
    badge()
    if (!main.inert && !document.querySelector('dialog[open]')) open()
  }
  function badge() {
    const state = full() ? 'full' : amount() ? 'some' : ''
    if (launch.dataset.state !== state) launch.dataset.state = state
    const text = '도토리 창고 · ' + (amount() ? amount().toLocaleString('ko-KR') + '개 받기' : '비어 있어요')
    if (launch.ariaLabel !== text) launch.ariaLabel = launch.title = text
    if (panel.open && signature() !== seen) paint()
  }
  let started = false
  function stamp() {
    R.at = now()
    save()
  }
  // 게임이 열린 뒤 한 번 호출한다.
  function welcome() {
    const { away } = window.villageAccount
    const seconds = (away ?? (R.at ? now() - R.at : 0)) / 1000
    R.at = now()
    started = true
    arrive(seconds)
    save()
    badge()
  }
  function tick() {
    if (!started) return
    badge()
    if (window.villageAccount.paused) return
    const seconds = (now() - R.at) / 1000
    // 기기가 잠들어 게임이 멈춘 시간도 쉰 시간으로 본다.
    if (seconds >= shortest) {
      R.at = now()
      arrive(seconds)
    }
    if (seconds >= 30 || seconds < 0) stamp()
  }
  setInterval(tick, 1000)
  const leave = () => started && !window.villageAccount.paused && now() - R.at < shortest * 1000 && stamp()
  addEventListener('pagehide', leave)
  document.addEventListener('visibilitychange', () => document.hidden && leave())
  badge()
  return { welcome, flow, second, span, lamp: () => lamps[R.lamp], room: () => rooms[R.room], amount, open }
})()
