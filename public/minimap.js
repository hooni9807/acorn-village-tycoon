// 미니맵. 마을과 농장, 갈림길의 장소를 한 장의 섬 지도에 모으고 누르면 바로 데려간다.
window.Minimap = (() => {
  const panel = $('#minimap')
  // 장소 위치(%)는 [세로 화면, 가로 화면] 순서다. 이름은 지도에 들어가게 줄여 쓴다.
  const spots = {
    town: ['마을', [22, 93], [38, 88]],
    farm: ['농장', [78, 93], [62, 88]],
    cafe: ['카페', [50, 93], [50, 88]],
    hall: ['회관', [13, 80.5], [32, 66]],
    staff: ['직원', [37.5, 80.5], [44, 66]],
    album: ['장식 공방', [62.5, 80.5], [56, 66]],
    friends: ['우체통', [87, 80.5], [68, 66]],
    port: ['항구', [13, 61.5], [32, 19]],
    trail: ['탐험 숲길', [37.5, 61.5], [44, 19]],
    tales: ['세계수', [62.5, 61.5], [56, 19]],
    rest: ['창고', [87, 61.5], [68, 19]],
    world: ['여행 마차', [50, 47.5], [50, 39]],
    sled: ['눈썰매', [13, 11.5], [7.5, 21]],
    spa: ['온천', [37, 11.5], [19.5, 21]],
    dungeon: ['던전', [63, 11.5], [80.5, 21]],
    mine: ['광산', [87, 11.5], [92.5, 21]],
    market: ['야시장', [13, 33], [7.5, 71]],
    fortune: ['별점', [37, 33], [19.5, 71]],
    raid: ['보스 토벌', [63, 33], [80.5, 71]],
    smith: ['대장간', [87, 33], [92.5, 71]],
    lair: ['보스 원정', [82, 47.5], [86.5, 89]],
  }
  // 땅: [갈림길 번호, 이름표 위치, 땅의 가운데와 반지름, 땅 색 둘]
  const lands = {
    snow: [5, [[25, 3], [13.5, 5]], [[24, 11, 27, 11.5], [12, 25, 16, 29]], '#f3f9ff', '#bcd4ec'],
    crystal: [3, [[75, 3], [86.5, 5]], [[76, 11, 27, 11.5], [88, 25, 16, 29]], '#b9bff0', '#7f87cf'],
    moon: [4, [[25, 24.5], [13.5, 53.5]], [[24, 33, 27, 10.5], [12, 74, 16, 26]], '#a08bd6', '#6a56a6'],
    ember: [6, [[75, 24.5], [86.5, 53.5]], [[76, 38, 27, 15.5], [88, 76, 16, 28]], '#eda274', '#b65b45'],
    wood: [0, [[17, 53], [50, 4.5]], [[50, 59, 52, 13], [50, 23, 26, 25]], '#8ccb4e', '#5a9c35'],
    alley: [1, [[50, 72], [50, 53.5]], [[50, 85, 52, 16], [50, 77, 27, 27]], '#cdeb8f', '#96c65a'],
  }
  // 점선 길로 잇는 순서
  const trails = [
    ['town', 'cafe', 'farm'],
    ['cafe', '@alley', 'staff', 'hall'],
    ['@alley', 'album', 'friends'],
    ['@alley', '@wood', 'world'],
    ['port', 'trail', '@wood', 'tales', 'rest'],
    ['world', 'fortune', 'market'],
    ['world', 'raid', 'smith', 'lair'],
    ['fortune', 'spa', 'sled'],
    ['raid', 'dungeon', 'mine'],
  ]
  // 갈림길 가운데의 길목
  const joints = { '@alley': [[50, 76], [50, 74]], '@wood': [[50, 60], [50, 30]] }
  const picture = (src) => Object.assign(new Image(), { src, onload: () => panel.open && paint() })
  const grass = picture('art/roads/grass.webp'),
    oak = picture('art/roads/oak.webp')
  const pics = Object.fromEntries(
    ['pine', 'rock', 'mush', 'boulder'].map((k) => [k, picture('data:image/svg+xml,' + encodeURIComponent(Realm.pics[k].replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" ')))]),
  )
  const dice = (seed) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
  const el = (parent, tag, cls = '', text) => {
    const e = document.createElement(tag)
    e.className = cls
    if (text != null) e.textContent = text
    parent.append(e)
    return e
  }
  // 갈림길의 장소를 이름으로 찾는다.
  const find = (key) => {
    const area = Roads.junctions.findIndex(({ spots }, i) => i !== 2 && spots[key])
    return area < 0 ? null : { area, b: Roads.junctions[area].spots[key][0], name: Roads.junctions[area].spots[key][1] }
  }
  const here = () => (Roads.open() ? (Roads.place() === 2 ? 'world' : '@' + Roads.names[Roads.place()]) : view ? 'town' : 'farm')
  let board, ground, me, line, side, moving

  const at = (key) => (spots[key] ? spots[key][1 + side] : joints[key][side])

  // ── 땅 그리기 ─────────────────────────────
  function paint() {
    if (!board) return
    const w = board.clientWidth,
      h = board.clientHeight,
      scale = Math.min(2, devicePixelRatio || 1)
    if (!w) return
    side = Number(w / h > 1.15)
    board.classList.toggle('mm-wide', !!side)
    ground.width = w * scale
    ground.height = h * scale
    const ctx = ground.getContext('2d')
    ctx.scale(scale, scale)
    const X = (n) => (n * w) / 100,
      Y = (n) => (n * h) / 100
    const sea = ctx.createLinearGradient(0, 0, 0, h)
    sea.addColorStop(0, '#62cfdb')
    sea.addColorStop(1, '#2f93b8')
    ctx.fillStyle = sea
    ctx.fillRect(0, 0, w, h)
    const roll = dice(23)
    ctx.lineCap = ctx.lineJoin = 'round'
    // 둥글게 일렁이는 테두리. 같은 땅은 늘 같은 모양이다.
    const blob = (cx, cy, rx, ry, seed, wave = 0.05, square = 3.4) => {
      const next = dice(seed),
        n = 160,
        a = next() * 6,
        b = next() * 6
      const path = new Path2D()
      for (let i = 0; i <= n; i++) {
        const t = (i / n) * Math.PI * 2,
          c = Math.cos(t),
          s = Math.sin(t)
        const r = (Math.abs(c) ** square + Math.abs(s) ** square) ** (-1 / square) * (1 + wave * (Math.sin(t * 5 + a) * 0.6 + Math.sin(t * 9 + b) * 0.4))
        path[i ? 'lineTo' : 'moveTo'](X(cx) + X(rx) * c * r, Y(cy) + Y(ry) * s * r)
      }
      path.closePath()
      return path
    }
    const island = blob(50, 50, 48.5, 49, 7, 0.022, 7)
    ctx.save()
    ctx.shadowColor = '#17627f'
    ctx.shadowOffsetY = 7 * scale
    ctx.strokeStyle = '#9be8ea'
    ctx.lineWidth = 15
    ctx.stroke(island)
    ctx.restore()
    ctx.strokeStyle = '#f7d98d'
    ctx.lineWidth = 9
    ctx.stroke(island)
    ctx.save()
    ctx.clip(island)
    ctx.fillStyle = '#9ed65a'
    ctx.fillRect(0, 0, w, h)
    for (const key of ['wood', 'alley', 'moon', 'ember', 'snow', 'crystal']) {
      const [, , shape, light, dark] = lands[key]
      const [cx, cy, rx, ry] = shape[side]
      const land = blob(cx, cy, rx, ry, 11 + key.length * 5 + key.charCodeAt(0), 0.03, 4.5)
      ctx.save()
      ctx.shadowColor = '#24361f66'
      ctx.shadowOffsetY = 5 * scale
      ctx.shadowBlur = 6
      const tone = ctx.createLinearGradient(0, Y(cy - ry), 0, Y(cy + ry))
      tone.addColorStop(0, light)
      tone.addColorStop(1, dark)
      ctx.fillStyle = tone
      ctx.fill(land)
      ctx.restore()
      ctx.save()
      ctx.clip(land)
      if ((key === 'wood' || key === 'alley') && grass.naturalWidth) {
        ctx.globalAlpha = key === 'wood' ? 0.35 : 0.5
        ctx.fillStyle = ctx.createPattern(grass, 'repeat')
        ctx.fillRect(0, 0, w, h)
        ctx.globalAlpha = 1
      }
      // 땅마다 다른 결을 흩뿌린다.
      for (let i = 0; i < 46; i++) {
        const x = X(cx - rx + roll() * rx * 2),
          y = Y(cy - ry + roll() * ry * 2)
        ctx.strokeStyle = i % 2 ? '#ffffff55' : dark
        ctx.lineWidth = 2.5
        ctx.beginPath()
        if (key === 'wood' || key === 'alley') ctx.moveTo(x, y), ctx.lineTo(x + 2, y - 5)
        else if (key === 'snow') ctx.moveTo(x - 7, y), ctx.quadraticCurveTo(x, y - 6, x + 7, y)
        else if (key === 'crystal') ctx.moveTo(x - 4, y), ctx.lineTo(x, y - 5), ctx.lineTo(x + 4, y)
        else if (key === 'moon') ctx.arc(x, y, 1.2, 0, 7)
        else ctx.moveTo(x - 6, y), ctx.lineTo(x, y + 3), ctx.lineTo(x + 6, y - 1)
        ctx.stroke()
      }
      ctx.restore()
      ctx.strokeStyle = '#4a2e2077'
      ctx.lineWidth = 2.5
      ctx.stroke(land)
    }
    // 항구 앞바다
    const [px, py] = at('port')
    const bay = side ? blob(px - 2.5, py + 1, 6.5, 13, 5, 0.04, 2.4) : blob(3, py + 0.5, 19, 5.6, 5, 0.04, 2.4)
    ctx.strokeStyle = '#f7d98d'
    ctx.lineWidth = 8
    ctx.stroke(bay)
    ctx.fillStyle = '#4bb6cf'
    ctx.fill(bay)
    ctx.restore()

    // 길
    const roads = trails.map((list) => list.map((k) => at(k)).map(([x, y]) => [X(x), Y(y)]))
    for (const [width, color, dash] of [[15, '#4a2e2066', []], [11, '#f3c877', []], [2.5, '#fff6d8', [2, 9]]]) {
      ctx.strokeStyle = color
      ctx.lineWidth = width
      ctx.setLineDash(dash)
      for (const [i, points] of roads.entries()) {
        ctx.beginPath()
        ctx.moveTo(...points[0])
        for (let j = 1; j < points.length; j++) {
          const [a, b] = [points[j - 1], points[j]]
          const bend = (i + j) % 2 ? 12 : -12
          const flat = Math.abs(a[1] - b[1]) < 5
          ctx.quadraticCurveTo((a[0] + b[0]) / 2 + (flat ? 0 : bend), (a[1] + b[1]) / 2 + (flat ? bend : 0), ...b)
        }
        ctx.stroke()
      }
    }
    ctx.setLineDash([])

    // 나무와 바위는 장소와 이름표, 길을 피해 놓는다.
    const kinds = { snow: [pics.pine, pics.pine, pics.boulder], crystal: [pics.rock], moon: [pics.mush], ember: [pics.boulder, pics.rock], wood: [oak], alley: [oak] }
    const size = Math.max(17, Math.min(w, h) * 0.062)
    const props = []
    const busy = [
      ...Object.keys(spots).map((k) => [...at(k), 0.075 * (side ? 1 : 1.25) * w, 46]),
      ...Object.values(lands).map(([, tag]) => [...tag[side], 70, 22]),
    ].map(([x, y, rx, ry]) => [X(x), Y(y), rx, ry])
    for (let i = 0; i < 900 && props.length < 46; i++) {
      const x = X(3 + roll() * 94),
        y = Y(3 + roll() * 94)
      if (busy.some(([a, b, rx, ry]) => Math.abs(x - a) < rx + size * 0.3 && y > b - ry && y - size < b + ry * 0.8)) continue
      if (roads.some((points) => points.slice(1).some(([bx, by], j) => {
        const [ax, ay] = points[j],
          t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2 || 1)))
        return Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay)) < size * 0.75
      }))) continue
      if (props.some((p) => Math.hypot(p.x - x, p.y - y) < size * 0.75)) continue
      const land = Object.keys(kinds).find((k) => {
        const [cx, cy, rx, ry] = lands[k][2][side]
        return Math.abs(x - X(cx)) < X(rx) * 0.9 && Math.abs(y - Y(cy)) < Y(ry) * 0.94
      })
      if (!land) continue
      props.push({ x, y, img: kinds[land][Math.floor(roll() * kinds[land].length)] })
    }
    props.sort((a, b) => a.y - b.y)
    for (const { x, y, img } of props) {
      ctx.fillStyle = '#24361f44'
      ctx.beginPath()
      ctx.ellipse(x, y - 1, size * 0.4, size * 0.12, 0, 0, 7)
      ctx.fill()
      if (img.naturalWidth) ctx.drawImage(img, x - size / 2, y - (size * img.naturalHeight) / img.naturalWidth, size, (size * img.naturalHeight) / img.naturalWidth)
    }
    // 자리 잡기
    board.querySelectorAll('[data-spot]').forEach((b) => put(b, at(b.dataset.spot)))
    board.querySelectorAll('[data-land]').forEach((b) => put(b, lands[b.dataset.land][1][side]))
    if (!moving) stand(here())
  }
  const put = (e, [x, y]) => {
    e.style.left = x + '%'
    e.style.top = y + '%'
  }
  // 내 캐릭터는 장소 그림의 왼쪽 어깨에, 갈림길에서는 이름표 옆에 선다.
  function stand(key) {
    const land = key[0] === '@' && lands[key.slice(1)]
    put(me, land ? land[1][side] : at(key))
    me.classList.toggle('mm-on-land', !!land)
  }

  // ── 이동 ─────────────────────────────────
  async function travel(key, area) {
    if (moving) return
    const place = !area && find(key)
    // 잠긴 곳은 지도를 연 채로 여는 조건을 알려 준다.
    if (place && Way.shut(place.b)) return place.b.click()
    if (area && Way.locked(key)) return document.querySelector(`#roads [data-road="${key}"]`).click()
    moving = true
    if (!Paint.still.matches) {
      board.classList.add('mm-moving')
      stand(area ? '@' + key : key)
      await new Promise((done) => setTimeout(done, 520))
    }
    moving = false
    // 가는 사이 창을 닫았다면 따라가지 않는다.
    if (!panel.open) return
    panel.close()
    beep()
    if (area) Roads.jump(lands[key][0])
    else if (place) Roads.jump(place.area, key)
    else moveTo(key === 'town')
  }

  // ── 화면 ─────────────────────────────────
  const plain = '가고 싶은 곳을 누르면 바로 이동해요'
  function describe(b) {
    line.textContent = b?.dataset.about || plain
  }
  function build() {
    panel.replaceChildren()
    const head = el(panel, 'div', 'mm-head')
    head.append(Roads.copy($('#to-map canvas')))
    const words = el(head, 'div')
    const title = el(words, 'h2', '', '미니맵')
    title.id = 'minimap-label'
    const now = here()
    const spot = now[0] !== '@' && now !== 'world'
    el(words, 'small', '', '지금 ' + (spot ? '도토리 ' + spots[now][0] : Roads.junctions[Roads.place()].name))
    const list = el(head, 'button', 'mm-list', '목록')
    list.ariaLabel = '하는 일을 목록으로 보기'
    list.onclick = () => {
      panel.close()
      Roads.atlas()
    }
    const close = el(head, 'button', 'grove-close', '닫기')
    close.onclick = () => panel.close()
    const scroll = el(panel, 'div', 'mm-scroll')
    board = el(scroll, 'div', 'mm-board')
    ground = el(board, 'canvas')
    ground.setAttribute('aria-hidden', 'true')
    for (const [key, [area]] of Object.entries(lands)) {
      const b = el(board, 'button', 'mm-land mm-' + key, Roads.junctions[area].name)
      b.dataset.land = key
      const shut = Way.locked(key)
      b.classList.toggle('mm-shut', shut)
      b.dataset.about = Roads.junctions[area].name + (shut ? ' · 아직 잠겨 있어요' : ' · 이 갈림길로 가요')
      if (now === '@' + key) b.ariaCurrent = 'location'
      b.onclick = () => travel(key, true)
    }
    const art = { town: () => Paint.shop(1), farm: () => { const cv = document.createElement('canvas'); Paint.tree(cv, 4); return cv } }
    for (const [key, [short]] of Object.entries(spots)) {
      const place = find(key)
      const b = el(board, 'button', 'mm-spot' + (place ? '' : ' mm-home'))
      b.dataset.spot = key
      const pic = el(b, 'span', 'mm-pic')
      pic.append(place ? Roads.copy(place.b.querySelector('.spot-art, .tales-art')) : art[key]())
      el(b, 'span', 'mm-name', short)
      const shut = place && Way.shut(place.b)
      const fresh = place && !shut && (key === 'world' ? !place.b.querySelector('.dot').hidden : Roads.news(place.b))
      b.classList.toggle('mm-shut', !!shut)
      if (shut) pic.append(place.b.querySelector('.way-lock').cloneNode(true))
      if (fresh) el(b, 'i', 'mm-news', '!')
      if (now === key) b.ariaCurrent = 'location'
      const full = place ? place.name : '도토리 ' + short
      b.dataset.about = full + ' · ' + (shut ? place.b.ariaDescription : place ? Roads.jobs[key] : key === 'town' ? '건물을 짓고 손님을 맞아요' : '나무를 심고 도토리를 거둬요')
      b.ariaLabel = b.dataset.about + (fresh ? ' · 새 소식' : '')
      b.onclick = () => travel(key)
    }
    me = el(board, 'span', 'mm-me')
    me.setAttribute('aria-hidden', 'true')
    me.append(Actors.sprite())
    el(me, 'small', '', '나')
    const foot = el(panel, 'div', 'mm-foot')
    line = el(foot, 'b', '', plain)
    const marks = el(foot, 'span', 'mm-marks')
    el(el(marks, 'span'), 'i', 'mm-news', '!').after('새 소식')
    const lock = el(marks, 'span')
    const pad = $('.way-lock')
    if (pad) lock.append(pad.cloneNode(true), '잠김')
    for (const [on, off] of [['pointerover', 'pointerout'], ['focusin', 'focusout']]) {
      board.addEventListener(on, (e) => describe(e.target.closest('button')))
      board.addEventListener(off, () => describe())
    }
  }
  function show() {
    moving = false
    build()
    if (!panel.open) panel.showModal()
    paint()
    // 작은 화면에서는 지금 있는 곳이 보이도록 맞춘다.
    const scroll = panel.querySelector('.mm-scroll')
    scroll.scrollTop = me.offsetTop - scroll.clientHeight / 2
    board.querySelector('[aria-current]')?.focus({ preventScroll: true })
  }
  panel.addEventListener('close', () => {
    if (panel.open) return
    board = null
    panel.replaceChildren()
  })
  panel.addEventListener('click', (e) => {
    if (e.target !== panel) return
    const { left, top, right, bottom } = panel.getBoundingClientRect()
    if (e.clientX < left || e.clientX > right || e.clientY < top || e.clientY > bottom) panel.close()
  })
  addEventListener('resize', () => panel.open && paint())
  addEventListener('way', () => panel.open && show())
  return { show, spots: Object.keys(spots), travel }
})()
