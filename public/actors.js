// 귀, 꼬리, 얼굴 무늬는 종별로 그리고 의상과 작업 도구는 같은 관절을 사용한다.
const Actors = (() => {
  const cast = [
    ['토리', '다람쥐', '#e59544', '#924122'],
    ['루루', '토끼', '#fff4ea', '#f6b1ac'],
    ['마루', '곰', '#c18051', '#78412d'],
    ['밤이', '고양이', '#9295bb', '#54567a'],
    ['콩이', '개구리', '#9bdd71', '#439453'],
    ['두부', '강아지', '#fff2ca', '#bc713a'],
    ['단풍', '여우', '#ff8944', '#893823'],
    ['모카', '너구리', '#c6aa90', '#634454'],
    ['보리', '병아리', '#ffda50', '#f68b28'],
    ['설기', '판다', '#fffdf0', '#423544'],
  ]
  const colors = ['#219c84', '#f16454', '#ffb529', '#539bff', '#ab80ed', '#ff89ac']
  const cream = '#fff3d5',
    ink = '#412534',
    pink = '#ff9a90'
  // [업적 번호, 골드]. 순서는 cast와 같고 첫 캐릭터는 처음부터 쓸 수 있다.
  const locks = [
    null,
    [2, 400],
    [3, 1500],
    [12, 2000],
    [6, 800],
    [10, 1200],
    [4, 3200],
    [11, 2400],
    [9, 600],
    [16, 6000],
  ]
  // 한 번 열린 캐릭터 번호는 S.cast에 남겨 이후 업적 수치와 관계없이 유지한다.
  const owns = (i) => i === 0 || (Array.isArray(S.cast) && S.cast.includes(i))
  const grant = (i) => {
    S.cast = [...(Array.isArray(S.cast) ? S.cast : []), i]
  }
  let progress, wardrobeTick
  // 업적 목록을 불러온 뒤 awards.js가 호출한다. 달성한 업적의 캐릭터를 무료로 연다.
  function sync(source) {
    const first = !progress
    progress = source
    let changed = false
    locks.forEach((lock, i) => {
      if (!lock || owns(i)) return
      const { n, goal } = progress(lock[0])
      if (n < goal) return
      grant(i)
      changed = true
    })
    if (first && cast[S.partyIcon] && !owns(S.partyIcon)) {
      const name = cast[S.partyIcon][0]
      S.partyIcon = 0
      say(name + ' 해금 전까지 토리와 함께해요 · 꾸미기에서 조건 확인')
      changed = true
    }
    if (changed) save()
    if (first) refresh()
    else syncEquipment()
    wardrobeTick?.()
  }
  function buy(i) {
    // 확인하는 사이 업적을 달성했다면 골드를 쓰지 않는다.
    sync(progress)
    if (owns(i) || S.gold < locks[i][1]) return false
    S.gold -= locks[i][1]
    grant(i)
    return true
  }
  const reward = (badge) => {
    const i = locks.findIndex((lock) => lock?.[0] === badge)
    return i < 0 ? '' : cast[i][0]
  }
  const profile = () => ({
    icon: String(cast[S.partyIcon] && owns(S.partyIcon) ? S.partyIcon : 0),
    wear: /^[0-5][0-3][0-3]$/.test(S.wear) ? S.wear : '010',
  })
  // 항구에서 동행을 선택한 동물도 보행 관절을 공유한다.
  const companions = [
    [2, '#b5784d', '#784331'],
    [1, '#eeeefe', '#9faac7'],
    [2, '#ebc091', '#784133'],
    [5, '#e5a46a', '#925037'],
    [9, '#a77962', '#623f38'],
    [6, '#f4faff', '#9eacd5'],
  ]
  // 앞 두 자리는 무기, 뒤 열네 자리는 방어구와 장신구. 00은 빈 슬롯이다.
  const gearCode = () => Outfit.encode(S.raid,'weapon') + Outfit.snapshot(S.raid)
  const lookKey = (p) => [p.icon,p.wear,p.kit || '',p.glints || '',p.honor||0].join(':')
  function visitor(p) {
    const code = typeof p.kit === 'string' && /^[0-9]{16}$/.test(p.kit) ? p.kit : ''
    return {
      icon:p.icon, wear:p.wear, glints:p.glints,
      townWeapon:Outfit.decode(code.slice(0,2),'weapon').id,
      townGrade:Outfit.decode(code.slice(0,2),'weapon').grade,
      outfit:code.slice(2),
    }
  }
  function redress(actor,look) {
    const next = sprite(look)
    actor.replaceChildren(...next.childNodes)
    for (const cls of ['armored','outfitted','town-armed']) actor.classList.toggle(cls,next.classList.contains(cls))
    if (look) delete actor.dataset.townSelf
    else actor.dataset.townSelf = next.dataset.townSelf
  }
  function townLook() {
    return { ...profile(), outfit: Outfit.snapshot(S.raid), glints: GearLight.snapshot(S.raid), townWeapon: S.raid.weapon, townGrade:S.raid.items[S.raid.weapon]?.grade }
  }
  function townKey() {
    const p = townLook()
    return [p.icon,p.wear,p.outfit,p.townWeapon,p.townGrade,p.glints,window.Awards?.publicHonor()||0].join(':')
  }
  function sprite(look, facing) {
    const { icon, wear, pet, outfit, townWeapon, townGrade, glints } = look?.kit ? visitor(look) : look ?? townLook()
    const rankAura=HonorArt.art(look?look.honor:window.Awards?.publicHonor())
    const levels = GearLight.read(glints)
    const weapon = Outfit.weapon(townWeapon,levels.weapon,townGrade,levels.stars.weapon,levels.myth.weapon)
    const aura = SetWings.active(outfit,levels.stars,townWeapon ?? look?.gear,townGrade ?? (look?.ascended ? 3 : 0))
    const [i, fur, dark] = companions[pet] || [+icon, ...(cast[icon] || cast[0]).slice(2)]
    const kit = outfit ? Outfit.layers(outfit,levels) : null
    const [shirt, cap, trinket] = [...(wear || '010')].map(Number)
    const hat = kit?.hat ? 0 : cap
    const charm = kit?.neck && trinket === 3 ? 0 : trinket
    const cloth = colors[shirt]
    const path = (d, fill = 'none', w = 2.6) =>
      `<path d="${d}" fill="${fill}" stroke-width="${w}"/>`
    const oval = (x, y, rx, ry, c, w = 0) =>
      `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" stroke-width="${w}"/>`
    const pair = (s) => s + `<g transform="translate(100 0) scale(-1 1)">${s}</g>`
    const leaf = path('M50 26Q47 9 34 12Q31 22 50 26Q53 6 67 9Q67 24 50 26', '#87d94d')
    const blossom =
      pair(oval(44, 32, 5, 6, '#ff7e96', 2)) +
      oval(50, 26, 5, 6, '#ff7e96', 2) +
      oval(50, 37, 5, 5, '#ff7e96', 2) +
      oval(50, 32, 4, 4, '#ffe265', 2)
    const ears = [
      oval(28, 31, 10, 13, fur, 3) + oval(28, 30, 6, 8, dark),
      path('M27 35Q11 -2 28 3Q38 5 39 30', fur) + oval(29, 18, 4, 11, dark),
      oval(27, 32, 13, 13, fur, 3) + oval(27, 32, 7, 7, dark),
      path('M19 45L20 18Q21 14 42 29', fur) + path('M24 36L25 24L34 30', pink, 0),
      oval(29, 32, 13, 12, fur, 3),
      path('M32 27Q15 22 12 49Q14 64 27 55L36 32', dark),
      path('M19 44Q13 31 17 13Q26 13 42 31', dark) + path('M24 38L21 21L35 32', cream, 0),
      oval(27, 31, 11, 12, dark, 3) + oval(27, 31, 6, 7, cream),
      path('M51 31Q28 17 39 15L48 20Q49 9 54 14L55 28', fur),
      oval(26, 31, 13, 12, dark, 3),
    ]
    const tails = [
      path('M42 84Q2 98 4 62C6 37 35 54 21 66Q15 70 14 62Q11 77 35 67Z', fur) +
        path('M8 73Q14 83 27 79M12 55Q21 53 23 60', cream, 0),
      oval(29, 78, 10, 10, cream, 3),
      oval(31, 79, 8, 8, fur, 3),
      path('M38 85Q6 88 9 59Q12 52 18 58Q18 74 36 73Z', fur) + path('M11 65L17 63M14 72L19 69'),
      '',
      path('M36 85Q12 83 19 66Q22 76 35 73Z', dark),
      path('M38 84Q5 90 5 52Q18 63 29 64Z', fur) + path('M7 56L21 63L15 65L17 70L10 69Z', cream, 0),
      path('M34 85Q-3 83 9 58Q14 53 37 75Z', fur) + path('M14 61L10 70M24 69L19 78', 'none', 6),
      '',
      '',
    ]
    const masks = [
      pair(
        path('M18 48Q23 41 36 51L50 54V66Q23 68 18 48', cream, 0) +
          path('M35 29L38 38L42 27', dark, 0),
      ),
      oval(50, 54, 14, 8, '#fff'),
      oval(50, 54, 15, 10, cream),
      pair(
        path('M37 27L40 37L44 26M19 49L29 51L20 54', dark, 0) +
          path('M25 53L11 51M26 56L15 60', 'none', 1.6),
      ),
      oval(50, 55, 24, 10, '#ddf79c'),
      oval(34, 43, 13, 14, dark) + oval(50, 55, 13, 8, '#fff'),
      pair(path('M17 44Q30 44 50 57V68Q18 69 17 44', cream, 0) + oval(36, 37, 5, 2, cream)),
      pair(
        path('M18 45Q25 34 42 42L50 49Q32 65 18 45', dark, 0) +
          path('M22 38Q32 29 41 37', cream, 0),
      ) + oval(50, 55, 12, 8, cream),
      pair(oval(33, 54, 10, 6, '#ffb942')),
      pair(oval(35, 47, 10, 11, dark)),
    ]
    if (pet != null) {
      const spike = path('M16 53L8 42L15 38L10 25L22 26L22 13L35 19L43 8L51 22L50 34Z', dark, 2.5)
      const antler = path('M33 32L23 17L15 15L14 10L24 12L25 5L30 6L30 16L40 27Z', '#a06c4a', 2.5)
      const tinyEar = oval(24, 34, 8, 8, fur, 2.6) + oval(24, 34, 4, 4, dark)
      ears[i] = [
        tinyEar,
        '',
        spike,
        antler + path('M28 39Q5 41 11 24Q31 21 32 35', fur),
        path('M16 39L19 18L42 29', dark),
        ears[6],
      ][pet]
      if (pet === 1 || pet === 0) {
        masks[i] = oval(50, 55, 21, 10, cream) + pair(path('M31 54L11 51M33 58L15 62', 'none', 1.5))
        tails[i] = path('M37 84Q14 94 5 74Q21 80 31 70Z', dark)
      }
      if (pet === 3)
        masks[i] =
          pair(oval(27, 43, 3, 2, cream) + oval(39, 35, 3, 2, cream)) + oval(50, 56, 14, 10, cream)
      if (pet === 4)
        masks[i] = pair(oval(35, 46, 13, 13, cream, 2)) + path('M45 53L50 60L55 53Z', '#efb432', 1)
    }
    const eyes = pair(
      oval(35, i === 4 ? 36 : 47, 4, 5, ink) + oval(36, i === 4 ? 34 : 45, 1.6, 1.8, 'white'),
    )
    const mouth =
      i === 8
        ? path('M41 52Q50 44 59 52Q51 64 41 52', dark, 2)
        : i === 4
          ? path('M40 50Q50 59 60 50')
          : oval(50, 51, 4, 2.7, ink) + path('M50 53Q47 59 44 55M50 53Q53 59 56 55', 'none', 1.8)
    const hats = [
      '',
      leaf,
      path('M28 29Q29 12 50 12Q69 12 72 29Z', '#f9bf53') +
        path('M30 24H70V30H30Z', cloth, 1.8) +
        oval(50, 30, 31, 4, '#ffd97a', 2.5),
      oval(48, 11, 5, 5, '#ffde69', 2) +
        path('M26 28Q18 11 52 12Q77 14 71 29Q49 23 26 28', cloth) +
        path('M32 20L39 17', cream, 0),
    ]
    const charms = [
      '',
      pair(oval(35, 47, 11, 10, '#ffffff24', 2.5)) + path('M46 46Q50 43 54 46'),
      `<g transform="translate(29 0) rotate(20 50 32)">${blossom}</g>`,
      pair(path('M50 69Q33 58 37 76Z', '#fe5457', 2)) + oval(50, 69, 4, 4, '#ffdb51', 2),
    ]
    const tools = [
      [
        'water',
        path('M63 77Q51 64 65 62H76V69L90 62L94 66L82 82H63Z', '#56d6f3') +
          path('M62 68H81V82H62Z', '#489bdb') +
          oval(71, 74, 4, 4, cream) +
          path('M88 60L95 67', 'none', 4) +
          `<g class="drops">${oval(94, 72, 2, 4, '#85efff', 1) + oval(88, 77, 2, 3, '#85efff', 1)}</g>`,
      ],
      [
        'mine',
        path('M60 84L85 51', 'none', 7) +
          '<path d="M60 84L85 51" stroke="#f7b854" stroke-width="3"/>' +
          path('M65 44Q92 40 95 70L84 56Z', '#b6daec') +
          path('M79 54L85 48L89 52L84 59Z', '#ffe451', 2),
      ],
      [
        'fish',
        path('M60 80Q70 49 93 38', 'none', 5) +
          '<path d="M60 80Q70 49 93 38" stroke="#ffcf64" stroke-width="2"/>' +
          path('M93 38L96 80', 'none', 1.4) +
          oval(96, 82, 3, 5, '#ff7951', 1),
      ],
      [
        'gather',
        path('M59 74Q67 52 80 72') +
          oval(75, 70, 6, 7, '#ef6b49', 2) +
          oval(66, 69, 5, 6, '#ffcb35', 2) +
          path('M55 72H87L83 85H60Z', '#e7a954') +
          path('M59 77H84', 'none', 1.4),
      ],
      ['plant', path('M58 81L81 58', 'none', 6) + path('M76 58L85 49L93 58L81 65Z', '#c3e4ef')],
      ['attack', path('M60 82L91 42L94 56L68 79Z', '#b4f6ff') + path('M56 66L77 83', 'none', 6)],
    ]
    // 옆모습은 주둥이, 앞뒤 귀, 한쪽 눈과 어깨를 따로 그린다.
    const snout =
      i === 8
        ? path('M73 46L89 51L73 58Z', '#ffab28', 2.5)
        : i === 4
          ? path('M64 53Q74 56 80 49', 'none', 2)
          : oval(75, 53, 10, 7, cream, 2) +
            oval(82, 50, 4, 3, ink) +
            path('M76 56Q80 57 81 54', 'none', 1.4)
    const sideMarks = [
      path('M39 27L44 40L49 26M49 26L54 36L58 26', dark, 0),
      oval(55, 55, 10, 7, 'white'),
      oval(70, 55, 9, 6, cream),
      path('M37 29L46 39L48 26M25 49L37 51L26 55', dark, 0) +
        path('M56 53L43 51M56 56L45 59', 'none', 1.6),
      oval(62, 54, 16, 8, '#dafba9'),
      oval(63, 43, 11, 15, dark),
      path('M31 47Q60 43 79 55Q57 78 31 47', cream, 0) + oval(65, 38, 5, 2, cream),
      path('M43 45Q60 33 76 42L79 51Q58 59 43 45', dark, 0) + path('M49 37Q60 29 71 37', cream, 0),
      oval(52, 51, 10, 8, '#ffb942'),
      oval(64, 46, 9, 11, dark),
    ]
    const sideEye = i === 4 ? 35 : 46
    const accessories = [
      '',
      oval(64, sideEye, 11, 10, '#ffffff24', 2.4) + path('M53 44L34 40', 'none', 2.2),
      `<g transform="translate(-16 1)">${blossom}</g>`,
      path('M67 69L59 63L60 74L68 70L74 74V63Z', '#ff6851', 2) + oval(67, 69, 3, 3, '#ffe78a', 1),
    ]
    const earBack = [
      oval(28, 30, 10, 13, fur, 3),
      path('M27 35Q11 -2 28 3Q38 5 39 30', fur),
      oval(27, 32, 13, 13, fur, 3),
      path('M19 45L20 18Q21 14 42 29', fur),
      oval(29, 32, 13, 12, fur, 3),
      ears[5],
      path('M19 44Q13 31 17 13Q26 13 42 31', dark) + path('M17 14L20 28L27 19Z', cream, 0),
      oval(27, 31, 11, 12, dark, 3),
      ears[8],
      ears[9],
    ]
    if (pet != null) earBack[i] = ears[i]
    const backMarks = [
      pair(path('M37 28L44 51L45 27', dark, 0)),
      '',
      '',
      pair(path('M29 34L41 46L37 28M19 46L35 51L20 54', dark, 0)),
      pair(oval(32, 48, 5, 3, dark) + oval(43, 41, 3, 3, dark)),
      oval(60, 43, 11, 12, dark),
      path('M18 48L32 55L28 49Q50 65 71 49L68 55L82 47Q74 75 28 62Z', cream, 0),
      pair(path('M21 43L40 50L19 51', dark, 0)),
      pair(oval(30, 51, 5, 3, '#f9ae34')),
      path('M21 51Q50 68 79 51Q72 77 24 60Z', dark, 0),
    ]
    const backTail = [0, 3, 6, 7].includes(i)
      ? tails[i]
      : oval(50, 81, i === 1 ? 10 : 7, 7, i === 1 ? cream : dark, 2)
    const heel = (x, cls, fill) =>
      `<g class="foot ${cls}">${oval(x, 86, 10, 7, fill, 3) + oval(x + 4, 85, 3, 1.7, '#fff5')}</g>`
    const groupRing = x => '<g transform="translate(' + x + ' 74)">' + kit.ring + '</g>'
    const paw = (x, cls) =>
      `<g class="paw ${cls}">${oval(x, 72, 6, 9, fur, 2.5) + oval(x, 76, 3, 2, cream)}${kit?.ring && cls === 'near' ? groupRing(x) : ''}</g>`
    const coat =
      path('M30 79Q32 53 50 53Q69 53 70 79Q53 91 30 79Z', cloth, 3) +
      path('M33 77Q53 83 68 76Q57 88 33 77', '#0003', 0)
    const side = `<g class="view-side">
      <g class="tail">${tails[i]}</g>
      ${kit?.side.cape || ''}
      ${heel(46, 'far', dark) + heel(54, 'near', fur)}
      <g class="torso">
        ${paw(63, 'far') + coat + path('M33 65L43 68L40 81L28 79L28 68Z', '#b46a37', 2) + path('M29 70L40 72', 'none', 2)}
        ${kit?.side.body || ''}${paw(42, 'near')}${kit?.side.pin || ''}
        <g class="head-turn">
          <g transform="translate(34 2) scale(.91 .96)">${i === 8 ? '' : earBack[i]}</g>
          ${path('M23 48Q22 25 50 24Q75 23 80 46Q86 65 56 67Q21 68 23 48', fur, 3) + sideMarks[i]}
          <g class="ear-flex">${ears[i]}</g>
          ${oval(55, 54, 5, 2.6, pink) + snout}
          <g class="eyes">${oval(65, sideEye, 4, 5, ink) + oval(66, sideEye - 2, 1.6, 1.8, 'white')}</g>
          ${hats[hat] + accessories[charm]}${kit?.side.head || ''}
        </g>
      ${kit?.side.chain || ''}${weapon?.side || ''}</g></g>`
    const back = `<g class="view-back">
      ${kit?.back.cape || ''}${heel(39, 'far', dark) + heel(61, 'near', dark)}
      <g class="torso">
        ${coat + paw(30, 'far') + paw(70, 'near')}
        ${kit?.back.body || ''}<g class="head-turn">
          <g class="ear-flex">${i === 8 ? earBack[i] : pair(earBack[i])}</g>
          ${path('M18 48C18 14 82 14 82 48C86 76 14 76 18 48', fur, 3) + backMarks[i] + path('M19 50Q49 68 81 50Q75 74 26 61', '#73373422', 0) + hats[hat]}
          ${kit?.back.head || ''}${charm === 2 ? `<g transform="translate(-28 0)">${blossom}</g>` : ''}
        </g>
        ${kit?.armored || weapon ? '' : path('M37 67Q50 62 63 67V80Q50 85 37 80Z', '#b96a38', 2) + path('M37 67H63L61 73Q50 76 39 73Z', '#fcbd59', 2) + oval(50, 73, 2.6, 3, '#fff1a8', 1)}
      </g>
      <g class="tail rear">${i === 4 ? '' : backTail}</g>${weapon?.back || ''}</g>`
    // SVG는 위 고정 도안과 팔레트로만 구성한다.
    const wrap = document.createElement('span')
    wrap.className = kit ? (kit.armored ? 'actor outfitted armored' : 'actor outfitted') : 'actor'
    if (weapon) wrap.classList.add('town-armed')
    if (!look) wrap.dataset.townSelf = townKey()
    wrap.ariaHidden = 'true'
    const front = facing === "side" ? "" : `<g class="view-front">${weapon?.stowed || ''}${kit?.front.cape || ''}
      <g class="tail">${tails[i]}</g>
      ${heel(39, 'far', dark) + heel(61, 'near', dark)}
      <g class="torso">${coat + pair(oval(42, 73, 2, 2, cream)) + (kit?.front.body || '') + paw(29, 'far') + paw(71, 'near')}
      <g class="face"><g class="ear-flex">${i === 8 ? ears[i] : pair(ears[i])}</g>
      ${path('M18 48C18 14 82 14 82 48C86 76 14 76 18 48', fur, 3) + masks[i] + path('M20 54Q50 74 80 54C73 72 27 72 20 54', '#8b443821', 0) + pair(oval(28, 54, 5, 2.6, pink))}
      <g class="eyes">${eyes}</g>${mouth + hats[hat] + charms[charm]}${kit?.front.head || ''}</g>
      ${kit?.front.chain || ''}${kit?.front.pin || ''}${weapon?.front || ''}
      ${tools.map(([key, d]) => `<g class="tool prop-${key}">${d + oval(62, 76, 6, 5, fur, 2.4)}</g>`).join('')}
      </g></g>`
    wrap.innerHTML = `<svg viewBox="0 0 100 100" stroke="${ink}" stroke-linejoin="round" stroke-linecap="round" stroke-width="3">
      ${oval(50, 91, 30, 5, '#39202d40')}${rankAura?.base||''}${SetWings.art(aura)}
      ${facing==="front"?"":side}${facing?"":back}${front}${rankAura?.front||''}</svg>`
    return wrap
  }

  function pose(node, action, ms = 1500) {
    clearTimeout(node.end)
    if (action !== 'walk') node.dataset.dir = 'down'
    node.dataset.pose = action
    if (ms) node.end = setTimeout(() => (node.dataset.pose = ''), ms)
  }
  function direction(dx, dy) {
    if (Math.abs(dx) > Math.abs(dy)) return dx < 0 ? 'left' : 'right'
    return dy < 0 ? 'up' : 'down'
  }
  function walk(actor, dx, dy, ms = 500) {
    if (!dx && !dy) return
    actor.dataset.dir = direction(dx, dy)
    pose(actor, 'walk', ms)
  }
  const keys = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }
  let nextMove = 0
  function controls(e, move) {
    const delta = keys[e.key]
    if (!delta || e.ctrlKey || e.altKey || e.metaKey || e.defaultPrevented) return
    e.preventDefault()
    const t = performance.now()
    if (e.repeat && t < nextMove) return
    nextMove = t + 105
    move(...delta)
  }
  function go(x, y, ms = 500) {
    const box = hero.getBoundingClientRect()
    const dx = (innerWidth * x) / 100 - box.x - box.width / 2
    const dy = (innerHeight * y) / 100 - box.y - box.height / 2
    if (Math.hypot(dx, dy) < 1) return
    hero.style.transitionDuration = ms + 'ms'
    hero.style.left = x + '%'
    hero.style.top = y + '%'
    walk(hero.firstChild, dx, dy, ms)
    dispatchEvent(new Event('actor-move'))
  }
  function navigate(x, y, ms) {
    if (document.querySelector('dialog[open]') || main.inert) return
    clearTimeout(returning)
    last = null
    hero.dataset.free = String(
      !!document
        .elementsFromPoint((innerWidth * x) / 100, (innerHeight * y) / 100)
        .find((el) => el.closest('#plots button,#lots button')),
    )
    go(Math.max(9, Math.min(91, x)), Math.max(25, Math.min(74, y)), ms)
  }
  document.addEventListener('keydown', (e) => {
    if (document.querySelector('dialog[open]') || main.inert) return
    controls(e, (dx, dy) => {
      const box = hero.getBoundingClientRect()
      const x = parseFloat(hero.style.left) || 43
      const y = parseFloat(hero.style.top) || 51
      navigate(
        x + (dx * 100 * box.width * 0.63) / innerWidth,
        y + (dy * 100 * box.width * 0.63) / innerHeight,
        165,
      )
    })
  })
  main.addEventListener('click', (e) => {
    if (e.target !== main) return
    navigate((100 * e.clientX) / innerWidth, (100 * e.clientY) / innerHeight, 550)
  })
  const hero = document.createElement('button')
  hero.id = 'my-actor'
  hero.title = hero.ariaLabel = '내 캐릭터 바꾸기'
  hero.onclick = () => dress()
  main.append(hero)
  // 머리 위 이름표. 레벨과 대표 칭호를 함께 보여 준다. who가 없으면 나다.
  function tag(parent, who) {
    const e = document.createElement('span')
    e.className = 'name-tag'
    const label = document.createElement('b')
    e.append(label)
    const level = who ? who.level : window.Status?.level()
    const honor = who ? who.honor : window.Awards?.publicHonor()
    label.textContent = 'Lv.' + (level || 1)
    const title = honor && window.Awards?.title(honor)
    if (title) {
      const badge = document.createElement('i')
      badge.className = 'tag-title' + (honor > 16 ? ' rare' : '') + (honor>24?' ls-honor':'')
      HonorArt.mark(badge,honor)
      badge.textContent = title
      e.prepend(badge)
    }
    parent.querySelector(':scope > .name-tag')?.remove()
    parent.append(e)
    return e
  }
  // SVG 내부만 교체한다. 이동 중인 노드와 동작 타이머를 보존한다.
  let lastLook = ''
  function syncEquipment() {
    const key = townKey()
    if (key === lastLook) return
    lastLook = key
    for (const actor of document.querySelectorAll('.actor[data-town-self]')) {
      if (actor.dataset.townSelf === key) continue
      redress(actor)
    }
  }
  let worn = ''
  setInterval(() => {
    syncEquipment()
    const key = [window.Status?.level(), window.Awards?.publicHonor()].join()
    if (key === worn || !window.Status) return
    worn = key
    tag(hero)
  }, 700)
  function refresh() {
    hero.replaceChildren(sprite())
    if (window.Status) tag(hero)
    hero.ariaLabel = cast[profile().icon][0] + ' · 내 캐릭터 바꾸기'
    hero.classList.toggle('first', !S.dressed)
  }
  refresh()
  addEventListener('village-move', () => {
    clearTimeout(returning)
    hero.dataset.free = 'false'
    go(view ? 43 : 58, 51)
  })
  let last, returning
  function act(action, index) {
    last = { action, time: Date.now(), index }
    if (index != null && !view) {
      const box = plots[index].getBoundingClientRect()
      hero.dataset.free = 'true'
      go(
        (100 * (box.left + box.width * (index % 3 === 2 ? 0.18 : 0.82))) / innerWidth,
        (100 * (box.bottom - 18)) / innerHeight,
      )
      const task = last
      setTimeout(() => {
        if (task === last && !view) pose(hero.firstChild, action)
      }, 500)
      clearTimeout(returning)
      returning = setTimeout(() => {
        if (!view) {
          hero.dataset.free = 'false'
          go(58, 51)
        }
      }, 2350)
    }
    dispatchEvent(new CustomEvent('actor-work', { detail: action }))
  }
  function scene(parent, kind) {
    const actor = sprite()
    const age = last ? Date.now() - last.time : Infinity
    const recent = age < 1750 && (kind === 'orchard') === (last.index != null)
    if (kind !== 'orchard' || recent) {
      walk(actor, 1, 0, 500)
      setTimeout(() => {
        if (!actor.isConnected) return
        if (recent) pose(actor, last?.action || 'idle', 1400)
        else actor.dataset.dir = 'down'
      }, 510)
    }
    actor.classList.add('working')
    if (kind !== 'orchard') actor.style.left = (recent ? 57 : 32) + '%'
    parent.append(actor)
  }
  function dress() {
    const panel = $('#wardrobe')
    const draft = profile(),
      worn = profile()
    if (!S.dressed) {
      S.dressed = true
      save()
      hero.classList.remove('first')
    }
    let tab = 0
    let action = 'water'
    let asking = 0,
      seen = ''
    panel.innerHTML = `<div class="biz-head"><h2>캐릭터 바꾸기</h2><span class="cast-wallet"></span><button class="cancel">닫기</button></div>
      <div class="fitting"><div class="model"></div><div><small class="wearing"></small><h3></h3><div class="try"></div><div class="directions"></div></div></div>
      <div class="closet-tabs" role="group" aria-label="무엇을 바꿀까요"><button>동물 고르기</button><button>옷과 모자</button></div>
      <div class="closet"><div class="cast"><h4></h4><div class="cast-own"></div><h4></h4><div class="cast-shut"></div></div><div class="options"></div>
      <div class="closet-foot"><div class="unlock" hidden>
        <div class="unlock-goal"><b></b><span></span></div>
        <div class="unlock-track"><i></i></div>
        <small role="status"></small>
        <button class="fd-visit"></button>
      </div>
      <button class="back" hidden>취소</button><button class="green apply"></button></div></div>`
    panel.querySelector('.cancel').onclick = () => panel.close()
    const tabs = [...panel.querySelectorAll('.closet-tabs button')]
    tabs.forEach(
      (b, i) =>
        (b.onclick = () => {
          tab = i
          seen = ''
          drawLocks()
        }),
    )
    const model = panel.querySelector('.model')
    function option(parent, text, fn, cls) {
      const b = document.createElement('button')
      b.className = cls
      b.textContent = text
      b.onclick = fn
      parent.append(b)
      return b
    }
    let facing = 'right'
    const poses = ['water', 'mine', 'fish', 'walk']
    const preview = ['물 주기', '채굴', '낚시', '걷기'].map((label, j) =>
      option(
        panel.querySelector('.try'),
        label,
        () => {
          action = poses[j]
          update()
        },
        'demo',
      ),
    )
    const directions = ['left', 'up', 'down', 'right']
    const turn = directions.map((dir, j) => {
      const b = option(
        panel.querySelector('.directions'),
        ['←', '↑', '↓', '→'][j],
        () => {
          facing = dir
          action = 'walk'
          update()
        },
        'turn',
      )
      b.ariaLabel = ['왼쪽', '위쪽', '아래쪽', '오른쪽'][j] + ' 걷기'
      return b
    })
    const animals = cast.map(([name, animal], j) => {
      const b = option(
        panel.querySelector(owns(j) ? '.cast-own' : '.cast-shut'),
        name,
        () => {
          draft.icon = String(j)
          asking = 0
          update()
        },
        'avatar',
      )
      b.prepend(sprite({ icon: String(j), wear: '000' }))
      const tag = document.createElement('small')
      tag.className = 'lock-tag'
      const using = document.createElement('small')
      using.className = 'using'
      if (j === +worn.icon) using.textContent = '사용 중'
      b.append(tag, using)
      b.dataset.cast = j
      return b
    })
    const options = [
      ['옷 색', '비취', '산호', '노랑', '파랑', '보라', '분홍'],
      ['모자', '없음', '새싹', '밀짚', '베레모'],
      ['장식', '없음', '안경', '꽃핀', '리본'],
    ].map(([label, ...items], k) => {
      const line = document.createElement('div')
      line.textContent = label
      panel.querySelector('.options').append(line)
      return items.map((item, j) => {
        const b = option(
          line,
          k ? item : '',
          () => {
            const digits = [...draft.wear]
            digits[k] = j
            draft.wear = digits.join('')
            update()
          },
          k ? 'trim' : 'swatch',
        )
        b.ariaLabel = label + ' ' + item
        if (!k) b.style.background = colors[j]
        else b.prepend(document.createElement('i'))
        return b
      })
    })
    function update() {
      panel.querySelector('h3').textContent = cast[draft.icon].slice(0, 2).join(' · ')
      model.replaceChildren(sprite(draft))
      model.firstChild.dataset.dir = facing
      pose(model.firstChild, action, 0)
      const mark = (items, value) => items.forEach((b, i) => (b.ariaPressed = String(i === +value)))
      mark(animals, draft.icon)
      mark(preview, poses.indexOf(action))
      mark(turn, action === 'walk' ? directions.indexOf(facing) : -1)
      options.forEach((items, k) => {
        mark(items, draft.wear[k])
        // 지금 고른 동물이 직접 쓴 모습을 보여 준다.
        if (k)
          items.forEach((b, j) => {
            const digits = [...draft.wear]
            digits[k] = j
            b.firstChild.replaceChildren(sprite({ icon: draft.icon, wear: digits.join('') }))
          })
      })
      seen = ''
      drawLocks()
    }
    // 열린 동안 주기적으로 호출한다. 미리 보기 동작이 끊기지 않게 잠금 표시만 바꾼다.
    function drawLocks() {
      const i = +draft.icon
      const locked = !owns(i)
      if (!locked) asking = 0
      const counts = locks.map((lock, j) => (lock && !owns(j) ? progress(lock[0]) : null))
      const key = JSON.stringify([i, draft.wear, tab, asking, S.gold, counts])
      if (key === seen) return
      seen = key
      panel.querySelector('.cast-wallet').textContent = won(S.gold)
      animals.forEach((b, j) => {
        const c = counts[j]
        b.classList.toggle('locked', !!c)
        b.querySelector('.lock-tag').textContent = c ? c.label + ' ' + c.n + '/' + c.goal : ''
        const shelf = panel.querySelector(c ? '.cast-shut' : '.cast-own')
        if (b.parentNode !== shelf) shelf.append(b)
        b.ariaLabel =
          cast[j].slice(0, 2).join(' ') + (c ? ' 잠김, ' + c.label + ' ' + c.n + '/' + c.goal : '')
      })
      if (locked) tab = 0
      const free = counts.filter((c) => !c).length
      const [mine, shut] = panel.querySelectorAll('.cast h4')
      mine.textContent = '바로 바꿀 수 있어요 · ' + free
      shut.textContent = '아직 잠겨 있어요 · ' + (cast.length - free)
      shut.hidden = free === cast.length
      tabs.forEach((b, j) => (b.ariaPressed = String(j === tab)))
      tabs[1].disabled = locked
      panel.querySelector('.cast').hidden = tab === 1
      panel.querySelector('.options').hidden = locked || tab === 0
      const same = draft.icon === worn.icon && draft.wear === worn.wear
      panel.querySelector('.wearing').textContent = locked ? '잠긴 캐릭터 미리 보기' : same ? '지금 내 모습' : '입어 보는 중'
      panel.querySelector('.unlock').hidden = !locked
      const apply = panel.querySelector('.apply')
      const back = panel.querySelector('.back')
      back.hidden = !asking
      const called = cast[i][0]
      apply.disabled = same
      apply.textContent = same
        ? '바꿀 모습을 골라 보세요'
        : draft.icon === worn.icon
          ? '이 옷으로 갈아입기'
          : called + ((called.charCodeAt(called.length - 1) - 0xac00) % 28 ? '으로' : '로') + ' 바꾸기'
      if (!locked) return
      const { name, label, n, goal } = counts[i]
      const cost = locks[i][1]
      const lack = cost - S.gold
      panel.querySelector('.unlock-goal b').textContent = '업적 · ' + name
      panel.querySelector('.unlock-goal span').textContent = label + ' ' + n + '/' + goal
      panel.querySelector('.unlock-track i').style.width = (100 * n) / goal + '%'
      panel.querySelector('.unlock small').textContent = asking
        ? won(cost) + '를 쓰면 ' + won(Math.max(0, -lack)) + '가 남아요. 지금 해금할까요?'
        : '업적을 달성하면 무료예요. ' + won(cost) + '로 바로 열 수도 있어요.'
      const go = panel.querySelector('.unlock .fd-visit'),
        where = window.Awards.ways[locks[i][0] - 1]
      go.textContent = window.Finder.places[where].name + ' 가서 달성하기'
      go.onclick = () => window.Finder.visit(where)
      apply.disabled = lack > 0
      apply.textContent =
        lack > 0 ? won(lack) + ' 부족' : asking ? '해금하기' : won(cost) + '로 해금'
    }
    wardrobeTick = drawLocks
    panel.onclose = () => {
      if (!panel.open) wardrobeTick = undefined
    }
    panel.querySelector('.back').onclick = () => {
      asking = 0
      drawLocks()
    }
    panel.querySelector('.apply').onclick = () => {
      const i = +draft.icon
      if (!owns(i)) {
        if (!asking) asking = performance.now()
        // 두 번 연달아 눌러도 확인 문구를 보기 전에는 결제하지 않는다.
        else if (performance.now() - asking > 450) {
          const paid = buy(i)
          if (owns(i))
            say(cast[i][0] + (paid ? ' 해금 완료!' : ' 업적 달성! 골드를 쓰지 않고 열었어요'))
        }
        drawLocks()
        return
      }
      S.partyIcon = +draft.icon
      S.wear = draft.wear
      save()
      refresh()
      panel.close()
      say(cast[i][0] + ' 모습으로 바꿨어요!')
      if (hero.offsetParent) pose(hero.firstChild, 'wave', 1300)
      dispatchEvent(new Event('outfit'))
    }
    update()
    panel.showModal()
  }
  const villagers = []
  function stroll(time, count) {
    const width = innerWidth, height = innerHeight
    while (villagers.length > count) villagers.pop().remove()
    for (let n = 0; n < count; n++) {
      const pet = n === 0 && S.harbor?.companion >= 0 ? S.harbor.companion : undefined
      const id = [6, 1, 5, 7, 8, 4][n]
      if (!villagers[n] || villagers[n].pet !== pet) {
        const actor = sprite({
          icon: id,
          wear: pet != null ? '000' : ['120', '303', '010', '230', '402', '500'][n],
          pet,
        })
        actor.pet = pet
        actor.classList.add('villager')
        if (villagers[n]) villagers[n].replaceWith(actor)
        else main.prepend(actor)
        villagers[n] = actor
      }
      const actor = villagers[n]
      const reverse = n % 2 === 1
      const phase =
        (time / (innerWidth < innerHeight ? 21 : 29) + [0.09, 0.48, 0.73, 0.27, 0.91, 0.62][n]) % 1
      const lane = reverse ? 53 : 51
      // 길을 건너며 상점 입구나 아래쪽 밭으로 들렀다가 되돌아온다.
      const stop = [0.26, 0.36, 0.64, 0.54, 0.48, 0.2][n]
      const turn = n % 3 === 0 ? -1 : 1
      let x = phase,
        y = lane,
        dir = reverse ? 'left' : 'right',
        walking = true
      if (phase < stop) x = phase / 0.84
      else if (phase < stop + 0.16) {
        const u = phase - stop
        x = stop / 0.84
        y += turn * Math.min(1, u / 0.065, (0.16 - u) / 0.065) * 7
        dir = (u < 0.08 ? turn : -turn) < 0 ? 'up' : 'down'
        walking = u < 0.065 || u > 0.095
      } else x = (phase - 0.16) / 0.84
      const px = Math.round(((reverse ? 1 - x : x)*1.16-.08)*width)
      const py = Math.round(y*height/100)
      const place = 'translate3d('+px+'px,'+py+'px,0)'
      if (actor.walkPosition !== place) {
        // 길 끝에서 처음으로 돌아갈 때는 화면을 가로지르지 않고 바로 옮긴다.
        const near = Math.abs(px - actor.walkX) < width * 0.2
        if (actor.walking !== near) actor.style.transitionDuration = near ? '' : '0s'
        actor.walking = near
        actor.walkX = px
        actor.style.transform = place
        actor.walkPosition = place
      }
      if (actor.dataset.dir !== dir) actor.dataset.dir = dir
      const state = walking ? 'walk' : 'idle'
      if (actor.dataset.pose !== state) actor.dataset.pose = state
    }
  }
  window.stroll = stroll
  // 닉네임을 정하지 않은 숲지기는 친구 코드 앞 네 글자로 정해지는 이름으로 부른다. 어느 화면에서나 같은 이름이 나온다.
  const moods = ['포근한', '반짝이는', '느긋한', '씩씩한', '졸린', '새콤한', '용감한', '다정한', '엉뚱한', '날쌘', '수줍은', '달콤한', '든든한', '명랑한', '조용한', '배고픈']
  const kin = ['다람쥐', '고슴도치', '도토리', '꾀꼬리', '아기곰', '부엉이', '너구리', '산토끼', '청개구리', '반딧불', '솔방울', '두더지', '아기여우', '딱따구리', '버섯', '무당벌레']
  const letters = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'
  const nickname = (code) => {
    const [a, b, c, d] = [...code].map((x) => letters.indexOf(x))
    return moods[(a * 7 + b) % 16] + ' ' + kin[(c * 11 + d) % 16]
  }
  const nick = (name) => {
    const plain = /^숲지기 ([2-9A-HJ-NP-Z]{4})$/.exec(name || '')
    return plain ? nickname(plain[1]) : name
  }
  const ideas = (n) => {
    const list = new Set()
    while (list.size < n) list.add(moods[Math.floor(Math.random() * 16)] + ' ' + kin[Math.floor(Math.random() * 16)])
    return [...list]
  }
  animateTown()
  return {
    profile,
    gearCode,
    lookKey,
    redress,
    syncEquipment,
    townKey,
    sprite,
    tag,
    walk,
    controls,
    pose,
    dress,
    act,
    scene,
    sync,
    reward,
    nick,
    ideas,
    place: () => [parseFloat(hero.style.left) || (view ? 43 : 58), parseFloat(hero.style.top) || 51],
    species: (i) => cast[i][1],
    owned: () => cast.filter((_, i) => owns(i)).length,
    names: cast.map((c) => c[0]),
  }
})()
