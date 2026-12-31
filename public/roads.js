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
  const still = (src) => Object.assign(new Image(), { src, alt: '' })
  const beast = (id) => {
    const e = make('span', 'monster')
    e.style.backgroundPosition = (id % 3) * 50 + '% ' + Math.floor(id / 3) * 100 + '%'
    return e
  }
  // 먼 마을로 떠나는 버튼과 엽서 모양 그림
  // 장소마다 무엇을 하는 곳인지 길 안내에 적는다.
  const jobs = {
    tales: '매일 출석 도장을 찍고 특별 손님을 모아요',
    port: '배를 보내 재료를 얻고 동물 친구와 놀아요',
    world: '던전과 보스가 있는 먼 마을로 떠나요',
    trail: '낚시, 채굴, 텃밭과 요리를 해요',
    rest: '쉬는 동안 쌓인 도토리를 받아요',
    hall: '건물과 매력을 살피고 농장 일지를 봐요',
    staff: '수확과 제빵을 맡을 직원을 고용해요',
    album: '재료를 모아 화단과 가로등을 세워요',
    friends: '친구를 등록하고 농장에 놀러 가요',
    cafe: '도토리를 볶아 차와 라떼를 만들어요',
    snow: '눈썰매를 타고 온천에서 쉬어요',
    crystal: '던전을 내려가고 수정을 캐요',
    moon: '야시장에서 사고 별점을 봐요',
    ember: '보스와 싸우고 장비를 만들어요',
    dungeon: '층마다 갈림길을 골라 깊이 내려가요',
    mine: '수정 10개를 캐고 골드를 받아요',
    market: '매일 바뀌는 물건을 골드로 사요',
    fortune: '오늘의 카드를 뽑아 효과를 받아요',
    sled: '장애물을 피해 언덕을 내려와요',
    spa: '몸을 녹이고 힘을 얻어요',
    raid: '다섯 보스를 차례로 물리쳐요',
    lair: '친구와 힘을 모아 턴제로 싸워요',
    smith: '무기와 갑옷을 만들고 강화해요',
  }
  const gate = (id, to) => {
    const b = make('button')
    b.id = id
    b.onclick = () => show(to)
    return b
  }
  const postcard = (bg, landmark) => {
    const card = make('span', 'postcard')
    const view = make('i')
    view.style.backgroundImage = `url(art/roads/${bg}.webp)`
    card.append(view, landmark)
    return card
  }
  const junctions = [
    {
      name: '숲 갈림길',
      center: [[50, 52], [50, 56]],
      spots: {
        tales: [$('#to-tales'), '세계수', null, [50, 16], [50, 19], $('#to-tales').lastChild],
        port: [$('#port-launch'), '별빛 항구', Paint.portIcon(4), [18, 36], [19, 27], '항해와 놀이'],
        world: [gate('to-world', 2), '여행 마차', Paint.prop(4), [82, 36], [81, 27], '먼 마을 4곳'],
        trail: [$('#to-forest'), '탐험 숲길', Paint.portIcon(2), [20, 70], [21, 76], '낚시와 텃밭'],
        rest: [$('#to-rest'), '도토리 창고', $('#to-rest svg').cloneNode(true), [80, 70], [79, 76], '쉬는 동안 수확'],
      },
    },
    {
      name: '마을 골목',
      center: [[50, 52], [50, 56]],
      spots: {
        hall: [$('#to-hall'), '마을 회관', Paint.shop(5), [18, 36], [19, 27], $('#to-hall').lastChild],
        staff: [$('#to-staff'), '직원 사무소', pair(Paint.friend(2), Paint.friend(3)), [82, 36], [81, 27], $('#to-staff').lastChild],
        album: [$('#to-album'), '마을 장식 공방', Paint.shop(0), [20, 70], [21, 76], '화단과 가로등'],
        friends: [$('#to-friends'), '친구 우체통', pair(Paint.friend(0), Paint.item(11), Paint.friend(1)), [80, 70], [79, 76], '농장 놀러 가기'],
        cafe: [$('#to-cafe'), '도토리 카페', Paint.shop(3), [50, 16], [50, 19], $('#to-cafe').firstChild],
      },
    },
    {
      name: '여행 지도',
      center: [[50, 44], [50, 52]],
      spots: {
        snow: [gate('go-snow', 5), '눈꽃 마을', postcard('snow', Paint.portIcon(5, true)), [23, 18], [21, 24], '썰매와 온천'],
        crystal: [gate('go-crystal', 3), '수정골', postcard('cave', Realm.pic('gate')), [77, 18], [79, 24], '던전과 광산'],
        moon: [gate('go-moon', 4), '달빛 마을', postcard('tales', Paint.portIcon(3)), [23, 67], [21, 78], '야시장과 별점'],
        ember: [gate('go-ember', 6), '용바위 마을', postcard('raid', beast(4)), [77, 67], [79, 78], '토벌과 대장간'],
      },
    },
    {
      name: '수정골',
      other: '여행 지도로',
      scene: 'cave',
      locals: [{ icon: 7, wear: '421' }, { icon: 5, wear: '110' }],
      center: [[50, 88], [50, 84]],
      spots: {
        dungeon: [$('#to-dungeon'), '수정 동굴 던전', Realm.pic('gate'), [29, 48], [27, 48], $('#to-dungeon').lastChild],
        mine: [$('#to-mine'), '반짝 광산', still('art/vein.svg'), [74, 62], [73, 54], '혼자 캐는 수정'],
      },
    },
    {
      name: '달빛 마을',
      other: '여행 지도로',
      scene: 'tales',
      locals: [{ icon: 6, wear: '432' }, { icon: 1, wear: '401' }],
      center: [[50, 88], [50, 84]],
      spots: {
        market: [$('#to-market'), '달빛 야시장', Paint.portIcon(5), [29, 48], [27, 48], '매일 새 물건'],
        fortune: [$('#to-fortune'), '별점 천막', pair(Paint.portIcon(4, true), Realm.pic('ball')), [74, 62], [73, 54], $('#to-fortune').lastChild],
      },
    },
    {
      name: '눈꽃 마을',
      other: '여행 지도로',
      scene: 'snow',
      locals: [{ icon: 9, wear: '130' }, { icon: 4, wear: '310' }],
      center: [[50, 88], [50, 84]],
      spots: {
        sled: [$('#to-sled'), '눈썰매 언덕', pair(Realm.pic('pine'), Realm.pic('sled')), [29, 48], [27, 48], $('#to-sled').lastChild],
        spa: [$('#to-spa'), '노천 온천', Realm.pic('spa'), [74, 62], [73, 54], $('#to-spa').lastChild],
      },
    },
    {
      name: '용바위 마을',
      other: '여행 지도로',
      scene: 'raid',
      locals: [{ icon: 2, wear: '103' }, { icon: 3, wear: '113' }],
      center: [[50, 88], [50, 84]],
      spots: {
        raid: [$('.raid-launch'), '보스 토벌', beast(4), [29, 48], [27, 48], '수호단 본부'],
        lair: [$('#to-lair'), '보스 원정', BossArt.sprite(1), [50, 24], [50, 24], '친구와 턴제 전투'],
        smith: [$('#to-smith'), '대장간', Raid.badge(9), [74, 62], [73, 54], '장비 강화'],
      },
    },
  ]
  // 이동 장면에 쓰는 이름
  const names = ['wood', 'alley', 'world', 'crystal', 'moon', 'snow', 'ember']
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
      if (key === 'world') b.append(make('i', 'dot', '!'))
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
  const dress = () => hero.replaceChildren(Actors.sprite(), make('small', 'road-me', '나'))
  dress()
  addEventListener('outfit', dress)
  // 어느 지도에서나 같은 자리에 있는 길 표지. 지금 있는 곳을 밝히고 한 번에 옮겨 간다.
  const tabs = make('div', 'road-tabs')
  tabs.setAttribute('role', 'navigation')
  tabs.ariaLabel = '갈림길 지도 고르기'
  const tabList = [
    ['숲 갈림길', '숲길', oakTab()],
    ['마을 골목', '골목', Paint.shop(5)],
    ['여행 지도', '여행', Paint.prop(4)],
  ].map(([full, short, art], i) => {
    const b = make('button', 'road-tab')
    const word = make('span', 'tab-word')
    word.append(make('span', 'tab-long', full), make('span', 'tab-short', short))
    b.append(art, word, make('i', 'dot'))
    b.lastChild.hidden = true
    b.dataset.road = names[i]
    b.onclick = () => show(i)
    tabs.append(b)
    return b
  })
  const helper = make('button', 'road-help')
  const helpWord = make('span', 'tab-word')
  helpWord.append(make('span', 'tab-long', '길 안내'), make('span', 'tab-short', '안내'))
  helper.append(Paint.item(10), helpWord)
  helper.ariaLabel = '길 안내 · 어디에 무엇이 있는지 보기'
  helper.onclick = () => atlasOpen()
  tabs.append(helper)
  function oakTab() {
    const img = picture('oak')
    img.alt = ''
    return img
  }
  const plaque = make('p', 'road-here')
  // 먼 마을에서 만나는 주민
  const folk = [0, 1].map((i) => make('span', 'local l' + i))
  hero.append(make('small', 'road-me', '나'))
  field.append(...folk, hero, tabs, plaque)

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
    // 움직이는 중에도 제자리를 알 수 있도록 화면 좌표 대신 배치 값을 쓴다.
    return [field.offsetLeft + (field.offsetWidth * x) / 100, field.offsetTop + (field.offsetHeight * y) / 100]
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
    const put = () => {
      const [hx, hy] = junctions[place].center[side]
      hero.style.left = hx + '%'
      hero.style.top = hy + '%'
      for (const s of Object.values(junctions[place].spots)) {
        s[0].style.left = s[3 + side][0] + '%'
        s[0].style.top = s[3 + side][1] + '%'
      }
    }
    if (junctions[place].scene) {
      vista(ctx, w, h, side)
      return put()
    }
    if (place === 2) {
      atlas(ctx, w, h, side, fill)
      return put()
    }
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
    put()
  }
  // 먼 마을: 그 마을의 풍경을 화면 가득 깔고, 건물이 떠 보이지 않게 그늘을 놓는다.
  const vistas = {}
  function vista(ctx, w, h, side) {
    const { scene, spots } = junctions[place]
    const img = (vistas[scene] ??= Object.assign(picture(scene), { onload: () => paint() }))
    ctx.fillStyle = { cave: '#1d3372', tales: '#3a2a66', snow: '#dcecfb', raid: '#5b2436' }[scene]
    ctx.fillRect(0, 0, w, h)
    if (!img.naturalWidth) return
    // 땅이 화면의 절반쯤을 차지하도록 크게 그려 건물이 땅 위에 서게 한다.
    const land = { cave: 0.3, tales: 0.36, snow: 0.37, raid: 0.36 }[scene]
    const zoom = Math.max(w / img.naturalWidth, h / img.naturalHeight, (h * (side ? 0.5 : 0.52)) / land / img.naturalHeight)
    const [iw, ih] = [img.naturalWidth * zoom, img.naturalHeight * zoom]
    ctx.drawImage(img, (w - iw) / 2, h - ih, iw, ih)
    const dusk = ctx.createLinearGradient(0, 0, 0, h)
    dusk.addColorStop(0, '#10122a5c')
    dusk.addColorStop(0.3, '#10122a00')
    dusk.addColorStop(0.8, '#10122a00')
    dusk.addColorStop(1, '#10122a66')
    ctx.fillStyle = dusk
    ctx.fillRect(0, 0, w, h)
    for (const s of Object.values(spots)) {
      const [x, y] = at(s[3 + side])
      const size = s[0].offsetWidth
      ctx.fillStyle = '#10122a50'
      ctx.beginPath()
      ctx.ellipse(x, y + size * 0.14, size * 0.6, size * 0.15, 0, 0, 7)
      ctx.fill()
    }
  }
  // 여행 지도: 바다 위의 섬 하나에 네 마을의 땅을 나눠 칠한다.
  const deco = Object.fromEntries(['pine', 'rock', 'mush', 'boulder'].map((k) => [k, still('data:image/svg+xml,' + encodeURIComponent(Realm.pics[k].replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" ')))]))
  function atlas(ctx, w, h, side, fill) {
    const { spots, center } = junctions[2]
    const sea = ctx.createLinearGradient(0, 0, 0, h)
    sea.addColorStop(0, '#5cc9d6')
    sea.addColorStop(1, '#2f93b8')
    ctx.fillStyle = sea
    ctx.fillRect(0, 0, w, h)
    const roll = dice(41)
    ctx.lineCap = 'round'
    ctx.lineWidth = 3
    for (let i = 0; i < 70; i++) {
      const x = roll() * w,
        y = roll() * h
      ctx.strokeStyle = i % 2 ? '#a5eaf0' : '#267fa6'
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.quadraticCurveTo(x + 6, y - 6, x + 12, y)
      ctx.quadraticCurveTo(x + 18, y + 6, x + 24, y)
      ctx.stroke()
    }
    // 울퉁불퉁한 해안선
    const box = { width: field.offsetWidth, height: field.offsetHeight }
    const cx = w / 2,
      cy = field.offsetTop + box.height * 0.5,
      rx = side ? Math.min(w * 0.46, box.width * 0.52) : w * 0.56,
      ry = box.height * (side ? 0.62 : 0.56)
    const coast = new Path2D()
    const n = 44
    const pts = Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2
      const r = 1 + Math.sin(a * 3 + 1) * 0.03 + Math.sin(a * 7) * 0.025 + (roll() - 0.5) * 0.05
      // 네모에 가까운 타원이라 네 귀퉁이의 마을이 모두 땅 위에 놓인다.
      const c = Math.cos(a),
        s = Math.sin(a)
      const f = Math.pow(Math.pow(Math.abs(c), 5) + Math.pow(Math.abs(s), 5), -1 / 5)
      return [cx + c * f * rx * r, cy + s * f * ry * r]
    })
    pts.forEach((p, i) => {
      const q = pts[(i + 1) % n],
        mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]
      if (i) coast.quadraticCurveTo(...p, ...mid)
      else coast.moveTo(...mid)
    })
    coast.quadraticCurveTo(...pts[0], (pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2)
    ctx.lineJoin = 'round'
    for (const [size, color] of [[44, '#7fdbe2'], [28, '#c9f6f4'], [20, '#4a2e20'], [14, '#ffe2a0']]) {
      ctx.lineWidth = size
      ctx.strokeStyle = color
      ctx.stroke(coast)
    }
    ctx.save()
    ctx.clip(coast)
    ctx.fillStyle = fill(grass, '#a3d93b')
    ctx.fillRect(0, 0, w, h)
    const lands = { snow: ['#f3faff', 0.9], crystal: ['#6f8fd6', 0.82], moon: ['#7a55b4', 0.8], ember: ['#8d3f3a', 0.86] }
    for (const [key, [color, alpha]] of Object.entries(lands)) {
      const [x, y] = at(spots[key][3 + side])
      const asleep = window.Way?.locked(key)
      const tone = document.createElement('canvas')
      tone.width = w
      tone.height = h
      const pen = tone.getContext('2d')
      pen.shadowColor = asleep ? '#8f93a3' : color
      pen.shadowBlur = 34
      pen.shadowOffsetX = w * 3
      const toX = x < cx ? -1 : 1,
        toY = y < cy ? -1 : 1
      pen.beginPath()
      pen.ellipse(x - w * 3 + toX * rx * 0.14, y + toY * ry * 0.1, rx * 0.6, ry * 0.5, 0, 0, 7)
      pen.fill()
      ctx.globalAlpha = alpha
      ctx.drawImage(tone, 0, 0, w, h)
      ctx.globalAlpha = 1
    }
    const hub = at(center[side])
    const roads = [...Object.values(spots).map((s) => at(s[3 + side])), at([50, 100])]
    const wide = Math.max(20, Math.min(w, h) * 0.055)
    for (const [grow, color] of [[8, '#4a2e2088'], [3, '#d08a35'], [0, fill(sand, '#f7c15c')]]) {
      ctx.strokeStyle = ctx.fillStyle = color
      ctx.lineWidth = wide + grow
      for (const [i, [x, y]] of roads.entries()) {
        ctx.beginPath()
        ctx.moveTo(...hub)
        ctx.quadraticCurveTo(hub[0] + (x - hub[0]) * 0.7, hub[1] + (y - hub[1]) * 0.25 + (i % 2 ? 10 : -10), x, y)
        ctx.stroke()
      }
      ctx.beginPath()
      ctx.ellipse(...hub, wide * 1.7 + grow, wide * 1.2 + grow, 0, 0, 7)
      ctx.fill()
    }
    // 땅마다 어울리는 장식을 엽서와 길을 피해 놓는다.
    const kinds = { snow: [deco.pine, deco.boulder], crystal: [deco.rock], moon: [deco.mush, oak], ember: [deco.rock, deco.boulder] }
    const props = []
    const near = (x, y) => Object.keys(lands).sort((a, b) => Math.hypot(x - at(spots[a][3 + side])[0], y - at(spots[a][3 + side])[1]) - Math.hypot(x - at(spots[b][3 + side])[0], y - at(spots[b][3 + side])[1]))[0]
    for (let i = 0; i < 260 && props.length < (side ? 26 : 18); i++) {
      const x = cx + (roll() * 2 - 1) * rx * 0.96,
        y = cy + (roll() * 2 - 1) * ry * 0.96,
        size = Math.min(w, h) * (0.055 + roll() * 0.045)
      const tight = Object.values(spots).some((s) => {
        const [a, b] = at(s[3 + side]),
          r = s[0].offsetWidth
        return Math.abs(x - a) < r * 0.62 + size * 0.5 && y > b - r * 0.75 && y - size < b + r * 0.6
      })
      const onRoad = roads.some(([a, b]) => {
        const t = Math.max(0, Math.min(1, ((x - hub[0]) * (a - hub[0]) + (y - hub[1]) * (b - hub[1])) / (Math.hypot(a - hub[0], b - hub[1]) ** 2)))
        return Math.hypot(x - hub[0] - t * (a - hub[0]), y - hub[1] - t * (b - hub[1])) < wide * 1.9 + size * 0.4
      })
      if (tight || onRoad || Math.hypot(x - hub[0], y - hub[1]) < wide * 2.6 + size || props.some((p) => Math.hypot(p.x - x, p.y - y) < size * 1.3)) continue
      const land = near(x, y),
        list = kinds[land]
      props.push({ x, y, size, img: list[Math.floor(roll() * list.length)] })
    }
    props.sort((a, b) => a.y - b.y)
    for (const { x, y, size, img } of props) {
      ctx.fillStyle = '#2a1d3a44'
      ctx.beginPath()
      ctx.ellipse(x, y - size * 0.08, size * 0.42, size * 0.12, 0, 0, 7)
      ctx.fill()
      if (img.naturalWidth) ctx.drawImage(img, x - size / 2, y - (size * img.naturalHeight) / img.naturalWidth, size, (size * img.naturalHeight) / img.naturalWidth)
    }
    ctx.restore()
  }
  function show(next) {
    const from = place
    place = next
    const { locals, scene } = junctions[place]
    root.dataset.place = names[place]
    root.classList.toggle('afar', !!scene)
    folk.forEach((box, i) => {
      box.hidden = !locals
      if (locals) box.replaceChildren(Actors.sprite(locals[i]))
    })
    pads.forEach((pad, i) => (pad.hidden = i !== place))
    const zone = Math.min(place, 2)
    tabList.forEach((b, i) => {
      b.classList.toggle('on', i === zone)
      b.ariaCurrent = i === place ? 'location' : 'false'
      const name = junctions[i].name
      // 먼 마을에서는 여행 표지가 돌아가는 길이 된다.
      const back = i === 2 && place > 2
      b.querySelector('.tab-long').textContent = (back ? '‹ ' : '') + name
      b.querySelector('.tab-short').textContent = back ? '‹ 지도' : ['숲길', '골목', '여행'][i]
      b.ariaLabel = name + (i === place ? ' · 지금 있는 곳' : back ? '로 돌아가기' : '로 가기')
    })
    plaque.hidden = place < 3
    plaque.textContent = '여행 지도 › ' + junctions[place].name
    root.ariaLabel = junctions[place].name
    paint()
    if (!Paint.still.matches) field.animate([{ opacity: 0, transform: `translateX(${place < from ? -60 : 60}px)` }, { opacity: 1, transform: 'none' }], 320)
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
    world: () => [Paint.prop(1), Paint.shop(4)],
    crystal: () => [Realm.pic('gate'), Realm.pic('rock')],
    moon: () => [Paint.portIcon(5), Paint.portIcon(3)],
    snow: () => [Realm.pic('spa'), Realm.pic('pine')],
    ember: () => [beast(4), Realm.pic('boulder')],
  }
  const cloud = '<svg viewBox="0 0 120 56"><path d="M20 50Q2 50 5 36Q8 24 24 27Q28 6 50 9Q68 10 72 24Q92 14 100 30Q118 32 114 44Q112 50 100 50Z" fill="#fffdf6" stroke="#8cc4dc" stroke-width="2.5"/><path d="M22 44H96" stroke="#d5edf5" stroke-width="5" stroke-linecap="round"/></svg>'
  const butterfly = '<svg viewBox="0 0 40 32"><path d="M20 17Q8 -2 3 8Q0 18 18 18Q4 22 9 28Q16 32 20 19Q24 32 31 28Q36 22 22 18Q40 18 37 8Q32 -2 20 17Z" fill="#9adcff" stroke="#3b4f78" stroke-width="2"/><path d="M20 12V25" stroke="#3b4f78" stroke-width="3" stroke-linecap="round"/></svg>'
  const here = () => (root.hidden ? (view ? 'town' : 'farm') : names[place])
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
    land.prepend(make('div', 'trip-road'))
    const far = layer('far', woods([[0, 0.6], [0.24, 0.45], [0.52, 0.62], [0.8, 0.42], [1.02, 0.6], [1.3, 0.5], [1.56, 0.62]]))
    const near = layer('near', woods([[0.45, 1.5], [1.35, 1.7], [2.3, 1.5], [3.2, 1.6]]))
    const party = make('div', 'trip-party ride-' + ride)
    const add = (cls, art) => {
      const box = make('span', cls)
      box.append(art)
      party.append(box)
    }
    if (ride === 'balloon') add('vehicle', Paint.prop(3))
    if (ride === 'coach') {
      add('vehicle', Paint.prop(4))
      add('pet', Paint.portIcon(3, true))
    }
    if (ride === 'sleigh') add('vehicle', Realm.pic('sled'))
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
    if (ride === 'balloon') for (let i = 0; i < 4; i++) world.append(Object.assign(markup(cloud), { className: 'trip-cloud c' + i }))
    if (ride === 'deer') for (let i = 0; i < 3; i++) world.append(Object.assign(markup(butterfly), { className: 'trip-flutter f' + i }))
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
    cafe: { bg: 'friends', name: '도토리 카페', fx: 'heart', rise: true, colors: ['#ffd98c', '#fff4e0', '#ffb3a0'], extras: () => [['tower', Paint.shop(3)], ['partner', cast({ icon: 8, wear: '512' })]] },
    // 지도 사이의 길. 지나치는 풍경과 탈것을 길마다 달리한다.
    town: { bg: 'friends', name: '도토리 마을', fx: 'leaf', colors: ['#ffb3cf', '#ffd98c'], map: 0, ride: 'walk', pass: () => [Paint.prop(2), Paint.prop(0), Paint.shop(2)] },
    farm: { bg: 'friends', name: '도토리 농장', fx: 'leaf', colors: ['#ffc94d', '#8fd65c'], map: 1, ride: 'cart', pass: () => [Paint.prop(5), grown(3), Paint.prop(5)] },
    roads: { bg: 'friends', name: '갈림길', fx: 'dot', colors: ['#ffffff', '#fff6c9'], map: 2, ride: 'balloon', pass: () => [Paint.shop(4), Paint.portIcon(1), grown(4)] },
    wood: { bg: 'trail', name: '숲 갈림길', fx: 'leaf', colors: ['#8fd65c', '#ffc94d', '#f58a3c'], map: 2, ride: 'deer', pass: () => [Paint.prop(1), Paint.portIcon(2), Paint.prop(2)] },
    world: { bg: 'friends', name: '여행 지도', fx: 'leaf', colors: ['#8fd65c', '#ffd98c'], map: 4, ride: 'coach', pass: () => [Paint.prop(1), Paint.shop(3), Paint.prop(0)] },
    crystal: { bg: 'cave', name: '수정골', fx: 'star', rise: true, colors: ['#9ff0ff', '#d6c8ff', '#ffffff'], map: 5, ride: 'run', pass: () => [Realm.pic('rock'), Realm.pic('rock'), Realm.pic('chest')] },
    moon: { bg: 'tales', name: '달빛 마을', fx: 'leaf', colors: ['#d8b5ff', '#ffb3e2', '#ffe27a'], map: 6, ride: 'balloon', pass: () => [Paint.portIcon(3), Paint.prop(2), Realm.pic('mush')] },
    snow: { bg: 'snow', name: '눈꽃 마을', fx: 'dot', colors: ['#ffffff', '#e4f4ff'], map: 7, ride: 'sleigh', pass: () => [Realm.pic('pine'), Realm.pic('boulder'), Realm.pic('pine')] },
    ember: { bg: 'raid', name: '용바위 마을', fx: 'dot', rise: true, colors: ['#ffb13d', '#ff6a2b', '#ffe08a'], map: 8, ride: 'walk', pass: () => [Realm.pic('boulder'), Realm.pic('rock'), Realm.pic('boulder')] },
    dungeon: { bg: 'cave', name: '수정 동굴 던전', fx: 'star', rise: true, colors: ['#9ff0ff', '#d6c8ff'], extras: () => [['bird a', markup(bat)], ['bird b', markup(bat)], ['tower', Realm.pic('gate')]] },
    mine: { bg: 'cave', name: '반짝 광산', fx: 'dot', rise: true, colors: ['#bdf6ff', '#ffe8a0'], extras: () => [['tower', still('art/vein.svg')], ['partner', cast({ icon: 7, wear: '421' })]] },
    market: { bg: 'tales', name: '달빛 야시장', fx: 'star', colors: ['#ffe27a', '#ffb3e2'], extras: () => [['tower', Paint.portIcon(5)], ['partner', cast({ icon: 6, wear: '432' })]] },
    fortune: { bg: 'tales', name: '별점 천막', fx: 'star', rise: true, colors: ['#ffe27a', '#d6c8ff'], extras: () => [['meet owl', Paint.portIcon(4, true)]] },
    sled: { bg: 'snow', name: '눈썰매 언덕', fx: 'dot', colors: ['#ffffff', '#dff1ff'], extras: () => [['tower', Realm.pic('pine')], ['partner', cast({ icon: 9, wear: '130' })]] },
    spa: { bg: 'snow', name: '노천 온천', fx: 'dot', colors: ['#ffffff', '#dff1ff'], extras: () => [['tower', Realm.pic('spa')]] },
    lair: { bg: 'raid', name: '보스 원정', fx: 'dot', rise: true, colors: ['#ffb13d', '#ff6a2b', '#c59bff'], extras: () => [['bird a', markup(bat)], ['bird b', markup(bat)], ['tower', BossArt.sprite(1)]] },
    smith: { bg: 'raid', name: '대장간', fx: 'dot', rise: true, colors: ['#ffb13d', '#ff6a2b', '#ffe08a'], extras: () => [['tower', Raid.badge(9)], ['partner', cast({ icon: 2, wear: '103' })]] },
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
    if (!b) return
    // 다른 지도에 있을 때 아래의 갈림길을 누르면 첫 갈림길로 돌아온다.
    if (b === door && !root.hidden) {
      e.stopPropagation()
      if (place) go('wood', () => show(0))
      return
    }
    if (b.ariaCurrent === 'location') return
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
    show(place > 1 ? 0 : place)
    render()
  }
  function leave() {
    root.hidden = true
    main.classList.remove('crossing')
    door.ariaCurrent = 'false'
  }
  door.onclick = enter
  addEventListener('resize', paint)
  // 새 마을이 열리면 여행 지도의 땅에 색이 돌아온다.
  addEventListener('way', paint)
  for (const img of [grass, sand, edge, oak]) img.onload = paint
  addEventListener('load', paint)

  const news = (b) =>
    b.matches('.news, .ongoing, .alert') || !!b.dataset.state || !!b.querySelector('.dot:not([hidden]):not(.calm)')
  const badge = door.querySelector('.dot')
  function tick() {
    // 먼 마을의 소식은 여행 마차와 지도의 엽서에 모아 보여 준다.
    const count = ({ spots }) => Object.entries(spots).filter(([key, [b]]) => key !== 'world' && !window.Way?.shut(b) && news(b)).length
    const waiting = junctions.map((j, i) => (i === 2 ? 0 : count(j)))
    const afar = waiting.slice(3).reduce((a, b) => a + b, 0)
    const all = waiting[0] + waiting[1] + afar
    $('#to-world .dot').hidden = !afar
    Object.values(junctions[2].spots).forEach(([b]) => b.classList.toggle('news', waiting[names.indexOf(b.dataset.road)] > 0))
    badge.hidden = !all
    if (badge.textContent !== String(all)) badge.textContent = all
    door.ariaLabel = all ? '갈림길 · 새 소식 ' + all + '곳' : '갈림길'
    tabList.forEach((b, i) => {
      const n = i === place ? 0 : [waiting[0], waiting[1], afar][i]
      const dot = b.lastChild
      dot.hidden = !n
      if (dot.textContent !== String(n)) dot.textContent = n
      b.classList.toggle('closed', !!window.Way?.shut(b))
    })
    helper.classList.toggle('hint', !S.guided)
  }
  // ── 길 안내: 어디에 무엇이 있는지 한눈에 보고 바로 떠난다 ──
  const panel = $('#atlas')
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
  function depart(area, key, b) {
    panel.close()
    if (window.Way.shut(b)) return b.click()
    show(area)
    go(key, () => b.click())
  }
  function atlasOpen() {
    if (!S.guided) {
      S.guided = true
      save()
    }
    panel.replaceChildren()
    const head = make('div', 'atlas-head')
    head.append(Paint.prop(1))
    const words = make('div')
    const title = make('h2', '', '어디로 갈까요?')
    title.id = 'atlas-label'
    words.append(title, make('small', '', '하고 싶은 일을 누르면 바로 데려다줘요'))
    const close = make('button', 'grove-close', '닫기')
    close.onclick = () => panel.close()
    head.append(words, close)
    const body = make('div', 'sheet')
    panel.append(head, body)
    junctions.forEach(({ name, spots }, area) => {
      // 여행 지도의 엽서는 아래에 마을마다 따로 적는다.
      if (area === 2) return
      const box = make('section', 'atlas-zone')
      box.dataset.zone = names[area]
      const top = make('h3', '', name)
      if (area > 2) top.prepend(make('small', '', '여행 마차 ›'))
      if (area === place) top.append(make('span', 'atlas-now', '지금 여기'))
      box.append(top)
      for (const [key, [b, label]] of Object.entries(spots)) {
        const shut = window.Way.shut(b)
        const row = make('button', 'atlas-row' + (shut ? ' closed' : ''))
        row.dataset.to = key
        const pic = make('span', 'atlas-pic')
        pic.append(copy(b.querySelector('.spot-art, .tales-art')))
        const text = make('span', 'atlas-text')
        text.append(make('b', '', label), make('small', '', shut ? '잠김 · ' + b.ariaDescription.replace('잠김 · ', '') : jobs[key]))
        row.append(pic, text)
        if (!shut && (key === 'world' ? !b.querySelector('.dot').hidden : news(b))) text.firstChild.append(make('span', 'atlas-news', '새 소식'))
        row.append(make('span', 'atlas-go', shut ? '조건' : '가기'))
        row.onclick = () => depart(area, key, b)
        box.append(row)
      }
      body.append(box)
    })
    panel.showModal()
    panel.scrollTop = 0
  }
  // 미니맵에서 고른 곳으로 장면 없이 바로 간다. key가 없으면 그 갈림길까지만 간다.
  function jump(area, key) {
    const b = key && junctions[area].spots[key][0]
    if (b && window.Way.shut(b)) return b.click()
    document.querySelectorAll('dialog[open]').forEach((d) => d.close())
    if (root.hidden) enter()
    show(area)
    b?.click()
  }
  tick()
  return { tick, junctions, names, jobs, copy, news, jump, atlas: atlasOpen, enter, leave, show, go, open: () => !root.hidden, place: () => place }
})()
