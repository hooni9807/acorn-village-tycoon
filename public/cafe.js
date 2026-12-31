// 도토리 카페. 거둔 도토리를 볶아 차와 라떼를 만들고 손님에게 직접 내어 준다.
// 도토리, 메뉴, 단골, 꾸미기의 수치는 바로 아래 표만 고치면 된다.
window.Cafe = (() => {
  const panel = $('#cafe')
  // nuts와 gold를 들여 sec초 볶으면 볶은 도토리가 gives개 나온다. tone은 다 볶은 색이다.
  const acorns = [
    { name: '햇도토리', nuts: 4, gold: 0, sec: 30, gives: 6, lv: 1, tone: '#8a4f28', about: '고소하고 부드러워요' },
    { name: '상수리 도토리', nuts: 6, gold: 40, sec: 120, gives: 8, lv: 3, tone: '#6d3517', about: '알이 굵고 군밤처럼 달콤해요' },
    { name: '산딸기 도토리', nuts: 8, gold: 90, sec: 360, gives: 10, lv: 5, tone: '#8c2f3f', about: '새콤한 끝맛이 남아요' },
    { name: '달빛 도토리', nuts: 12, gold: 200, sec: 900, gives: 14, lv: 7, tone: '#4a3a7c', about: '밤에 볶아야 맛이 깊어요' },
  ]
  // 다 볶은 뒤 이 시간 안에 꺼내지 않으면 절반이 탄다. 쉬는 동안을 생각해 넉넉히 잡는다.
  const fresh = 4 * 3600
  // 붓는 재료는 [이름, 색], 얹는 재료는 top이 붙는다.
  const parts = {
    shot: ['도토리 진액', '#7a431f'],
    water: ['따뜻한 물', '#b57a45'],
    milk: ['우유', '#fff3dc'],
    honey: ['꿀', '#f5ac2c'],
    berry: ['산딸기청', '#d8455f'],
    choco: ['코코아', '#4e2a1b'],
    moon: ['달빛 시럽', '#9d8bf0'],
    foam: ['우유 거품', '#fffaf0', 1],
    cream: ['생크림', '#fff', 1],
    nut: ['도토리 조각', '#c57a34', 1],
    star: ['별가루', '#ffd84a', 1],
  }
  // steps의 수는 잔에서 차지하는 높이(%)다. 얹는 재료는 0으로 적는다.
  const menus = [
    { name: '따뜻한 도토리차', acorn: 0, use: 1, price: 60, lv: 1, steps: [['shot', 32], ['water', 46]] },
    { name: '도토리 라떼', acorn: 0, use: 1, price: 85, lv: 1, steps: [['shot', 24], ['milk', 48], ['foam', 0]] },
    { name: '벌꿀 도토리 라떼', acorn: 0, use: 2, price: 140, lv: 2, steps: [['honey', 16], ['shot', 26], ['milk', 30], ['foam', 0]] },
    { name: '상수리 크림 라떼', acorn: 1, use: 1, price: 180, lv: 3, steps: [['shot', 26], ['milk', 46], ['cream', 0], ['nut', 0]] },
    { name: '도토리 코코아', acorn: 1, use: 2, price: 235, lv: 4, steps: [['choco', 18], ['shot', 26], ['milk', 30], ['cream', 0]] },
    { name: '산딸기 도토리 라떼', acorn: 2, use: 1, price: 290, lv: 5, steps: [['berry', 22], ['milk', 32], ['shot', 20]] },
    { name: '산딸기 크림차', acorn: 2, use: 2, price: 360, lv: 6, steps: [['shot', 44], ['berry', 18], ['cream', 0]] },
    { name: '달빛 도토리 라떼', acorn: 3, use: 1, price: 430, lv: 7, steps: [['moon', 20], ['milk', 36], ['shot', 18], ['foam', 0]] },
    { name: '별가루 크림차', acorn: 3, use: 2, price: 560, lv: 9, steps: [['shot', 34], ['moon', 16], ['milk', 22], ['cream', 0], ['star', 0]] },
  ]
  // 단골: 좋아하는 음료(fav)를 내면 마음이 두 배로 오른다. tales는 마음 단계마다 듣는 이야기다.
  const goals = [5, 14, 30],
    thanks = [150, 500, 1500]
  const guests = [
    { name: '우편배달부 하루', icon: 1, wear: '231', fav: 1, lv: 1, tales: ['편지가 많은 날에는 라떼 한 잔이 꼭 필요해요.', '사실 제 앞으로 온 편지는 한 통도 없었어요.', '오늘 첫 편지를 받았어요. 보낸 사람이 이 카페네요!'] },
    { name: '나무꾼 든든', icon: 2, wear: '103', fav: 0, lv: 1, tales: ['나무를 베기 전에 꼭 허락을 구해요.', '벤 자리마다 씨앗을 두 개씩 심고 있지요.', '첫 씨앗이 제 키를 넘었어요. 같이 보러 가요.'] },
    { name: '빵집 조수 콩떡', icon: 5, wear: '310', fav: 2, lv: 2, tales: ['새벽 네 시에 일어나 반죽을 해요.', '아직 제 이름이 붙은 빵은 없어요.', '드디어 메뉴판에 올랐어요. 이름은 콩떡 식빵!'] },
    { name: '시계공 째깍', icon: 7, wear: '421', fav: 3, lv: 3, tales: ['이 카페 시계는 삼 분 느려요.', '고치지 않을래요. 여기선 천천히 가도 좋거든요.', '제 회중시계도 삼 분 늦췄어요. 이제 같은 시간이에요.'] },
    { name: '여행 화가 오디', icon: 6, wear: '432', fav: 5, lv: 5, tales: ['산딸기 색을 찾아 숲을 세 바퀴 돌았어요.', '찾던 색이 이 잔 안에 있었네요.', '카페를 그린 그림이 상을 받았어요. 주인공은 당신이에요.'] },
    { name: '별지기 소운', icon: 3, wear: '401', fav: 7, lv: 7, tales: ['밤마다 별을 세다가 늘 아흔아홉에서 잠들어요.', '도토리차 덕분에 백까지 셌어요.', '백한 번째 별에 카페 이름을 붙였어요.'] },
  ]
  // 꾸미기: 분위기 1마다 음료값이 1% 오르고 손님이 조금 빨리 온다.
  const decor = [
    ['lamp', '알전구 조명', 200, 3],
    ['plant', '큰 잎 화분', 350, 3],
    ['art', '숲 풍경 액자', 700, 4],
    ['rug', '둥근 양탄자', 1200, 4],
    ['cake', '케이크 진열장', 2200, 6],
    ['music', '나팔 축음기', 4000, 8],
  ]
  const themes = [
    { name: '통나무 카페', cost: 0, mood: 0, wall: '#d9a066', wall2: '#c48a50', trim: '#7b4525', floor: '#b06f3c', floor2: '#9a5c2f', bar: '#8d5029', top: '#f0c98a', sky: '#a8e0ee' },
    { name: '꽃 정원 카페', cost: 3000, mood: 8, wall: '#cfe9c9', wall2: '#b5d9b4', trim: '#fff7e6', floor: '#e9c3a0', floor2: '#dbab84', bar: '#ec9aa8', top: '#fff4e3', sky: '#bdeaff' },
    { name: '달빛 다락 카페', cost: 10000, mood: 15, wall: '#4b4684', wall2: '#3d3972', trim: '#c9a35a', floor: '#6b4a63', floor2: '#5a3d55', bar: '#33406f', top: '#e2c07d', sky: '#1d2454' },
  ]
  const machines = [0, 300, 1500, 6000],
    machineLv = [1, 2, 4, 6]
  const helper = { cost: 1200, lv: 2, every: 18 }

  const C = (S.cafe ??= {})
  // 손으로 고친 기록이 섞여도 화면이 멈추지 않게 범위를 맞춘다.
  const whole = (n, max = 1e9) => Math.max(0, Math.min(max, Math.floor(Number(n) || 0)))
  C.exp = whole(C.exp)
  C.served = whole(C.served)
  C.acorns = acorns.map((_, i) => whole(C.acorns?.[i]))
  C.count = Math.max(1, whole(C.count, machines.length))
  C.roast = machines.map((_, i) => (acorns[C.roast?.[i]?.k] && C.roast[i].end > 0 ? { k: C.roast[i].k, from: Number(C.roast[i].from) || 0, end: Number(C.roast[i].end) } : null))
  C.hearts = guests.map((_, i) => whole(C.hearts?.[i]))
  C.told = guests.map((_, i) => whole(C.told?.[i], goals.length))
  C.decor = decor.map((_, i) => !!C.decor?.[i])
  C.themes = themes.map((_, i) => !i || !!C.themes?.[i])
  C.theme = C.themes[C.theme] ? C.theme : 0
  C.queue = (Array.isArray(C.queue) ? C.queue : []).filter((t) => menus[t?.menu] && (guests[t.who] || t.who === -1)).slice(0, 3)
  C.best ??= {}
  C.helper = !!C.helper

  // 레벨 n까지 필요한 누적 별은 5 × (n − 1) × n이다.
  const top = 10
  const total = (lv) => 5 * (lv - 1) * lv
  const level = () => {
    let lv = 1
    while (lv < top && C.exp >= total(lv + 1)) lv++
    return lv
  }
  const friends = () => C.told.filter((n) => n === goals.length).length
  const mood = () => decor.reduce((a, d, i) => a + (C.decor[i] ? d[3] : 0), 0) + themes[C.theme].mood + friends() * 2
  const pay = (menu, stars) => Math.round(menu.price * [1, 1, 1.25, 1.6][stars] * (1 + mood() / 100))
  const time = (acorn) => faster(acorn.sec, 'bake')
  const span = (s) => {
    s = Math.ceil(s)
    return s < 60 ? s + '초' : s < 3600 ? Math.floor(s / 60) + '분' + (s % 60 ? ' ' + (s % 60) + '초' : '') : Math.floor(s / 3600) + '시간' + (s % 3600 >= 60 ? ' ' + Math.floor((s % 3600) / 60) + '분' : '')
  }

  // ── 그림 ────────────────────────────────
  const ink = '#4a2a1c'
  const acorn = (tone) => `<svg class="cf-acorn" viewBox="0 0 40 40" aria-hidden="true"><g transform="rotate(14 20 20)" stroke="${ink}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="M20 8Q19 3 23 1" fill="none" stroke-width="3.4"/><path d="M8 17Q8 30 20 38Q32 30 32 17Z" fill="${tone}"/><path d="M13 21Q14 27 18 31" fill="none" stroke="#fff8"/><path d="M5 18Q5 7 20 7Q35 7 35 18Q20 23 5 18Z" fill="#d79a4c"/><path d="M12 12L17 18M20 9L26 18M28 12L32 16" fill="none" stroke="#8a5423" stroke-width="1.8"/></g></svg>`
  // 잔: 안쪽 높이는 100이고 아래가 0이다. layers는 [재료, 시작, 끝]
  function cup(layers, tops = [], extra = '') {
    const y = (n) => 128 - n
    const fill = layers.map(([k, a, b]) => `<rect class="cf-layer" x="14" y="${y(b)}" width="92" height="${Math.max(0, b - a) + 0.6}" fill="${parts[k][1]}"/>`).join('')
    const surface = layers.length ? layers.at(-1) : null
    const high = surface ? y(surface[2]) : 0
    const over = {
      foam: `<path d="M21 ${high + 3}Q20 ${high - 9} 34 ${high - 7}Q40 ${high - 15} 52 ${high - 9}Q64 ${high - 16} 73 ${high - 8}Q88 ${high - 13} 97 ${high - 2}L99 ${high + 4}Z" fill="#fffaf0" stroke="#e2cba5" stroke-width="2"/>`,
      cream: `<path d="M24 ${high + 3}Q20 ${high - 12} 38 ${high - 12}Q36 ${high - 25} 54 ${high - 24}Q58 ${high - 36} 66 ${high - 24}Q84 ${high - 25} 82 ${high - 12}Q100 ${high - 11} 96 ${high + 3}Z" fill="#fffdf8" stroke="#dcc6b4" stroke-width="2.4"/><path d="M38 ${high - 11}Q58 ${high - 4} 82 ${high - 11}M54 ${high - 23}Q60 ${high - 19} 67 ${high - 23}" fill="none" stroke="#e6d5c6" stroke-width="2.4"/>`,
      nut: [[42, 12], [59, 20], [76, 11]].map(([x, d]) => `<path d="M${x - 6} ${high - d}L${x} ${high - d - 8}L${x + 7} ${high - d + 1}Z" fill="#c57a34" stroke="${ink}" stroke-width="2"/>`).join(''),
      star: [[40, 15], [60, 29], [79, 15], [52, 7], [69, 7]].map(([x, d]) => `<path transform="translate(${x} ${high - d}) scale(.5)" d="M0 -10L3 -3L10 0L3 3L0 10L-3 3L-10 0L-3 -3Z" fill="#ffd84a" stroke="#c98a10" stroke-width="2.4"/>`).join(''),
    }
    return `<svg class="cf-cup" viewBox="0 -14 142 158" aria-hidden="true"><defs><clipPath id="cf-inside"><path d="M17 24H103L96 120Q95 129 85 129H35Q25 129 24 120Z"/></clipPath></defs><ellipse cx="60" cy="136" rx="52" ry="7" fill="#3b1d1240"/><path d="M99 48Q133 44 129 74Q126 101 95 100" fill="none" stroke="${ink}" stroke-width="13" stroke-linecap="round"/><path d="M99 48Q133 44 129 74Q126 101 95 100" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M15 24H105L98 121Q97 132 85 132H35Q23 132 22 121Z" fill="#f4fbfc"/><g clip-path="url(#cf-inside)">${fill}</g>${extra}<path d="M15 24H105L98 121Q97 132 85 132H35Q23 132 22 121Z" fill="none" stroke="${ink}" stroke-width="3.6" stroke-linejoin="round"/><path d="M25 34L30 108" stroke="#fffc" stroke-width="5" stroke-linecap="round"/>${tops.map((k) => over[k]).join('')}</svg>`
  }
  const finished = (menu) => {
    let at = 0
    const layers = menu.steps.filter(([, n]) => n).map(([k, n]) => [k, at, (at += n)])
    return cup(layers, menu.steps.filter(([, n]) => !n).map(([k]) => k))
  }
  // 도토리 볶는 기계. 볶는 정도에 따라 도토리 색과 김이 달라진다.
  const roaster = (state, tone = '#b9c987', turn = 0) => {
    const ball = [[43, 57, 20], [55, 66, -30], [65, 57, 50], [53, 48, -10]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})" stroke-width="1.5"><path class="cf-nut" d="M-5 0Q-5 6 0 9Q5 6 5 0Z" fill="${tone}"/><path d="M-6.5 1Q-6 -5.5 0 -5.5Q6 -5.5 6.5 1Q0 3 -6.5 1Z" fill="#d79a4c"/></g>`).join('')
    return `<svg class="cf-roaster ${state}" viewBox="0 0 110 118" aria-hidden="true" stroke="${ink}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><ellipse cx="55" cy="111" rx="42" ry="6" fill="#3b1d1238" stroke="none"/><path d="M27 84L20 108M82 84L89 108" stroke-width="6"/><path d="M39 28L31 9H75L67 28Z" fill="#e8b04c"/><path d="M36 15H70" stroke="#ffe39a"/><path d="M78 45L97 34V19" fill="none" stroke-width="9"/><path d="M78 45L97 34V19" fill="none" stroke="#c9d3d8" stroke-width="4"/><circle cx="54" cy="55" r="33" fill="#cf4d3b"/><path d="M30 40Q36 28 50 26" fill="none" stroke="#ff9b83" stroke-width="4"/><circle cx="54" cy="55" r="20" fill="#3a2119"/><g class="cf-drum" style="transform:rotate(${turn}deg)">${state === 'idle' ? '' : ball}</g><circle cx="54" cy="55" r="20" fill="none" stroke="#f0c25d" stroke-width="4"/><path d="M42 45Q47 39 54 38" fill="none" stroke="#fff9" stroke-width="3"/><rect x="32" y="86" width="46" height="15" rx="4" fill="#8a4a2b"/>${state === 'busy' ? '<path class="cf-fire" d="M43 98Q39 91 46 88Q46 92 50 88Q55 92 57 88Q63 91 60 98Z" fill="#ffb22e" stroke="#d9541e" stroke-width="2"/>' : ''}${state === 'idle' ? '' : '<g class="cf-steam" fill="none" stroke="#fff" stroke-width="4"><path d="M95 14Q89 7 96 1"/><path d="M104 13Q99 5 105 -2"/></g>'}</svg>`
  }
  const heart = (on) => `<svg class="cf-heart${on ? ' on' : ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21Q1 12 4 7Q8 2 12 8Q16 2 20 7Q23 12 12 21Z" stroke="${ink}" stroke-width="2"/></svg>`
  const starMark = (on) => `<svg class="cf-star${on ? ' on' : ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2L15 9L22 10L17 15L18 22L12 18L6 22L7 15L2 10L9 9Z" stroke="${ink}" stroke-width="1.8" stroke-linejoin="round"/></svg>`
  const decorArt = {
    lamp: `<path d="M-2 14Q100 52 200 20Q300 52 402 14" fill="none" stroke="${ink}" stroke-width="2.6"/>${[[34, 26], [78, 35], [124, 35], [166, 27], [234, 27], [276, 35], [322, 35], [366, 26]].map(([x, y], i) => `<circle class="cf-bulb" style="animation-delay:-${i * 0.4}s" cx="${x}" cy="${y + 9}" r="17" fill="#fff2a855"/><path d="M${x - 4} ${y}H${x + 4}V${y + 4}H${x - 4}Z" fill="${ink}"/><circle cx="${x}" cy="${y + 10}" r="6.5" fill="${['#ffe27a', '#ffc2a0', '#fff3bd'][i % 3]}" stroke="${ink}" stroke-width="2"/>`).join('')}`,
    plant: `<g stroke="${ink}" stroke-width="3" stroke-linejoin="round"><path d="M364 190Q340 184 338 158Q362 160 367 182Q360 150 378 136Q392 156 376 184Q386 166 402 168Q402 190 376 194Z" fill="#63b04c"/><path d="M344 164Q358 172 366 188M377 146Q376 168 372 188M396 174Q382 182 376 192" fill="none" stroke="#3c7a33" stroke-width="2.4"/><path d="M352 192H390L385 222H357Z" fill="#e07b4c"/><path d="M349 190H393V200H349Z" fill="#f39a65"/></g>`,
    art: `<g stroke="${ink}" stroke-width="3"><rect x="298" y="58" width="68" height="50" rx="3" fill="#e0a64c"/><rect x="305" y="65" width="54" height="36" fill="#bfe7f3"/><path d="M305 101V90Q318 74 330 88Q342 70 359 86V101Z" fill="#7fbf58" stroke-width="2"/><circle cx="347" cy="73" r="4.5" fill="#ffd84a" stroke-width="1.6"/><path d="M317 98V88M312 92L317 80L322 92Z" fill="#4e8d40" stroke-width="1.8"/></g>`,
    rug: `<ellipse cx="200" cy="262" rx="128" ry="27" fill="#d95f59" stroke="${ink}" stroke-width="3"/><ellipse cx="200" cy="262" rx="110" ry="21" fill="none" stroke="#ffe0a3" stroke-width="4" stroke-dasharray="9 7"/><ellipse cx="200" cy="262" rx="76" ry="13" fill="#f0a35f"/>`,
    cake: `<g stroke="${ink}" stroke-width="2.8" stroke-linejoin="round"><path d="M270 98H334V150H270Z" fill="#eafaff"/><path d="M270 98Q302 82 334 98Z" fill="#fff"/><path d="M272 124H332" stroke="#c78e4f" stroke-width="4"/><path d="M278 122V112H296V122Z" fill="#ffb3c4" stroke-width="2"/><circle cx="287" cy="109" r="3.5" fill="#e2384f" stroke-width="1.6"/><path d="M306 122V113Q316 105 326 113V122Z" fill="#a9632f" stroke-width="2"/><path d="M279 148Q279 135 288 135Q297 135 297 148Z" fill="#ffe08a" stroke-width="2"/><path d="M305 148V138H327V148Z" fill="#c9e59a" stroke-width="2"/><path d="M276 104L286 146" stroke="#fffc" stroke-width="4"/></g>`,
    music: `<g stroke="${ink}" stroke-width="3" stroke-linejoin="round"><path d="M10 196H58V222H10Z" fill="#a4683a"/><ellipse cx="34" cy="196" rx="22" ry="5" fill="#2f2230"/><path d="M42 194Q56 184 46 168" fill="none" stroke-width="7"/><path d="M42 194Q56 184 46 168" fill="none" stroke="#e8b04c" stroke-width="3"/><path d="M50 172Q36 168 18 134Q44 130 66 146Q62 162 50 172Z" fill="#f2be4e"/><path d="M18 134Q32 148 66 146Q48 124 18 134Z" fill="#b9782b"/></g><g class="cf-note" fill="${ink}"><path d="M70 126V110L82 107V122" fill="none" stroke="${ink}" stroke-width="3"/><circle cx="67" cy="127" r="4"/><circle cx="79" cy="123" r="4"/></g>`,
  }
  // 카페 안 풍경. 벽과 바닥은 위아래로 더 길게 그려 화면 비율이 달라도 비지 않는다.
  // 직원이 카운터 뒤에 서도록 뒤쪽과 앞쪽을 나눠 돌려준다.
  function room() {
    const t = themes[C.theme],
      night = C.theme === 2
    const planks = Array.from({ length: 9 }, (_, i) => `<path d="M${i * 50} -300V206" stroke="${t.wall2}" stroke-width="${C.theme === 1 ? 14 : 3}"/>`).join('')
    const boards = Array.from({ length: 13 }, (_, i) => `<path d="M${200 + (i - 6) * 34} 206L${200 + (i - 6) * 92} 520" stroke="${t.floor2}" stroke-width="3"/>`).join('')
    const has = (k) => C.decor[decor.findIndex((d) => d[0] === k)]
    const view = night
      ? '<circle cx="78" cy="78" r="11" fill="#ffe9a0"/><circle cx="83" cy="74" r="10" fill="#1d2454"/>' + [[50, 74], [58, 96], [101, 100], [62, 62], [96, 66]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8" fill="#fff"/>`).join('')
      : '<path d="M40 118V104Q58 88 74 102Q92 84 112 100V118Z" fill="#79c05a"/><circle cx="96" cy="72" r="7" fill="#ffe27a"/><path d="M50 74Q56 66 62 74Q70 74 68 79H48Q46 75 50 74Z" fill="#fff"/>'
    const wrap = (inner) => `<svg class="cf-room" viewBox="0 0 400 300" aria-hidden="true">${inner}</svg>`
    const back = `<rect x="-200" y="-300" width="800" height="510" fill="${t.wall}"/>${planks}<rect x="-200" y="206" width="800" height="330" fill="${t.floor}"/>${boards}<rect x="-200" y="200" width="800" height="9" fill="${t.trim}" stroke="${ink}" stroke-width="2.4"/>
      <g stroke="${ink}" stroke-width="3" stroke-linejoin="round"><rect x="33" y="50" width="86" height="72" rx="${night ? 34 : 6}" fill="${t.trim}"/><clipPath id="cf-window"><rect x="40" y="57" width="72" height="58" rx="${night ? 28 : 3}"/></clipPath><g clip-path="url(#cf-window)" stroke="none"><rect x="40" y="57" width="72" height="58" fill="${t.sky}"/>${view}</g><rect x="40" y="57" width="72" height="58" rx="${night ? 28 : 3}" fill="none" stroke-width="2.4"/><path d="M76 57V115M40 86H112" stroke="${t.trim}" stroke-width="5"/><path d="M28 122H124V130H28Z" fill="${t.trim}"/></g>
      <g stroke="${ink}" stroke-width="2.6"><path d="M150 62H252V69H150Z" fill="${t.trim}"/>${[[160, '#cf5b4a'], [178, '#f3c14d'], [196, '#6fae5e'], [214, '#7fa9dd'], [232, '#e7e0d0']].map(([x, c], i) => (i % 2 ? `<path d="M${x} 62V48Q${x + 6} 43 ${x + 12} 48V62Z" fill="${c}"/>` : `<rect x="${x}" y="45" width="12" height="17" rx="3" fill="${c}"/><rect x="${x + 1.5}" y="41" width="9" height="5" fill="#fff4d3"/>`)).join('')}</g>
      ${has('art') ? decorArt.art : ''}${has('lamp') ? decorArt.lamp : ''}`
    const front = `<g stroke="${ink}" stroke-width="3" stroke-linejoin="round"><path d="M72 158H328V212H72Z" fill="${t.bar}"/>${[104, 136, 168, 200, 232, 264, 296].map((x) => `<path d="M${x} 162V210" stroke="${ink}44" stroke-width="2.4"/>`).join('')}<path d="M62 146H338V160H62Z" fill="${t.top}"/><path d="M66 150H334" stroke="#fff8" stroke-width="2.4"/>
      <path d="M88 146V139H142V146Z" fill="#7b4525"/><path d="M86 108Q86 132 115 142Q144 132 144 108Z" fill="#c9803f"/><path d="M95 113Q97 126 107 133" fill="none" stroke="#ffd9a0" stroke-width="4" stroke-linecap="round"/><path d="M80 110Q80 86 115 86Q150 86 150 110Q115 120 80 110Z" fill="#8d5a2c"/><path d="M95 93L104 113M112 88L122 115M130 90L140 111M88 101H142" fill="none" stroke="#5f3a1c" stroke-width="2"/><path d="M115 86Q114 79 120 76" fill="none" stroke-width="5" stroke-linecap="round"/><path d="M112 126H122V134H117V138H112Z" fill="#f0c25d" stroke-width="2.2"/><path d="M146 136H160V146H146Z" fill="#fff" stroke-width="2.2"/><path d="M160 138Q166 138 165 142Q164 145 160 144" fill="none" stroke-width="2.2"/></g>
      ${has('cake') ? decorArt.cake : ''}${has('plant') ? decorArt.plant : ''}${has('music') ? decorArt.music : ''}${has('rug') ? decorArt.rug : ''}`
    return [wrap(back), wrap(front)]
  }

  // ── 손님 ────────────────────────────────
  const crowd = [[4, '030'], [8, '210'], [9, '520'], [0, '320'], [7, '100'], [5, '430']]
  let nextGuest = now() + 2500,
    nextHelp = 0,
    brew = null,
    tab = 0,
    message = ''
  const known = (list) => list.map((x, i) => [x, i]).filter(([x]) => x.lv <= level())
  function arrive() {
    const here = C.queue.map((t) => t.who)
    const regulars = known(guests).filter(([, i]) => !here.includes(i))
    const pick = (list) => list[Math.floor(Math.random() * list.length)]
    const who = regulars.length && Math.random() < 0.5 ? pick(regulars)[1] : -1
    // 볶은 도토리로 만들 수 있는 음료를 주로 찾고, 가끔 새 메뉴도 궁금해한다.
    const all = known(menus)
    const ready = all.filter(([m]) => C.acorns[m.acorn] >= m.use)
    const fav = who >= 0 && all.find(([, i]) => i === guests[who].fav)
    const menu = fav && Math.random() < 0.55 ? fav[1] : pick(ready.length && Math.random() < 0.8 ? ready : all)[1]
    C.queue.push({ who, menu, look: Math.floor(Math.random() * crowd.length) })
  }
  const nameOf = (t) => (t.who < 0 ? '지나가던 손님' : guests[t.who].name)
  const lookOf = (t) => {
    const g = guests[t.who]
    return g ? { icon: g.icon, wear: g.wear } : { icon: crowd[(t.look || 0) % crowd.length][0], wear: crowd[(t.look || 0) % crowd.length][1] }
  }
  // 음료를 내고 돈을 받는다. 직원이 만들면 별 하나, 마음은 오르지 않는다.
  function serve(t, stars, byHand = true) {
    const menu = menus[t.menu],
      before = level()
    C.acorns[menu.acorn] -= menu.use
    const money = boosted(pay(menu, stars), 'visit')
    S.gold += money
    C.served++
    C.exp += stars
    recordTask('drink')
    if (byHand) C.best[t.menu] = Math.max(whole(C.best[t.menu], 3), stars)
    let love = 0
    if (byHand && t.who >= 0) {
      love = stars === 1 ? 1 : 2
      if (guests[t.who].fav === t.menu) love *= 2
      C.hearts[t.who] += love
    }
    C.queue.splice(C.queue.indexOf(t), 1)
    nextGuest = Math.max(nextGuest, now() + 1500)
    const lv = level()
    if (lv > before) {
      const news = [...menus.filter((m) => m.lv === lv).map((m) => m.name), ...acorns.filter((b) => b.lv === lv).map((b) => b.name), ...guests.filter((g) => g.lv === lv).map((g) => '단골 ' + g.name)]
      tell('카페 Lv.' + lv + '! ' + (news.length ? '새로 만나요 · ' + news.join(', ') : '더 멋진 카페가 됐어요'))
    }
    return { money, love, up: lv > before }
  }

  // ── 볶기 ────────────────────────────────
  const stateOf = (r) => (!r ? 'idle' : r.end > now() ? 'busy' : now() - r.end > fresh * 1000 ? 'burnt' : 'done')
  function roast(slot, k) {
    const b = acorns[k]
    if (slot >= C.count || C.roast[slot] || level() < b.lv || S.nuts < b.nuts || S.gold < b.gold) return false
    S.nuts -= b.nuts
    S.gold -= b.gold
    C.roast[slot] = { k, from: now(), end: now() + time(b) * 1000 }
    C.last = k
    save()
    return true
  }
  function take(slot) {
    const r = C.roast[slot],
      state = stateOf(r)
    if (state !== 'done' && state !== 'burnt') return 0
    const n = state === 'burnt' ? Math.ceil(acorns[r.k].gives / 2) : acorns[r.k].gives
    C.acorns[r.k] += n
    C.roast[slot] = null
    save()
    return n
  }

  // ── 화면 ────────────────────────────────
  const el = (parent, tag, cls = '', text) => {
    const e = document.createElement(tag)
    e.className = cls
    if (text != null) e.textContent = text
    parent.append(e)
    return e
  }
  const html = (parent, tag, cls, markup) => {
    const e = el(parent, tag, cls)
    e.innerHTML = markup
    return e
  }
  const press = (parent, cls, text, fn, ok = true) => {
    const b = el(parent, 'button', cls, text)
    b.disabled = !ok
    b.onclick = fn
    return b
  }
  let ui = null
  function tell(text) {
    message = text
    if (ui) {
      ui.say.textContent = text
      ui.say.classList.remove('cf-new')
      void ui.say.offsetWidth
      ui.say.classList.add('cf-new')
    }
  }
  const tabNames = ['볶기', '메뉴판', '단골', '꾸미기']
  function build() {
    panel.replaceChildren()
    const head = el(panel, 'div', 'cf-head')
    const badge = el(head, 'div', 'cf-level')
    el(badge, 'small', '', '카페')
    const lv = el(badge, 'b')
    const words = el(head, 'div', 'cf-title')
    const title = el(words, 'h2', '', '도토리 카페')
    title.id = 'cafe-label'
    const bar = el(words, 'progress')
    const more = el(words, 'small')
    const wallet = el(head, 'div', 'cf-wallet')
    const coin = el(wallet, 'span')
    coin.append(Paint.item(0))
    const gold = el(coin, 'b')
    const nutBox = el(wallet, 'span')
    nutBox.append(Paint.item(1))
    const nuts = el(nutBox, 'b')
    press(head, 'grove-close', '닫기', () => panel.close())
    const body = el(panel, 'div', 'cf-body')
    const left = el(body, 'div', 'cf-left')
    const scene = el(left, 'div', 'cf-scene')
    const stage = el(scene, 'div', 'cf-stage')
    const wall = el(stage, 'div', 'cf-wall')
    const keeper = el(stage, 'span', 'cf-keeper')
    const mate = el(stage, 'span', 'cf-mate')
    const front = el(stage, 'div', 'cf-front')
    const seats = [0, 1, 2].map((i) => el(stage, 'div', 'cf-seat cf-s' + i))
    const say = el(left, 'p', 'cf-say', message)
    say.setAttribute('role', 'status')
    const right = el(body, 'div', 'cf-right')
    const tabs = el(right, 'div', 'cf-tabs')
    tabs.setAttribute('role', 'group')
    tabs.ariaLabel = '카페에서 할 일'
    const tabList = tabNames.map((name, i) => {
      const b = press(tabs, '', name, () => {
        tab = i
        brew = null
        page.scrollTop = 0
        paint()
      })
      el(b, 'i', 'dot', '!').hidden = true
      return b
    })
    const page = el(right, 'div', 'cf-page')
    ui = { lv, bar, more, gold, nuts, stage, wall, keeper, mate, front, seats, say, tabs, tabList, page, right }
    decorate()
    dress()
  }
  function decorate() {
    const [back, front] = room()
    ui.wall.innerHTML = back
    ui.front.innerHTML = front
  }
  function dress() {
    ui.keeper.replaceChildren(Actors.sprite())
    ui.mate.replaceChildren(...(C.helper ? [Actors.sprite({ icon: 8, wear: '512' })] : []))
  }
  addEventListener('outfit', () => ui && dress())
  let seen = ''
  function crowdPaint() {
    const key = C.queue.map((t) => [t.who, t.menu, t.look, C.acorns[menus[t.menu].acorn] >= menus[t.menu].use, brew?.t === t]).join('|')
    if (key === seen) return
    const old = seen ? seen.split('|').length : 0
    seen = key
    const focus = ui.seats.findIndex((s) => s.contains(document.activeElement))
    ui.seats.forEach((seat, i) => {
      const t = C.queue[i]
      seat.replaceChildren()
      seat.classList.toggle('cf-on', !!t)
      if (!t) return
      const menu = menus[t.menu],
        ok = C.acorns[menu.acorn] >= menu.use
      const b = press(seat, 'cf-guest' + (ok ? '' : ' cf-wait') + (brew?.t === t ? ' cf-now' : ''), null, () => start(t))
      b.ariaLabel = nameOf(t) + ' · ' + menu.name + ' 주문' + (ok ? '' : ' · ' + acorns[menu.acorn].name + ' 부족')
      const bubble = el(b, 'span', 'cf-bubble')
      bubble.innerHTML = finished(menu)
      if (!ok) html(bubble, 'span', 'cf-need', acorn(acorns[menu.acorn].tone))
      const body = el(b, 'span', 'cf-body-guest')
      body.append(Actors.sprite(lookOf(t)))
      if (t.who >= 0) html(b, 'span', 'cf-love', heart(true))
      if (i >= old && !Paint.still.matches) seat.animate([{ transform: 'translateX(60px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 420)
    })
    if (focus >= 0) ui.seats[focus].querySelector('button')?.focus({ preventScroll: true })
  }
  function headPaint() {
    const lv = level()
    ui.lv.textContent = 'Lv.' + lv
    ui.bar.max = lv < top ? total(lv + 1) - total(lv) : 1
    ui.bar.value = lv < top ? C.exp - total(lv) : 1
    ui.bar.ariaLabel = '다음 카페 레벨까지'
    ui.more.textContent = lv < top ? '별 ' + (total(lv + 1) - C.exp) + '개 더 · 분위기 +' + mood() + '%' : '최고 레벨 · 분위기 +' + mood() + '%'
    const brief = (n) => (n > 99999 ? new Intl.NumberFormat('ko-KR', { notation: 'compact', maximumFractionDigits: 1 }).format(n) : n.toLocaleString('ko-KR'))
    ui.gold.textContent = brief(S.gold)
    ui.nuts.textContent = brief(S.nuts)
  }
  const stock = (parent) => {
    const row = el(parent, 'div', 'cf-stock')
    row.ariaLabel = '볶은 도토리'
    acorns.forEach((b, i) => {
      if (level() < b.lv && !C.acorns[i]) return
      const chip = html(row, 'span', '', acorn(b.tone))
      chip.title = b.name
      el(chip, 'b', '', C.acorns[i])
      el(chip, 'small', '', b.name.replace(' 도토리', ''))
    })
  }

  // 도토리 볶기
  function roastPage(root) {
    stock(root)
    const grid = el(root, 'div', 'cf-machines')
    machines.forEach((cost, i) => {
      if (i > C.count) return
      const card = el(grid, 'section', 'cf-machine')
      card.dataset.slot = i
      if (i === C.count) {
        card.classList.add('cf-new-machine')
        html(card, 'div', 'cf-pic', roaster('idle'))
        const text = el(card, 'div', 'cf-info')
        el(text, 'b', '', '새 볶는 기계')
        const ok = level() >= machineLv[i]
        el(text, 'small', '', ok ? '한꺼번에 더 많이 볶아요' : '카페 Lv.' + machineLv[i] + '에 들여와요')
        press(card, 'green', won(cost), () => {
          S.gold -= cost
          C.count++
          tell('볶는 기계가 ' + C.count + '대가 됐어요')
          commit()
        }, ok && S.gold >= cost)
        return
      }
      const r = C.roast[i],
        state = stateOf(r)
      const pic = html(card, 'div', 'cf-pic', roaster(state === 'burnt' ? 'done' : state, r ? shade(r) : undefined))
      const text = el(card, 'div', 'cf-info')
      if (!r) {
        el(text, 'b', '', i + 1 + '번 기계')
        el(text, 'small', '', '볶을 도토리를 골라요')
        const row = el(card, 'div', 'cf-choices')
        acorns.forEach((b, k) => {
          const open = level() >= b.lv
          if (!open && b.lv > level() + 2) return
          const choice = press(row, 'cf-choice', null, () => {
            if (!roast(i, k)) return
            tell(b.name + '를 볶기 시작했어요')
            commit()
          }, open && S.nuts >= b.nuts && S.gold >= b.gold)
          choice.innerHTML = acorn(b.tone)
          const words = el(choice, 'span')
          el(words, 'b', '', open ? b.name.replace(' 도토리', '') : 'Lv.' + b.lv)
          el(words, 'small', '', '도토리 ' + b.nuts + (b.gold ? ' · ' + b.gold + '골드' : ''))
          el(words, 'small', '', span(time(b)) + ' → ' + b.gives + '개')
          choice.ariaLabel = b.name + (open ? '' : ' · 카페 Lv.' + b.lv + '에 열려요') + ' · 도토리 ' + b.nuts + '개' + (b.gold ? ', ' + b.gold + '골드' : '') + ' · ' + span(time(b)) + ' 뒤 볶은 도토리 ' + b.gives + '개'
        })
        return
      }
      const b = acorns[r.k]
      el(text, 'b', '', b.name)
      const line = el(text, 'small', 'cf-left-time')
      const bar = el(text, 'progress')
      bar.max = 1
      bar.ariaLabel = b.name + ' 볶는 정도'
      const get = press(card, 'green', '도토리 꺼내기', () => {
        const n = take(i)
        if (!n) return
        Paint.reward(pic, '+' + n)
        tell(b.name + ' ' + n + '개를 담았어요' + (state === 'burnt' ? ' · 절반은 타 버렸네요' : ''))
        commit()
      })
      card.live = () => {
        const s = stateOf(r)
        line.textContent = s === 'busy' ? span((r.end - now()) / 1000) + ' 남았어요' : s === 'done' ? '잘 볶였어요! ' + span(fresh - (now() - r.end) / 1000) + ' 안에 꺼내요' : '너무 오래 둬서 절반이 탔어요'
        bar.value = Math.min(1, (now() - r.from) / Math.max(1, r.end - r.from))
        get.hidden = s === 'busy'
        pic.style.setProperty('--cf-tone', shade(r))
      }
      card.live()
    })
    el(root, 'small', 'cf-note-line', '볶은 도토리는 4시간 안에 꺼내면 모두 받아요. 쉬는 동안에도 기계는 돌아가요.')
  }
  // 풋도토리 색에서 다 볶은 색으로 천천히 바뀐다.
  function shade(r) {
    const mix = Math.min(1, (now() - r.from) / Math.max(1, r.end - r.from))
    const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16))
    const [a, b] = [hex('#b9c987'), stateOf(r) === 'burnt' ? hex('#33231d') : hex(acorns[r.k].tone)]
    return '#' + a.map((n, i) => Math.round(n + (b[i] - n) * mix).toString(16).padStart(2, '0')).join('')
  }
  const recipe = (parent, menu, at = -1) => {
    const row = el(parent, 'div', 'cf-recipe')
    menu.steps.forEach(([k], i) => {
      const chip = el(row, 'span', i < at ? 'cf-past' : i === at ? 'cf-step-now' : '')
      el(chip, 'i').style.background = parts[k][1]
      chip.append(parts[k][0])
    })
    return row
  }
  // 메뉴판
  function menuPage(root) {
    const list = el(root, 'div', 'cf-menu')
    menus.forEach((m, i) => {
      const open = level() >= m.lv
      const card = el(list, 'section', 'cf-drink' + (open ? '' : ' cf-shut'))
      html(card, 'div', 'cf-pic', finished(m))
      const text = el(card, 'div', 'cf-info')
      el(text, 'b', '', open ? m.name : '카페 Lv.' + m.lv + '에 배워요')
      if (open) {
        recipe(text, m)
        const line = el(text, 'small', 'cf-uses')
        line.innerHTML = acorn(acorns[m.acorn].tone)
        line.append('볶은 ' + acorns[m.acorn].name + ' ' + m.use + '개')
      } else el(text, 'small', '', m.name)
      const side = el(card, 'div', 'cf-price')
      el(side, 'b', '', won(pay(m, 3)))
      if (open) html(side, 'span', 'cf-stars', [1, 2, 3].map((n) => starMark(whole(C.best[i]) >= n)).join('')).ariaLabel = '최고 별 ' + whole(C.best[i]) + '개'
    })
    el(root, 'small', 'cf-note-line', '가격은 별 세 개를 받았을 때예요. 분위기와 손님 보너스가 더해져요.')
  }
  // 단골
  function guestPage(root) {
    const list = el(root, 'div', 'cf-friends')
    guests.forEach((g, i) => {
      const open = level() >= g.lv
      const card = el(list, 'section', 'cf-friend' + (open ? '' : ' cf-shut'))
      const face = el(card, 'span', 'cf-face')
      face.append(Actors.sprite({ icon: g.icon, wear: g.wear }))
      const text = el(card, 'div', 'cf-info')
      el(text, 'b', '', open ? g.name : '카페 Lv.' + g.lv + '에 찾아와요')
      if (!open) return
      const told = C.told[i],
        goal = goals[told]
      const row = html(text, 'span', 'cf-hearts', goals.map((_, n) => heart(n < told)).join(''))
      row.ariaLabel = '마음 ' + told + ' / ' + goals.length
      el(text, 'small', '', '좋아하는 음료 · ' + (level() >= menus[g.fav].lv ? menus[g.fav].name : '아직 비밀이에요'))
      if (goal) {
        const bar = el(text, 'progress')
        const past = told ? goals[told - 1] : 0
        bar.max = goal - past
        bar.value = Math.min(goal, C.hearts[i]) - past
        bar.ariaLabel = g.name + ' 마음'
      }
      g.tales.slice(0, told).forEach((line) => el(text, 'p', 'cf-tale', '“' + line + '”'))
      if (goal && C.hearts[i] >= goal)
        press(card, 'green', '이야기 듣기', () => {
          C.told[i]++
          S.gold += thanks[told]
          tell(g.name + '의 선물 +' + won(thanks[told]) + (C.told[i] === goals.length ? ' · 분위기 +2%' : ''))
          commit()
        })
    })
    el(root, 'small', 'cf-note-line', '직접 만든 음료를 드리면 마음이 올라요. 세 이야기를 모두 들으면 분위기도 2% 올라요.')
  }
  // 꾸미기
  function decorPage(root) {
    const hire = el(root, 'section', 'cf-hire')
    const face = el(hire, 'span', 'cf-face')
    face.append(Actors.sprite({ icon: 8, wear: '512' }))
    const text = el(hire, 'div', 'cf-info')
    el(text, 'b', '', '도우미 라라')
    el(text, 'small', '', C.helper ? helper.every + '초마다 음료를 한 잔씩 만들고 있어요' : level() < helper.lv ? '카페 Lv.' + helper.lv + '에 함께할 수 있어요' : '접속해 있는 동안 음료를 대신 만들어요')
    press(hire, C.helper ? '' : 'green', C.helper ? '근무 중' : won(helper.cost), () => {
      S.gold -= helper.cost
      C.helper = true
      nextHelp = now() + helper.every * 1000
      dress()
      tell('라라가 카운터에 섰어요!')
      commit()
    }, !C.helper && level() >= helper.lv && S.gold >= helper.cost)
    el(root, 'h3', '', '카페 분위기')
    const looks = el(root, 'div', 'cf-themes')
    themes.forEach((t, i) => {
      const own = C.themes[i],
        on = C.theme === i
      const b = press(looks, 'cf-theme' + (on ? ' cf-chosen' : ''), null, () => {
        if (!own) {
          S.gold -= t.cost
          C.themes[i] = true
        }
        C.theme = i
        decorate()
        tell(t.name + '로 새롭게 꾸몄어요')
        commit()
      }, own || S.gold >= t.cost)
      b.setAttribute('aria-pressed', String(on))
      b.innerHTML = `<svg viewBox="0 0 60 40" aria-hidden="true"><path d="M0 0H60V26H0Z" fill="${t.wall}"/><path d="M0 26H60V40H0Z" fill="${t.floor}"/><path d="M8 5H24V18H8Z" fill="${t.sky}" stroke="${t.trim}" stroke-width="2.4"/><path d="M28 19H54V32H28Z" fill="${t.bar}"/><path d="M26 16H56V20H26Z" fill="${t.top}"/></svg>`
      el(b, 'b', '', t.name)
      el(b, 'small', '', on ? '사용 중' : own ? '바꾸기' : won(t.cost))
      el(b, 'small', '', t.mood ? '분위기 +' + t.mood + '%' : '기본 꾸밈')
    })
    el(root, 'h3', '', '가구와 소품')
    const shelf = el(root, 'div', 'cf-shelf')
    const frames = { lamp: '40 8 90 54', plant: '332 130 76 96', art: '292 52 80 62', rug: '66 230 268 64', cake: '262 80 80 76', music: '2 100 86 128' }
    decor.forEach(([key, name, cost, power], i) => {
      const b = press(shelf, 'cf-prop' + (C.decor[i] ? ' cf-owned' : ''), null, () => {
        S.gold -= cost
        C.decor[i] = true
        decorate()
        tell(name + ' 완성! 분위기 +' + power + '%')
        commit()
      }, !C.decor[i] && S.gold >= cost)
      b.innerHTML = `<svg viewBox="${frames[key]}" aria-hidden="true">${decorArt[key]}</svg>`
      el(b, 'b', '', name)
      el(b, 'small', '', C.decor[i] ? '놓았어요' : won(cost))
      el(b, 'small', '', '분위기 +' + power + '%')
    })
  }

  // ── 음료 만들기 ──────────────────────────
  // 재료 버튼을 누르고 있으면 차오르고, 떼면 멈춘다. 점선에 가까울수록 별이 많다.
  const speed = 34,
    near = 4,
    fair = 8,
    spill = 13
  function start(t) {
    const menu = menus[t.menu]
    if (C.acorns[menu.acorn] < menu.use) {
      brew = null
      tab = 0
      tell('볶은 ' + acorns[menu.acorn].name + '가 부족해요. ' + (level() >= acorns[menu.acorn].lv ? '먼저 볶아 볼까요?' : '카페 레벨을 올려요'))
      return paint(true)
    }
    brew = { t, menu, at: 0, level: 0, layers: [], tops: [], points: [], pouring: '' }
    tell(menu.name + ' 한 잔, 순서대로 부어 주세요')
    paint(true)
    const first = ui.page.querySelector('.cf-now-part')
    first?.focus({ preventScroll: true })
    ui.right.scrollIntoView({ block: 'nearest' })
  }
  const aim = (b = brew) => b.menu.steps.slice(0, b.at + 1).reduce((a, [, n]) => a + n, 0)
  function mark() {
    const [k, n] = brew.menu.steps[brew.at] || []
    if (!n) return ''
    const y = 128 - aim()
    return `<path d="M12 ${y}H108" stroke="#d9302e" stroke-width="3" stroke-dasharray="6 4"/><path d="M108 ${y}L118 ${y - 7}V${y + 7}Z" fill="#d9302e" stroke="${ink}" stroke-width="1.6"/>` + (brew.pouring ? `<rect class="cf-stream" x="56" y="-14" width="8" height="${142 - brew.level}" fill="${parts[k][1]}" stroke="${ink}" stroke-width="1.4"/>` : '')
  }
  function cupPaint() {
    const box = ui.page.querySelector('.cf-glass')
    if (box) box.innerHTML = cup(brew.layers, brew.tops, mark())
  }
  function brewPage(root) {
    const { t, menu } = brew
    const top = el(root, 'div', 'cf-ticket')
    const face = el(top, 'span', 'cf-face')
    face.append(Actors.sprite(lookOf(t)))
    const words = el(top, 'div', 'cf-info')
    el(words, 'b', '', menu.name)
    el(words, 'small', '', nameOf(t) + (guests[t.who]?.fav === t.menu ? ' · 가장 좋아하는 음료' : ''))
    if (brew.done) {
      const { stars, money, love } = brew.done
      const end = el(root, 'div', 'cf-done')
      html(end, 'div', 'cf-glass', finished(menu))
      const text = el(end, 'div')
      html(text, 'div', 'cf-stars cf-big', [1, 2, 3].map((n) => starMark(stars >= n)).join('')).ariaLabel = '별 ' + stars + '개'
      el(text, 'b', '', ['', '따뜻하게 잘 마실게요', '향이 정말 좋네요!', '이 맛에 매일 와요!'][stars])
      el(text, 'strong', '', '+' + won(money))
      if (love) html(text, 'span', 'cf-gain', heart(true)).append('마음 +' + love)
      const row = el(root, 'div', 'cf-actions')
      const next = C.queue.find((q) => C.acorns[menus[q.menu].acorn] >= menus[q.menu].use)
      press(row, '', '돌아가기', () => {
        brew = null
        paint(true)
      })
      if (next) press(row, 'green', '다음 손님', () => start(next)).focus({ preventScroll: true })
      return
    }
    press(top, 'cf-skip', '다른 손님', () => {
      C.queue.splice(C.queue.indexOf(t), 1)
      brew = null
      nextGuest = now() + 1200
      tell('다음에 또 들러 주세요!')
      commit()
    })
    recipe(root, menu, brew.at)
    const work = el(root, 'div', 'cf-work')
    el(work, 'div', 'cf-glass')
    const pad = el(work, 'div', 'cf-parts')
    // 다른 재료도 섞어 놓아 순서를 살피게 한다. 자리는 메뉴마다 늘 같다.
    const mine = [...new Set(menu.steps.map(([k]) => k))]
    const others = Object.keys(parts).filter((k) => !mine.includes(k) && menus.some((m) => m.lv <= level() && m.steps.some(([s]) => s === k)))
    const shown = [...mine, ...others.slice(0, Math.max(0, 6 - mine.length))].sort((a, b) => Object.keys(parts).indexOf(a) - Object.keys(parts).indexOf(b))
    for (const k of shown) {
      const now = menu.steps[brew.at][0] === k
      const b = press(pad, 'cf-part' + (now ? ' cf-now-part' : ''), null, null)
      b.dataset.part = k
      el(b, 'i').style.background = parts[k][1]
      el(b, 'b', '', parts[k][0])
      el(b, 'small', '', parts[k][2] ? '눌러서 얹기' : '꾹 눌러 붓기')
      b.onpointerdown = (e) => {
        if (e.button) return
        b.setPointerCapture?.(e.pointerId)
        pour(k)
      }
      b.onpointerup = b.onpointercancel = b.onlostpointercapture = stop
      b.oncontextmenu = (e) => e.preventDefault()
      b.onkeydown = (e) => {
        if (![' ', 'Enter'].includes(e.key)) return
        e.preventDefault()
        if (!e.repeat) pour(k)
      }
      b.onkeyup = (e) => [' ', 'Enter'].includes(e.key) && stop()
      b.onblur = stop
    }
    cupPaint()
  }
  function pour(k) {
    if (!brew || brew.done || brew.pouring) return
    const [want, n] = brew.menu.steps[brew.at]
    if (k !== want) {
      const b = ui.page.querySelector(`[data-part="${k}"]`)
      if (!Paint.still.matches) b.animate([{ transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'none' }], { duration: 90, iterations: 3 })
      brew.wrong = true
      return tell('지금은 ' + parts[want][0] + ' 차례예요')
    }
    if (!n) {
      brew.tops.push(k)
      brew.points.push(brew.wrong ? 1 : 2)
      return step()
    }
    if (!brew.layers.some((l) => l[3] === brew.at)) brew.layers.push([k, brew.level, brew.level, brew.at])
    brew.pouring = k
    let last = performance.now()
    const run = (t) => {
      if (!brew?.pouring) return
      brew.level = Math.min(aim() + spill, brew.level + (Math.min(60, t - last) / 1000) * speed)
      last = t
      brew.layers.at(-1)[2] = brew.level
      cupPaint()
      if (brew.level >= aim() + spill) return stop()
      requestAnimationFrame(run)
    }
    requestAnimationFrame(run)
  }
  function stop() {
    if (!brew?.pouring) return
    brew.pouring = ''
    const gap = brew.level - aim()
    if (gap < -near) {
      cupPaint()
      return tell('조금만 더 부어요')
    }
    brew.points.push(gap <= near ? (brew.wrong ? 1 : 2) : gap <= fair ? 1 : 0)
    tell(gap <= near ? '딱 맞아요!' : gap <= fair ? '살짝 넘쳤지만 괜찮아요' : '너무 많이 부었어요')
    step()
  }
  function step() {
    brew.wrong = false
    beep()
    if (++brew.at < brew.menu.steps.length) return paint(true, true)
    const got = brew.points.reduce((a, b) => a + b, 0) / (brew.points.length * 2)
    const stars = got > 0.87 ? 3 : got > 0.45 ? 2 : 1
    const paid = serve(brew.t, stars)
    brew.done = { stars, ...paid }
    if (!paid.up) tell(nameOf(brew.t) + ' · ' + menus[brew.t.menu].name + ' +' + won(paid.money))
    save()
    paint(true)
    Paint.reward(ui.page.querySelector('.cf-glass'), '+' + won(paid.money))
  }

  // ── 그리기와 시간 ──────────────────────────
  let drawn = ''
  const signature = () =>
    [tab, brew && [brew.t.menu, brew.at, !!brew.done], level(), C.acorns, C.count, C.roast.map((r) => r && [r.k, stateOf(r)]), C.decor, C.theme, C.themes, C.told, C.hearts, C.helper, acorns.map((b) => S.nuts >= b.nuts && S.gold >= b.gold), [...machines, ...decor.map((d) => d[2]), ...themes.map((t) => t.cost), helper.cost].map((n) => S.gold >= n)].join('/')
  function paint(force = false, focusPart = false) {
    if (!ui) return
    headPaint()
    crowdPaint()
    ui.tabList.forEach((b, i) => {
      const on = !brew && i === tab
      b.classList.toggle('cf-tab-on', on)
      b.setAttribute('aria-pressed', String(on))
      b.querySelector('.dot').hidden = !(i === 0 ? C.roast.some((r) => ['done', 'burnt'].includes(stateOf(r))) : i === 2 && storyReady())
    })
    const key = signature()
    // 붓는 도중에는 누르고 있는 버튼을 새로 만들지 않는다.
    if (!brew?.pouring && (force || key !== drawn)) {
      drawn = key
      const back = keepFocus(ui.page),
        inside = ui.page.contains(document.activeElement),
        y = ui.page.scrollTop
      ui.page.replaceChildren()
      ui.page.classList.toggle('cf-brewing', !!brew)
      panel.classList.toggle('cf-busy', !!brew)
      brew ? brewPage(ui.page) : [roastPage, menuPage, guestPage, decorPage][tab](ui.page)
      ui.page.scrollTop = y
      if (focusPart) ui.page.querySelector('.cf-now-part')?.focus({ preventScroll: true })
      else if (inside && !brew) back()
    }
    if (!brew) ui.page.querySelectorAll('.cf-machine').forEach((c) => c.live?.())
  }
  const storyReady = () => C.told.some((n, i) => n < goals.length && C.hearts[i] >= goals[n])
  function commit() {
    beep()
    save()
    paint(true)
  }
  function work() {
    if (main.inert || window.lessonActive || window.villageAccount.paused || window.Way?.locked('cafe')) return
    const t = now()
    if (C.queue.length < 3 && t >= nextGuest) {
      arrive()
      nextGuest = t + Math.max(3500, 9000 - mood() * 90)
    }
    if (C.helper && t >= nextHelp) {
      const ready = nextHelp && C.queue.find((q) => q !== brew?.t && C.acorns[menus[q.menu].acorn] >= menus[q.menu].use)
      if (ready) {
        const { money, up } = serve(ready, 1, false)
        if (!up && panel.open && !brew) tell('라라 · ' + menus[ready.menu].name + ' +' + won(money))
        save()
      }
      nextHelp = t + helper.every * 1000
    }
  }
  const launch = document.createElement('button')
  launch.id = 'to-cafe'
  const info = document.createElement('span')
  const dot = document.createElement('i')
  dot.className = 'dot'
  dot.textContent = '!'
  launch.append(info, dot)
  launch.onclick = show
  main.append(launch)
  function tick() {
    work()
    const done = C.roast.filter((r) => ['done', 'burnt'].includes(stateOf(r))).length
    dot.hidden = !done && !storyReady()
    const text = 'Lv.' + level() + (done ? ' · 도토리 완성' : ' · 손님 ' + C.queue.length + '명')
    if (info.textContent !== text) info.textContent = text
    if (panel.open) paint()
  }
  function show() {
    brew = null
    seen = drawn = ''
    if (!C.met) {
      C.met = true
      if (!C.served && !C.acorns.some(Boolean)) C.acorns[0] = 3
      while (C.queue.length < 2) arrive()
      message = '첫 손님이 왔어요! 말풍선을 눌러 음료를 만들어 보세요'
      save()
    } else message = C.queue.length ? '손님을 눌러 음료를 만들어 드려요' : '곧 손님이 와요. 도토리를 볶아 둘까요?'
    build()
    paint(true)
    if (!panel.open) panel.showModal()
  }
  panel.addEventListener('close', () => {
    // 닫자마자 다시 열었다면 새 화면을 지우지 않는다.
    if (panel.open) return
    brew = null
    ui = null
    panel.replaceChildren()
    save()
  })
  panel.addEventListener('click', (e) => {
    if (e.target !== panel) return
    const { left, top, right, bottom } = panel.getBoundingClientRect()
    if (e.clientX < left || e.clientX > right || e.clientY < top || e.clientY > bottom) panel.close()
  })
  return { show, tick, level, mood, pay, roast, take, start, serve, acorns, menus, guests, goals, state: () => brew }
})()
