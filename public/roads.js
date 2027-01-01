// 지도에 있는 장소의 목록과 이동 장면. 화면마다 흩어져 있던 입구 버튼을 한곳에 모은다.
// 버튼은 원래 요소를 그대로 쓰므로 알림 표시와 단축키, 다른 화면의 바로가기가 함께 유지된다. 보이는 지도는 minimap.js가 그린다.
window.Roads = (() => {
  const root = document.createElement('section')
  root.id = 'roads'
  root.hidden = true
  main.append(root)
  const make = (tag, cls = '', text) => {
    const e = document.createElement(tag)
    e.className = cls
    if (text != null) e.textContent = text
    return e
  }
  const picture = (name) => {
    const img = new Image()
    img.src = 'art/roads/' + name + '.webp'
    return img
  }

  const pair = (...arts) => {
    const box = make('span', 'spot-pair')
    box.append(...arts)
    return box
  }
  const still = (src) => Object.assign(new Image(), { src, alt: '' })
  const beast = (id) => {
    const e = make('span', 'monster')
    e.style.backgroundPosition = (id % 3) * 50 + '% ' + Math.floor(id / 3) * 100 + '%'
    return e
  }
  // 장소마다 무엇을 하는 곳인지 길 안내에 적는다.
  const jobs = {
    tales: '매일 출석 도장을 찍고 특별 손님을 모아요',
    port: '배를 보내 재료를 얻고 동물 친구와 놀아요',
    trail: '낚시, 채굴, 텃밭과 요리를 해요',
    rest: '쉬는 동안 쌓인 도토리를 받아요',
    hall: '건물과 매력을 살피고 농장 일지를 봐요',
    staff: '수확과 제빵을 맡을 직원을 고용해요',
    album: '재료를 모아 화단과 가로등을 세워요',
    friends: '친구를 등록하고 농장에 놀러 가요',
    cafe: '재료를 모아 요리하고 능력치를 키워요',
    snow: '눈썰매를 타고 온천에서 쉬어요',
    crystal: '던전을 내려가고 수정을 캐요',
    moon: '야시장에서 사고 별점을 봐요',
    ember: '보스와 싸우고 장비를 만들어요',
    dungeon: '층마다 길을 골라 깊이 내려가요',
    mine: '수정 10개를 캐고 골드를 받아요',
    market: '매일 바뀌는 물건을 골드로 사요',
    fortune: '오늘의 카드를 뽑아 효과를 받아요',
    sled: '장애물을 피해 언덕을 내려와요',
    spa: '몸을 녹이고 힘을 얻어요',
    raid: '다섯 보스를 차례로 물리쳐요',
    lair: '혼자서도 친구와도 턴제로 싸워요',
    smith: '무기와 갑옷을 만들고 강화해요',
  }
  // 잠긴 마을의 여는 조건을 묻는 버튼
  const gate = (id, to) => {
    const b = make('button')
    b.id = id
    b.onclick = () => window.Minimap.show(to)
    return b
  }
  // key: [버튼, 이름, 그림, 버튼에 남길 정보]
  const junctions = [
    {
      name: '도토리 숲',
      spots: {
        tales: [$('#to-tales'), '세계수', null, $('#to-tales').lastChild],
        port: [$('#port-launch'), '별빛 항구', Paint.portIcon(4), '항해와 놀이'],
        trail: [$('#to-forest'), '탐험 숲길', Paint.portIcon(2), '낚시와 텃밭'],
        rest: [$('#to-rest'), '도토리 창고', $('#to-rest svg').cloneNode(true), '쉬는 동안 수확'],
      },
    },
    {
      name: '도토리 마을',
      spots: {
        hall: [$('#to-hall'), '마을 회관', Paint.shop(5), $('#to-hall').lastChild],
        staff: [$('#to-staff'), '직원 사무소', pair(Paint.friend(2), Paint.friend(3)), $('#to-staff').lastChild],
        album: [$('#to-album'), '마을 장식 공방', Paint.shop(0), '화단과 가로등'],
        friends: [$('#to-friends'), '친구 우체통', pair(Paint.friend(0), Paint.item(11), Paint.friend(1)), '농장 놀러 가기'],
        cafe: [$('#to-cafe'), '도토리 주방', Paint.shop(3), $('#to-cafe').firstChild],
      },
    },
    {
      name: '수정골',
      gate: gate('go-crystal', 'crystal'),
      spots: {
        dungeon: [$('#to-dungeon'), '수정 동굴 던전', Realm.pic('gate'), $('#to-dungeon').lastChild],
        mine: [$('#to-mine'), '반짝 광산', still('art/vein.svg'), '혼자 캐는 수정'],
      },
    },
    {
      name: '달빛 마을',
      gate: gate('go-moon', 'moon'),
      spots: {
        market: [$('#to-market'), '달빛 야시장', Paint.portIcon(5), '매일 새 물건'],
        fortune: [$('#to-fortune'), '별점 천막', pair(Paint.portIcon(4, true), Realm.pic('ball')), $('#to-fortune').lastChild],
      },
    },
    {
      name: '눈꽃 마을',
      gate: gate('go-snow', 'snow'),
      spots: {
        sled: [$('#to-sled'), '눈썰매 언덕', pair(Realm.pic('pine'), Realm.pic('sled')), $('#to-sled').lastChild],
        spa: [$('#to-spa'), '노천 온천', Realm.pic('spa'), $('#to-spa').lastChild],
      },
    },
    {
      name: '용바위 마을',
      gate: gate('go-ember', 'ember'),
      spots: {
        raid: [$('.raid-launch'), '보스 토벌', beast(4), '수호단 본부'],
        lair: [$('#to-lair'), '보스 원정', BossArt.sprite(1), '친구와 턴제 전투'],
        smith: [$('#to-smith'), '대장간', Raid.badge(9), '장비 강화'],
      },
    },
  ]
  const names = ['wood', 'alley', 'crystal', 'moon', 'snow', 'ember']
  let busy = null
  junctions.forEach(({ spots, gate }, i) => {
    const pad = make('div', 'spots')
    if (gate) {
      gate.dataset.road = names[i]
      gate.append(make('span', 'spot-sign'))
      pad.append(gate)
    }
    for (const [key, [b, title, art, info]] of Object.entries(spots)) {
      // 알림 점과 장소 정보만 남기고 작은 아이콘과 겹치는 이름은 뺀다.
      for (const child of [...b.childNodes]) {
        if (child === info || child.className === 'dot' || child.className === 'tales-art') continue
        if (child.nodeType === 3) child.remove()
        else child.classList.add('was')
      }
      const sign = make('span', 'spot-sign')
      sign.append(make('b', '', title))
      if (info) {
        const small = make('small')
        small.append(info)
        sign.append(small)
      }
      if (art) {
        art.classList.add('spot-art')
        b.prepend(art)
      }
      b.append(sign)
      b.classList.add('spot')
      b.dataset.road = key
      pad.append(b)
    }
    root.append(pad)
  })
  const oak = picture('oak')

  // ── 이동 장면 ───────────────────────────
  // 배경 그림, 흙길 색조, 떠다니는 입자, 곁들이는 등장인물
  const particle = {
    leaf: '<path d="M4 20Q2 6 20 4Q22 20 4 20Z" fill="COLOR" stroke="#4a2e20" stroke-width="1.6"/><path d="M5 19L15 9" stroke="#4a2e20" stroke-width="1.4"/>',
    heart: '<path d="M12 21Q1 12 4 7Q8 2 12 8Q16 2 20 7Q23 12 12 21Z" fill="COLOR" stroke="#4a2e20" stroke-width="1.6"/>',
    star: '<path d="M12 2L15 9L22 10L17 15L18 22L12 18L6 22L7 15L2 10L9 9Z" fill="COLOR" stroke="#4a2e20" stroke-width="1.5"/>',
    dot: '<circle cx="12" cy="12" r="6" fill="COLOR"/>',
    paper: '<path d="M5 4H19V14H5Z" fill="COLOR"/>',
    mail: '<path d="M2 6H22V19H2Z" fill="COLOR" stroke="#4a2e20" stroke-width="1.6"/><path d="M2 7L12 14L22 7" fill="none" stroke="#4a2e20" stroke-width="1.6"/>',
  }
  const gull = '<svg viewBox="0 0 60 26"><path d="M3 16Q15 0 30 14Q45 0 57 16Q43 9 30 20Q17 9 3 16Z" fill="#fffdf4" stroke="#4a2e20" stroke-width="2.4" stroke-linejoin="round"/></svg>'
  const bat = '<svg viewBox="0 0 60 34"><path d="M30 12L26 5L25 12Q14 2 2 9Q12 13 13 23Q22 17 30 28Q38 17 47 23Q48 13 58 9Q46 2 35 12L34 5Z" fill="#3b1f35" stroke="#1d0e1b" stroke-width="2" stroke-linejoin="round"/></svg>'
  const moon = '<svg viewBox="0 0 60 60"><path d="M40 4Q18 8 18 30Q18 50 42 55Q14 62 6 38Q2 10 40 4Z" fill="#ffe9a0" stroke="#4a2e20" stroke-width="2.4"/></svg>'
  const cast = (look, pose = 'walk') => {
    const a = Actors.sprite(look)
    a.dataset.pose = pose
    a.dataset.dir = 'right'
    return a
  }
  const markup = (html) => {
    const e = make('span')
    e.innerHTML = html
    return e
  }
  function tinted(width, tint) {
    const cv = document.createElement('canvas')
    const draw = () => {
      cv.width = width
      cv.height = Math.round((width * oak.naturalHeight) / oak.naturalWidth)
      const ctx = cv.getContext('2d')
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(oak, 0, 0, cv.width, cv.height)
      ctx.globalCompositeOperation = 'source-atop'
      ctx.fillStyle = tint
      ctx.fillRect(0, 0, cv.width, cv.height)
    }
    if (oak.complete && oak.naturalWidth) draw()
    else oak.addEventListener('load', draw, { once: true })
    return cv
  }
  const grown = (stage) => {
    const cv = document.createElement('canvas')
    Paint.tree(cv, stage)
    return cv
  }
  const homes = {
    town: () => [Paint.shop(1), Paint.shop(2)],
    farm: () => [grown(4), Paint.prop(5)],
  }
  const here = () => (view ? 'town' : 'farm')
  // 지도 사이의 이동: 땅과 건물이 함께 흐르고 먼 나무와 앞쪽 수풀은 다른 빠르기로 움직인다.
  function voyage(stage, key, from) {
    const { ride, pass } = scenes[key]
    const world = make('div', 'journey-world')
    const layer = (cls, arts) => {
      const box = make('div', 'trip-strip ' + cls)
      for (const [x, art, size = 1] of arts) {
        const item = make('span', 'trip-item')
        item.append(art)
        item.style.cssText = `--x:${x};--size:${size}`
        box.append(item)
      }
      return box
    }
    // 먼 숲은 옅게, 앞 수풀은 어둡고 흐리게 미리 그려 둔다. 움직이는 동안 필터를 다시 계산하지 않는다.
    const woods = (list, width, tint) => list.map(([x, size]) => [x, tinted(width, tint), size])
    const [left, leftSide] = homes[from](),
      [right, rightSide] = homes[key]()
    const land = layer('land', [
      [0.12, left],
      ...(leftSide ? [[-0.2, leftSide, 0.8]] : []),
      ...pass().map((art, i) => [0.62 + i * 0.4, art, i === 1 ? 0.95 : 0.72]),
      [1.94, right, 1.12],
      ...(rightSide ? [[2.24, rightSide, 0.8]] : []),
    ])
    land.prepend(make('div', 'trip-road'))
    const far = layer('far', woods([[0, 0.6], [0.24, 0.45], [0.52, 0.62], [0.8, 0.42], [1.02, 0.6], [1.3, 0.5], [1.56, 0.62]], 200, '#d9ecd066'))
    const near = layer('near', woods([[0.45, 1.5], [1.35, 1.7], [2.3, 1.5], [3.2, 1.6]], 96, '#16301c70'))
    const party = make('div', 'trip-party ride-' + ride)
    const add = (cls, art) => {
      const box = make('span', cls)
      box.append(art)
      party.append(box)
    }
    if (ride === 'cart') {
      add('vehicle', Paint.prop(4))
      for (let i = 0; i < 4; i++) add('dust', '')
    }
    if (ride === 'walk') {
      add('friend one', cast({ icon: 1, wear: '231' }))
      add('friend two', cast({ icon: 8, wear: '130' }))
    }
    add('me', cast())
    world.append(far)
    world.append(land, party, near)
    stage.append(world)
  }
  const scenes = {
    port: { bg: 'port', name: '별빛 항구', fx: 'dot', colors: ['#fff6c9', '#ffffff'], extras: () => [['ship', Paint.portIcon(0)], ['bird a', markup(gull)], ['bird b', markup(gull)]] },
    raid: { bg: 'raid', name: '보스 토벌', fx: 'dot', rise: true, colors: ['#ffb13d', '#ff6a2b', '#ffe08a'], extras: () => [['bird a', markup(bat)], ['bird b', markup(bat)], ['boss', make('span', 'monster')]] },
    trail: { bg: 'trail', name: '탐험 숲길', fx: 'leaf', colors: ['#8fd65c', '#ffc94d', '#f58a3c'], extras: () => [['partner', cast({ icon: 1, wear: '231' })]] },
    rest: { bg: 'friends', name: '도토리 창고', fx: 'star', colors: ['#ffe27a', '#fff6cf'], extras: () => [['moon', markup(moon)], ['tower', $('#to-rest .spot-art').cloneNode(true)], ['partner', cast({ icon: 2, wear: '020' })]] },
    tales: { bg: 'tales', name: '세계수', fx: 'leaf', colors: ['#b7ec7c', '#ffe27a', '#ffb3cf'], extras: () => [['halo', make('span')], ['world', markup($('#to-tales .tales-art').innerHTML)]] },
    hall: { bg: 'friends', name: '마을 회관', fx: 'paper', colors: ['#ff7b5c', '#ffd34f', '#58b8e8', '#8fd65c'], extras: () => [['tower', Paint.shop(5)]] },
    staff: { bg: 'staff', name: '직원 사무소', fx: 'star', rise: true, colors: ['#ffe27a', '#fff6cf'], extras: () => [['partner', cast({ icon: 8, wear: '130' })]] },
    album: { bg: 'friends', name: '마을 장식 공방', fx: 'star', colors: ['#ff9ab8', '#ffd34f', '#9ad8ff'], extras: () => [['pop a', Paint.prop(0)], ['pop b', Paint.prop(2)], ['pop c', Paint.prop(5)]] },
    friends: { bg: 'friends', name: '친구 우체통', fx: 'heart', rise: true, colors: ['#ff8fa6', '#ffb3cf', '#fff4e0'], extras: () => [['meet', cast({ icon: 1, wear: '501' }, 'wave')], ['bird a', markup('<svg viewBox="0 0 24 24">' + particle.mail.replace('COLOR', '#fff6d2') + '</svg>')]] },
    cafe: { bg: 'friends', name: '도토리 주방', fx: 'heart', rise: true, colors: ['#ffd98c', '#fff4e0', '#ffb3a0'], extras: () => [['tower', Paint.shop(3)], ['partner', cast({ icon: 8, wear: '512' })]] },
    // 지도 사이의 길. 지나치는 풍경과 탈것을 길마다 달리한다.
    town: { bg: 'friends', name: '도토리 마을', fx: 'leaf', colors: ['#ffb3cf', '#ffd98c'], map: 0, ride: 'walk', pass: () => [Paint.prop(2), Paint.prop(0), Paint.shop(2)] },
    farm: { bg: 'friends', name: '도토리 농장', fx: 'leaf', colors: ['#ffc94d', '#8fd65c'], map: 1, ride: 'cart', pass: () => [Paint.prop(5), grown(3), Paint.prop(5)] },
    dungeon: { bg: 'cave', name: '수정 동굴 던전', fx: 'star', rise: true, colors: ['#9ff0ff', '#d6c8ff'], extras: () => [['bird a', markup(bat)], ['bird b', markup(bat)], ['tower', Realm.pic('gate')]] },
    mine: { bg: 'cave', name: '반짝 광산', fx: 'dot', rise: true, colors: ['#bdf6ff', '#ffe8a0'], extras: () => [['tower', still('art/vein.svg')], ['partner', cast({ icon: 7, wear: '421' })]] },
    market: { bg: 'tales', name: '달빛 야시장', fx: 'star', colors: ['#ffe27a', '#ffb3e2'], extras: () => [['tower', Paint.portIcon(5)], ['partner', cast({ icon: 6, wear: '432' })]] },
    fortune: { bg: 'tales', name: '별점 천막', fx: 'star', rise: true, colors: ['#ffe27a', '#d6c8ff'], extras: () => [['meet owl', Paint.portIcon(4, true)]] },
    sled: { bg: 'snow', name: '눈썰매 언덕', fx: 'dot', colors: ['#ffffff', '#dff1ff'], extras: () => [['tower', Realm.pic('pine')], ['partner', cast({ icon: 9, wear: '130' })]] },
    spa: { bg: 'snow', name: '노천 온천', fx: 'dot', colors: ['#ffffff', '#dff1ff'], extras: () => [['tower', Realm.pic('spa')]] },
    lair: { bg: 'raid', name: '보스 원정', fx: 'dot', rise: true, colors: ['#ffb13d', '#ff6a2b', '#c59bff'], extras: () => [['bird a', markup(bat)], ['bird b', markup(bat)], ['tower', BossArt.sprite(1)]] },
    smith: { bg: 'raid', name: '대장간', fx: 'dot', rise: true, colors: ['#ffb13d', '#ff6a2b', '#ffe08a'], extras: () => [['tower', Raid.badge(9)], ['partner', cast({ icon: 2, wear: '103' })]] },
  }
  const stock = {}
  // 장면이 빈 화면으로 시작하지 않도록 배경을 미리 받는다.
  const preload = (...keys) => keys.forEach((key) => (stock[scenes[key].bg] ??= picture(scenes[key].bg)))
  function scene(key) {
    const { bg, name, fx, colors, rise, extras, map } = scenes[key]
    const between = map != null,
      from = here()
    const stage = make('div', 'journey')
    stage.dataset.scene = key
    if (between) stage.classList.add('between')
    // 왼쪽 지도로 돌아갈 때는 장면 전체가 반대로 흐른다.
    if (between && map < scenes[from].map) stage.classList.add('back')
    const sky = make('div', 'journey-sky')
    sky.style.backgroundImage = `url(art/roads/${bg}.webp)`
    const air = make('div', 'journey-air')
    for (let i = 0; i < (between ? 11 : 18); i++) {
      const bit = make('i', rise ? 'rise' : '')
      bit.innerHTML = '<svg viewBox="0 0 24 24">' + particle[fx].replace('COLOR', colors[i % colors.length]) + '</svg>'
      bit.style.cssText = `left:${(i * 41 + 7) % 100}%;width:${11 + ((i * 7) % 15)}px;animation-delay:-${((i * 53) % 100) / 45}s;animation-duration:${1.7 + (i % 4) * 0.35}s`
      air.append(bit)
    }
    stage.append(sky)
    if (between) voyage(stage, key, from)
    else stage.append(make('div', 'journey-road'))
    for (const [cls, art] of extras?.() || []) {
      const box = make('span', 'journey-extra ' + cls)
      box.append(art)
      stage.append(box)
    }
    if (!between) {
      const walker = make('span', 'journey-hero')
      walker.append(cast())
      stage.append(walker)
    }
    const sign = make('div', 'journey-sign')
    sign.setAttribute('role', 'status')
    sign.append(make('b', '', name), make('small', '', '화면을 누르면 바로 도착해요'))
    stage.append(air, sign)
    stage.ariaLabel = name + '(으)로 이동 중'
    document.body.append(stage)
    // 장면이 다 펴지면 뒤에 가려진 마을은 그리지 않는다.
    const cover = setTimeout(() => document.body.classList.add('traveling'), 300)
    return new Promise((done) => {
      let over = false
      const finish = () => {
        if (over) return
        over = true
        clearTimeout(timer)
        clearTimeout(cover)
        document.body.classList.remove('traveling')
        removeEventListener('keydown', skip, true)
        done()
        stage.classList.add('leaving')
        setTimeout(() => stage.remove(), 260)
      }
      const skip = (e) => {
        e.preventDefault()
        e.stopPropagation()
        finish()
      }
      const timer = setTimeout(finish, between ? 2100 : 1300)
      stage.onclick = finish
      addEventListener('keydown', skip, true)
    })
  }
  async function go(key, arrive) {
    if (busy) return
    if (Paint.still.matches) return arrive()
    busy = key
    await scene(key)
    busy = null
    // 이동하는 사이 저장 충돌 같은 안내가 떴다면 그 화면을 먼저 보여 준다.
    if (!document.querySelector('dialog[open]') && !main.inert) arrive()
  }
  // 직접 누른 때만 장면을 보여 주고, 단축키와 다른 화면의 바로가기는 곧장 연다.
  function guide(e) {
    if (!e.isTrusted) return
    const b = e.target.closest('[data-road]')
    if (!b) return
    if (b.ariaCurrent === 'location') return
    e.stopPropagation()
    e.preventDefault()
    go(b.dataset.road, () => b.click())
  }
  $('footer').addEventListener('click', guide, true)
  townBtn.dataset.road = 'town'
  farmBtn.dataset.road = 'farm'
  preload('town', 'farm')
  Paint.portIcon(3, true)

  const news = (b) =>
    b.matches('.news, .ongoing, .alert') || !!b.dataset.state || !!b.querySelector('.dot:not([hidden]):not(.calm)')
  // 지도 단추에 소식이 있는 장소의 수를 보여 준다.
  const chart = $('#to-map'),
    badge = chart.querySelector('.dot')
  let previousNews = -1
  function tick() {
    const all = junctions.reduce((n, { spots }) => n + Object.values(spots).filter(([b]) => !window.Way?.shut(b) && news(b)).length, 0)
    if (all === previousNews) return
    previousNews = all
    badge.hidden = !all
    if (badge.textContent !== String(all)) badge.textContent = all
    chart.ariaLabel = all ? '지도 · 새 소식 ' + all + '곳' : '지도'
  }
  const copy = (node) => {
    if (node.tagName !== 'CANVAS') {
      const twin = node.cloneNode(true)
      const from = node.querySelectorAll('canvas')
      twin.querySelectorAll('canvas').forEach((cv, i) => cv.replaceWith(copy(from[i])))
      return twin
    }
    const cv = document.createElement('canvas')
    cv.width = node.width
    cv.height = node.height
    if (node.width) cv.getContext('2d').drawImage(node, 0, 0)
    return cv
  }
  // 장면 없이 바로 간다. key가 없으면 열린 창만 닫는다.
  function jump(area, key) {
    const b = key && junctions[area].spots[key][0]
    if (b && window.Way.shut(b)) return b.click()
    document.querySelectorAll('dialog[open]').forEach((d) => d.close())
    b?.click()
  }
  tick()
  return { tick, junctions, names, jobs, copy, news, jump, go }
})()
