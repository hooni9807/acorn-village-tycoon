// 갈림길 지도와 이동 장면. 위쪽에 모여 있던 버튼을 길 끝의 장소로 옮긴다.
// 버튼은 원래 요소를 그대로 쓰므로 알림 표시와 단축키, 다른 화면의 바로가기가 함께 유지된다.
window.Roads = (() => {
  const root = document.createElement('section')
  root.id = 'roads'
  root.hidden = true
  root.ariaLabel = '갈림길'
  const ground = document.createElement('canvas')
  const field = document.createElement('div')
  field.className = 'junction'
  root.append(ground, field)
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

  // key: [버튼, 이름, 그림, 세로 화면 위치, 가로 화면 위치, 버튼에 남길 정보]
  const pair = (...arts) => {
    const box = make('span', 'spot-pair')
    box.append(...arts)
    return box
  }
  const junctions = [
    {
      name: '숲 갈림길',
      other: '마을 골목으로',
      center: [[50, 52], [50, 56]],
      spots: {
        tales: [$('#to-tales'), '세계수', null, [50, 16], [50, 19], $('#to-tales').lastChild],
        port: [$('#port-launch'), '별빛 항구', Paint.portIcon(4), [18, 36], [19, 27]],
        raid: [$('.raid-launch'), '수호단 본부', make('span', 'monster spot-knight'), [82, 36], [81, 27]],
        trail: [$('#to-forest'), '탐험 숲길', Paint.portIcon(2), [20, 70], [21, 76]],
        rest: [$('#to-rest'), '도토리 창고', $('#to-rest svg').cloneNode(true), [80, 70], [79, 76]],
      },
    },
    {
      name: '마을 골목',
      other: '숲 갈림길로',
      center: [[50, 47], [50, 50]],
      spots: {
        hall: [$('#to-hall'), '마을 회관', Paint.shop(5), [22, 23], [23, 27], $('#to-hall').lastChild],
        staff: [$('#to-staff'), '직원 사무소', pair(Paint.friend(2), Paint.friend(3)), [78, 23], [77, 27], $('#to-staff').lastChild],
        album: [$('#to-album'), '꾸미기 공방', Paint.prop(4), [22, 70], [23, 76]],
        friends: [$('#to-friends'), '친구 우체통', pair(Paint.friend(0), Paint.item(11), Paint.friend(1)), [78, 70], [77, 76]],
      },
    },
  ]
  let place = 0,
    busy = null
  const pads = junctions.map(({ name, spots }, i) => {
    const pad = make('div', 'spots')
    pad.setAttribute('role', 'group')
    pad.ariaLabel = name
    pad.hidden = i > 0
    for (const [key, [b, title, art, , , info]] of Object.entries(spots)) {
      // 알림 점과 장소 정보만 남기고 작은 아이콘과 겹치는 이름은 숨긴다.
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
    field.append(pad)
    return pad
  })
  const hero = make('span', 'road-hero')
  hero.ariaHidden = 'true'
  const dress = () => hero.replaceChildren(Actors.sprite())
  dress()
  addEventListener('outfit', dress)
  const turn = make('button', 'road-turn')
  turn.append(Paint.prop(1), make('span'), make('i', 'dot'))
  turn.lastChild.hidden = true
  turn.onclick = () => show(place ^ 1)
  field.append(hero, turn)

  const tall = () => innerWidth / innerHeight < 1.2
  // 지도 그림: 마을 배경의 숲 테두리를 남기고 가운데를 풀밭으로 덮은 뒤 흙길을 잇는다.
  const grass = picture('grass'),
    sand = picture('sand')
  const edge = picture('town'),
    oak = picture('oak')
  const flowers = Paint.prop(0),
    lamp = Paint.prop(2)
  // 같은 자리에는 늘 같은 장식이 놓이도록 정해진 난수를 쓴다.
  const dice = (seed) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
  function at([x, y]) {
    const box = field.getBoundingClientRect()
    return [box.left + (box.width * x) / 100, box.top + (box.height * y) / 100]
  }
  function paint() {
    if (root.hidden) return
    const w = innerWidth,
      h = innerHeight,
      side = Number(!tall())
    const scale = Math.min(2, devicePixelRatio || 1)
    ground.width = w * scale
    ground.height = h * scale
    const ctx = ground.getContext('2d')
    ctx.scale(scale, scale)
    const fill = (img, back) => (img.complete && img.naturalWidth ? ctx.createPattern(img, 'repeat') : back)
    ctx.fillStyle = fill(grass, '#a3d93b')
    ctx.fillRect(0, 0, w, h)
    if (edge.complete && edge.naturalWidth && grass.naturalWidth) {
      // 가장자리가 흐린 판을 만들고 풀밭 무늬로 채워 이음매를 숨긴다.
      const lawn = document.createElement('canvas')
      lawn.width = w
      lawn.height = h
      const pen = lawn.getContext('2d')
      const [mx, my] = side ? [w * 0.105, h * 0.17] : [w * 0.1, h * 0.12]
      pen.shadowColor = '#000'
      pen.shadowBlur = 46
      pen.shadowOffsetX = w * 2
      for (let i = 0; i < 2; i++) pen.fillRect(mx - w * 2, my, w - mx * 2, h - my * 1.9)
      // 배경에 있던 가로 길의 양 끝도 덮는다.
      pen.fillRect(-w * 2.2, h * 0.44, w * 1.4, h * 0.13)
      pen.shadowColor = 'transparent'
      pen.globalCompositeOperation = 'source-in'
      pen.fillStyle = pen.createPattern(grass, 'repeat')
      pen.fillRect(0, 0, w, h)
      if (side) ctx.drawImage(edge, 0, 0, w, h)
      else {
        // 세로 화면에서는 그림을 늘이지 않고 왼쪽 끝과 오른쪽 끝을 반씩 쓴다.
        const cut = ((w / 2) * edge.naturalHeight) / h
        ctx.drawImage(edge, 0, 0, cut, edge.naturalHeight, 0, 0, w / 2, h)
        ctx.drawImage(edge, edge.naturalWidth - cut, 0, cut, edge.naturalHeight, w / 2, 0, w / 2, h)
      }
      ctx.drawImage(lawn, 0, 0)
    }
    const { spots, center } = junctions[place]
    const hub = at(center[side])
    const exits = [...Object.values(spots).map((s) => at(s[3 + side])), at([50, 108])]
    const wide = Math.max(34, Math.min(72, Math.min(w, h) * 0.105))
    const roads = exits.map(([x, y], i) => {
      const path = new Path2D()
      path.moveTo(...hub)
      const bend = (i % 2 ? 1 : -1) * wide * (Math.abs(x - hub[0]) < 9 ? 0.5 : 0.75)
      path.quadraticCurveTo((hub[0] + x) / 2 + bend * 0.4, (hub[1] + y) / 2 - bend, x, y)
      return path
    })
    const plaza = new Path2D()
    plaza.ellipse(...hub, wide * 1.45, wide * 1.05, 0, 0, 7)
    ctx.lineCap = 'round'
    for (const [grow, color] of [
      [13, '#5f9d2a'],
      [7, '#d08a35'],
      [0, fill(sand, '#f7c15c')],
    ]) {
      ctx.strokeStyle = ctx.fillStyle = color
      for (const road of roads) {
        ctx.lineWidth = wide + grow
        ctx.stroke(road)
      }
      ctx.lineWidth = grow || 1
      ctx.fill(plaza)
      if (grow) ctx.stroke(plaza)
    }
    // 길 가장자리의 풀잎
    const roll = dice(97 + place)
    ctx.lineWidth = wide + 12
    const free = (x, y, room) => {
      ctx.lineWidth = wide + room
      return (
        !roads.some((road) => ctx.isPointInStroke(road, x * scale, y * scale)) &&
        Math.hypot(x - hub[0], (y - hub[1]) * 1.3) > wide * 1.6 + room / 2 &&
        exits.every(([a, b], i) => i === exits.length - 1 || Math.hypot(x - a, y - b) > wide * 1.9 + room / 2)
      )
    }
    for (let i = 0; i < 260; i++) {
      const x = roll() * w,
        y = roll() * h
      if (!free(x, y, 16)) continue
      if (i % 9) {
        ctx.fillStyle = i % 2 ? '#6fae2b' : '#c0e65c'
        ctx.fillRect(x, y, 3, 7)
        ctx.fillRect(x + 4, y + 2, 3, 5)
      } else {
        ctx.fillStyle = ['#fffdf0', '#ffb3cf', '#ffe173'][i % 3]
        for (const [a, b] of [[0, 3], [3, 0], [6, 3], [3, 6]]) ctx.fillRect(x + a, y + b, 3, 3)
        ctx.fillStyle = '#f2a21f'
        ctx.fillRect(x + 3, y + 3, 3, 3)
      }
    }
    const props = []
    for (let i = 0; i < 90 && props.length < 13; i++) {
      const size = Math.min(w, h) * (0.15 + roll() * 0.1)
      const x = roll() * w,
        y = roll() * h
      const lit = props.length % 5 === 4
      if (!free(x, y - size * 0.35, size * 0.85) || props.some((p) => Math.hypot(p.x - x, p.y - y) < size * 0.62)) continue
      props.push({ x, y, size: lit ? size * 0.7 : size, img: lit ? (place ? lamp : flowers) : oak })
    }
    props.sort((a, b) => a.y - b.y)
    for (const { x, y, size, img } of props) {
      ctx.fillStyle = '#2f5d1c55'
      ctx.beginPath()
      ctx.ellipse(x, y - size * 0.06, size * 0.34, size * 0.1, 0, 0, 7)
      ctx.fill()
      const wideArt = img.naturalWidth || img.width,
        tallArt = img.naturalHeight || img.height
      if (wideArt) ctx.drawImage(img, x - size / 2, y - (size * tallArt) / wideArt, size, (size * tallArt) / wideArt)
    }
    const [hx, hy] = center[side]
    hero.style.left = hx + '%'
    hero.style.top = hy + '%'
    for (const s of Object.values(spots)) {
      s[0].style.left = s[3 + side][0] + '%'
      s[0].style.top = s[3 + side][1] + '%'
    }
  }
  function show(next) {
    place = next
    pads.forEach((pad, i) => (pad.hidden = i !== place))
    turn.children[1].textContent = junctions[place].other
    turn.dataset.road = place ? 'wood' : 'alley'
    root.ariaLabel = junctions[place].name
    paint()
    if (!Paint.still.matches) field.animate([{ opacity: 0, transform: `translateX(${place ? 60 : -60}px)` }, { opacity: 1, transform: 'none' }], 320)
    tick()
  }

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
  const grown = (stage) => {
    const cv = document.createElement('canvas')
    Paint.tree(cv, stage)
    return cv
  }
  const homes = {
    town: () => [Paint.shop(1), Paint.shop(2)],
    farm: () => [grown(4), Paint.prop(5)],
    roads: () => [Paint.prop(1)],
    wood: () => [Paint.portIcon(4), Paint.prop(1)],
    alley: () => [Paint.shop(5), Paint.item(11)],
  }
  const cloud = '<svg viewBox="0 0 120 56"><path d="M20 50Q2 50 5 36Q8 24 24 27Q28 6 50 9Q68 10 72 24Q92 14 100 30Q118 32 114 44Q112 50 100 50Z" fill="#fffdf6" stroke="#8cc4dc" stroke-width="2.5"/><path d="M22 44H96" stroke="#d5edf5" stroke-width="5" stroke-linecap="round"/></svg>'
  const butterfly = '<svg viewBox="0 0 40 32"><path d="M20 17Q8 -2 3 8Q0 18 18 18Q4 22 9 28Q16 32 20 19Q24 32 31 28Q36 22 22 18Q40 18 37 8Q32 -2 20 17Z" fill="#9adcff" stroke="#3b4f78" stroke-width="2"/><path d="M20 12V25" stroke="#3b4f78" stroke-width="3" stroke-linecap="round"/></svg>'
  const here = () => (root.hidden ? (view ? 'town' : 'farm') : place ? 'alley' : 'wood')
  // 지도 사이의 이동: 땅과 건물이 함께 흐르고 먼 나무와 앞쪽 수풀은 다른 빠르기로 움직인다.
  function voyage(stage, key, from) {
    const { ride, pass } = scenes[key]
    const world = make('div', 'journey-world')
    const layer = (cls, arts) => {
      const box = make('div', 'strip ' + cls)
      for (const [x, art, size = 1] of arts) {
        const item = make('span', 'strip-item')
        item.append(art)
        item.style.cssText = `--x:${x};--size:${size}`
        box.append(item)
      }
      return box
    }
    const woods = (list) => list.map(([x, size]) => {
      const img = new Image()
      img.src = oak.src
      img.alt = ''
      return [x, img, size]
    })
    const [left, leftSide] = homes[from](),
      [right, rightSide] = homes[key]()
    const land = layer('land', [
      [0.12, left],
      ...(leftSide ? [[-0.2, leftSide, 0.8]] : []),
      ...pass().map((art, i) => [0.62 + i * 0.4, art, i === 1 ? 0.95 : 0.72]),
      [1.94, right, 1.12],
      ...(rightSide ? [[2.24, rightSide, 0.8]] : []),
    ])
    land.prepend(make('div', 'strip-road'))
    const far = layer('far', woods([[0, 0.6], [0.24, 0.45], [0.52, 0.62], [0.8, 0.42], [1.02, 0.6], [1.3, 0.5], [1.56, 0.62]]))
    const near = layer('near', woods([[0.45, 1.5], [1.35, 1.7], [2.3, 1.5], [3.2, 1.6]]))
    const party = make('div', 'party ride-' + ride)
    const add = (cls, art) => {
      const box = make('span', cls)
      box.append(art)
      party.append(box)
    }
    if (ride === 'balloon') add('vehicle', Paint.prop(3))
    if (ride === 'cart') {
      add('vehicle', Paint.prop(4))
      for (let i = 0; i < 4; i++) add('dust', '')
    }
    if (ride === 'walk') {
      add('friend one', cast({ icon: 1, wear: '231' }))
      add('friend two', cast({ icon: 8, wear: '130' }))
    }
    if (ride === 'deer') add('pet', Paint.portIcon(3, true))
    if (ride === 'run') for (let i = 0; i < 3; i++) add('dust', '')
    add('me', cast())
    world.append(far)
    if (ride === 'balloon') for (let i = 0; i < 4; i++) world.append(Object.assign(markup(cloud), { className: 'cloud c' + i }))
    if (ride === 'deer') for (let i = 0; i < 3; i++) world.append(Object.assign(markup(butterfly), { className: 'flutter f' + i }))
    world.append(land, party, near)
    stage.append(world)
  }
  const scenes = {
    port: { bg: 'port', name: '별빛 항구', fx: 'dot', colors: ['#fff6c9', '#ffffff'], extras: () => [['ship', Paint.portIcon(0)], ['bird a', markup(gull)], ['bird b', markup(gull)]] },
    raid: { bg: 'raid', name: '수호단 본부', fx: 'dot', rise: true, colors: ['#ffb13d', '#ff6a2b', '#ffe08a'], extras: () => [['bird a', markup(bat)], ['bird b', markup(bat)], ['boss', make('span', 'monster')]] },
    trail: { bg: 'trail', name: '탐험 숲길', fx: 'leaf', colors: ['#8fd65c', '#ffc94d', '#f58a3c'], extras: () => [['partner', cast({ icon: 1, wear: '231' })]] },
    rest: { bg: 'friends', name: '도토리 창고', fx: 'star', colors: ['#ffe27a', '#fff6cf'], extras: () => [['moon', markup(moon)], ['tower', $('#to-rest .spot-art').cloneNode(true)], ['partner', cast({ icon: 2, wear: '020' })]] },
    tales: { bg: 'tales', name: '세계수', fx: 'leaf', colors: ['#b7ec7c', '#ffe27a', '#ffb3cf'], extras: () => [['halo', make('span')], ['world', markup($('#to-tales .tales-art').innerHTML)]] },
    hall: { bg: 'friends', name: '마을 회관', fx: 'paper', colors: ['#ff7b5c', '#ffd34f', '#58b8e8', '#8fd65c'], extras: () => [['tower', Paint.shop(5)]] },
    staff: { bg: 'staff', name: '직원 사무소', fx: 'star', rise: true, colors: ['#ffe27a', '#fff6cf'], extras: () => [['partner', cast({ icon: 8, wear: '130' })]] },
    album: { bg: 'friends', name: '꾸미기 공방', fx: 'star', colors: ['#ff9ab8', '#ffd34f', '#9ad8ff'], extras: () => [['pop a', Paint.prop(0)], ['pop b', Paint.prop(2)], ['pop c', Paint.prop(5)]] },
    friends: { bg: 'friends', name: '친구 우체통', fx: 'heart', rise: true, colors: ['#ff8fa6', '#ffb3cf', '#fff4e0'], extras: () => [['meet', cast({ icon: 1, wear: '501' }, 'wave')], ['bird a', markup('<svg viewBox="0 0 24 24">' + particle.mail.replace('COLOR', '#fff6d2') + '</svg>')]] },
    // 지도 사이의 길. 지나치는 풍경과 탈것을 길마다 달리한다.
    town: { bg: 'friends', name: '도토리 마을', fx: 'leaf', colors: ['#ffb3cf', '#ffd98c'], map: 0, ride: 'walk', pass: () => [Paint.prop(2), Paint.prop(0), Paint.shop(2)] },
    farm: { bg: 'friends', name: '도토리 농장', fx: 'leaf', colors: ['#ffc94d', '#8fd65c'], map: 1, ride: 'cart', pass: () => [Paint.prop(5), grown(3), Paint.prop(5)] },
    roads: { bg: 'friends', name: '갈림길', fx: 'dot', colors: ['#ffffff', '#fff6c9'], map: 2, ride: 'balloon', pass: () => [Paint.shop(4), Paint.portIcon(1), grown(4)] },
    wood: { bg: 'trail', name: '숲 갈림길', fx: 'leaf', colors: ['#8fd65c', '#ffc94d', '#f58a3c'], map: 2, ride: 'deer', pass: () => [Paint.prop(1), Paint.portIcon(2), Paint.prop(2)] },
    alley: { bg: 'friends', name: '마을 골목', fx: 'dot', rise: true, colors: ['#ffe27a', '#fff6cf'], map: 3, ride: 'run', pass: () => [Paint.prop(2), Paint.shop(3), Paint.prop(2)] },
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
    return new Promise((done) => {
      let over = false
      const finish = () => {
        if (over) return
        over = true
        clearTimeout(timer)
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
      const timer = setTimeout(finish, between ? 2100 : 1700)
      stage.onclick = finish
      addEventListener('keydown', skip, true)
    })
  }
  async function go(key, arrive) {
    if (busy) return
    if (Paint.still.matches) return arrive()
    busy = key
    // 갈림길에서는 내 캐릭터가 고른 길로 먼저 걸어간다.
    const spot = !root.hidden && Object.entries(junctions[place].spots).find(([k]) => k === key)?.[1]
    if (spot) {
      const [x, y] = spot[3 + Number(!tall())]
      const actor = hero.firstChild
      const dx = x - parseFloat(hero.style.left)
      actor.dataset.dir = Math.abs(dx) < 9 ? (y < parseFloat(hero.style.top) ? 'up' : 'down') : dx < 0 ? 'left' : 'right'
      actor.dataset.pose = 'walk'
      hero.classList.add('going')
      hero.style.left = x + '%'
      hero.style.top = y + '%'
      await new Promise((done) => setTimeout(done, 420))
    }
    await scene(key)
    busy = null
    // 이동하는 사이 저장 충돌 같은 안내가 떴다면 그 화면을 먼저 보여 준다.
    if (!document.querySelector('dialog[open]') && !main.inert) arrive()
    if (spot) {
      hero.classList.remove('going')
      dress()
      paint()
    }
  }
  // 직접 누른 때만 장면을 보여 주고, 단축키와 다른 화면의 바로가기는 곧장 연다.
  function guide(e) {
    if (!e.isTrusted) return
    const b = e.target.closest('[data-road]')
    if (!b || b.ariaCurrent === 'location') return
    e.stopPropagation()
    e.preventDefault()
    go(b.dataset.road, () => b.click())
  }
  root.addEventListener('click', guide, true)
  $('footer').addEventListener('click', guide, true)

  const door = $('#to-roads')
  townBtn.dataset.road = 'town'
  farmBtn.dataset.road = 'farm'
  door.dataset.road = 'roads'
  preload('town', 'farm', 'roads', 'wood')
  Paint.portIcon(3, true)
  function enter() {
    root.hidden = false
    main.classList.add('crossing')
    for (const b of [townBtn, farmBtn]) b.ariaCurrent = 'false'
    door.ariaCurrent = 'location'
    until = 0
    preload(...Object.keys(scenes))
    show(place)
    render()
  }
  function leave() {
    root.hidden = true
    main.classList.remove('crossing')
    door.ariaCurrent = 'false'
  }
  door.onclick = enter
  addEventListener('resize', paint)
  for (const img of [grass, sand, edge, oak]) img.onload = paint
  addEventListener('load', paint)

  const news = (b) =>
    b.matches('.news, .ongoing, .alert') || !!b.dataset.state || !!b.querySelector('.dot:not([hidden]):not(.calm)')
  const badge = door.querySelector('.dot')
  function tick() {
    const waiting = junctions.map(({ spots }) => Object.values(spots).filter(([b]) => news(b)).length)
    const all = waiting[0] + waiting[1]
    badge.hidden = !all
    if (badge.textContent !== String(all)) badge.textContent = all
    door.ariaLabel = all ? '갈림길 · 새 소식 ' + all + '곳' : '갈림길'
    const far = waiting[place ^ 1]
    turn.lastChild.hidden = !far
    turn.lastChild.textContent = far
  }
  tick()
  return { tick, enter, leave, show, go, open: () => !root.hidden, place: () => place }
})()
