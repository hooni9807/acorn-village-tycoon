// 장비와 재료 그림. 갈래마다 모양을, 세트마다 색과 장식을 달리해 그린다.
window.GearArt = (() => {
  const ink = '#3f2430'
  const { gear, parts, elements } = Raid
  const tone = (hex, n) =>
    '#' +
    [1, 3, 5]
      .map((i) => parseInt(hex.slice(i, i + 2), 16))
      .map((v) => Math.round(n > 0 ? v + (255 - v) * n : v * (1 + n)))
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
  const p = (d, fill = 'none', w = 3.4, extra = '') => `<path d="${d}" fill="${fill}" stroke-width="${w}" ${extra}/>`
  const o = (x, y, rx, ry, fill, w = 3.4, extra = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke-width="${w}" ${extra}/>`
  const shine = (d, w = 3.4, op = 0.75) => `<path d="${d}" fill="none" stroke="#fff" stroke-opacity="${op}" stroke-width="${w}"/>`
  const gem = (x, y, r, c) => p(`M${x} ${y - r}L${x + r} ${y}L${x} ${y + r}L${x - r} ${y}Z`, c, 2.6) + shine(`M${x - r * 0.35} ${y - r * 0.1}L${x} ${y - r * 0.5}`, 2)
  const star = (x, y, r, c, w = 2.6) =>
    p('M' + Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5 - Math.PI / 2, k = i % 2 ? r * 0.48 : r; return (x + Math.cos(a) * k).toFixed(1) + ' ' + (y + Math.sin(a) * k).toFixed(1) }).join('L') + 'Z', c, w)
  const leaf = (x, y, turn, c, s = 1) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${s})">${p('M0 0Q-9 -9 0 -22Q9 -9 0 0Z', c, 2.6)}${p('M0 -3V-15', 'none', 1.6)}</g>`
  const flake = (x, y, r, c = '#fff', w = 3) => [0, 60, 120].map((a) => `<g transform="rotate(${a} ${x} ${y})"><path d="M${x} ${y - r}V${y + r}M${x - r * 0.3} ${y - r * 0.8}L${x} ${y - r * 0.5}L${x + r * 0.3} ${y - r * 0.8}M${x - r * 0.3} ${y + r * 0.8}L${x} ${y + r * 0.5}L${x + r * 0.3} ${y + r * 0.8}" fill="none" stroke="${c}" stroke-width="${w}"/></g>`).join('')

  // 세트마다 무기 위에 얹는 작은 장식
  const charms = {
    farm: (x, y) => leaf(x, y, -40, '#8fd14f') + leaf(x, y, 40, '#b7e36a'),
    pond: (x, y) => o(x, y, 6, 6, '#f4fdff', 2.6) + shine(`M${x - 3} ${y - 1}Q${x - 2} ${y - 4} ${x + 1} ${y - 4}`, 2),
    forest: (x, y) => leaf(x, y + 3, -55, '#7cc85a', 0.9) + o(x, y, 5, 5, '#e2445c', 2.4),
    mine: (x, y) => gem(x, y, 8, '#7de0f2'),
    garden: (x, y) => star(x, y, 9, '#ffd84a'),
    cafe: (x, y) => o(x, y + 2, 6, 7, '#c98147', 2.6) + p(`M${x - 7} ${y - 2}Q${x} ${y - 11} ${x + 7} ${y - 2}Z`, '#6e3d22', 2.6),
    port: (x, y) => star(x, y, 9, '#ff8fa0'),
    fair: (x, y) => p(`M${x} ${y}L${x - 12} ${y - 8}V${y + 8}ZM${x} ${y}L${x + 12} ${y - 8}V${y + 8}Z`, '#ff6fa5', 2.6) + o(x, y, 4, 4, '#ffd23f', 2.4),
    dungeon: (x, y) => gem(x, y, 8, '#67f0df'),
    fortune: (x, y) => star(x, y, 9, '#ffe27a'),
    sled: (x, y) => o(x, y, 8, 8, '#bfe9ff', 2.6) + flake(x, y, 6, '#fff', 1.8),
    spa: (x, y) => o(x, y, 7, 6, '#ffb08a', 2.6) + p(`M${x - 3} ${y - 9}q-3 -4 0 -7M${x + 4} ${y - 9}q-3 -4 0 -7`, 'none', 2.2),
    boss: (x, y) => gem(x, y, 9, '#ff5a6e') + shine(`M${x - 3} ${y}L${x} ${y - 4}`, 2.4),
  }
  const wood = '#a4683c',
    gold = '#f5c04a',
    steel = '#dfe9f2'
  const grip = (y, end, c = '#7d4a32') => p(`M45 ${y}H55V${end}H45Z`, c) + p(`M45 ${y + 7}L55 ${y + 12}M45 ${y + 16}L55 ${y + 21}`, 'none', 2)
  const pole = (y, end, c = wood) => p(`M46 ${y}H54V${end}Q50 ${end + 5} 46 ${end}Z`, c) + shine(`M48.5 ${y + 6}V${end - 8}`, 2, 0.35)

  // 무기는 똑바로 세워 그린 뒤 비스듬히 눕힌다.
  const weapons = {
    blade: (a, b, m) => p('M43 66Q30 34 48 -12Q66 22 58 66Z', a) + shine('M46 54Q40 28 49 4', 4) + p('M54 60Q58 34 52 8', 'none', 2, `stroke="${tone(a, -0.35)}"`) + p('M30 64Q50 76 70 64L68 74Q50 84 32 74Z', b) + grip(76, 100) + o(50, 105, 7, 6, b) + m(50, 71),
    great: (a, b, m) => p('M34 64V6L50 -14L66 6V64Z', a) + p('M50 -10V62', 'none', 2.4) + shine('M40 58V10L46 1', 4) + `<path d="M50 14V22M46 30H54M50 38V48" stroke="${tone(b, 0.35)}" stroke-width="5" fill="none"/>` + p('M22 62H78L72 75H28Z', b) + grip(75, 101) + gem(50, 107, 8, b) + m(50, 68),
    axe: (a, b, m) => pole(-4, 104) + p('M54 2Q86 -8 88 26Q86 54 54 44Q64 24 54 2Z', a) + p('M46 6Q20 -2 16 24Q18 46 46 40Q38 24 46 6Z', tone(a, -0.12)) + shine('M80 8Q86 26 78 42', 4) + p('M41 0H59V48H41Z', b) + m(50, 24),
    hammer: (a, b, m) => pole(20, 104) + p('M20 -6L80 -6L88 12L80 34H20L12 12Z', a) + p('M30 -6L26 12L34 34M70 -6L76 12L66 34', 'none', 2.4) + shine('M24 2H48', 4.4) + p('M40 -10H60V38H40Z', b) + m(50, 13),
    spear: (a, b, m) => pole(26, 108) + p('M50 -16Q64 8 56 32H44Q36 8 50 -16Z', a) + p('M42 30Q22 24 24 0Q34 8 40 20M58 30Q78 24 76 0Q66 8 60 20', a) + shine('M46 24Q42 8 49 -4', 3.6) + p('M38 30H62V40H38Z', b) + m(50, 48),
    icicle: (a, b, m) => pole(30, 108, '#7aa7c7') + p('M50 -18L62 14L56 34H44L38 14Z', '#c9f1ff') + p('M40 32L26 6L42 20M60 32L74 6L58 20', '#9adcf7') + shine('M46 26L43 12L49 -4', 4) + p('M38 32H62V42H38Z', '#fff') + m(50, 52),
    scythe: (a, b, m) => pole(-2, 106) + p('M44 0Q82 -20 98 26Q76 8 50 20Z', a) + shine('M60 1Q80 0 90 14', 3.6) + p('M40 -4H60V24H40Z', b) + [30, 40, 50].map((y, i) => leaf(54, y + 34, 60 + i * 12, '#ffd84a', 0.6)).join('') + m(50, 10),
    pan: (a, b, m) => p('M45 46H55V104Q50 110 45 104Z', wood) + o(50, 18, 32, 32, '#4d4a58') + o(50, 18, 23, 23, '#6c6878') + shine('M34 12Q38 0 50 -2', 4.4, 0.5) + o(43, 20, 6, 7, '#c98147', 2.6) + o(58, 25, 6, 7, '#c98147', 2.6) + o(56, 9, 5, 6, '#c98147', 2.6) + p('M40 46H60V56H40Z', b) + m(50, 70),
    bow: (a, b, m) => `<path d="M40 -12Q86 48 40 110" fill="none" stroke="${ink}" stroke-width="15"/><path d="M40 -12Q86 48 40 110" fill="none" stroke="${a}" stroke-width="8.5"/>` + p('M40 -12L40 110', 'none', 2.2, 'stroke="#fff7dc"') + shine('M50 6Q70 46 52 86', 2.4, 0.5) + p('M12 49H84', 'none', 5) + p('M86 49L72 41V57Z', steel, 2.6) + p('M8 43L20 49L8 55Z', '#fff', 2.4) + leaf(44, 0, 60, b) + leaf(44, 98, 120, b) + m(62, 49),
    cannon: (a, b, m) => p('M30 -8H70L66 64Q50 74 34 64Z', a) + p('M26 -14H74V2H26Z', b) + o(50, -13, 18, 4, '#45283a', 2.6) + p('M32 28L68 20M33 44L67 36', 'none', 7, `stroke="${tone(b, 0.2)}"`) + shine('M38 8V52', 4.4, 0.5) + p('M42 68H58V98Q50 106 42 98Z', wood) + star(34, -30, 6, '#ffd23f', 2.2) + star(62, -28, 5, '#7de0f2', 2.2) + o(49, -34, 3, 3, '#ff6fa5', 2) + m(50, 32),
    staff: (a, b, m) => pole(28, 108) + `<path d="M50 34Q24 22 34 0Q44 -16 60 -8Q74 2 64 14Q56 20 52 12" fill="none" stroke="${ink}" stroke-width="14"/><path d="M50 34Q24 22 34 0Q44 -16 60 -8Q74 2 64 14Q56 20 52 12" fill="none" stroke="${wood}" stroke-width="7.5"/>` + o(50, 3, 9, 9, a) + shine('M45 1Q46 -3 50 -3', 2.6) + leaf(66, -2, 40, b) + leaf(36, 14, -70, b, 0.8) + m(50, 44),
    orb: (a, b, m) => p('M32 40Q50 58 68 40L62 62H38Z', b) + pole(58, 108, tone(b, -0.35)) + o(50, 14, 30, 30, a) + `<path d="M26 20Q50 36 74 8" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="5"/>` + star(54, 12, 9, '#fff6c2', 2) + shine('M30 8Q36 -8 50 -10', 4.6) + o(38, 26, 2.4, 2.4, '#fff', 0) + m(50, 52),
    fan: (a, b, m) => p('M50 78L8 22Q22 -8 50 -10Q78 -8 92 22Z', a) + p('M50 78L22 4M50 78L38 -7M50 78L62 -7M50 78L78 4', 'none', 2.4) + `<path d="M14 24Q30 0 50 -1Q70 0 86 24" fill="none" stroke="${b}" stroke-width="7"/>` + shine('M24 20Q34 8 46 6', 3.4) + p('M45 70H55V100Q50 106 45 100Z', wood) + m(50, 52),
  }
  const body = (a, b, front) => p('M30 22L42 14Q50 24 58 14L70 22L90 38L80 54L72 48V88Q50 96 28 88V48L20 54L10 38Z', a) + shine('M33 30Q32 50 33 78', 3.4, 0.45) + front
  const armors = {
    cloak: (a, b) => p('M50 10Q74 14 82 44Q86 74 78 92L66 84L56 93L46 85L34 93L22 86Q14 70 18 44Q26 14 50 10Z', a) + p('M50 12Q64 18 62 34Q50 42 38 34Q36 18 50 12Z', tone(a, -0.45)) + [[34, 54, -20], [50, 66, 10], [66, 56, 30], [40, 80, -10], [62, 80, 14]].map(([x, y, r], i) => leaf(x, y, r, i % 2 ? b : tone(a, 0.35), 0.85)).join('') + o(50, 40, 6, 6, b),
    scale: (a, b) => body(a, b, [0, 1, 2, 3].map((r) => [0, 1, 2, 3].map((c) => p(`M${31 + c * 11 - (r % 2) * 3} ${34 + r * 13}q5.5 13 11 0`, r % 2 ? tone(a, 0.45) : '#ffb27c', 2.2)).join('')).join('') + p('M28 80Q50 89 72 80', 'none', 4)),
    apron: (a, b) => p('M34 12H66V44L82 52V88Q50 98 18 88V52L34 44Z', b) + p('M34 12Q50 -4 66 12', 'none', 5) + p('M34 44H66', 'none', 2.6) + p('M34 58H66V76Q50 82 34 76Z', a) + shine('M26 60V80', 3.4, 0.7) + o(50, 27, 6, 7, '#c98147', 2.6) + p('M43 24Q50 14 57 24Z', '#6e3d22', 2.6) + star(50, 67, 6, b, 2),
    party: (a, b) => body(a, b, p('M50 24L38 18L44 50L50 88L56 50L62 18Z', '#fff7e2') + [44, 58, 72].map((y) => star(50, y, 5, b, 2)).join('') + p('M50 27L40 21V33ZM50 27L60 21V33Z', b, 2.4) + p('M28 74Q50 82 72 74', 'none', 5, `stroke="${b}"`)),
    plate: (a, b) => body(tone(a, 0.1), b, p('M34 34Q50 44 66 34V62Q50 72 34 62Z', tone(a, 0.35)) + `<path d="M50 40L42 50L58 56L50 65" stroke="${b}" stroke-width="4.4" fill="none"/>` + p('M30 74H70M31 82H69', 'none', 2.6)) + p('M10 38L30 20L38 34L20 54Z', b) + p('M90 38L70 20L62 34L80 54Z', b),
    fur: (a, b) => body(a, b, p('M50 26V88', 'none', 2.6) + [46, 60, 74].map((y) => o(57, y, 3, 3, '#fff', 2)).join('') + flake(39, 56, 8, '#fff', 2.4)) + ['30 21', '39 25', '50 28', '61 25', '70 21'].map((s) => { const [x, y] = s.split(' '); return o(+x, +y, 9, 8, '#fff', 2.6) }).join('') + p('M26 84Q50 98 74 84', 'none', 8, 'stroke="#fff"'),
    meteor: (a, b) => body(b, a, `<path d="M34 34L46 48L38 62L52 74M64 36L56 50L66 64" fill="none" stroke="${a}" stroke-width="5"/>` + o(50, 46, 9, 9, a) + o(50, 46, 4, 4, '#fff2b8', 0)) + p('M8 40L22 10L40 30L20 56Z', tone(b, 0.12)) + p('M92 40L78 10L60 30L80 56Z', tone(b, 0.12)) + p('M18 34L28 26M82 34L72 26', 'none', 4, `stroke="${a}"`),
  }
  const helms = {
    hood: (a, b) => p('M50 8Q86 12 84 58L78 88Q50 78 22 88L16 58Q14 12 50 8Z', a) + p('M50 28Q70 30 68 62Q50 72 32 62Q30 30 50 28Z', tone(a, -0.5)) + shine('M28 40Q30 22 44 17') + leaf(30, 22, -30, b) + leaf(68, 20, 40, b, 0.9) + o(48, 16, 5, 5, '#e2445c', 2.4) + p('M36 80Q50 74 64 80', 'none', 3),
    miner: (a, b) => p('M18 60Q16 18 50 16Q84 18 82 60Z', '#f7b733') + p('M10 58Q50 74 90 58L88 72Q50 86 12 72Z', '#e3942a') + p('M42 17Q50 12 58 17L60 56H40Z', '#ffd879') + shine('M27 50Q27 32 38 26') + o(50, 40, 13, 13, steel) + gem(50, 40, 9, b),
    straw: (a, b) => o(50, 66, 46, 17, a) + p('M26 62Q24 22 50 22Q76 22 74 62Q50 72 26 62Z', tone(a, 0.25)) + p('M26 50Q50 62 74 50V62Q50 72 26 62Z', '#d9534a') + p('M34 34Q50 40 66 34M31 43Q50 50 69 43M14 66Q50 84 86 66', 'none', 2) + shine('M34 40Q35 29 44 27') + leaf(70, 56, 40, '#8fd14f') + o(66, 57, 5, 5, '#ff9d3c', 2.4),
    captain: (a, b) => p('M10 46Q50 -6 90 46Q74 40 50 42Q26 40 10 46Z', '#274a78') + p('M10 46Q50 34 90 46Q86 60 74 62Q50 54 26 62Q14 60 10 46Z', '#1d3557') + p('M12 47Q50 35 88 47', 'none', 5, `stroke="${gold}"`) + star(50, 31, 10, a) + p('M84 40Q104 22 86 10Q92 26 76 32Z', '#fff', 2.6) + shine('M26 34Q36 22 46 18'),
    wizard: (a, b) => p('M50 -2Q44 30 24 66Q50 78 76 66Q64 32 78 14Q62 14 50 -2Z', a) + o(50, 72, 44, 14, tone(a, -0.15)) + p('M25 62Q50 74 75 62V70Q50 82 25 70Z', b) + star(48, 44, 8, b) + star(60, 26, 5, '#fff', 2) + star(80, 13, 8, b) + shine('M36 56Q46 34 48 18', 3, 0.5),
    towel: (a, b) => p('M20 62Q16 24 50 22Q84 24 80 62Q50 74 20 62Z', '#fffaf0') + p('M20 48Q-2 40 6 56Q12 70 24 60ZM80 48Q102 40 94 56Q88 70 76 60Z', '#fffaf0') + p('M20 54Q50 68 80 54M22 46Q50 58 78 46', 'none', 4, `stroke="${a}"`) + p('M10 53Q14 52 17 56M90 53Q86 52 83 56', 'none', 2.4) + shine('M32 38Q36 29 46 28') + p('M38 14q-6 -7 0 -13M52 12q-6 -7 0 -13M66 14q-6 -7 0 -13', 'none', 3.4, 'stroke="#b8d6d2"'),
    altar: (a, b) => p('M20 76L14 30L32 44L36 12L50 34L64 12L68 44L86 30L80 76Q50 90 20 76Z', a) + p('M19 66Q50 80 81 66L80 78Q50 92 20 78Z', b) + p('M36 12L50 34L64 12L58 52H42Z', '#ffd24a') + gem(50, 56, 10, '#fff0a0') + o(30, 62, 4, 4, '#ffd24a', 2.4) + o(70, 62, 4, 4, '#ffd24a', 2.4) + shine('M24 60L20 42'),
  }
  const hook = p('M50 16Q42 2 54 2Q64 4 58 14', 'none', 3)
  const twin = (s) => `<g transform="translate(-20 4)">${hook}${s}</g><g transform="translate(20 -2)">${hook}${s}</g>`
  const chain = `<path d="M14 10Q20 56 50 60Q80 56 86 10" fill="none" stroke="${ink}" stroke-width="9"/><path d="M14 10Q20 56 50 60Q80 56 86 10" fill="none" stroke="${gold}" stroke-width="4.4" stroke-dasharray="7 4"/>`
  const band = (c) => `<ellipse cx="50" cy="62" rx="27" ry="29" fill="none" stroke="${ink}" stroke-width="17"/><ellipse cx="50" cy="62" rx="27" ry="29" fill="none" stroke="${c}" stroke-width="10"/>` + `<path d="M27 74Q22 62 27 48" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="3.4"/>`
  const strap = (a, b, front) => p('M4 38Q50 54 96 38L94 64Q50 80 6 64Z', a) + p('M7 44Q50 60 93 44M8 59Q50 74 92 59', 'none', 2, 'stroke-dasharray="4 4"') + front
  const trinkets = {
    acorn: (a, b) => twin(o(50, 44, 11, 15, '#e0944a') + p('M37 38Q36 24 50 23Q64 24 63 38Q50 44 37 38Z', '#7d4a2c') + shine('M43 48Q43 54 47 56', 2.6)),
    berry: (a, b) => twin(o(43, 40, 8, 8, '#ff5d74') + o(57, 40, 8, 8, '#ff5d74') + o(50, 51, 8, 8, '#e2405a') + leaf(50, 32, -60, b, 0.8) + leaf(50, 32, 60, b, 0.8) + shine('M40 38L42 36', 2.4)),
    moon: (a, b) => twin(p('M56 22Q36 24 36 42Q38 60 58 60Q46 52 46 40Q46 30 56 22Z', b) + star(58, 40, 7, '#fff', 2)),
    butterfly: (a, b) => twin(p('M50 40Q34 18 28 32Q28 44 50 44Q32 48 36 60Q46 64 50 46Q54 64 64 60Q68 48 50 44Q72 44 72 32Q66 18 50 40Z', a, 2.8) + o(37, 34, 3, 3, b, 0) + o(63, 34, 3, 3, b, 0) + p('M50 34V54', 'none', 4)),
    pearl: (a, b) => chain + [[26, 46], [38, 58], [62, 58], [74, 46]].map(([x, y]) => o(x, y, 7, 7, '#f2fcff', 2.8)).join('') + o(50, 72, 14, 14, '#f7ffff') + shine('M42 70Q43 62 50 62', 3.4) + p('M42 80Q50 84 57 79', 'none', 2.4, `stroke="${a}"`),
    anchor: (a, b) => chain + o(50, 58, 6, 6, 'none', 5) + p('M46 64H54V82Q64 80 66 70L74 74Q70 94 50 96Q30 94 26 74L34 70Q36 80 46 82Z', steel) + p('M38 68H62', 'none', 7) + p('M38 68H62', 'none', 3, `stroke="${b}"`) + star(50, 76, 6, a, 2.2),
    dragon: (a, b) => chain + p('M50 54Q72 62 66 82Q60 96 50 98Q40 96 34 82Q28 62 50 54Z', a) + [[50, 66], [42, 76], [58, 76], [50, 86]].map(([x, y]) => p(`M${x - 7} ${y}q7 12 14 0Z`, b, 2.2)).join('') + p('M34 60L22 52L28 68M66 60L78 52L72 68', gold, 2.8),
    ribbon: (a, b) => band(gold) + p('M50 30L24 12Q18 30 28 46ZM50 30L76 12Q82 30 72 46Z', a) + o(50, 30, 8, 8, b) + shine('M28 22L36 28', 2.6),
    rune: (a, b) => band('#8f86b8') + p('M34 14H66L72 30L50 48L28 30Z', a) + `<path d="M50 18L43 26L57 31L50 39" stroke="${b}" stroke-width="4" fill="none"/>` + shine('M35 28L40 18', 2.6),
    blood: (a, b) => band('#6b4457') + o(50, 26, 20, 20, a) + p('M58 10Q42 12 42 27Q43 42 60 42Q50 36 50 26Q50 16 58 10Z', '#ffc2cb', 2) + p('M28 38L22 48L34 44M72 38L78 48L66 44', gold, 2.6),
    belt: (a, b) => strap('#8a5636', a, [18, 32, 68, 82].map((x, i) => gem(x, 53 + (x > 20 && x < 80 ? 4 : 0), 7, i % 3 ? b : '#ffd24a')).join('') + p('M38 42H62V74H38Z', gold) + gem(50, 58, 11, b)),
    stone: (a, b) => strap('#7d5a4a', a, [17, 30, 70, 83].map((x) => o(x, 54 + (x > 20 && x < 80 ? 4 : 0), 7, 6, '#c9c3bb', 2.6)).join('') + o(50, 58, 17, 15, '#ded7cd') + o(50, 58, 9, 8, a, 2.6) + p('M42 36q-5 -7 0 -13M52 36q-5 -7 0 -13', 'none', 3.4, `stroke="${b}"`)),
    thorn: (a, b) => strap(b, a, [14, 28, 72, 86].map((x, i) => p(`M${x - 6} ${42 + (i % 3 ? 5 : 0)}l6 -14l6 14Z`, '#dff0a8', 2.6)).join('') + [0, 72, 144, 216, 288].map((r) => `<g transform="rotate(${r} 50 58)">${o(50, 45, 9, 10, a, 2.8)}</g>`).join('') + o(50, 58, 8, 8, '#ffd24a', 2.8)),
    sun: (a, b) => [...Array(8)].map((_, i) => `<g transform="rotate(${i * 45} 50 50)">${p('M42 24L50 6L58 24Z', i % 2 ? b : a, 2.8)}</g>`).join('') + o(50, 50, 27, 27, '#ffd84a') + o(50, 50, 17, 17, '#fff1a6', 2.4) + p('M42 48v3M58 48v3M44 57Q50 62 56 57', 'none', 3),
    cup: (a, b) => o(50, 50, 42, 42, b) + o(50, 50, 33, 33, '#fffaf0', 2.6) + p('M30 44H62V56Q62 70 46 70Q30 70 30 56Z', a) + p('M62 48Q74 46 72 56Q70 63 61 61', 'none', 4) + p('M40 38q-4 -6 0 -11M51 38q-4 -6 0 -11', 'none', 3, 'stroke="#c08a5c"') + shine('M35 50V58', 3),
    snow: (a, b) => p('M50 4L62 16H78L82 32L96 50L82 68L78 84H62L50 96L38 84H22L18 68L4 50L18 32L22 16H38Z', a) + o(50, 50, 30, 30, '#eafaff', 2.6) + flake(50, 50, 22, '#4fa9dc', 4),
    crown: (a, b) => o(50, 52, 42, 42, '#4b2d5e') + [0, 1, 2, 3, 4, 5].map((i) => { const r = (i * Math.PI) / 3 - Math.PI / 2; return gem(50 + Math.cos(r) * 32, 52 + Math.sin(r) * 32, 8, ['#ff6a3a', '#2fb1d6', '#e23b5a', '#f078a8', '#ffb04a', '#c59bff'][i]) }).join('') + star(50, 52, 20, '#ffd24a') + p('M34 12L30 -4L42 4L50 -8L58 4L70 -4L66 12Z', gold, 3),
  }
  const wrap = (s, box = '0 0 100 100') => `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="${box}" stroke="${ink}" stroke-linejoin="round" stroke-linecap="round" fill="none">${s}</svg>`
  const key = (g) => Raid.contents[g.group]?.key
  function draw(i) {
    const g = gear[i],
      [a, b] = g.colors,
      { look } = g
    if (g.weapon) {
      const metal = { great: tone(a, 0.45), blade: tone(b, 0.7), axe: tone(a, 0.25), hammer: a, spear: tone(a, 0.45), scythe: steel }[look] || a
      return wrap(`<g transform="translate(-3 3) rotate(45 50 50)">${weapons[look](metal, b, charms[key(g)])}</g>`, '-13 -13 126 126')
    }
    return wrap((armors[look] || helms[look] || trinkets[look])(a, b), '-3 -7 106 106')
  }
  // 재료는 놀이마다 모양이 다르다.
  const lumps = {
    leaf: (a, b) => p('M50 94Q12 62 48 6Q90 56 50 94Z', b) + p('M50 92Q46 60 49 24M48 66L34 54M49 52L62 42M49 78L66 66', 'none', 2.8) + shine('M40 58Q38 44 46 32', 4),
    pearl: (a, b) => p('M8 54Q14 90 50 90Q86 90 92 54Q50 72 8 54Z', a) + p('M20 60L24 82M36 65L38 88M64 65L62 88M80 60L76 82', 'none', 2.4) + o(50, 44, 25, 25, '#f7ffff') + shine('M36 40Q38 28 50 26', 5),
    sap: (a, b) => p('M50 8Q80 48 78 66Q74 92 50 92Q26 92 22 66Q20 48 50 8Z', b) + shine('M34 66Q32 54 42 40', 5) + leaf(52, 78, 20, a, 1.3),
    core: (a, b) => p('M18 40L38 12L72 16L90 46L76 82L36 90L12 68Z', a) + p('M38 34L58 30L70 50L56 70L36 62Z', b) + p('M18 40L38 34L38 12M72 16L58 30M90 46L70 50M76 82L56 70M36 90L36 62L12 68', 'none', 2.4) + shine('M43 40L56 37', 4),
    wheat: (a, b) => p('M50 96Q46 60 52 30', 'none', 6, 'stroke="#a8782a"') + [[-32, 72], [-32, 56], [-32, 40], [32, 72], [32, 56], [32, 40], [0, 32]].map(([r, y]) => leaf(51, y, r, a, 1.25)).join(''),
    syrup: (a, b) => p('M36 8H64V24Q82 32 82 54V80Q82 92 68 92H32Q18 92 18 80V54Q18 32 36 24Z', b) + p('M18 52Q34 44 50 52Q66 60 82 52V80Q82 92 68 92H32Q18 92 18 80Z', a) + p('M33 4H67V16H33Z', '#8a5636') + shine('M27 44V72', 4.4) + o(50, 72, 9, 10, '#e0944a', 2.6) + p('M40 68Q50 54 60 68Z', '#6e3d22', 2.6),
    coral: (a, b) => `<path d="M50 92V44M50 66Q28 62 26 30M50 58Q74 56 76 24M36 54Q18 54 14 40M66 48Q88 50 88 38M50 48V14" fill="none" stroke="${ink}" stroke-width="17"/><path d="M50 92V44M50 66Q28 62 26 30M50 58Q74 56 76 24M36 54Q18 54 14 40M66 48Q88 50 88 38M50 48V14" fill="none" stroke="${a}" stroke-width="10"/>` + star(70, 74, 12, '#ffe27a'),
    ribbon: (a, b) => p('M50 46L28 92L44 84L52 96L56 60M50 46L74 90L60 84L52 94', tone(a, -0.15)) + p('M50 42L14 16Q6 40 18 64ZM50 42L86 16Q94 40 82 64Z', a) + o(50, 42, 12, 12, b) + shine('M20 28L32 36', 4),
    rune: (a, b) => p('M26 12L70 8L88 40L78 88L30 92L12 52Z', a) + `<path d="M38 26L62 38L38 50L62 62L38 74" fill="none" stroke="${b}" stroke-width="7"/>` + shine('M27 24L20 46', 4, 0.5),
    star: (a, b) => star(50, 52, 44, b, 3.6) + p('M50 10L50 52L90 40M50 52L78 88M50 52L24 88M50 52L10 40', 'none', 2.2) + shine('M42 36L47 24', 5),
    frost: (a, b) => p('M50 2L72 34L62 94H38L28 34Z', a) + p('M28 34L50 44L72 34M50 44V94', 'none', 2.6) + p('M24 92L8 62L26 50L38 90ZM76 92L92 62L74 50L62 90Z', '#d6f4ff') + shine('M38 40L48 18', 5),
    steam: (a, b) => o(50, 68, 40, 24, '#d8cfc6') + o(50, 64, 24, 12, a) + shine('M20 62Q26 52 38 50', 4.4) + p('M34 38q-9 -10 0 -20t0 -18M52 36q-9 -10 0 -20t0 -18M70 38q-9 -10 0 -20t0 -18', 'none', 4.6, `stroke="${b}"`),
    heart: (a, b) => p('M50 90Q6 58 14 30Q28 6 50 28Q72 6 86 30Q94 58 50 90Z', b) + `<path d="M50 30L42 46L56 56L46 78M24 34L32 46M78 36L68 50" fill="none" stroke="${a}" stroke-width="6"/>` + shine('M24 28Q30 20 38 24', 4, 0.5),
    fang: (a, b) => p('M50 6Q92 26 82 62Q70 90 50 96Q30 90 18 62Q8 26 50 6Z', a) + p('M50 22Q74 36 66 60Q60 74 50 78Q40 74 34 60Q26 36 50 22Z', b, 2.8) + shine('M24 44Q26 28 38 20', 5),
    crimson: (a, b) => p('M66 6Q18 10 16 52Q20 92 66 94Q36 78 38 48Q40 22 66 6Z', a) + shine('M28 56Q26 34 40 22', 5) + star(68, 44, 13, '#ffc2cb'),
    thorn: (a, b) => p('M50 4Q58 40 88 92Q50 78 12 92Q42 40 50 4Z', b) + p('M50 24Q54 50 68 78Q50 70 32 78Q46 50 50 24Z', a, 2.6) + shine('M34 70Q44 50 48 34', 4),
    meteor: (a, b) => p('M92 6L58 30L70 12ZM96 24L66 42L98 40Z', a, 2.8) + p('M24 32L54 24L78 46L74 78L44 92L14 76L10 50Z', b) + `<path d="M28 46L44 54L36 70M56 40L62 58L54 76" fill="none" stroke="${a}" stroke-width="6"/>` + shine('M22 46L34 36', 4, 0.5),
    dream: (a, b) => p('M50 48Q20 4 8 26Q8 50 46 54Q14 60 22 84Q42 92 50 58Q58 92 78 84Q86 60 54 54Q92 50 92 26Q80 4 50 48Z', a) + o(24, 32, 7, 7, b, 2.4) + o(76, 32, 7, 7, b, 2.4) + p('M50 36V74', 'none', 8) + p('M50 38Q44 22 36 20M50 38Q56 22 64 20', 'none', 3),
  }
  // 보스 원정의 속성 문양
  const signs = {
    leaf: 'M50 86Q16 62 50 12Q84 62 50 86ZM50 78V38',
    fire: 'M50 8Q56 30 74 44Q90 74 50 92Q10 74 28 42Q34 54 40 52Q38 26 50 8Z',
    water: 'M50 8Q84 50 80 66Q74 92 50 92Q26 92 20 66Q16 50 50 8Z',
    rock: 'M14 66L32 26L66 20L88 58L74 86H28Z',
    light: 'M50 6L60 38L94 50L60 62L50 94L40 62L6 50L40 38Z',
    dark: 'M66 8Q16 14 18 54Q24 94 74 90Q42 76 44 46Q46 24 66 8Z',
  }
  const uri = (svg) => "url('data:image/svg+xml," + encodeURIComponent(svg).replace(/'/g, '%27') + "')"
  const cache = {}
  function tag(name, make, cls) {
    const e = document.createElement('span')
    e.className = cls
    e.style.backgroundImage = cache[name] ??= uri(make())
    e.ariaHidden = 'true'
    return e
  }
  function relic(id, cls) {
    const e = document.createElement('span')
    e.className = cls
    e.style.backgroundImage = 'url(art/expedition/' + id + '.webp)'
    e.style.imageRendering = 'auto'
    e.ariaHidden = 'true'
    return e
  }
  const baseItem = (i,grade=S.raid.items[i]?.grade,stars=Raid.stars(S.raid.items[i])) => grade===3 && gear[i]?.ascArt
    ? StarArt.icon(relic(gear[i].ascArt,'equipment relic-art asc-relic'),i,stars||1)
    : i >= 0 && i < 58
    ? relic('gear-' + i, 'equipment relic-art')
    : tag('g' + i, () => draw(i), 'equipment relic-art')
  function item(i,grade=S.raid.items[i]?.grade,stars,myth=!!S.raid.items[i]?.myth){
    if(grade===3 && myth && Raid.relicFor(i))return MythArt.icon(i,stars||Raid.stars(S.raid.items[i])||1)
    return baseItem(i,grade,stars)
  }
  const material = (k) => tag('p' + k, () => wrap(lumps[k](...parts[k].colors), '-3 -3 106 106'), 'part-art')
  const illustrated = new Set(["leaf","pearl","sap","core","wheat","syrup","coral","ribbon","rune","star","frost","steam"])
  const part = (k) => illustrated.has(k) || Raid.trophies.some(([key]) => k === key) ? relic(k, 'part-art') : material(k)
  // 상점에서 파는 물약과 강화석
  // 주문서는 색 띠와 글씨로 종류를 알린다.
  function scroll(k) {
    const { color, mark, rate } = Raid.scrolls[k], word = mark || rate + '%'
    if (k === 'shammer') return tag('q' + k, () => wrap(p('M40 44L54 58L26 92Q16 96 10 88Q6 82 12 76Z', '#8a5636') + p('M34 22L58 6L92 40L76 64L64 52L52 56L40 44L46 34Z', color) + shine('M50 20L62 14', 5)), 'part-art market-art')
    if (k === 'sward') return tag('q' + k, () => wrap(p('M50 6L86 20V50Q84 80 50 96Q16 80 14 50V20Z', color) + p('M50 22L72 31V50Q70 69 50 80Q30 69 28 50V31Z', '#fff3cf', 3) + p('M38 50L48 61L64 40', 'none', 7, 'stroke="#2c6f60"')), 'part-art market-art')
    return tag('q' + k, () => wrap(p('M20 18H80V82H20Z', '#fff1cb') + p('M20 58H80V78H20Z', color, 3) + p('M12 10H88Q96 18 88 27H12Q4 18 12 10Z', '#eac98d') + p('M12 76H88Q96 84 88 93H12Q4 84 12 76Z', '#eac98d') + o(12, 18, 5, 8, color, 3) + o(88, 18, 5, 8, color, 3) + `<text x="50" y="52" text-anchor="middle" font-family="sans-serif" font-weight="900" font-size="${word.length > 3 ? 21 : 25}" fill="${ink}">${word}</text>`), 'part-art market-art')
  }
  const good = (k) => (Raid.scrolls[k] ? scroll(k) : relic(k, 'part-art market-art'))
  const sign = (k) => {
    const e = document.createElement('i')
    e.className = 'type-sign type-' + k
    e.style.setProperty('--type', elements[k][1])
    e.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="${signs[k]}" fill="#fff" stroke="#fff" stroke-width="7" stroke-linejoin="round"/></svg>`
    return e
  }
  return { item, part, good, sign, tone }
})()
