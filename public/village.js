const main = $('main'),
  map = $('#map'),
  lots = $('#lots')
const V = (S.village ??= {
  lots: [1, 2, 0, 3, 0, 0],
  visits: 0,
  happy: 0,
  income: 0,
  staff: [false, false, false],
  prizes: 0,
  log: [],
  reserve: 2,
})
const types = ['공터', '직판장', '꽃밭', '주방', '벌꿀집', '전망대'],
  cost = [0, 80, 60, 140, 110, 200],
  pairs = [
    [1, 2],
    [2, 4],
    [3, 4],
    [3, 5],
  ]
const onDuty=i=>!!V.staff[i]&&!V.offDuty?.[i]
const staff = ['농부 모리', '제빵사 보리', '안내원 솔'],
  pay = [100, 160, 220]
const around = (i) =>
  [i - 3, i + 3, i % 3 ? i - 1 : -1, i % 3 < 2 ? i + 1 : -1].filter((x) => x >= 0 && x < 6)
const match = (a, b) => pairs.some((p) => p.includes(a) && p.includes(b) && a !== b)
const bonus = (i) => around(i).filter((j) => match(V.lots[i], V.lots[j])).length
const charm = () =>
  V.lots.reduce((sum, id, i) => sum + (id ? 4 + id + 4 * bonus(i) : 0), 0) +
  (onDuty(2) ? 10 : 0) +
  (S.forest?.rebuilt === 3 ? 15 : 0) +
  (hasDecor(2) ? 8 : 0) +
  Math.floor(boost('charm')) +
  3 * (S.raid?.progress.filter((p) => p.wins > 0).length || 0)
const rate = () => (V.visits ? Math.round((100 * V.happy) / V.visits) : 0)
let view = true,
  slot = 0,
  swap = -1,
  arrival = now() + 8000,
  work = now() + 6000,
  baker = now() + 7000,
  historyMsg = '',
  historyEnd = 0
function moveTo(town) {
  view = town
  main.classList.toggle('town', view)
  townBtn.setAttribute('aria-current', view ? 'location' : 'false')
  farmBtn.setAttribute('aria-current', view ? 'false' : 'location')
  $('.title span').textContent = view ? '도토리 마을' : '도토리 농장'
  swap = -1
  until = 0
  rebuild()
  render()
  window.dispatchEvent(new Event('village-move'))
}
const townBtn = button($('footer'), 11, '마을', () => moveTo(true))
townBtn.id = 'to-town'
townBtn.setAttribute('aria-current', 'location')
const farmBtn = button($('footer'), 3, '농장', () => moveTo(false))
farmBtn.id = 'to-farm'
farmBtn.setAttribute('aria-current', 'false')
const score = button($('aside'), 12, '', () => openPage(6)),
  hire = button($('aside'), 13, '', () => openPage(7))
score.id = 'to-hall'
hire.id = 'to-staff'
// 지도에서 글자의 위치가 바뀌어도 같은 글자를 고친다.
const charmText = score.lastChild,
  hireText = hire.lastChild
score.title = '마을 경영과 판매 설정'
hire.title = '직원 사무소'
const logLine = (txt) => {
  V.log.unshift(txt)
  V.log.length = Math.min(5, V.log.length)
  historyMsg = txt
  historyEnd = now() + 3100
}
const props = [0, 1, 2, 3, 4, 5].map(Paint.prop)
function rebuild() {
  const width = innerWidth,
    height = innerHeight
  map.width = Math.round(width / Math.max(1, Math.min(1.45, height / 740)))
  map.height = Math.round((height * map.width) / width)
  lots.replaceChildren()
  V.lots.forEach((id, i) => {
    const e = document.createElement('button')
    const label = document.createElement('span')
    const n = bonus(i)
    e.className = id ? (n ? 'combo' : '') : 'empty'
    if (swap === i) e.classList.add('chosen')
    label.textContent = id ? types[id] : '＋ 건설'
    if (id && n) {
      const star = document.createElement('b')
      star.textContent = '+' + n
      star.title = '인접 보너스 ' + n + '개'
      label.append(star)
    }
    e.ariaLabel = i + 1 + '번 자리 ' + label.textContent
    e.append(Paint.shop(id), label)
    e.onclick = () => {
      if (swap >= 0) {
        const j = swap
        swap = -1
        ;[V.lots[i], V.lots[j]] = [V.lots[j], V.lots[i]]
        rebuild()
        say(i === j ? '이동을 취소했어요' : '배치 완료 · 매력 ' + charm())
        return
      }
      slot = i
      openPage(8)
    }
    lots.append(e)
  })
  animateTown()
}
let lastDecor = ''
function animateTown(periodic = false) {
  if (document.hidden) return
  const w = map.width,
    h = map.height
  const time = Paint.still.matches ? 1.4 : performance.now() / 1000
  const visitors = (view ? (w / h < 1 ? 3 : 5) : 2) + (onDuty(2) ? 1 : 0)
  window.stroll?.(time,visitors)
  const decor = [0,1,2].map(i=>hasDecor(i))
  const key = [view, ...decor, S.harbor?.beacon].join()
  // 걷는 주민은 DOM에서 이동한다. 배치가 그대로면 물결만 다시 그린다.
  const onlyWater = periodic === true && key === lastDecor
  if (onlyWater && (!view || w/h <= 1.2)) return
  lastDecor = key
  const ctx = map.getContext('2d')
  ctx.clearRect(0, 0, onlyWater ? Math.ceil(w*.08)+6 : w, h)
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  const pixel = (x, y, s, t, col) => {
    ctx.fillStyle = col
    ctx.fillRect(Math.round(x), Math.round(y), s, t)
  }
  // 물가의 반짝임과 마을을 가로지르는 이웃
  if (view && w / h > 1.2)
    for (let j = 0; j < 8; j++) {
      const x = (0.056 + 0.019 * Math.sin(j * 1.4)) * w
      const y = (0.27 + (j % 4) * 0.038 + (j >= 4 ? 0.32 : 0)) * h
      const len = Math.round(2 + Math.sin(time * 3 + j * 5) * 2)
      pixel(x - len, y, len * 2, 1, '#fffcd6dc')
      pixel(x, y - len, len ? 1 : 0, len * 2, '#ffffffaa')
    }
  if (onlyWater) {
    // 등대 외곽의 반투명 픽셀도 지운 영역 안에서만 복원한다.
    if (S.harbor?.beacon >= 4) {
      ctx.save()
      ctx.beginPath()
      ctx.rect(0,0,Math.ceil(w*.08)+6,h)
      ctx.clip()
      window.Port?.paint(ctx,w,h)
      ctx.restore()
    }
    return
  }
  if (view && window.Port) window.Port.paint(ctx, w, h)
  // 장식은 빈 부지를 차지하지 않는다.
  for (const side of [-1, 1]) {
    const portrait = w / h < 1.2
    const column = Math.min(w * (portrait ? 0.3 : 0.23), h * 0.42)
    const x = w * 0.5 + side * column * (portrait ? 0.5 : 1.47)
    const dim = Math.round(Math.min(h * 0.088, w * 0.092))
    function place(id, x, y, scale = 1) {
      const span = Math.round(dim * scale)
      ctx.drawImage(props[id], Math.round(x - span / 2), Math.round(y - span), span, span)
    }
    if (decor[0]) place(0, x, h * 0.63, 0.96)
    if (decor[1]) place(1, w * 0.5 + side * column * 0.5, h * (portrait ? 0.455 : 0.417), 0.9)
    if (decor[2]) place(2, x, h * 0.57)
    if (!view && !portrait && side === -1) place(5, x, h * 0.74, 1.35)
  }
}
// 다음 손님이 살 물건과 낼 금액. 내 정보의 초당 수입도 같은 값을 쓴다.
function sale() {
  const tip = Math.floor(charm() / 10) + (S.forest?.rebuilt ? 3 : 0)
  if (V.lots.includes(3) && !V.keep && S.cookies>(window.Skill?.heldForShip('cookies')||0))
    return { key: 'cookies', item: '쿠키', money: 75 + tip, good: true }
  if (V.lots.includes(1) && S.nuts > Math.max(V.reserve,window.Skill?.heldForShip('nuts')||0))
    return { key: 'nuts', item: '도토리', money: 21 + tip, good: true }
  const tower = V.lots.includes(5)
  return { item: '입장료', money: (tower ? 13 : 3) + tip, good: tower }
}
const visitGap = () => Math.max(5200, 15000 - charm() * 75 - rate() * 20)
function ticket() {
  const { key, item, money: price, good } = sale()
  const money = boosted(price, 'visit')
  if (key) S[key]--
  V.visits++
  V.happy += Number(good)
  V.income += money
  S.gold += money
  if (good) recordTask('happy')
  logLine(item + ' +' + money + '골드 · ' + (good ? '손님이 만족했어요' : '판매할 간식이 부족해요'))
}
function operate() {
  if (window.lessonActive || window.villageAccount.paused) return
  let t = now(),
    changed = false
  const jobs = Orchard.patrol()
  if (jobs) {
    logLine('방제 알바 두리가 ' + jobs + '그루를 치료했어요 · −' + jobs * 7 + '골드')
    changed = true
  }
  // 스킬트리의 자동화가 켜져 있으면 모리와 보리의 일을 더 빠르게 대신한다.
  if (t >= work && onDuty(0) && !window.Skill?.on('reap')) {
    let i = S.trees.findIndex((x, j) => x > 0 && x <= t && !Grove.editing(j))
    if (i >= 0) {
      const count = Orchard.collect(i)
      logLine('모리가 도토리 ' + count + '개를 수확했어요')
      changed = true
    } else i = S.trees.findIndex((x, j) => x === 0 && !Grove.editing(j))
    if (i >= 0 && !Orchard.data().manual) changed = Orchard.plant(i, 0, 'staff') || changed
    work = t + 6000
  }
  if (t >= baker && onDuty(1) && !window.Skill?.on('oven')) {
    if (S.oven && S.oven <= t) {
      S.cookies += S.batch
      recordTask('bake', S.batch)
      S.oven = 0
      logLine('보리가 쿠키를 완성했어요')
    } else if (!S.oven && S.nuts >= 3 + Math.max(V.reserve,window.Skill?.heldForShip('nuts')||0)) {
      startOven(Math.max(V.reserve,window.Skill?.heldForShip('nuts')||0))
    }
    baker = t + 3500
    changed = true
  }
  if (t >= arrival) {
    ticket()
    window.Tales?.visit()
    arrival = t + visitGap()
    changed = true
  }
  if (changed) {
    save()
    render()
  }
}
window.updateVillage = () => {
  const appeal = '매력 ' + charm()
  if (charmText.data !== appeal) charmText.data = appeal
  const workers =
    '직원 ' + (V.staff.filter(Boolean).length + Number(!!Orchard.data().hired)) + '/4'
  if (hireText.data !== workers) hireText.data = workers
  if (view && (now() >= until || swap >= 0))
    tipText =
      swap >= 0
        ? '바꿀 자리를 고르세요 · 같은 자리로 취소'
        : now() < historyEnd
          ? historyMsg
          : !onDuty(0)
            ? '농부 모리를 고용하면 수확을 맡길 수 있어요'
            : '손님 만족도 ' + rate() + '% · 마을 매출 ' + won(V.income)
}
function villageMenu() {
  let html = '<h2>' + ['마을 경영', '직원 사무소', V.lots[slot] ? types[V.lots[slot]] : '시설 건설'][page - 6] + '</h2>',
    actions = []
  function add(name, sub, label, ok, fn) {
    html +=
      '<div class=row><div>' +
      name +
      '<small>' +
      sub +
      '</small></div><button ' +
      (ok ? 'class=green' : 'disabled') +
      '>' +
      label +
      '</button></div>'
    actions.push(() => {
      fn()
      save()
      render()
    })
  }
  if (page === 6) {
    html +=
      '<dl class="facts">' +
      [
        ['매력', charm()],
        ['만족도', rate() + '%'],
        ['손님', V.visits.toLocaleString('ko-KR') + '명'],
        ['관광 매출', won(V.income)],
      ]
        .map(([k, v]) => '<div><dt>' + k + '</dt><dd>' + v + '</dd></div>')
        .join('') +
      '</dl>'
    let target = 30 + V.prizes * 15
    if (V.prizes < 3)
      add(
        '숲 마을 품평회 ' + (V.prizes + 1) + '단계',
        '매력 ' + target + ' 이상 · 만족한 손님 ' + V.happy + '/' + (V.prizes + 1) * 5,
        '상금 ' + (V.prizes + 1) * 100 + '골드',
        charm() >= target && V.happy >= (V.prizes + 1) * 5,
        () => {
          S.gold += ++V.prizes * 100
          logLine('품평회 수상!')
        },
      )
    else html += '<p>숲 마을 품평회 대상 수상</p>'
    add(
      '도토리 보관 ' + V.reserve + '개',
      '직판장과 제빵사가 남겨 둘 수량',
      '변경',
      true,
      () => (V.reserve = { 0: 2, 2: 4, 4: 8, 8: 0 }[V.reserve]),
    )
    add(
      '쿠키 자동 판매',
      '끄면 납품용 쿠키를 보관해요',
      V.keep ? '꺼짐' : '켜짐',
      true,
      () => (V.keep = !V.keep),
    )
    html +=
      '<section class="guide"><h3>가까이 두면 매력이 오르는 짝</h3><div class="pairs">' +
      pairs.map(([a, b]) => '<span>' + types[a] + ' + ' + types[b] + '</span>').join('') +
      '</div></section>' +
      (V.log.length
        ? '<section class="guide"><h3>최근 소식</h3><ul>' +
          V.log
            .slice(0, 3)
            .map((line) => '<li>' + line + '</li>')
            .join('') +
          '</ul></section>'
        : '')
  }
  if (page === 7) {
    html += purse()+'<section class="work-controls"></section>'
    staff.forEach((n, i) =>
      add(
        n,
        ['6초마다 수확하고 산도토리를 심어요', '남는 도토리로 쿠키를 구워요', '마을 매력 10 증가'][i],
        V.staff[i] ? (onDuty(i)?'쉬게 하기':'근무 시작') : pay[i] + '골드',
        V.staff[i] || S.gold >= pay[i],
        () => {
          if(V.staff[i]){
            const active=onDuty(i)
            ;(V.offDuty??={})[i]=active
            return
          }
          if(V.offDuty)delete V.offDuty[i]
          S.gold -= pay[i]
          V.staff[i] = true
          logLine(n + ' 합류!')
        },
      ),
    )
    const d = Orchard.data()
    add(
      '방제 알바 두리',
      '발견 즉시 자동 치료 · 건당 7골드',
      !d.hired ? '60골드' : d.working ? '쉬게 하기' : '근무 시작',
      d.hired || S.gold >= 60,
      () => {
        if (Orchard.toggleWorker()) logLine(d.working ? '두리가 순찰을 시작해요' : '두리가 쉬러 가요')
      },
    )
    html +=
      '<small>접속 중에만 일해요. 쉬는 동안에는 도토리 창고가 대신 모아요.<br>방역권 사용 중에는 급여가 나가지 않아요.<br>방제 ' +
      (Orchard.stats().jobs || 0) +
      '건 · 누적 급여 ' +
      7 * (Orchard.stats().jobs || 0) +
      '골드</small>'
  }
  if (page === 8) {
    let id = V.lots[slot],
      info = [
        '',
        '도토리 1개를 21골드 이상에 판매',
        '직판장과 벌꿀집 옆에서 매력 증가',
        '쿠키 1개를 75골드 이상에 판매',
        '꽃밭과 주방 옆에서 매력 증가',
        '간식이 없어도 입장료 13골드와 만족도 획득',
      ]
    if (!id) {
      html += purse()
      types.forEach((name, i) => {
        if (i)
          add(
            name,
            info[i] +
              ' <span class="gain">매력 +' +
              (4 + i + 8 * around(slot).filter((j) => match(i, V.lots[j])).length) +
              '</span>',
            cost[i] + '골드',
            S.gold >= cost[i],
            () => {
              S.gold -= cost[i]
              V.lots[slot] = i
              rebuild()
              book.close()
              say(name + ' 완공!')
              Paint.reward(lots.children[slot])
            },
          )
      })
    } else {
      html +=
        '<p>' +
        info[id] +
        '<br>인접 보너스 ' +
        bonus(slot) +
        '개 · 매력 +' +
        (4 + id + 4 * bonus(slot)) +
        '</p>'
      if (id === 3)
        add('도토리 주방', '농작물과 생선으로 요리를 만들어요', '들어가기', true, () => {
          book.close()
          $('#to-cafe').click()
        })
      add('시설 이동', '두 자리를 무료로 교환해요', '이동', true, () => {
        swap = slot
        book.close()
        rebuild()
        until = 0
      })
      add('마을 경영', '손님 기록과 배치 조합 확인', '보기', true, () => (page = 6))
    }
  }
  html += '<button class="book-close">닫기</button>'
  drawBook(html, actions)
}
window.addEventListener('load', animateTown)
let resizing = 0
addEventListener('resize', () => {
  if (!resizing) resizing = requestAnimationFrame(() => { resizing = 0; rebuild() })
})
document.addEventListener('visibilitychange', () => { if (!document.hidden) animateTown() })
rebuild()
render()
save()
// 주민은 250ms마다 다음 자리를 받고 그 사이는 전환 효과로 부드럽게 걷는다.
setInterval(() => {
  if (!document.hidden && !Paint.still.matches && !window.Pace?.modal() && !window.Pace?.traveling()) animateTown(true)
}, 250)
setInterval(operate, 500)
