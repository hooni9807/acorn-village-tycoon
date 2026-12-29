// 숲길 픽셀 화첩. 작은 캔버스에서 정수 좌표로 그려 확대한다.
const Art = (() => {
  let pen, rng
  const edge = '#432634',
    cream = '#fff0be'
  const random = (n) => Math.floor(((rng = (rng * 16807) % 2147483647) * n) / 2147483647)
  function r(x, y, w, h, k) {
    pen.fillStyle = k
    pen.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
  }
  function o(x, y, w, h, k) {
    for (let j = -h; j <= h; j++) {
      let d = Math.round(w * Math.sqrt(1 - (j * j) / (h + 0.26) ** 2))
      r(x - d, y + j, d * 2 + 1, 1, k)
    }
  }
  function line(x, y, a, b, k, w = 1) {
    const n = Math.max(Math.abs(x - a), Math.abs(y - b), 1)
    for (let j = 0; j <= n; j++) r(x + ((a - x) * j) / n, y + ((b - y) * j) / n, w, w, k)
  }
  function outlined(x, y, w, h, k) {
    o(x, y, w, h, edge)
    o(x, y, w - 1, h - 1, k)
  }
  function sparkle(x, y) {
    r(x - 2, y, 5, 1, '#fffbd1')
    r(x, y - 3, 1, 7, '#fffbd1')
  }
  function animal(kind = 0, blink = false) {
    let fur = ['#e88036', '#fff3da', '#f09f49', '#c48a62', '#ffed97', '#fefaf4'][kind],
      shade = ['#ab4930', '#e9ad93', '#ce5836', '#9d5842', '#feb843', '#a98689'][kind]
    if (!kind) {
      outlined(13, -14, 10, 13, shade)
      outlined(14, -22, 11, 10, fur)
      o(14, -22, 9, 8, fur)
      o(16, -21, 6, 6, shade)
      o(17, -22, 4, 4, fur)
      o(16, -22, 2, 2, shade)
      r(11, -29, 8, 2, cream)
      r(19, -27, 3, 2, cream)
    }
    for (let a of [-1, 1]) {
      outlined(a * 6, -1, 5, 2, shade)
      if (kind === 4) continue
      let h = kind === 1 ? 11 : 6
      outlined(a * 10, -25 - h / 2, 5, h, fur)
      o(a * 10, -25 - h / 2, 2, h - 3, '#f18277')
      if (kind === 5) outlined(a * 14, -22, 4, 5, edge)
    }
    outlined(0, -8, 10, 10, shade)
    o(0, -7, 7, 7, cream)
    outlined(0, -20, 14, 12, fur)
    outlined(0, -16, 15, 8, fur)
    o(0, -20, 13, 10, fur)
    for (let a of [-1, 1]) {
      o(a * 6, -16, 7, 6, cream)
      r(a * 6 - 1, -20, 3, blink ? 1 : 5, edge)
      if (!blink) r(a * 6 - 1, -20, 1, 1, 'white')
      r(a * 10 - 2, -15, 5, 2, '#ff9980')
    }
    r(-2, -16, 4, 2, kind === 4 ? '#fb8024' : edge)
    r(0, -14, 1, 2, edge)
    r(-2, -13, 2, 1, edge)
    r(1, -13, 2, 1, edge)
    if (kind === 0) {
      r(-1, -32, 2, 7, shade)
      r(-5, -31, 2, 5, shade)
      r(3, -31, 2, 5, shade)
      // 싹이 돋은 도토리 모자
      outlined(-2, -31, 11, 5, '#ad552b')
      r(-14, -30, 25, 3, edge)
      r(-12, -30, 21, 2, '#f5a842')
      for (let j = -10; j <= 6; j += 4) r(j, -33, 2, 2, '#ffd179')
      r(-3, -40, 2, 6, edge)
      outlined(1, -40, 5, 3, '#98d33e')
      r(-1, -41, 5, 1, '#e9fb7d')
      r(-10, -10, 20, 4, edge)
      r(-9, -10, 18, 3, '#0e9c98')
      r(6, -8, 6, 6, '#067079')
      r(7, -7, 4, 4, '#26c4ab')
    }
    for (let a of [-1, 1]) outlined(a * 8, -5, 3, 3, fur)
    if (kind === 4) {
      o(0, -32, 3, 3, '#e94b38')
      r(-2, -16, 5, 3, '#ff9826')
    }
  }
  function spr(id) {
    const palette = {
      fish: ['#3095db', '#88ebff'],
      trout: ['#ee6d75', '#ffce87'],
      moon: ['#9163df', '#ffde8e'],
      ore: ['#84889f', '#c0e8f2'],
      gem: ['#a05fd9', '#f5a6ff'],
      gold: ['#f49322', '#fff57a'],
      herb: ['#518c2d', '#bdec47'],
      berry: ['#ce344f', '#ff9892'],
      wood: ['#964431', '#fec460'],
      carrot: ['#f47428', '#ffca58'],
      corn: ['#ffbd21', '#fff799'],
      pumpkin: ['#de5323', '#ff9833'],
      egg: ['#f4bc70', '#fffae1'],
      milk: ['#91caef', '#fffaf3'],
      soup: ['#ac4f42', '#ffd666'],
      pie: ['#a55f38', '#ffa442'],
      star: ['#f89928', '#fff17b'],
      heart: ['#df355e', '#ff8996'],
    }
    let [a, b] = palette[id] || ['#aa7c66', '#ffcc94']
    if (['fish', 'trout', 'moon'].includes(id)) {
      for (let j = 0; j < 7; j++) {
        r(-10 + j, -7 + j, 1, 15 - 2 * j, edge)
        if (j > 0) r(-10 + j, -5 + j, 1, 11 - 2 * j, a)
      }
      outlined(2, -5, 4, 3, a)
      outlined(2, 0, 8, 6, a)
      o(3, 2, 6, 3, b)
      r(5, -2, 2, 3, edge)
      r(5, -2, 1, 1, 'white')
      r(-2, -1, 3, 2, cream)
    } else if (['ore', 'gold', 'gem'].includes(id)) {
      for (let j = -9; j < 10; j++) {
        let w = 9 - Math.floor(Math.abs(j) * 0.75)
        r(-w, j, 2 * w + 1, 1, edge)
        if (Math.abs(j) < 9) {
          r(-w + 2, j, 2 * w - 3, 1, a)
          r(0, j, w - 1, 1, b)
          if (j < 0) r(-w + 2, j, w, 1, b)
        }
      }
      r(-4, -4, 3, 5, 'white')
    } else if (id === 'herb') {
      for (let j of [-1, 1]) {
        outlined(j * 5, -1, 5, 5, a)
        line(0, 5, j * 7, -3, b, 2)
      }
      r(-1, 3, 2, 6, edge)
      outlined(0, -6, 3, 4, b)
    } else if (id === 'wood') {
      outlined(1, 0, 9, 6, a)
      r(-6, -4, 12, 2, b)
      outlined(-5, 1, 5, 6, b)
      o(-5, 1, 2, 3, a)
    } else if (id === 'berry' || id === 'heart') {
      for (let j of [-1, 1]) outlined(j * 4, -2, 5, 5, a)
      for (let y = 0; y < 9; y++) {
        r(y - 8, y, 17 - 2 * y, 1, edge)
        if (y < 7) r(y - 6, y, 13 - 2 * y, 1, a)
      }
      r(-6, -5, 3, 3, b)
      if (id === 'berry') outlined(1, -8, 5, 2, '#73c737')
    } else if (id === 'milk') {
      r(-6, -6, 13, 15, edge)
      r(-3, -10, 7, 8, edge)
      r(-4, -5, 9, 12, b)
      r(-4, -2, 9, 6, a)
      r(-2, -9, 5, 3, '#f25a46')
    } else if (id === 'egg') {
      outlined(0, 0, 7, 9, a)
      o(1, -1, 5, 7, b)
    } else if (id === 'soup' || id === 'pie') {
      outlined(0, 2, 9, 6, a)
      outlined(0, -1, 10, 4, b)
      for (let j = -6; j < 7; j += 4) r(j, -2, 2, 3, id === 'pie' ? a : '#61ae51')
    } else if (id === 'star') {
      for (let j = 0; j < 5; j++)
        line(-2, -2, Math.cos(j * 1.257 - 1.57) * 8 - 2, Math.sin(j * 1.257 - 1.57) * 8 - 2, a, 5)
      o(0, 0, 5, 5, b)
    } else if (id === 'rod') {
      line(-8, 7, 5, -9, edge, 3)
      line(-7, 7, 6, -9, '#ffb136')
      r(7, -8, 1, 12, edge)
      outlined(7, 5, 3, 4, '#e34337')
      r(5, 4, 5, 2, 'white')
    } else if (id === 'pick') {
      line(-8, 7, 4, -5, edge, 4)
      line(-7, 7, 5, -5, '#d98642', 2)
      line(-2, -9, 7, 0, edge, 5)
      line(-1, -8, 8, 1, '#b6e4fe', 3)
    } else if (id === 'compass') {
      outlined(0, 0, 10, 10, '#f39422')
      outlined(0, 0, 8, 8, '#fff1ad')
      line(-4, 3, 0, 0, '#2379a1', 3)
      line(-1, -1, 4, -6, '#d33837', 3)
      o(0, 0, 1, 1, edge)
    } else {
      if (id === 'pumpkin') for (let j of [-5, 5]) outlined(j, 2, 5, 6, a)
      outlined(0, 1, 4, 8, a)
      r(-2, -4, 2, 9, b)
      for (let j of [-1, 1]) outlined(j * 3, -7, 3, 2, '#78c731')
    }
  }
  function tree(x, y, s, p) {
    r(x - 3, y - s, 6, s, edge)
    r(x - 2, y - s, 3, s, '#a35638')
    for (let [j, k] of [
      [0, p[0]],
      [3, p[1]],
      [6, p[2]],
    ]) {
      for (let i = -1; i <= 1; i++)
        o(
          x + i * (s * 0.5 - j * 0.5),
          y - s - j * 1.5 - Math.abs(i === 0 ? 6 : 0),
          Math.ceil(s * 0.65 - j * 0.45),
          Math.ceil(s * 0.66 - j * 0.5),
          k,
        )
      for (let z = 0; z < 18; z++)
        r(x + random(s * 2) - s, y - s - j * 2 + random(8) - 6, random(3) + 1, 2, k)
    }
  }
  const colors = [
    ['#285841', '#529731', '#99cf40'],
    ['#196253', '#248959', '#75bf37'],
    ['#97412e', '#e5642d', '#ffbf3d'],
    ['#346791', '#79bfe0', '#e2fffc'],
  ]
  function scene(type, season = 0, frame = 0) {
    const P = colors[season],
      grass = ['#a5da4f', '#94d640', '#ecc45a', '#d7f4ff'][season]
    if (type === 'mine') {
      r(0, 0, 240, 90, '#211d39')
      for (let x = 0; x < 240; x += 9) {
        let h = 8 + random(28)
        r(x, 0, 10, h, '#453657')
        r(x + 2, 0, 4, h + 4, '#604261')
      }
      for (let x = 0; x < 240; x += 22) outlined(x, 72, 18, random(14) + 10, '#553954')
      for (let x of [19, 219]) {
        r(x, 10, 9, 66, '#9c5746')
        r(x + 2, 12, 3, 63, '#da915c')
        r(x - 2, 15, 13, 5, edge)
      }
      r(13, 7, 222, 8, '#ad6042')
      for (let i = 0; i < 8; i++) {
        pen.save()
        pen.translate(34 + i * 24, 57 + random(16))
        spr(i % 3 ? 'ore' : 'gem')
        pen.restore()
      }
      for (let x of [49, 190]) {
        r(x, 14, 1, 11, edge)
        outlined(x, 28, 5, 7, '#f78634')
        r(x - 2, 24, 5, 8, '#fff686')
      }
      return
    }
    let sky = pen.createLinearGradient(0, 0, 0, 48)
    sky.addColorStop(0, '#58bbf1')
    sky.addColorStop(1, '#feffe0')
    r(0, 0, 240, 90, sky)
    o(171, 19, 12, 12, '#fffada')
    o(171, 19, 9, 9, '#ffe679')
    for (let x of [15, 65, 138, 216]) {
      let y = random(14) + 8
      o(x, y, 18, 3, '#fffde8')
      o(x - 5, y - 4, 7, 5, '#fffde8')
      o(x + 4, y - 2, 7, 4, '#fffde8')
    }
    for (let j = 0; j < 3; j++)
      for (let x = 0; x < 240; x += 2) {
        let y = 32 + Math.sin(x / 14 + j * 5) * 8 + Math.sin(x / 27) * 4 + j * 6 + random(3)
        r(x, y, 2, 48, ['#87c6c4', '#5bafa1', '#378576'][j])
      }
    r(0, 49, 240, 41, grass)
    for (let i = 0; i < 220; i++)
      r(random(240), 50 + random(40), 2 + random(6), 1, i % 2 ? P[2] : '#fbef89')
    for (let i = 0; i < 240; i += 16) tree(i, 52, 7 + random(5), P)
    if (type === 'pond' || type === 'guide') {
      for (let y = 51; y < 90; y++) {
        let left = type === 'guide' ? 170 - (y - 52) * 1.5 : 0
        r(left, y, 240, 1, y < 55 ? '#6de1dc' : y < 68 ? '#39bcda' : '#318fc4')
        for (let q = 0; q < 2; q++) r(left + random(240 - left), y, 2 + random(10), 1, '#91e9ef')
      }
    }
    if (type !== 'pond') {
      r(36, 36, 48, 27, edge)
      r(38, 39, 44, 22, '#ffd597')
      for (let j = 0; j < 5; j++) r(38, 41 + j * 4, 44, 1, '#e89b56')
      r(68, 18, 8, 14, edge)
      r(70, 20, 4, 10, '#cd6237')
      for (let j = 0; j < 21; j++) {
        let w = 6 + j
        r(60 - w, 18 + j, w * 2, 4, edge)
        r(62 - w, 18 + j, w * 2 - 4, 1, ['#a12d28', '#e74527', '#ff7d3b', '#fc5732'][j % 4])
      }
      r(54, 45, 13, 18, edge)
      r(56, 46, 9, 16, '#9f4f32')
      r(62, 53, 2, 2, cream)
      for (let x of [41, 70]) {
        r(x, 45, 10, 11, edge)
        r(x + 1, 46, 8, 8, '#a3eaf6')
        r(x + 4, 46, 1, 8, edge)
        r(x + 1, 50, 8, 1, edge)
      }
      for (let y = 63; y < 90; y++) r(54 + (y - 63) * 0.42, y, y - 50, 1, '#ffd786')
      for (let i = 0; i < 3; i++) o(74 + i * 4, 14 - i * 5, 2 + i, 2, '#fffbe8')
    } else {
      for (let i = 0; i < 5; i++) {
        r(0, 59 + i * 6, 78, 6, edge)
        r(0, 59 + i * 6, 76, 5, '#d88748')
        r(0, 59 + i * 6, 75, 1, '#ffca6a')
      }
      line(52, 59, 112, 30, edge, 3)
      line(52, 59, 112, 30, '#efa843')
      r(114, 31, 1, 36, edge)
      outlined(114, 68, 3, 4, '#ff4635')
      r(112, 67, 5, 2, cream)
      for (let j = 0; j < 3; j++) {
        pen.save()
        pen.translate(144 + 30 * j, 64 + random(19))
        spr(['fish', 'moon', 'trout'][j])
        pen.restore()
      }
    }
    for (let x of [6, 25, 225, 239]) tree(x, 62, 22 + random(11), P)
    if (type === 'guide') {
      for (let j = 0; j < 4; j++) {
        r(147 + j * 7, 60, 7, 16, edge)
        r(148 + j * 7, 61, 5, 15, '#ffb761')
      }
      o(112, 92, 64, 23, grass)
    }
    if (type !== 'pond')
      for (let j = 0; j < 50; j++) {
        let x = random(240),
          y = 63 + random(26)
        if ((x > 45 && x < 175) || (type === 'guide' && x < 207 && x > 140)) continue
        r(x, y, 1, 5, P[0])
        o(x, y, 2, 2, ['#ff6a65', '#fff2d4', '#ffd23c'][j % 3])
        r(x, y, 1, 1, '#ff9f23')
      }
    for (let x of [1, 223, 241]) tree(x, 105, 16, P)
    if (type === 'garden') {
      for (let j = 0; j < 3; j++) {
        let bed = S.forest.beds[j]
        outlined(108 + j * 39, 73, 18, 6, '#be6835')
        pen.save()
        pen.translate(108 + j * 39, 64)
        if (bed) spr(bed.k)
        else {
          r(-5, 0, 11, 3, cream)
          r(-1, -4, 3, 11, cream)
        }
        pen.restore()
      }
    }
    if (type === 'animals') {
      for (let j of [0, 1]) {
        pen.save()
        pen.translate(116 + j * 57, 78)
        if (!S.forest.animals[j]) pen.globalAlpha = 0.55
        animal(4 + j)
        pen.restore()
      }
    }
    if (type === 'forest') {
      for (let j = 0; j < 4; j++) tree(99 + 31 * j, 58, 15 + random(10), P)
      for (let j = 0; j < 3; j++) {
        pen.save()
        pen.translate(112 + j * 35, 71)
        spr(['wood', 'berry', 'herb'][j])
        pen.restore()
      }
    }
    if (type === 'guide') {
      o(118, 82, 31, 4, '#77a634')
      pen.save()
      pen.translate(114, 79)
      pen.scale(1.5, 1.5)
      animal(0, frame === 1)
      pen.restore()
      for (let [x, y] of [
        [87, 36],
        [149, 23],
        [158, 50],
        [78, 70],
      ])
        sparkle(x, y + frame)
    }
  }
  function paint(el, type, season = 0, frame = 0) {
    pen = el.getContext('2d')
    rng = 1623
    el.width = 240
    el.height = 90
    scene(type, season, frame)
  }
  function icon(id) {
    let el = document.createElement('canvas')
    pen = el.getContext('2d')
    if (typeof id === 'number') {
      el.width = 52
      el.height = 48
      pen.translate(23, 44)
      animal(id)
    } else {
      el.width = el.height = 25
      pen.translate(12, 12)
      spr(id)
    }
    return el
  }
  return { paint, icon }
})()
