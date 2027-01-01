const $ = (selector) => document.querySelector(selector)
const hint = $('#hint'),
  book = $('#book')
let ac
function scene() {
  document.body.dataset.season = Math.floor((day() - 1) / 4) % 4
}
const now = () => Date.now(),
  state = window.villageAccount.initial || {
    start: now(),
    gold: 120,
    nuts: 2,
    cookies: 0,
    trees: [1, now() + 12000, 0, 0, -1, -1],
    up: [0, 0, 0],
    oven: 0,
    orders: [0, 0, 0],
    sold: 0,
  }
const S = state,
  day = () => 1 + Math.floor((now() - S.start) / 90000),
  rain = () => day() % 3 === 0,
  price = () => [9, 12, 8, 14][day() % 4]
let sound = S.sound ?? true
const travelsWith = (id) => S.harbor?.companion === id
// 업적에 쓰는 누적 기록과 소수점 이하로 남은 보너스
S.feats ??= { done: [], tally: {}, carry: {} }
const recordTask = (key, n = 1) => {
  S.feats.tally[key] = (S.feats.tally[key] || 0) + n
  window.Journal?.track(key, n)
  window.Armory?.task(key)
}
// 업적과 칭호, 숲 이야기로 얻은 보너스. 대부분 퍼센트이고 마을 매력만 점수다.
const boost = (kind) => (window.Feats?.boost(kind) || 0) + (window.Tales?.boost(kind) || 0) + (window.Realm?.boost(kind) || 0) + (window.Skill?.boost(kind) || 0) + (window.Armory?.boost(kind) || 0) + (window.Kitchen?.boost(kind) || 0)
const faster = (seconds, kind) => Math.round(seconds * (100 - boost(kind))) / 100
// 작은 보너스도 사라지지 않게 1이 될 때까지 모았다가 더한다.
function boosted(n, kind) {
  const { carry } = S.feats
  carry[kind] = (carry[kind] || 0) + (n * boost(kind)) / 100
  const extra = Math.floor(carry[kind] + 1e-9)
  carry[kind] -= extra
  return n + extra
}
const hasDecor = (i) => !!S.album?.decor?.[i]
const harvestCount = () => 4 + S.up[0] + Number(hasDecor(0))
const bakeTime = () => faster(12 - S.up[1] * 3, 'bake')
const orderPay = (a, b) => Math.round(((a * 17 + b * 65 + (hasDecor(1) ? 10 : 0)) * (100 + boost('order'))) / 100)
// 한 번에 굽는 쿠키 수
const batchMax = () => 1 + S.up[2] + (window.Skill?.level('batch') || 0)
function startOven(keep = 0) {
  S.batch = Math.min(batchMax(), Math.floor((S.nuts - keep) / 3))
  S.nuts -= 3 * S.batch
  S.oven = now() + bakeTime() * 1000
}
const salePay = (n, each) => Math.round((n * price() * each * (100 + boost('market'))) / 100)
const stampBonus = () => (S.sold % 3 === 2 ? 45 : 0)
// 금액 표기는 모든 화면에서 이 함수를 함께 쓴다.
const won = (n) => n.toLocaleString('ko-KR') + '골드'
// 그림은 drawBook에서 순서대로 넣는다.
// 자릿수가 많은 재화는 ‘12.3만’처럼 줄여 좁은 칸에도 들어가게 한다.
const short = (n, from = 1e5) =>
  n >= from
    ? new Intl.NumberFormat('ko-KR', { notation: 'compact', maximumFractionDigits: 1 }).format(n)
    : n.toLocaleString('ko-KR')
const purse = () =>
  '<div class="purse">' +
  [
    ['골드', S.gold],
    ['도토리', S.nuts],
    ['쿠키', S.cookies],
  ]
    .map(([name, n]) => '<span title="' + name + ' ' + n.toLocaleString('ko-KR') + '"><b>' + short(n, 1e4) + '</b></span>')
    .join('') +
  '</div>'
// 화면을 다시 그린 뒤 같은 순서의 버튼으로 키보드 초점을 돌려준다.
function keepFocus(root) {
  const index = [...root.querySelectorAll('button')].indexOf(document.activeElement)
  return () => {
    if (index < 0) return
    const list = [...root.querySelectorAll('button')]
    const next =
      list.slice(index).find((b) => !b.disabled) || list.slice(0, index).findLast((b) => !b.disabled)
    next?.focus({ preventScroll: true })
  }
}
let tipText = ''
let page = -1,
  until = 0,
  notice = ''
function save() {
  window.villageAccount.save(JSON.stringify(S))
}
function beep() {
  if (sound)
    try {
      ac ??= new AudioContext()
      let o = ac.createOscillator(),
        g = ac.createGain()
      o.connect(g).connect(ac.destination)
      o.frequency.value = 620
      o.frequency.exponentialRampToValueAtTime(910, ac.currentTime + 0.1)
      g.gain.value = 0.07
      g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.18)
      o.start()
      o.stop(ac.currentTime + 0.2)
    } catch {}
}
function say(msg) {
  notice = msg
  until = now() + 2600
  beep()
  save()
  render()
}
function button(parent, id, label, fn) {
  let b = document.createElement('button')
  b.append(sprite(id), document.createTextNode(label))
  b.onclick = fn
  parent.append(b)
  return b
}
Paint.item(1, $('.title canvas'))
$('#tip').prepend(Paint.item(14))

let stats = ['골드', '도토리', '쿠키'].map((n, i) => {
  let e = document.createElement('div')
  e.className = 'badge'
  e.title = n
  e.append(sprite([6, 0, 7][i]), document.createElement('span'))
  $('nav').append(e)
  return e.lastChild
})
let mute = button($('.tools'), 4, '', () => {
  S.sound = sound = !sound
  icon(mute.firstChild, 4)
  mute.ariaPressed = String(sound)
  beep()
  save()
})
mute.ariaLabel = '효과음 전환'
mute.ariaPressed = String(sound)
mute.title = '효과음 켜기 / 끄기'
// 날짜 표시를 누르면 농장 일지가 열린다.
const diary = button($('#day'), 10, '', () => openPage(4))
diary.id = 'to-diary'
diary.title = diary.ariaLabel = '농장 일지'
const business = $('#business')
const tasks = document.createElement('div')
tasks.className = 'tasks'
const tabs = ['주문서', '제과점', '시장', '시설 강화'].map((n, i) =>
  button(tasks, [5, 17, 8, 9][i], n, () => {
    business.close()
    openPage(i)
  }),
)
let plots = S.trees.map((_, i) => {
  let b = document.createElement('button')
  b.className = 'plot'
  b.innerHTML = '<canvas></canvas><span></span>'
  b.onclick = () => farm(i)
  $('#plots').append(b)
  return b
})
function farm(i) {
  let t = S.trees[i]
  if (t < 0) return openPage(5, i)
  if (!t || t > now()) return Grove.open(i)
  const { sick, threat } = Orchard.inspect(i)
  const n = Orchard.collect(i)
  Actors.act('gather',i)
  Paint.reward(plots[i], '+' + n)
  say('도토리 +' + n + '개  ·  ' + (sick ? threat.name + ' 피해' : '수확 완료'))
  if (Paint.still.matches) return
  for (let a = 0; a < 9; a++) {
    let dot = document.createElement('i')
    plots[i].lastChild.before(dot)
    dot.className = 'splash'
    dot.style.background = '#ffdf45'
    dot.animate(
      [
        { transform: 'translate(0,0)' },
        {
          transform:
            'translate(' + (Math.random() * 100 - 50) + 'px,-' + (30 + Math.random() * 55) + 'px)',
          opacity: 0,
        },
      ],
      650,
    ).onfinish = () => dot.remove()
  }
  plots[i].animate([{ transform: 'translateY(-6px)' }, { transform: 'none' }], 300)
}
const orders = () =>
  S.orders.map((level, i) => {
    let a = [4, 0, 6][i] + (i === 1 ? 0 : level % 4),
      b = [0, 1, 2][i] + (i === 0 ? 0 : level % 3)
    return { a, b, p: orderPay(a, b), ok: S.nuts >= a && S.cookies >= b }
  })
function deliver(i) {
  const { a, b, p } = orders()[i]
  const paid = p + stampBonus()
  S.gold += paid
  S.nuts -= a
  S.cookies -= b
  S.orders[i]++
  S.sold++
  recordTask('orders')
  return paid
}
let selected
function openPage(i, j) {
  page = i
  selected = j
  // 먼저 내용과 버튼을 준비해 대화상자를 열 때 초점이 올바른 곳으로 이동한다.
  menu()
  book.showModal()
  book.scrollTop = 0
}
function menu() {
  if (page >= 6) return villageMenu()
  let html =
      '<h2>' +
      ['마을 주문서', '숲속 제과점', '오늘의 시장', '시설 강화', '농장 일지', '밭 확장'][page] +
      '</h2>' +
      purse(),
    actions = []
  function row(title, sub, label, ok, fn) {
    html +=
      '<div class=row><div>' +
      title +
      '<small>' +
      sub +
      '</small></div><button ' +
      (ok ? 'class=green' : 'disabled') +
      '>' +
      label +
      '</button></div>'
    actions.push(fn)
  }
  if (page === 0) {
    const ink = S.sold % 3
    html +=
      '<section class="stamps"><div>단골 도장 <small>세 번째 납품마다 +45골드</small></div>' +
      [0, 1, 2]
        .map((i) => '<b class="' + (i < ink ? 'filled' : '') + '">' + (i < ink ? '★' : i + 1) + '</b>')
        .join('') +
      '</section>'
    orders().forEach(({ a, b, p, ok }, i) => {
      const extra = stampBonus()
      row(
        ['다람쥐 상점', '토끼 식당', '곰 아저씨 여관'][i],
        [a ? '도토리 ' + S.nuts + '/' + a : '', b ? '쿠키 ' + S.cookies + '/' + b : '']
          .filter(Boolean)
          .join(' · '),
        ok ? '납품 +' + won(p + extra) : won(p + extra),
        ok,
        () => {
          if (S.nuts < a || S.cookies < b) return render()
          const paid = deliver(i)
          say((extra ? '도장 3개! 보너스 포함 ' : '납품 완료! ') + '+' + paid + '골드')
          Paint.reward(book.querySelector('.stamps'))
        },
      )
    })
    html +=
      '<small class="footnote">준비된 주문은 초록색으로 표시해요.' +
      (hasDecor(1) ? ' · 간판 보너스 +10골드 적용 중' : '') +
      '</small>'
  }
  if (page === 1) {
    let t = Math.ceil((S.oven - now()) / 1000),
      n = batchMax()
    row(
      '도토리 쿠키',
      S.oven ? '쿠키 ' + S.batch + '개' : '도토리 3개 → 쿠키 1개',
      t > 0 ? '굽는 중 ' + t + '초' : S.oven ? '꺼내기' : '굽기 ' + bakeTime() + '초',
      t <= 0 && (S.oven || S.nuts >= 3),
      () => {
        if (S.oven) {
          S.cookies += S.batch
          recordTask('bake', S.batch)
          S.oven = 0
          say('쿠키 ' + S.batch + '개 완성!')
          Paint.reward(book.querySelector('h2'))
        } else {
          startOven()
          say('쿠키를 굽기 시작했어요')
        }
      },
    )
    html +=
      '<p>한 번에 최대 ' +
      n +
      '개까지 자동으로 반죽해요.<br>다른 일을 하는 동안에도 오븐은 돌아가요.</p>'
  }
  if (page === 2) {
    for (let [key, name, p] of [
      ['nuts', '도토리', 1],
      ['cookies', '쿠키', 4],
    ])
      row(name + ' 판매', '한 개당 ' + won(price() * p) + (boost('market') ? ' · ' + window.Feats.effect('market', boost('market')) : '') + (S[key] ? '<em class="gain-all">모두 팔면 ' + won(salePay(S[key], p)) + '</em>' : ''), '모두 판매', S[key] > 0, () => {
        const total = salePay(S[key], p)
        S.gold += total
        if (key === 'nuts') S.feats.tally.sell = (S.feats.tally.sell || 0) + S.nuts
        S[key] = 0
        say('판매 완료! +' + won(total))
      })
    html += '<p>시세는 매일 바뀌어요. 주문서로 납품하면 더 비싸게 팔 수 있어요.</p>'
    window.Journal.offer(row)
    row('숲지기 방역 상점', Orchard.timeLeft() + ' · 모든 밭 보호', '둘러보기', true, () => {
      book.close()
      Awards.shop()
    })
  }
  if (page === 3)
    S.up.forEach((v, i) => {
      let p = (v + 1) * [140, 100, 180][i]
      row(
        ['비옥한 흙', '화덕', '반죽기'][i] + ' 등급 ' + (v + 1),
        ['수확량 +1개', '굽는 시간 −3초', '생산 한도 +1개'][i],
        v === 3 ? '최고 단계' : p + '골드',
        v < 3 && S.gold >= p,
        () => {
          S.gold -= p
          S.up[i]++
          say('강화 성공!')
        },
      )
    })
  if (page === 3)
    row(
      '자동 급수기',
      '새로 심는 나무 성장 8초 단축',
      S.auto ? '설치 완료' : '240골드',
      !S.auto && S.gold >= 240,
      () => {
        S.gold -= 240
        S.auto = true
        say('자동 급수 시작!')
      },
    )
  if (page === 4) {
    const opened = S.trees.filter((x) => x >= 0).length
    const goal = (label, n, max) =>
      '<div><span>' +
      label +
      ' <b>' +
      Math.min(n, max) +
      '/' +
      max +
      '</b></span><progress max="' +
      max +
      '" value="' +
      n +
      '" aria-label="' +
      label +
      '"></progress></div>'
    html +=
      '<section class="rank"><b>농장 등급 ' +
      (1 + Math.floor(S.sold / 3)) +
      '</b><small>' +
      (S.sold >= 10 && opened === 6
        ? '★ 마을 대표 농장이에요 · 누적 납품 ' + S.sold + '건'
        : '두 목표를 채우면 마을 대표 농장이 돼요') +
      '</small>' +
      goal('밭 개방', opened, 6) +
      goal('주문 납품', S.sold, 10) +
      '</section>' +
      [
        [
          '나무 돌보기',
          '빈 밭에서 종자를 골라 심어요.',
          '물을 한 번 주면 5초 빨리 자라요.',
          '성장 45%에 병충해가 드러나요. 미리 예방하거나 수확 전에 치료하세요.',
        ],
        [
          '납품과 강화',
          '경영 → 주문서에서 도토리와 쿠키를 납품해요.',
          '번 골드로 시설을 강화하고 밭을 늘려요.',
          '땅심과 수익은 경영 → 재배 수첩에서 봐요.',
        ],
        [
          '날씨와 선물',
          '하루는 90초예요. 3일마다 내리는 비에 심으면 8초 빨리 자라요.',
          '매일 길가의 선물 풍선을 눌러 보세요.',
          '시장에서는 이동 상인이 새 재료를 팔아요.',
        ],
      ]
        .map(
          ([title, ...lines]) =>
            '<section class="guide"><h3>' +
            title +
            '</h3><ul>' +
            lines.map((line) => '<li>' + line + '</li>').join('') +
            '</ul></section>',
        )
        .join('') +
      '<small class="keys"><kbd>1</kbd>~<kbd>6</kbd> 하단 메뉴 <kbd>M</kbd> 지도 <kbd>G</kbd> 장비 창고 <kbd>Q</kbd> 도전 <kbd>D</kbd> 꾸미기</small>'
  }
  if (page === 5) {
    let p = selected === 4 ? 160 : 280
    row(selected + 1 + '번 밭', '영구적으로 사용할 수 있어요', p + '골드', S.gold >= p, () => {
      S.gold -= p
      S.trees[selected] = 0
      book.close()
      say('밭을 넓혔어요!')
    })
  }
  if (now() < until) html += '<small>' + notice + '</small>'
  html += '<button class="book-close">닫기</button>'
  drawBook(html, actions)
}
let pressing = false
book.addEventListener('pointerdown', () => (pressing = true))
book.addEventListener('click', () => (pressing = false), true)
for (const type of ['pointerup', 'pointercancel'])
  addEventListener(type, () => setTimeout(() => (pressing = false), 60))
function drawBook(html, actions) {
  // 누르는 도중에 버튼을 새로 그리면 클릭이 사라진다.
  if (book.dataset.html === html || pressing) return
  const focus = [...book.querySelectorAll('button:not(.fd-chip)')].indexOf(document.activeElement)
  book.dataset.html = html
  book.innerHTML = html
  book.querySelector('h2').prepend(Paint.item([5, 6, 7, 8, 10, 4, 13, 14, 12][page]))
  book.querySelectorAll('.purse span').forEach((e, i) => e.prepend(Paint.item(i)))
  book.querySelectorAll('.guide h3').forEach((e, i) => e.prepend(Paint.item((page === 6 ? [12, 10] : [4, 5, 14])[i])))
  book.querySelectorAll('.row').forEach((line, i) => {
    const id = page === 0 ? [0, 1, 3][i] : page === 7 ? [3, 1, 2, 4][i] : null
    if (id !== null) line.prepend(Art.icon(id))
    else if (page === 2 && i === 3) line.prepend(Grove.pixel(line, 5))
    else if (page === 2 && i === 2) line.prepend(Paint.prop(4))
    else if (page === 8 && !V.lots[slot]) line.prepend(Paint.shop(i + 1))
    else
      line.prepend(
        Paint.item(
          { 1: [2], 2: [1, 2], 3: [4, 6, 8, 3], 5: [4], 6: [13, 1, 2], 8: [8, 10] }[page]?.[i] ?? 1,
        ),
      )
  })
  book.querySelectorAll('button').forEach((b, i) => {
    b.onclick = actions[i] || (() => book.close())
    if (i === focus) b.focus({ preventScroll: true })
  })
  if(page===7 && window.Skill)window.Skill.controls(book.querySelector('.work-controls'))
  if(page===0 && window.Skill){
    const slot=document.createElement('div')
    book.querySelector('.stamps').after(slot)
    window.Skill.shippingButton(slot)
  }
  // 모자란 도토리와 쿠키는 바로 얻으러 갈 수 있다.
  const lines = [...book.querySelectorAll('.row small')]
  if (page === 0)
    orders().forEach(({ a, b, ok }, i) => {
      if (ok) return
      const box = document.createElement('div')
      window.Finder?.chips(box, { title: ['다람쥐 상점', '토끼 식당', '곰 아저씨 여관'][i] + ' 주문', verb: '납품하러', want: { ...(a && { nuts: a }), ...(b && { cookies: b }) }, back: ['book', 0] })
      if (box.firstChild) lines[i].replaceWith(box.firstChild)
    })
  if (page === 1 && !S.oven && S.nuts < 3) window.Finder?.chips(lines[0].parentNode, { title: '도토리 쿠키', verb: '구우러', want: { nuts: 3 }, back: ['book', 1] })
}
function render() {
  stats.forEach((e, i) => {
    const value = [S.gold, S.nuts, S.cookies][i]
    const label = e.parentElement.title.split(' ')[0] + ' ' + value
    if (e.parentElement.ariaLabel !== label) e.parentElement.ariaLabel = label
    const formatted = short(value)
    if (e.textContent !== formatted) {
      if (e.textContent && !Paint.still.matches)
        e.parentElement.animate([{ transform: 'translateY(-4px)' }, { transform: 'none' }], 260)
      e.textContent = formatted
    }
  })
  $('#daylight').style.transform = 'scaleX(' + (1 - ((now() - S.start) % 90000) / 90000) + ')'

  if ($('#day').dataset.icon !== String(rain())) {
    weatherIcon($('#day canvas'))
    $('#day').dataset.icon = rain()
  }
  plots.forEach((b, i) => {
    const info = Orchard.inspect(i)
    const t = S.trees[i],
      s = Math.ceil((t - now()) / 1000)
    const stage = info.c
      ? info.progress < 0.22
        ? 1
        : info.checked
          ? 3
          : 2
      : s <= 10
        ? 3
        : s <= 18
          ? 2
          : 1
    const k = t <= 0 ? t : info.ready ? 4 : stage
    if (+b.dataset.k !== k) {
      tile(b.firstChild, k)
      b.dataset.k = k
      b.className = 'plot ' + (k === 4 ? 'ready' : k < 0 ? 'lock' : '')
    }
    Grove.mark(b, info)
    const caption =
      k < 0
        ? '확장 ' + (i === 4 ? 160 : 280) + '골드'
        : !k
          ? '＋ 심기'
          : k === 4
            ? '수확 +' + info.count
            : (info.sick ? '치료 ' : '관리 ') + s + '초'
    if (b.lastChild.textContent !== caption) b.lastChild.textContent = caption
    const label = i + 1 + '번 밭 ' + (info.sick ? info.threat.name + ' ' : '') + caption
    if (b.ariaLabel !== label) b.ariaLabel = label
  })
  document.body.classList.toggle('rain', rain())
  let n = orders().filter((x) => x.ok).length
  ;[n, S.oven ? (S.oven <= now() ? '!' : Math.ceil((S.oven - now()) / 1000)) : 0].forEach((v, i) => {
    let e = tabs[i].querySelector('.dot')
    if (!v) return e?.remove()
    if (!e) {
      e = document.createElement('span')
      e.className = 'dot'
      tabs[i].append(e)
    }
    if (e.textContent !== String(v)) e.textContent = v
  })
  tipText =
    now() < until
      ? notice
      : S.oven && S.oven <= now()
        ? '쿠키 완성! 제과점에서 꺼내세요'
        : S.oven && !n
          ? '쿠키를 굽고 있어요'
          : n
            ? '납품 가능한 주문이 ' + n + '건 있어요!'
            : S.trees.some((x) => x > 0 && x <= now())
              ? '열매가 열린 나무를 눌러 수확해요!'
              : S.nuts >= 3
                ? '제과점에서 쿠키를 구워 보세요'
                : S.trees.includes(0)
                  ? '빈 밭에 도토리를 심어 보세요'
                  : '나무를 눌러 병충해와 땅심을 확인해요!'
  if (window.updateVillage) window.updateVillage()
  // 같은 안내를 반복해서 읽지 않도록 내용이 바뀔 때만 쓴다.
  if (hint.textContent !== tipText) hint.textContent = tipText
  if (window.forestTick) window.forestTick()
  if (book.open) menu()
  window.Journal?.tick()
  window.Port?.tick()
  window.raidTick?.()
  window.dockTick?.(n)
  Grove.tick()
  window.Awards?.tick()
  window.Status?.tick()
  window.Tales?.tick()
  window.Realm?.tick()
  window.Friends?.tick()
  window.Visit?.tick()
  window.Kitchen?.tick()
  window.Skill?.tick()
  window.Armory?.tick()
  window.Lair?.tick()
  window.Store?.tick()
  window.Way?.tick()
  window.Story?.tick()
  window.Roads?.tick()
  window.Finder?.tick()
}
scene()
render()
save()
setInterval(render, 400)
for (let i = 0; i < 14; i++) {
  const f = document.createElement('i')
  f.className = 'fire'
  $('main').append(f)
  f.style.cssText =
    'left:' +
    Math.random() * 99 +
    '%;top:' +
    Math.random() * 99 +
    '%;animation-delay:-' +
    Math.random() * 6 +
    's'
}
