// 전투 카드에는 슬롯 순서대로 장비 번호만 담는다. 외부 문자열은 그림에 삽입하지 않는다.
window.Outfit = (() => {
  const slots = ['armor', 'helm', 'neck', 'ear', 'ring', 'belt', 'badge']
  // 외형 코드 60~95는 기존 슬롯의 초월 버전. 저장 장비 번호는 바꾸지 않는다.
  const astral = Raid.modes.flatMap(c=>c.ids)
  function encode(R,slot) {
    const id=Raid.worn(R,slot)
    const n=R.items[id]?.grade===3?astral.indexOf(id):-1
    return String(n<0?id+1:60+n).padStart(2,'0')
  }
  function decode(code,slot) {
    const n=Number(code)
    const id=n>=60?astral[n-60]:n-1
    return {slot,id:Raid.gear[id]?.slot===slot?id:-1,grade:n>=60?3:0}
  }
  const snapshot = R=>slots.map(slot=>encode(R,slot)).join('')
  const line = '#301d36',
    gold = '#ffcc61',
    white = '#fff5cd'
  const path = (d, fill = 'none', w = 1.6, stroke = line) =>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`
  const dot = (x, y, r, fill, w = 1) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${line}" stroke-width="${w}"/>`
  const edge = (d, col = white, w = 1.2) => path(d, 'none', w, col)
  const group = (x, y, s, art, cls = '') =>
    `<g transform="translate(${x} ${y}) scale(${s})"><g class="${cls}">${art}</g></g>`
  const both = (art) => art + '<g transform="translate(100 0) scale(-1 1)">' + art + '</g>'
  const gem = (x, y, s, color) =>
    group(
      x,
      y,
      s,
      path('M0 -6L5 0L0 6L-5 0Z', gold, 1.2) + path('M0 -4L3 0L0 4L-3 0Z', color, 0) + edge('M-2 0L0 -2', white, 1.4),
    )
  const star = (x, y, s, col = gold) =>
    group(x, y, s, path('M0 -6L1.7 -1.7L6 0L1.7 1.7L0 6L-1.7 1.7L-6 0L-1.7 -1.7Z', col, 1))
  const crescent = path('M2 -6A6 6 0 1 0 6 3Q-3 5 2 -6', gold, 1.2)
  const rose =
    dot(0, 0, 6, '#bc2051', 1.4) +
    path('M-5 -1Q-3 -6 1 -4Q6 -4 5 1Q1 6 -3 4Q-6 2 -5 -1', '#ff5273', 1) +
    edge('M-4 -1Q0 4 3 0Q2 -3 -1 -1', '#ffccaa', 1.5)
  const moth =
    path('M0 0Q-9 -10 -6 -1L-3 1Q-5 7 0 3Q5 7 3 1L6 -1Q9 -10 0 0', '#bb8bff', 1.2) + dot(0, 0, 1.7, white, 0.6)
  const chest = {
    // 바탕, 그늘, 테두리, 가슴 문양
    4: [
      '#78ac43',
      '#48522a',
      '#f9c061',
      both(path('M29 61Q45 58 48 76Q32 71 29 61', '#b7db54') + edge('M33 63L44 72')),
    ],
    5: [
      '#acbdd9',
      '#475278',
      '#ffe29a',
      path('M36 63V72L50 79L64 72V63L50 70Z', '#eaf7ff') + path('M45 67V62H48V65H52V62H55V70L50 74L45 70Z', gold),
    ],
    6: ['#6f48b5', '#392957', '#ffcf65', both(edge('M29 80Q44 76 50 60', gold, 2) + star(33, 72, 0.56))],
    8: ['#8399cc', '#394168', '#ffeabc', group(50, 68, 1, crescent)],
    10: [
      '#60ad4e',
      '#20573a',
      '#bcf868',
      both(path('M50 59Q49 75 28 84L33 72L26 74L32 60Z', '#60b960') + edge('M47 62L32 77', '#dfef80')),
    ],
    13: ['#ff9267', '#983d59', '#fff2ab', gem(50, 69, 1, '#f35661')],
    25: [
      '#fffbdf',
      '#328085',
      '#d89961',
      both(path('M34 56H40L44 68H39Z', '#9b532d', 1)) +
        path('M41 71H59V78Q50 84 41 78Z', '#62bfc4') +
        edge('M45 74H55'),
    ],
    31: ['#be2746', '#5c233e', gold, both(path('M33 57L45 62L50 79L37 69L41 67Z', '#faf1cf') + dot(37, 75, 1.6, gold))],
    34: [
      '#42579d',
      '#1b2849',
      gold,
      both(edge('M32 68L40 75L45 71L49 76', '#79f7ff', 2)) + gem(50, 67, 1.32, '#28efff'),
    ],
    40: [
      '#4185b9',
      '#1a3b68',
      '#d6f1ff',
      edge('M50 61V81', '#ffe4a2', 2) +
        [29, 36, 43, 50, 57, 64, 71].map((x) => dot(x, 63 - Math.abs(x - 50) * 0.13, 5, '#fff7ed', 0.85)).join(''),
    ],
    53: [
      '#51485c',
      '#251c39',
      '#ff9751',
      both(edge('M29 68L38 69L41 74L47 76', '#ff6624', 2.6)) +
        star(50, 69, 1.45, '#ff872c') +
        star(50, 69, 0.78, white),
    ],
  }
  function armor(id, side) {
    if (!chest[id]) return ''
    const [base, shade, trim, art] = chest[id]
    let body =
      path('M27 81L31 61Q50 48 69 61L73 81Q50 91 27 81', shade, 2.5) +
      path('M29 74L31 61Q50 48 69 61L71 74L50 82Z', base, 1) +
      edge('M29 80Q52 88 71 80', trim, 2)
    if (id === 8 || id === 13)
      for (let j = 0; j < 2; j++)
        for (let x = 32 + 4 * j; x < 70; x += 8)
          body +=
            path(`M${x - 4} ${66 + j * 6}h8l-1 5-3 2-3 -2Z`, j ? shade : base, 1) +
            edge(`M${x - 2} ${70 + j * 6}l2 1 2 -1`, trim)
    if ([5, 8, 13, 31, 34, 53].includes(id)) {
      const pad =
        path(id === 53 ? 'M21 67L23 54L29 58L34 52L44 64L35 70Z' : 'M21 68Q22 54 35 55L43 64L34 70Z', base, 2) +
        path('M21 68L34 68L43 62L44 66L35 72Z', trim, 1.2) +
        edge('M25 63L30 59L35 59')
      body += side ? pad : both(pad)
    }
    return body + art
  }
  function mantle(id, side) {
    if (![6, 10, 31, 53].includes(id)) return ''
    const [base, shade, trim] = chest[id]
    if (!side) return path('M33 56L16 85Q50 96 84 85L67 56Z', shade, 2) + both(edge('M32 61L20 83L28 85', trim, 2))
    return (
      '<g class="kit-train">' +
      path('M44 54Q22 54 6 85L17 82L14 90Q34 87 47 75Z', shade, 2) +
      path('M42 56Q23 55 8 83L20 78L18 86Q36 71 42 56', base, 1) +
      edge('M12 80Q24 64 33 62', trim, 1.8) +
      star(24, 74, 0.6, trim) +
      '</g>'
    )
  }
  function helmet(id, side) {
    const center = side ? 56 : 50
    const plate = path('M19 33Q21 6 50 7Q79 7 81 33Q50 25 19 33', '#f8b739', 2.5)
    switch (id) {
      case 16:
        return (
          path('M16 53Q9 16 45 9Q79 10 84 39Q46 16 28 55L26 66L13 62Z', '#316642', 2.4) +
          path('M17 41Q32 6 73 23Q41 16 24 50Z', '#94c751', 1) +
          path('M27 30Q2 28 10 10Q24 9 27 30', '#b8e462') +
          gem(27, 32, 1.1, '#6de74a')
        )
      case 19:
        return (
          plate +
          edge('M41 10L38 26M60 10L64 26', '#ffed84', 4) +
          path('M15 28Q47 22 88 28L86 35Q50 31 16 36Z', '#cf7529', 2) +
          dot(center, 26, 10, '#47475d', 2) +
          dot(center, 26, 7, '#ffe05e') +
          dot(center - 2, 24, 3.4, '#fff', 0)
        )
      case 22:
        return (
          plate +
          path('M20 22Q50 16 80 22L82 31H18Z', '#c65033') +
          path('M5 35Q7 22 52 26Q94 23 96 36Q54 30 5 35', '#fbd06e', 2.4) +
          edge('M14 31L20 30M33 15L37 13M48 11H56M75 30H85') +
          group(26, 26, 1, rose)
        )
      case 28:
        return (
          path('M13 35L4 13Q18 24 30 13Q50 -5 70 13Q82 24 96 13L87 35Q50 28 13 35', '#263453', 2.8) +
          edge('M9 19Q21 26 36 13Q50 2 65 14Q80 26 91 19M16 31Q50 25 84 31', gold, 2.6) +
          group(center, 19, 1.2, anchor)
        )
      case 37:
        return (
          path('M17 30Q28 0 51 -5L81 2L65 9L80 30Z', '#6644a6', 2.3) +
          path('M6 34Q8 23 44 24Q79 21 93 35Q47 30 6 34', '#47306e', 2.4) +
          edge('M12 31Q49 22 86 31', gold, 2) +
          group(47, 13, 1.32, crescent) +
          star(77, 6, 1) +
          star(29, 20, 0.72)
        )
      case 43:
        return (
          path('M16 36Q6 10 33 9Q56 -1 78 16L85 32Q47 21 16 36', '#fff3f4', 2.2) +
          edge('M23 30Q32 14 58 11M48 25Q56 16 74 19', '#cdafb8', 3) +
          both(dot(19, 28, 11, '#fff4ea', 2) + edge('M25 28Q20 36 14 30Q11 22 19 23Q23 23 18 28', '#c294a1', 2.6))
        )
      case 45:
        return (
          both(path('M21 33L8 7L30 18L38 9L30 53L19 58Z', '#56313e', 2.3) + edge('M13 14L25 27L23 51', '#ff9735', 3)) +
          path('M17 30L28 13L41 14L50 1L59 14L72 13L83 30L61 29L50 39L39 29Z', '#493752', 2.3) +
          edge('M19 27L41 25L50 35L59 25L81 27', gold, 2.5) +
          gem(50, 20, 1.72, '#ff4f24')
        )
      default:
        return ''
    }
  }
  const anchor = dot(0, -4, 2.6, gold) + edge('M0 -2V6M-6 1Q0 11 6 1M-4 -1H4', gold, 2.2)
  const jewels = {
    11: path('M-4 -1Q-5 5 0 7Q5 5 4 -1Z', '#ee9337') + path('M-6 0Q0 -10 6 0Z', '#854126') + edge('M-2 1L-1 3'),
    17: dot(0, 2, 5, '#f43867') + path('M-6 -4L0 -3L5 -6L3 -1L-3 0Z', '#76d456') + dot(-2, 1, 1, white, 0),
    38: crescent + star(4, -3, 0.54),
    55: moth,
    14: dot(0, 0, 4.8, '#bcdcf8') + dot(-1, -1, 3, '#fff', 0),
    29: anchor,
    47: path('M-6 -6L1 -3L7 -6L4 1L0 7L-4 1Z', '#279cbf') + gem(0, 1, 0.88, '#53fff2'),
    20: gem(0, 0, 0.95, '#b880ff'),
    44: dot(0, 0, 5, gold) + dot(0, 0, 3.8, '#3edbb8') + dot(-1, -1, 1.7, white, 0),
    51: rose,
    32: path('M0 0L-6 -4V4L0 1L6 4V-4Z', '#fe4f76') + dot(0, 0, 2.3, gold),
    35: gem(0, 0, 1, '#3eeaff'),
    49: dot(0, 0, 5, '#a41248') + group(-1, -1, 0.72, crescent),
    23: star(0, 0, 1.22) + dot(0, 0, 3, '#ff9832') + dot(-1, -1, 1, white, 0),
    26: dot(0, 0, 6, '#703c2f') + path('M-3 -2H3Q4 5 -3 3Z', white, 0.6) + edge('M3 -1Q7 0 3 2M-3 4H4', gold, 1),
    41: dot(0, 0, 6, '#2795d6') + edge('M0 -5V5M-4 -3L4 3M-4 3L4 -3', '#fff', 1.8),
    57: path('M-5 2L-4 9L0 6L4 9L5 2Z', '#cf394a') + dot(0, 0, 6, '#4936a4') + star(0, 0, 0.96),
  }
  function rearHelmet(id) {
    if (id === 19)
      return (
        path('M19 33Q21 6 50 7Q79 7 81 33Z', '#eb9a32', 2.4) +
        edge('M37 12L34 28M63 12L66 28', '#ffcf57', 3) +
        path('M17 27H83V34H17Z', '#9e532b') +
        path('M43 26H57V34H43Z', gold)
      )
    if (id === 16)
      return (
        path('M16 52Q4 12 50 8Q97 13 84 55Q56 76 16 52', '#407649', 2.4) +
        edge('M50 10Q42 44 52 61', '#92bb5e', 2) +
        path('M50 17Q39 13 40 4Q52 4 50 17', '#a6cf62')
      )
    if (id === 45)
      return (
        path('M20 53L10 8L29 18Q50 2 71 18L90 8L80 53L50 61Z', '#493752', 2.3) +
        both(edge('M15 17L25 29L29 50L50 56', gold, 2.6) + edge('M36 23L40 40L50 47', '#ff6b33', 2))
      )
    return helmet(id, false)
  }
  function layers(code, levels = {}) {
    if (!code || !/^\d{14}$/.test(code)) return null
    const ranks = {}
    const ids = slots.map((slot, k) => {
      const {id, grade} = decode(code.slice(2*k,2*k+2),slot)
      ranks[slot] = grade===3 ? levels.stars?.[slot] || 1 : 0
      return id
    })
    const divine=(id,slot)=>ranks[slot] && levels.myth?.[slot] && Raid.relicFor(id)
    const plate = (art,id,n,slot,side=false) => divine(id,slot)
      ? GearLight.plate(MythArt.worn(id,ranks[slot],side),id,n,slot)
      : StarArt.worn(GearLight.plate(art,id,n,slot),ranks[slot],id,slot)
    const jewel = (art,id,n,x,y) => {
      const slot = Raid.gear[id]?.slot
      if(art && divine(id,slot))return GearLight.jewel(MythArt.jewel(id,ranks[slot],x,y),id,n,x,y)
      return StarArt.worn(GearLight.jewel(art,id,n,x,y),ranks[slot],id,slot,x,y)
    }
    if (ids.every((i) => i < 0)) return null
    const [suit, hat, neck, ear, ring, belt, badge] = ids
    function view(side) {
      const x = side ? 55 : 50
      let body = plate(armor(suit, side), suit, levels.armor, 'armor',side)
      if (belt >= 0)
        body += jewel(
          path('M29 74Q50 81 71 74V82Q50 89 29 82Z', belt === 51 ? '#932644' : '#614039', 2) +
            edge('M31 77Q50 83 69 77', gold, 1.3) +
            group(x, 81, 0.94, jewels[belt]),
          belt,
          levels.belt,
          x,
          81,
        )
      const pin = badge < 0 ? '' : group(side ? 29 : 64, 65, 1.05, jewels[badge])
      const chain =
        neck < 0
          ? ''
          : edge(side ? 'M38 59Q58 81 70 59' : 'M32 58Q50 85 68 58', line, 4) +
            edge(side ? 'M38 59Q58 81 70 59' : 'M32 58Q50 85 68 58', neck === 14 ? '#ffffed' : gold, 2) +
            group(x, 69, 0.91, jewels[neck], 'kit-drop')
      const earring =
        ear < 0
          ? ''
          : group(
              side ? 23 : 18,
              40,
              1,
              dot(0, 0, 2.5, gold) + edge('M0 1V8', gold, 2) + group(0, 10, 1.13, jewels[ear]),
              'kit-drop',
            )
      return {
        cape: mantle(suit, side),
        body,
        pin: jewel(pin, badge, levels.badge, side ? 29 : 64, 65),
        chain: jewel(chain, neck, levels.neck, x, 69),
        head:
          plate(helmet(hat, side), hat, levels.helm, 'helm',side) +
          jewel(earring, ear, levels.ear, side ? 23 : 18, 50),
      }
    }
    return {
      hat: hat >= 0,
      neck: neck >= 0,
      armored: suit >= 0 || neck >= 0 || belt >= 0 || badge >= 0,
      back: {
        cape: mantle(suit, false),
        body:
          plate(armor(suit, false), suit, levels.armor, 'armor') +
          (belt >= 0
            ? jewel(path('M29 75Q50 81 71 75V81Q50 88 29 81Z', '#6a3936', 1.8) + edge('M31 78Q50 83 69 78', gold),belt,levels.belt,50,81)
            : ''),
        head:
          plate(rearHelmet(hat), hat, levels.helm, 'helm') +
          (ear >= 0 ? jewel(group(82, 48, 1, jewels[ear], 'kit-drop'), ear, levels.ear, 82, 48) : ''),
      },
      side: view(true),
      front: view(false),
      ring:
        ring < 0
          ? ''
          : jewel(
              group(0, 0, 0.75, path('M-7 -2H7V3H-7Z', gold, 1.4) + jewels[ring], 'kit-ring'),
              ring,
              levels.ring,
              0,
              0,
            ),
    }
  }
  // 손잡이 위치는 원화 폭·높이의 백분율. 회전은 손잡이를 기준으로 한다.
  const grips = {
    blade: [59, 15, 85, -19],
    great: [70, 13, 87, -25],
    axe: [57, 16, 84, -13],
    spear: [68, 17, 83, -22],
    hammer: [58, 15, 85, -17],
    scythe: [62, 26, 84, -14],
    bow: [49, 46, 52, -10],
    staff: [64, 16, 84, -20],
    cannon: [44, 30, 77, 6],
    orb: [31, 50, 50, 0],
    pan: [44, 87, 13, 166],
    fan: [40, 51, 83, 28],
  }
  const special = { 54: [70, 86, 14, 156], 46: [57, 20, 86, -14], 27: [57, 22, 80, -17], 48: [69, 17, 81, -22] }
  function weapon(id, level, grade, stars, myth) {
    const item = Raid.gear[id]
    if (!Number.isInteger(id) || !item?.weapon) return null
    const divine = myth && grade===3 && Raid.relicFor(id)
    const [size, gx, gy, angle] = divine ? MythArt.grip(id) : special[id] || grips[item.kind] || grips.blade
    const orb = item.kind === 'orb'
    const tint = Raid.elements[item.element]?.[1] || gold
    const image = (x, y, rotation, width, px, py, cls) => {
      const art = divine ? `<g transform="translate(${-width*px/100} ${-width*py/100}) scale(${width/100})">${MythArt.weapon(id,stars)}</g>` : `<image href="art/expedition/${grade===3 && item.ascArt ? item.ascArt : 'gear-'+id}.webp" x="${(-width * px) / 100}" y="${(-width * py) / 100}" width="${width}" height="${width}"/>` +
        (grade===3 ? `<g transform="translate(${-width*px/100} ${-width*py/100}) scale(${width/100})">${StarArt.ornament(id,stars||1)}</g>` : '')
      return `<g class="town-weapon ${cls}" transform="translate(${x} ${y})"><g class="town-grip"><g transform="rotate(${rotation})">${GearLight.weapon(art, id, level, width, px, py)}</g></g></g>`
    }
    const hand = (side) => {
      const x = side ? 68 : 73
      const grip = orb
        ? ''
        : group(x, 73, 1, path('M-5 -3Q0 -6 5 -3V3Q0 7 -5 3Z', '#80452d', 1.5) + edge('M-4 -1L4 1', gold, 2))
      return (
        image(orb ? x + 14 : x, orb ? 56 : 73, angle + (side ? 6 : 0), size, gx, gy, orb ? 'town-orb' : 'town-held') +
        gripWrap(grip)
      )
    }
    function gripWrap(g) {
      return g ? '<g class="town-glove">' + g + '</g>' : ''
    }
    const reverse = !divine && (id === 54 || id === 24)
    const backAngle = orb ? 0 : reverse ? 178 : item.kind === 'fan' ? 42 : -5
    const strap = path('M30 62L36 57L68 82L62 86Z', '#60343b', 1.6) + edge('M33 61L64 83', '#d99751', 1.3)
    const back = strap + image(50, 63, backAngle, Math.min(size, 59), 50, 50, 'town-pack') + gem(48, 66, 0.86, tint)
    const stowed = image(23, 59, orb ? 0 : backAngle - 65, Math.min(size, 54), 50, 50, 'town-stowed')
    return { front: hand(false), side: hand(true), back, stowed }
  }
  function equipment(code) {
    return ['weapon', ...slots].map((slot, k) => {
      return decode(code.slice(k*2,k*2+2),slot)
    })
  }
  return { snapshot, layers, weapon, equipment, encode, decode }
})()
