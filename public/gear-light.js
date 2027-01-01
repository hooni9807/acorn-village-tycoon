// 슬롯 순서는 Outfit.equipment와 같다. 전투에서는 입장 당시 단계만 사용한다.
window.GearLight = (() => {
  const slots = ['weapon', 'armor', 'helm', 'neck', 'ear', 'ring', 'belt', 'badge']
  const level = (n) => (Number.isSafeInteger(n) && n > 0 ? n : 0)
  function snapshot(R) {
    return slots
      .map((s) => {
        const i = Raid.worn(R, s)
        if (i < 0 || Raid.gear[i]?.slot !== s) return 0
        const n = level(R.items[i]?.level)
        const rank = Raid.stars(R.items[i])
        // 성급 뒤에 00을 붙인 신화 표식은 구버전에서 강화 수치의 앞자리 0으로 읽힌다.
        if(rank && R.items[i].myth && Raid.relicFor(i))return '0'+String(rank).padStart(2,'0')+'00'+n
        return rank && String(n).length <= 13 ? '0'+String(rank).padStart(2,'0')+n : n
      })
      .join(',')
  }
  function read(code) {
    const values = typeof code === 'string' && /^[0-9]{1,16}(,[0-9]{1,16}){7}$/.test(code) ? code.split(',') : []
    const stars = {}, myth = {}
    const result = Object.fromEntries(slots.map((slot,i) => {
      const raw = values[i] || '0'
      const tagged = /^0(0[1-9]|10)\d+$/.test(raw)
      myth[slot] = tagged && /^00\d+$/.test(raw.slice(3))
      stars[slot] = tagged ? Number(raw.slice(1,3)) : 0
      return [slot, level(Number(tagged ? raw.slice(3) : raw))]
    }))
    return {...result, stars, myth}
  }
  const colors = [
    '',
    '#c6e4ff',
    '#7fdbff',
    '#43f3cf',
    '#59ff85',
    '#d4ff47',
    '#ffe344',
    '#ff982d',
    '#ff503b',
    '#ff4199',
    '#cc67ff',
    '#796bff',
    '#428aff',
    '#28fdff',
    '#fffbb0',
    '#ffb638',
  ]
  function tone(n) {
    const hue = 12 + (n % 360) * 47
    return [colors[n] || 'hsl(' + hue + ' 100% 68%)', n >= 15 ? 'hsl(' + (hue + 112) + ' 100% 75%)' : '#fffdf4']
  }
  // 한 번 그린 광선과 흰 중심을 겹쳐 장비 외곽은 선명하게 유지한다.
  function style(n, id) {
    const [color, hot] = tone(n)
    const stage = Math.min(1, Math.log2(n + 1) / 4)
    const tempo = (3.8 - stage * 1.76 - (n % 7) * 0.07).toFixed(2)
    return (
      '--glow:' +
      color +
      ';--hot:' +
      hot +
      ';--a:' +
      (0.38 + 0.56 * stage).toFixed(2) +
      ';--tempo:' +
      tempo +
      's;--offset:-' +
      ((id * 7 + (n % 13)) % 26) / 10 +
      's;--blur:' +
      (1.1 + stage * 2.2).toFixed(1) +
      'px'
    )
  }
  function star(x, y, r, i) {
    return `<g transform="translate(${x} ${y}) scale(${r})"><path class="glint" style="animation-delay:-${i * 0.53}s" d="M0-1 .19-.2 1 0 .19.2 0 1-.19.2-1 0-.19-.2Z" fill="var(--hot)" stroke="var(--glow)" stroke-width=".12"/></g>`
  }
  function trace(d, w) {
    return `<path d="${d}" fill="none" stroke="var(--glow)" stroke-width="${w}" stroke-linecap="round" opacity=".68"/><path class="glint-trace" d="${d}" pathLength="100" fill="none" stroke="var(--hot)" stroke-width="${w * 0.65}" stroke-linecap="round"/>`
  }
  // 무기 원화의 날 끝, 활대, 보주와 날 방향을 기준으로 100×100 안에서 그린다.
  function blade(id, n) {
    const kind = Raid.gear[id].kind
    const reverse = id === 54 || id === 24
    const lines = {
      blade: 'M28 69Q63 46 96 4',
      great: 'M18 73L56 30L95 5',
      bow: 'M5 96Q10 76 39 45T95 5',
      spear: 'M7 94L75 24L96 5',
      staff: 'M17 86L58 44Q52 9 86 12Q108 37 69 45',
      axe: 'M25 46Q37 4 67 9Q98 7 93 39L78 63',
      hammer: 'M23 36L46 7L94 49L70 72',
      scythe: 'M5 33Q36-6 73 12Q102 31 77 61',
      orb: 'M12 51A38 38 0 1 1 88 51A38 38 0 1 1 12 51',
      cannon: 'M12 75L68 18Q85 1 95 24L94 45',
      fan: 'M4 40Q50-9 96 40',
      pan: 'M32 42Q27 12 67 8Q100 12 94 56',
    }
    const d = lines[kind] || lines.blade
    const tip = {
      axe: [68, 9],
      staff: [80, 13],
      orb: [73, 20],
      pan: [75, 11],
      fan: [50, 18],
      hammer: [49, 10],
      scythe: [64, 9],
      cannon: [86, 14],
    }[kind] || [92, 8]
    const r = 4 + Math.min(7, n * 0.55)
    let art = trace(d, n >= 8 ? 3.7 : 2.5) + star(...tip, r, 1)
    if (n >= 4) art += star(36, 62, r * 0.65, 3)
    if (n >= 8) art += `<g class="glint-float">${star(56, 29, r * 0.62, 5) + star(76, 38, r * 0.48, 7)}</g>`
    if (n >= 12) art += `<g transform="translate(4 4)" opacity=".65">${trace(d, 1.5)}</g>`
    return reverse ? '<g transform="rotate(180 50 50)">' + art + '</g>' : art
  }
  function lit(art, id, n, extra = '') {
    if (!art || !level(n) || id < 0) return art
    return `<g class="enchanted" style="${style(n, id)}"><g class="lit-object">${art}</g><g class="light-pass">${extra}</g></g>`
  }
  function weapon(art, id, n, width, px, py) {
    if (!n) return art
    const shine = `<g transform="translate(${(-width * px) / 100} ${(-width * py) / 100}) scale(${width / 100})">${blade(id, n)}</g>`
    return lit(art, id, n, shine)
  }
  function plate(art, id, n, slot) {
    if (!n || !art) return art
    const helm = slot === 'helm'
    const y = helm ? 25 : 64
    const edge = helm ? 'M21 30Q52 21 79 30' : 'M24 66L34 69L43 64M57 64L66 69L76 66'
    let aura = trace(edge, 1.35) + star(helm ? 67 : 33, y + 1, 3, 2)
    if (n >= 5) aura += star(helm ? 29 : 68, y + 2, 3.6, 4)
    if (n >= 9) aura += helm ? trace('M26 19Q50 4 74 19', 1) : trace('M29 80Q50 87 71 80', 1.5)
    if (n >= 13) aura += `<g class="glint-float">${star(22, y - 5, 3, 1) + star(77, y - 6, 2.4, 3)}</g>`
    return lit(art, id, n, aura)
  }
  function jewel(art, id, n, x, y) {
    if (!art || !n) return art
    const size = 2.3 + Math.min(2, n * 0.16)
    const slot = Raid.gear[id].slot
    let rays = star(x + 3, y - 3, size, id % 5)
    if (n >= 5) rays += star(x - 4, y + 2, size * 0.65, (id % 5) + 2)
    if (n >= 9) {
      const d =
        slot === 'belt'
          ? 'M31 78Q50 83 69 78'
          : slot === 'neck'
            ? 'M' + (x - 10) + ' 64Q' + x + ' 76 ' + (x + 10) + ' 64'
            : 'M' + (x - 6) + ' ' + y + 'a6 6 0 1 1 12 0a6 6 0 1 1 -12 0'
      rays += trace(d, 0.85)
    }
    return lit(art, id, n, rays)
  }
  function icon(node, id, n) {
    if (!level(n) || !Raid.gear[id]) return node
    node.classList.add('gear-lit')
    node.style.cssText += ';' + style(n, id)
    const slot = Raid.gear[id].slot
    const detail =
      slot === 'weapon'
        ? blade(id, n)
        : slot === 'armor' || slot === 'helm'
          ? trace('M13 48Q15 12 50 8Q87 12 90 49', 2.6) + star(73, 20, 10, 2)
          : star(72, 24, 12, 1) + star(25, 65, 7, 4)
    node.insertAdjacentHTML(
      'beforeend',
      '<svg class="gear-sheen" viewBox="0 0 100 100" aria-hidden="true">' + detail + '</svg>',
    )
    return node
  }
  // 성공할 때만 시트를 읽어 한 번 재생한다.
  let atlas
  function celebrate(node) {
    if (Paint.still.matches || !node) return
    if (!atlas) {
      atlas = new Image()
      atlas.src = 'art/skills/forge-burst.png'
    }
    const play = () => {
      if (!node.isConnected) return
      const canvas = document.createElement('canvas')
      canvas.width = 112
      canvas.height = 108
      canvas.className = 'forge-burst'
      canvas.ariaHidden = 'true'
      node.append(canvas)
      const ctx = canvas.getContext('2d')
      const start = performance.now()
      let last = -1
      function frame(now) {
        const n = Math.max(0, Math.floor((now - start) * 0.024))
        if (n >= 33 || !node.isConnected || Paint.still.matches) return canvas.remove()
        if (last !== n) {
          ctx.clearRect(0, 0, 112, 108)
          ctx.drawImage(atlas, (n % 6) * 112, Math.floor(n / 6) * 108, 112, 108, 0, 0, 112, 108)
          last = n
        }
        requestAnimationFrame(frame)
      }
      requestAnimationFrame(frame)
    }
    if (atlas.naturalWidth) play()
    else atlas.addEventListener('load', play, { once: true })
  }
  return { snapshot, read, weapon, plate, jewel, icon, tone, celebrate }
})()
