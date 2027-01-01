// All sheets are local. Use source rectangles so each sprite keeps its native proportions.
const Paint = (() => {
  const files = {}
  for (const name of ['icons', 'shops', 'orchard', 'collect-burst', 'friends', 'decor', 'voyage']) {
    const img = new Image()
    img.decoding = 'async'
    img.src = name === 'collect-burst' ? 'art/collect-burst.png' : 'art/compact/' + name + '.webp'
    if (name === 'decor' || name === 'voyage') {
      img.addEventListener('load', () => requestAnimationFrame(() => window.animateTown?.()), {once:true})
    }
    files[name] = img
  }
  const shops = [
    [1006, 665, 510, 346],
    [25, 5, 463, 462],
    [515, 17, 489, 447],
    [1028, 5, 488, 462],
    [23, 506, 464, 497],
    [580, 468, 355, 553],
  ]
  const trees = [
    [1031, 683, 486, 290],
    [24, 189, 460, 203],
    [536, 126, 459, 266],
    [1047, 81, 460, 311],
    [24, 508, 460, 465],
    [524, 462, 486, 511],
  ]
  const icons = [
    [27, 43, 252, 260],
    [329, 29, 275, 275],
    [648, 47, 266, 250],
    [946, 16, 298, 296],
    [44, 345, 223, 270],
    [334, 331, 251, 289],
    [620, 314, 304, 301],
    [943, 333, 297, 287],
    [12, 652, 289, 270],
    [332, 631, 258, 294],
    [640, 649, 264, 270],
    [975, 629, 238, 301],
    [1, 931, 298, 316],
    [359, 945, 213, 291],
    [609, 937, 332, 299],
    [945, 949, 298, 291],
  ]
  const pending = new WeakMap()
  function stamp(el, sheet, box, width, height, bottom = false) {
    const img = files[sheet]
    el.width = width
    el.height = height
    el.setAttribute('aria-hidden', 'true')
    const stampId = Symbol()
    pending.set(el, stampId)
    const draw = () => {
      if (pending.get(el) !== stampId) return
      const ctx = el.getContext('2d')
      const ratio = Math.min(width / box[2], height / box[3])
      const w = Math.round(box[2] * ratio),
        h = Math.round(box[3] * ratio)
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(
        img,
        ...box,
        Math.round((width - w) / 2),
        bottom ? height - h : Math.round((height - h) / 2),
        w,
        h,
      )
    }
    if (img.complete && img.naturalWidth) draw()
    else img.addEventListener('load', draw, { once: true })
    return el
  }
  function portIcon(id, pet = false) {
    const name = pet ? 'haven' : 'voyage'
    if (!files[name]) {
      files[name] = new Image()
      files[name].src = 'art/compact/haven.webp'
      files[name].addEventListener('load', () => animateTown())
    }
    const row = pet ? 482 : 512
    const box = [(id % 3) * 512, id < 3 ? 0 : row, 512, id < 3 ? row : 1024 - row]
    return stamp(document.createElement('canvas'), name, box, 160, 160)
  }
  function item(id, el = document.createElement('canvas')) {
    return stamp(el, 'icons', icons[id], 112, 112)
  }
  function friend(id) {
    const box = [(id % 3) * 512, Math.floor(id / 3) * 512, 512, 512]
    return stamp(document.createElement('canvas'), 'friends', box, 128, 128, true)
  }
  function prop(id) {
    const box = [
      [25, 90, 453, 380],
      [560, 23, 451, 467],
      [1180, 0, 207, 500],
      [65, 516, 354, 486],
      [473, 530, 540, 478],
      [1062, 510, 435, 508],
    ][id]
    return stamp(document.createElement('canvas'), 'decor', box, 160, 160, true)
  }
  function shop(id) {
    const cv = stamp(document.createElement('canvas'), 'shops', shops[id], 330, 330, true)
    cv.className = 'shop'
    return cv
  }
  function tree(el, stage) {
    stamp(el, 'orchard', trees[stage + 1], 330, 348, true)
  }
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  function reward(anchor, label = '') {
    if (still.matches || !anchor?.isConnected) return
    const area = anchor.getBoundingClientRect()
    const host = anchor.closest('dialog') || document.body
    const el = document.createElement('div')
    el.className = 'burst'
    el.style.left = area.left + area.width / 2 + 'px'
    el.style.top = area.top + area.height * 0.57 + 'px'
    el.setAttribute('aria-hidden', 'true')
    const star = document.createElement('canvas')
    star.width = 112
    star.height = 108
    const ctx = star.getContext('2d')
    el.append(star, label)
    host.append(el)
    const start = performance.now()
    let last = -1
    const play = (t) => {
      const frame = Math.max(0, Math.floor((t - start) * 0.03))
      if (frame >= 42 || !el.isConnected) return el.remove()
      if (frame === last) return requestAnimationFrame(play)
      last = frame
      ctx.clearRect(0, 0, 112, 108)
      if (files['collect-burst'].naturalWidth)
        ctx.drawImage(
          files['collect-burst'],
          (frame % 7) * 112,
          Math.floor(frame / 7) * 108,
          112,
          108,
          0,
          0,
          112,
          108,
        )
      requestAnimationFrame(play)
    }
    requestAnimationFrame(play)
  }
  return { item, shop, tree, reward, still, friend, prop, portIcon }
})()
const tile = Paint.tree
function icon(el, id) {
  if (id === 1) return weatherIcon(el)
  if (id !== 4) return Paint.item([1, 3, 3, 4, 0, 5, 0, 2, 7, 8, 10, 12, 13, 14, 15, 11, 9, 6][id], el)
  el.width = el.height = 25
  const ctx = el.getContext('2d')
  ctx.fillStyle = '#60351d'
  ctx.fillRect(1, 9, 6, 8)
  for (let i = 0; i < 7; i++) ctx.fillRect(6 + i, 9 - i, 1, 8 + i * 2)
  for (let i = -4; i <= 4; i++) {
    // 효과음과 배경음악 가운데 하나라도 켜져 있으면 소리 물결을 그린다.
    if (sound || S.music?.on) {
      for (let r of [5, 9]) ctx.fillRect(12 + Math.round(Math.sqrt(r * r - i * i)), 12 + i, 2, 2)
    } else for (let sign of [-1, 1]) ctx.fillRect(18 + sign * i, 12 + i, 2, 2)
  }
  el.style.imageRendering = 'pixelated'
}
function sprite(id) {
  const cv = document.createElement('canvas')
  icon(cv, id)
  return cv
}
function weatherIcon(el) {
  if (!rain()) return Paint.item(3, el)
  el.width = el.height = 32
  const ctx = el.getContext('2d')
  function dot(x, y, r, k) {
    ctx.fillStyle = k
    ctx.beginPath()
    ctx.arc(x, y, r, 0, 2 * Math.PI)
    ctx.fill()
  }
  for (const [s, k] of [
    [2, '#51324a'],
    [0, '#ecffff'],
  ]) {
    for (const [x, y, r] of [
      [8, 14, 5],
      [16, 11, 8],
      [24, 14, 5],
    ])
      dot(x, y, r + s, k)
  }
  for (let x of [7, 15, 23]) {
    dot(x, 26, 3.5, '#313755')
    dot(x, 26, 2.2, '#66dcff')
  }
}
