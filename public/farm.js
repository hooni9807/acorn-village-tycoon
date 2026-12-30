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
const recordTask = (key, n = 1) => window.Journal?.track(key, n)
const hasDecor = (i) => !!S.album?.decor?.[i]
const harvestCount = () => 4 + S.up[0] + Number(hasDecor(0))
const bakeTime = () => 12 - S.up[1] * 3
const orderPay = (a, b) => a * 17 + b * 65 + (hasDecor(1) ? 10 : 0)
const stampBonus = () => (S.sold % 3 === 2 ? 45 : 0)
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
const diary = button($('.tools'), 10, '', () => openPage(4))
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
      '</h2><p>' +
      S.gold +
      '골드　도토리 ' +
      S.nuts +
      '　쿠키 ' +
      S.cookies +
      '</p>',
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
        ['다람쥐 상점', '토끼 카페', '곰 아저씨 여관'][i],
        [a ? '도토리 ' + S.nuts + '/' + a : '', b ? '쿠키 ' + S.cookies + '/' + b : '']
          .filter(Boolean)
          .join(' · '),
        ok ? '납품 +' + (p + extra) + '골드' : p + extra + '골드',
        ok,
        () => {
          if (S.nuts < a || S.cookies < b) return render()
          S.gold += p + extra
          S.nuts -= a
          S.cookies -= b
          S.orders[i]++
          S.sold++
          recordTask('orders')
          say((extra ? '도장 3개! 보너스 포함 ' : '납품 완료! ') + '+' + (p + extra) + '골드')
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
      n = S.up[2] + 1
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
          S.batch = Math.min(n, Math.floor(S.nuts / 3))
          S.nuts -= 3 * S.batch
          S.oven = now() + bakeTime() * 1000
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
      ['nuts', '도토리', price()],
      ['cookies', '쿠키', price() * 4],
    ])
      row(name + ' 판매', '한 개당 ' + p + '골드', '모두 판매', S[key] > 0, () => {
        let total = S[key] * p
        S.gold += total
        S[key] = 0
        say('판매 완료! +' + total + '골드')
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
  if (page === 4)
    html +=
      '<p>농장 등급 ' +
      (1 + Math.floor(S.sold / 3)) +
      ' · 누적 납품 ' +
      S.sold +
      '건<br>' +
      (S.sold >= 10 && S.trees.every((x) => x >= 0)
        ? '★ 마을 대표 농장 달성!'
        : '목표 · 밭 6칸 개방과 주문 10건 납품') +
      '</p><p>빈 밭에서 종자를 골라 심어요.<br>나무마다 물을 한 번 주면 5초 빨리 자라요.<br>성장 45%에 병충해가 드러나요.<br>미리 예방하거나 수확 전에 치료하세요.<br>땅심과 수익은 경영 → 재배 수첩에서 확인해요.</p><p>경영 → 주문서에서 도토리와 쿠키를 납품해<br>시설을 강화하고 밭을 늘려 보세요.</p><p>하루는 90초예요. 3일마다 비가 내려<br>새로 심은 나무가 8초 빨리 자라요.</p><p>매일 길가의 선물 풍선을 눌러 보세요.<br>시장에선 이동 상인이 새 재료를 팔아요.</p><small>숫자 1~5 · 하단 메뉴　Q · 도전　D · 꾸미기</small>'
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
  html += '<button>닫기</button>'
  drawBook(html, actions)
}
function drawBook(html, actions) {
  if (book.dataset.html === html) return
  const focus = [...book.querySelectorAll('button')].indexOf(document.activeElement)
  book.dataset.html = html
  book.innerHTML = html
  book.querySelector('h2').prepend(Paint.item([5, 6, 7, 8, 10, 4, 13, 14, 12][page]))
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
}
function render() {
  stats.forEach((e, i) => {
    const value = [S.gold, S.nuts, S.cookies][i]
    e.parentElement.ariaLabel = e.parentElement.title.split(' ')[0] + ' ' + value
    const formatted =
      value > 99999
        ? new Intl.NumberFormat('ko-KR', { notation: 'compact', maximumFractionDigits: 1 }).format(value)
        : value.toLocaleString('ko-KR')
    if (e.textContent !== formatted) {
      if (e.textContent && !Paint.still.matches)
        e.parentElement.animate([{ transform: 'translateY(-4px)' }, { transform: 'none' }], 260)
      e.textContent = formatted
    }
  })
  $('#daylight').style.width = 100 * (1 - ((now() - S.start) % 90000) / 90000) + '%'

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
    b.lastChild.textContent =
      k < 0
        ? '확장 ' + (i === 4 ? 160 : 280) + '골드'
        : !k
          ? '＋ 심기'
          : k === 4
            ? '수확 +' + info.count
            : (info.sick ? '치료 ' : '관리 ') + s + '초'
    b.ariaLabel = i + 1 + '번 밭 ' + (info.sick ? info.threat.name + ' ' : '') + b.lastChild.textContent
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
    e.textContent = v
  })
  hint.textContent =
    now() < until
      ? notice
      : S.oven && S.oven <= now()
        ? '쿠키 완성! 제과점에서 꺼내세요'
        : S.oven && !n
          ? '쿠키를 굽고 있어요 · ' + Math.ceil((S.oven - now()) / 1000) + '초'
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
  if (window.forestTick) window.forestTick()
  if (book.open) menu()
  window.Journal?.tick()
  window.Port?.tick()
  window.raidTick?.()
  window.dockTick?.()
  Grove.tick()
  window.Awards?.tick()
}
scene()
render()
save()
setInterval(render, 400)
for (let i = 0; i < 30; i++) {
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
