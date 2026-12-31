// 토벌 한 턴의 결과를 전투 장면으로 보여 준다. 정산은 끝난 뒤라 언제 건너뛰거나 닫아도 결과가 같다.
window.Duel = (() => {
  const root = document.createElement('dialog')
  root.id = 'duel'
  root.ariaLabel = '전투 장면'
  root.tabIndex = -1
  document.body.append(root)
  const TAU = Math.PI * 2
  const rand = (a, b) => a + Math.random() * (b - a)
  const lerp = (a, b, t) => a + (b - a) * t
  const line = (t) => t,
    fast = (t) => 1 - (1 - t) ** 3,
    slow = (t) => t * t * t,
    soft = (t) => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2),
    bump = (t) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2
  // 보스마다 몸집, 기본 공격과 색이 다르다.
  const foes = [
    { size: 226, blow: 'fist', col: '#b8ef5a', dust: '#8a6a3f' },
    { size: 226, blow: 'claw', col: '#7df0ff', dust: '#b9d7ff' },
    { size: 214, blow: 'sting', col: '#ffd84a', dust: '#ffdf7a', fly: 16 },
    { size: 232, blow: 'bite', col: '#d987ff', dust: '#7c4ea8' },
    { size: 250, blow: 'claw', col: '#ff8a3c', dust: '#c2603a' },
  ]
  const arms = {
    0: { col: '#8fe9ff', kind: 'blade' },
    1: { col: '#ff8a4a', kind: 'axe' },
    2: { col: '#c9f56a', kind: 'bow' },
    3: { col: '#d29bff', kind: 'staff' },
    7: { col: '#ffd34a', kind: 'blade' },
  }
  // 새 장비는 갈래가 비슷한 움직임을 쓰고 빛은 무기의 속성을 따른다.
  const motions = { hammer: 'axe', scythe: 'axe', axe: 'axe', bow: 'bow', cannon: 'staff', staff: 'staff', orb: 'staff', fan: 'staff' }
  const craft = (i) => (Raid.gear[i]?.crafted ? { col: Raid.elements[Raid.gear[i].element][1], kind: motions[Raid.gear[i].kind] || 'blade' } : arms[0])
  let stop = null

  function noise(ms, freq, vol, type = 'lowpass') {
    if (!sound) return
    try {
      ac ??= new AudioContext()
      const t = ac.currentTime,
        n = Math.floor((ac.sampleRate * ms) / 1000),
        buf = ac.createBuffer(1, n, ac.sampleRate),
        data = buf.getChannelData(0)
      for (let i = 0; i < n; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2
      const src = ac.createBufferSource(),
        cut = ac.createBiquadFilter(),
        gain = ac.createGain()
      src.buffer = buf
      cut.type = type
      cut.frequency.setValueAtTime(freq, t)
      cut.frequency.exponentialRampToValueAtTime(Math.max(60, freq / 5), t + ms / 1000)
      gain.gain.value = vol
      src.connect(cut).connect(gain).connect(ac.destination)
      src.start()
    } catch {}
  }
  const swish = () => noise(130, 2600, 0.1, 'bandpass'),
    thud = (p = 1) => noise(150 + 130 * p, 700, 0.16 + 0.1 * p),
    clang = () => noise(170, 5200, 0.12, 'highpass')

  function scene(info, script) {
    stop?.()
    const { i, weapon } = info,
      foe = foes[i],
      arm = arms[weapon] || craft(weapon)
    root.replaceChildren()
    const el = (parent, cls, label) => {
      const e = document.createElement('div')
      e.className = cls
      if (label != null) e.textContent = label
      parent.append(e)
      return e
    }
    el(root, 'duel-back landscape-' + i)
    const stage = el(root, 'duel-stage')
    const cam = el(stage, 'duel-cam')
    el(cam, 'duel-land landscape-' + i)
    const fighter = (cls) => {
      const box = el(cam, 'duel-fighter ' + cls)
      return { box, body: el(box, 'duel-body') }
    }
    const bossEl = fighter('duel-boss'),
      heroEl = fighter('duel-hero')
    bossEl.body.append(Raid.art(i, true))
    const actor = Actors.sprite()
    actor.dataset.dir = 'right'
    heroEl.body.append(actor)
    const blade = el(heroEl.body, 'duel-arm ' + arm.kind)
    blade.append(Raid.gearArt(weapon))
    const guard = el(heroEl.body, 'duel-guard')
    guard.append(Raid.art(7))
    const potion = el(heroEl.body, 'duel-potion')
    potion.append(Raid.art(8))
    const canvas = document.createElement('canvas')
    cam.append(canvas)
    const c = canvas.getContext('2d')
    const head = el(root, 'duel-bars')
    const gauge = (cls, name, hp, max) => {
      const box = el(head, 'duel-life ' + cls)
      const text = el(box, 'duel-name', name)
      const num = document.createElement('span')
      text.append(num)
      const track = el(box, 'duel-track'),
        late = el(track, 'duel-late'),
        fill = el(track, 'duel-fill')
      const g = {
        hp,
        set(v) {
          g.hp = Math.max(0, Math.min(max, v))
          num.textContent = g.hp + ' / ' + max
          fill.style.width = late.style.width = (100 * g.hp) / max + '%'
        },
        shake: () =>
          box.animate([{ translate: '-5px' }, { translate: '4px' }, { translate: '0' }], 160),
      }
      g.set(hp)
      return g
    }
    const life = gauge('mine', Actors.names[Actors.profile().icon], info.hp, info.max)
    const wall = gauge(info.phase ? 'foe' : 'foe seal', info.name, info.foeHp, info.foeMax)
    const caption = el(root, 'duel-caption')
    const skip = el(root, 'duel-skip', '화면을 누르면 건너뛰어요')
    skip.ariaHidden = 'true'

    // 닫힌 창은 크기가 0이므로 먼저 연 뒤에 잰다.
    if (!root.open) root.showModal()
    root.focus({ preventScroll: true })
    let w = stage.clientWidth,
      h = stage.clientHeight,
      u = 1,
      spread = 0,
      floor = 0
    const dpr = Math.min(1.6, devicePixelRatio || 1)
    const hero = { x: 0, y: 0, r: 0, sx: 1, sy: 1, o: 1, fl: 0, arm: 0, guard: 0, potion: 0 },
      boss = { x: 0, y: 0, r: 0, sx: 1, sy: 1, o: 1, fl: 0, shield: info.phase ? 0 : 1 },
      view = { x: 0, y: 0, z: 1, dim: 0, white: 0, lines: 0 }
    const measure = () => {
      const rel = [(hero.x - w / 2) / (u || 1), (boss.x - w / 2) / (u || 1)]
      w = stage.clientWidth
      h = stage.clientHeight
      u = Math.min(w / 385, h / 400)
      spread = Math.min(w * 0.29, 190 * u)
      floor = h * 0.84
      canvas.width = w * dpr
      canvas.height = h * dpr
      heroEl.box.style.width = 132 * u + 'px'
      bossEl.box.style.width = foe.size * u + 'px'
      hero.x = w / 2 + rel[0] * u
      boss.x = w / 2 + rel[1] * u
    }
    measure()
    const home = { hero: () => w / 2 - spread, boss: () => w / 2 + spread * 0.84 }
    hero.x = home.hero()
    boss.x = home.boss()
    view.x = w / 2
    view.y = h / 2
    // 직접 만든 시계를 쓴다. 맞는 순간 잠깐 멈추고 결정타에서 느려진다.
    let tweens = [],
      bits = [],
      freeze = 0,
      rate = 1,
      shake = 0,
      time = 0,
      prev = performance.now(),
      frame = 0,
      over = false
    const tween = (obj, to, ms, ease = fast) =>
      new Promise((done) => {
        for (const t of tweens) if (t.obj === obj) for (const k in to) delete t.to[k]
        const from = {}
        for (const k in to) from[k] = obj[k]
        tweens.push({ obj, from, to: { ...to }, ms, ease, at: time, done })
      })
    const wait = (ms) => tween({}, {}, ms)
    const add = (k, x, y, more) => {
      if (bits.length < 420) bits.push({ k, x, y, vx: 0, vy: 0, g: 0, t: 0, life: 400, size: 4, col: '#fff', ...more })
    }
    const sparks = (x, y, n, col, speed = 1, g = 0.0011) => {
      for (let j = 0; j < n; j++) {
        const a = rand(0, TAU),
          v = rand(0.12, 0.62) * speed * u
        add('spark', x, y, { vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.08, g: g * u, life: rand(220, 520), size: rand(1.4, 3.4) * u, col: j % 3 ? col : '#fff' })
      }
    }
    const dust = (x, n = 8, col = foe.dust, wide = 1) => {
      for (let j = 0; j < n; j++)
        add('puff', x + rand(-14, 14) * u, floor - rand(0, 6) * u, { vx: rand(-0.17, 0.17) * u * wide, vy: rand(-0.09, -0.01) * u, life: rand(340, 720), size: rand(8, 20) * u, col })
    }
    const rocks = (x, n, col = foe.dust) => {
      for (let j = 0; j < n; j++)
        add('rock', x + rand(-20, 20) * u, floor, { vx: rand(-0.3, 0.3) * u, vy: rand(-0.75, -0.25) * u, g: 0.0019 * u, life: rand(500, 850), size: rand(4, 11) * u, col, spin: rand(-0.02, 0.02) })
    }
    const ring = (x, y, size, col, flat = 1, life = 380) => add('ring', x, y, { size: size * u, col, flat, life })
    const slash = (x, y, size, angle, col, dir = 1, life = 230) => add('slash', x, y, { size: size * u, angle, col, dir, life })
    const star = (x, y, size) => add('star', x, y, { size: size * u, life: 130, angle: rand(0, TAU) })
    const label = (x, y, text, col, size = 34) => add('text', x, y, { text, col, size: size * u, life: 950, vy: -0.05 * u })
    const quake = (n) => (shake = Math.max(shake, n * u))
    const chest = (who) => floor - who.y - (who === hero ? 56 : foe.size * 0.42) * u
    const focus = (x, z, ms = 220) => tween(view, { x, z, y: lerp(h / 2, floor - 80 * u, Math.min(1, (z - 1) * 2.4)) }, ms, soft)
    const say = (text, cls = '') => {
      caption.className = 'duel-caption ' + cls
      caption.textContent = text
      caption.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 160 })
    }

    // 맞는 쪽의 멈칫, 번쩍임, 밀림과 숫자를 한곳에서 맞춘다.
    function strike(who, n, { power = 1, x, y, col, push = 1 } = {}) {
      const foeHit = who === boss,
        px = x ?? who.x - (foeHit ? 34 : -14) * u,
        py = y ?? chest(who)
      freeze = 45 + 45 * power
      quake(5 + 9 * power)
      star(px, py, 34 + 26 * power)
      sparks(px, py, 10 + 12 * power, col || (foeHit ? arm.col : foe.col), 0.8 + power * 0.4)
      thud(power)
      who.fl = 1
      tween(who, { fl: 0 }, 210)
      if (foeHit && boss.shield) {
        add('hex', boss.x, chest(boss), { size: foe.size * 0.6 * u, life: 330, col: '#8fdcff' })
        clang()
      }
      const to = (foeHit ? 1 : -1) * 20 * power * push * u
      const limit = foeHit ? Math.min(w - foe.size * 0.34 * u, who.x + to) : Math.max(30 * u, who.x + to)
      tween(who, { x: limit, r: (foeHit ? 0.09 : -0.32) * power, sx: 0.9, sy: 1.06 }, 95).then(() => tween(who, { r: 0, sx: 1, sy: 1 }, 220, bump))
      if (n > 0) {
        label(px + rand(-12, 12) * u, py - 34 * u, '-' + n, foeHit ? '#ffe38a' : '#ff8d72', 26 + 11 * power)
        const bar = foeHit ? wall : life
        bar.set(bar.hp - n)
        bar.shake()
      }
    }
    const split = (n, parts) => {
      let left = n
      return parts.map((p, j) => {
        const v = j === parts.length - 1 ? left : Math.min(left, Math.floor(n * p))
        left -= v
        return v
      })
    }
    const run = (who, x, ms = 230) => {
      actor.dataset.pose = who === hero ? 'walk' : actor.dataset.pose
      dust(who.x, 4)
      swish()
      for (let j = 0; j < 5; j++)
        add('streak', who.x, chest(who) + rand(-30, 40) * u, { vx: Math.sign(x - who.x) * 0.5 * u, life: 200, size: rand(30, 80) * u, dir: Math.sign(x - who.x) })
      return tween(who, { x, r: (who === hero ? 0.2 : -0.13) }, ms, slow).then(() => {
        if (who === hero) actor.dataset.pose = ''
        tween(who, { r: 0 }, 90)
      })
    }
    const swing = (from, to, ms = 105) => {
      hero.arm = from
      swish()
      return tween(hero, { arm: to }, ms, slow)
    }
    const leap = (who, x, high, ms) => {
      dust(who.x, 6)
      tween(who, { x }, ms, line)
      return tween(who, { y: high * u }, ms / 2, fast).then(() => tween(who, { y: 0 }, ms / 2, slow))
    }
    const nearBoss = () => boss.x - foe.size * 0.43 * u
    const nearHero = () => hero.x + foe.size * 0.43 * u

    async function banner(text, sub, who) {
      const band = el(root, 'duel-band ' + (who === hero ? 'mine' : 'foe'))
      const face = el(band, 'duel-face')
      face.append(who === hero ? Actors.sprite() : Raid.art(i, true))
      const words = el(band, 'duel-words')
      el(words, 'duel-sub', sub)
      el(words, 'duel-title', text)
      noise(320, 1500, 0.1, 'bandpass')
      tween(view, { lines: 1, dim: 0.45 }, 120)
      await wait(620)
      band.classList.add('leaving')
      tween(view, { lines: 0, dim: 0 }, 220)
      await wait(130)
      band.remove()
    }
    // 가운데서 맞부딪쳐 힘을 겨룬 뒤 떨어진다.
    async function clash() {
      const mid = w / 2 - 6 * u
      focus(mid, 1.16, 300)
      boss.sx = 1.05
      run(boss, mid + foe.size * 0.36 * u, 250)
      hero.arm = -95
      await run(hero, mid - 44 * u, 250)
      swing(-95, 38, 60)
      const y = floor - 74 * u
      freeze = 90
      quake(11)
      star(mid, y, 62)
      ring(mid, y, 120, '#fff')
      sparks(mid, y, 26, '#ffe08a', 1.3)
      clang()
      thud(0.6)
      for (let j = 0; j < 4; j++) {
        sparks(mid, y, 5, '#ffd36a', 0.8)
        quake(3)
        const s = (j % 2 ? 1 : -1) * 4 * u
        tween(boss, { x: boss.x + s, r: -0.05 }, 60, line)
        await tween(hero, { x: hero.x + s, r: 0.12 }, 60, line)
      }
      clang()
      star(mid, y, 50)
      quake(8)
      tween(boss, { x: home.boss(), r: 0.05, sx: 1 }, 190)
      dust(mid, 8)
      await tween(hero, { x: hero.x - 22 * u, r: -0.1, y: 10 * u }, 150)
      tween(hero, { y: 0, r: 0 }, 80)
      tween(boss, { r: 0 }, 90)
    }
    // 보스의 선제 공격을 뛰어넘어 뒤로 돌며 파고든다.
    async function dodge() {
      focus(w / 2, 1.1, 260)
      tween(boss, { r: 0.13, sx: 1.06 }, 170)
      await wait(170)
      run(boss, nearHero(), 190)
      await wait(90)
      swish()
      tween(hero, { r: -TAU }, 420, soft)
      label(hero.x, chest(hero) - 70 * u, '회피!', '#c8fff1', 25)
      for (const k of [0.4, 0.1]) slash(hero.x + 12 * u, chest(hero), 60, k, foe.col, -1, 180)
      await leap(hero, Math.max(36 * u, hero.x - 22 * u), 92, 400)
      hero.r = 0
      dust(hero.x, 6)
      tween(boss, { x: home.boss(), r: 0 }, 260, soft)
      await wait(80)
    }

    async function melee(dealt) {
      const axe = arm.kind === 'axe'
      const hits = split(dealt, axe ? [0.4, 0.6] : [0.25, 0.25, 0.5])
      await run(hero, nearBoss(), 210)
      focus((hero.x + boss.x) / 2, 1.22, 140)
      for (const [j, n] of hits.entries()) {
        const last = j === hits.length - 1,
          up = j % 2
        if (last) {
          tween(hero, { sx: 1.08, sy: 0.88 }, 90)
          await wait(90)
          tween(hero, { y: (axe ? 86 : 58) * u, sx: 0.94, sy: 1.1, arm: -125, x: nearBoss() + 6 * u }, 150)
          await wait(160)
          tween(hero, { y: 0, sx: 1, sy: 1 }, 85, slow)
          swing(-125, 85, 80)
          await wait(62)
          slash(boss.x - 26 * u, chest(boss), 128, 0.5, arm.col, 1, 270)
          strike(boss, n, { power: axe ? 1.7 : 1.35 })
          ring(boss.x - 20 * u, floor, 150, arm.col, 0.24)
          if (axe) rocks(boss.x - 30 * u, 12)
        } else {
          swing(up ? 80 : -105, up ? -80 : 80, axe ? 130 : 85)
          tween(hero, { r: 0.16 }, 70).then(() => tween(hero, { r: 0 }, 70))
          await wait(axe ? 105 : 58)
          slash(boss.x - 32 * u, chest(boss) + rand(-10, 10) * u, 96, up ? -0.5 : 0.4, arm.col, up ? -1 : 1)
          strike(boss, n, { power: axe ? 1 : 0.6, push: 0.5 })
        }
        await wait(last ? 170 : 110)
      }
      if (hits.length > 1) label(boss.x, floor - foe.size * 0.93 * u, hits.length + ' 연타!', '#ffffff', 23)
    }
    const shoot = (k, n, to, ms, more = {}) => {
      const from = { x: hero.x + 44 * u, y: chest(hero) + (more.off || 0) * u }
      const goal = { x: to.x - 26 * u, y: chest(to) + rand(-26, 22) * u }
      swish()
      add(k, from.x, from.y, { from, goal, life: ms, col: arm.col, size: (more.size || 9) * u, arc: (more.arc || 0) * u })
      return wait(ms).then(() => strike(boss, n, { power: more.power || 0.6, push: 0.4, x: goal.x, y: goal.y }))
    }
    async function ranged(dealt) {
      const bow = arm.kind === 'bow',
        [a, b, last] = split(dealt, [0.25, 0.25, 0.5])
      focus(w / 2, 1.06, 200)
      for (const [j, n] of [a, b].entries()) {
        tween(hero, { r: -0.1, arm: bow ? -6 : -40, sx: 0.95 }, 110)
        if (!bow) ring(hero.x + 44 * u, chest(hero), 34, arm.col)
        await wait(120)
        tween(hero, { r: 0.05, arm: 0, sx: 1 }, 70)
        shoot(bow ? 'arrow' : 'orb', n, boss, 170, { arc: j ? -26 : 20 })
        await wait(120)
      }
      await wait(110)
      leap(hero, hero.x - 6 * u, 78, 470)
      for (let j = 0; j < 12; j++) add('gather', hero.x + 34 * u, chest(hero) - 66 * u, { angle: rand(0, TAU), size: rand(34, 66) * u, life: 230, col: arm.col })
      await wait(230)
      await shoot(bow ? 'arrow' : 'orb', last, boss, 150, { size: 17, power: 1.4, off: 0 })
      ring(boss.x - 20 * u, chest(boss), 120, arm.col)
      await wait(150)
    }

    async function skill(dealt, healed) {
      await banner(info.skill, '필살기', hero)
      const at = () => boss.x - 24 * u
      let healedNow = false
      const made = Raid.gear[weapon]?.crafted
      if (made && arm.kind === 'blade') {
        // 만든 검과 창: 속성 빛을 모아 여러 번 스쳐 벤다.
        tween(view, { dim: 0.4 }, 160)
        tween(hero, { arm: -110, sx: 1.06, sy: 0.9 }, 240)
        for (let j = 0; j < 24; j++) add('gather', hero.x + 24 * u, chest(hero) - 30 * u, { angle: rand(0, TAU), size: rand(40, 120) * u, life: rand(260, 460), col: j % 2 ? '#fff' : arm.col })
        await wait(430)
        hero.sx = hero.sy = 1
        const hits = split(dealt, [0.14, 0.14, 0.16, 0.16, 0.4])
        for (const [j, n] of hits.entries()) {
          const last = j === 4
          swing(j % 2 ? 95 : -125, j % 2 ? -100 : 95, 70)
          await tween(hero, { x: j % 2 ? nearBoss() - 26 * u : Math.min(w - 26 * u, nearBoss() + 34 * u) }, last ? 110 : 80, slow)
          for (let m = 0; m < 4; m++) add('streak', hero.x - m * 14 * u, chest(hero) + rand(-34, 34) * u, { vx: (j % 2 ? -0.6 : 0.6) * u, life: 220, size: rand(50, 120) * u, dir: j % 2 ? -1 : 1, col: arm.col })
          slash(at(), chest(boss), (last ? 200 : 128), [0.45, -0.5, 0.9, -0.95, 0.1][j], last ? '#fff' : arm.col, j % 2 ? -1 : 1, last ? 420 : 260)
          strike(boss, n, { power: last ? 2.2 : 0.7, push: last ? 1 : 0.1 })
          await wait(last ? 60 : 70)
        }
        ring(at(), chest(boss), 200, arm.col)
        tween(view, { dim: 0 }, 240)
      } else if (weapon === 1 || (made && arm.kind === 'axe')) {
        // 대지 가르기
        focus(w / 2, 1.05)
        leap(hero, lerp(hero.x, boss.x, 0.3), 150, 620)
        tween(hero, { arm: -150 }, 200)
        await wait(420)
        tween(hero, { arm: 95, r: 0.3 }, 170, slow)
        await wait(200)
        freeze = 100
        quake(20)
        thud(2)
        ring(hero.x + 40 * u, floor, 200, '#fff', 0.22)
        const start = hero.x + 50 * u
        for (let j = 0; j < 6; j++) {
          const x = lerp(start, boss.x + 24 * u, j / 5)
          add('spike', x, floor, { size: (34 + j * 13) * u, col: '#8a5a3a', edge: arm.col, life: 720 })
          rocks(x, 4)
          quake(9)
          await wait(38)
        }
        tween(hero, { r: 0 }, 200)
        tween(boss, { y: 46 * u }, 130).then(() => tween(boss, { y: 0 }, 170, slow))
        strike(boss, dealt, { power: 2.3 })
      } else if (weapon === 2 || (made && arm.kind === 'bow')) {
        // 바람 사격
        for (let j = 0; j < 16; j++) add('wind', hero.x, floor - rand(0, 130) * u, { angle: rand(0, TAU), size: rand(26, 58) * u, life: rand(400, 760), col: '#dfffd0' })
        leap(hero, hero.x, 128, 1050)
        await wait(260)
        const hits = split(dealt, [0.12, 0.12, 0.14, 0.14, 0.16, 0.32])
        let last
        for (const [j, n] of hits.entries()) {
          tween(hero, { r: -0.08 }, 30).then(() => tween(hero, { r: 0.05 }, 40))
          last = shoot('arrow', n, boss, 150, { size: j === 5 ? 18 : 10, power: j === 5 ? 1.7 : 0.55, arc: rand(-40, 20) })
          await wait(j === 4 ? 170 : 78)
        }
        await last
        for (let j = 0; j < 10; j++) add('wind', boss.x, floor - rand(0, 150) * u, { angle: rand(0, TAU), size: rand(30, 80) * u, life: 520, col: '#dfffd0' })
      } else if (weapon === 3 || (made && arm.kind === 'staff')) {
        // 별빛 흡수
        tween(view, { dim: 0.42 }, 200)
        tween(hero, { arm: -55, y: 26 * u }, 260)
        for (let j = 0; j < 26; j++) add('gather', hero.x + 40 * u, chest(hero) - 62 * u, { angle: rand(0, TAU), size: rand(50, 130) * u, life: rand(300, 560), col: j % 2 ? '#fff3b0' : arm.col })
        await wait(520)
        const hits = split(dealt, [0.18, 0.18, 0.18, 0.46])
        for (const [j, n] of hits.entries()) {
          const x = boss.x + [-52, 34, -8, -20][j] * u
          add('beam', x, floor, { size: (j === 3 ? 62 : 24) * u, col: arm.col, life: j === 3 ? 520 : 300 })
          strike(boss, n, { power: j === 3 ? 1.9 : 0.6, x, y: chest(boss) - 14 * u })
          await wait(j === 3 ? 230 : 120)
        }
        tween(view, { dim: 0 }, 260)
        for (let j = 0; j < 14; j++) add('drain', at(), chest(boss), { from: { x: at() + rand(-40, 40) * u, y: chest(boss) + rand(-50, 40) * u }, goal: { x: hero.x, y: chest(hero) }, life: rand(330, 620), arc: rand(-90, 60) * u, size: rand(3, 7) * u, col: '#b9ffc4' })
        await wait(430)
        if (healed) recover(healed)
        healedNow = true
        tween(hero, { arm: 0, y: 0 }, 180)
      } else if (weapon === 7) {
        // 일출 베기
        add('sun', w / 2, floor - 60 * u, { size: 150 * u, life: 1150 })
        tween(hero, { arm: -120, sx: 1.05, sy: 0.92 }, 260)
        for (let j = 0; j < 18; j++) add('gather', hero.x + 20 * u, chest(hero) - 40 * u, { angle: rand(0, TAU), size: rand(40, 110) * u, life: rand(280, 480), col: '#ffe48a' })
        await wait(470)
        hero.sy = hero.sx = 1
        const goal = Math.min(w - 26 * u, boss.x + foe.size * 0.42 * u)
        swing(-120, 95, 130)
        for (let j = 0; j < 9; j++) add('streak', hero.x + j * 16 * u, chest(hero) + rand(-40, 40) * u, { vx: 0.7 * u, life: 260, size: rand(70, 150) * u, dir: 1, col: '#ffe48a' })
        await tween(hero, { x: goal, r: 0.2 }, 130, slow)
        hero.r = 0
        await wait(190)
        const hits = split(dealt, [0.35, 0.65])
        slash(at(), chest(boss), 150, 0.55, arm.col, 1, 300)
        strike(boss, hits[0], { power: 1.1, push: 0 })
        await wait(130)
        slash(at(), chest(boss), 190, -0.6, '#fff0a8', -1, 420)
        strike(boss, hits[1], { power: 2.2, push: 0.3 })
        ring(at(), chest(boss), 190, '#ffd34a')
      } else {
        // 방패 베기
        hero.guard = 1
        await run(hero, nearBoss(), 200)
        const hits = split(dealt, [0.3, 0.7])
        strike(boss, hits[0], { power: 1.1, col: '#ffe9a0' })
        ring(at(), chest(boss), 120, '#ffe9a0')
        clang()
        await wait(230)
        hero.guard = 0
        run(hero, nearBoss() + 8 * u, 120)
        await wait(70)
        swing(-125, 100, 100)
        await wait(70)
        slash(at(), chest(boss), 172, 0.45, arm.col, 1, 340)
        slash(at(), chest(boss), 120, 0.8, '#fff', 1, 260)
        strike(boss, hits[1], { power: 2 })
      }
      if (healed && !healedNow) recover(healed)
      if (made) element(boss.x, chest(boss))
      await wait(330)
    }
    // 만든 무기는 마지막에 속성의 빛이 한 번 더 솟는다.
    function element(x, y) {
      add('beam', x, floor, { size: 46 * u, col: arm.col, life: 420 })
      ring(x, floor, 170, arm.col, 0.28)
      sparks(x, y, 30, arm.col, 1.4)
      quake(9)
    }
    function recover(n) {
      life.set(life.hp + n)
      label(hero.x, chest(hero) - 52 * u, '+' + n, '#a8ffb0', 32)
      ring(hero.x, floor, 90, '#a8ffb0', 0.3, 520)
      for (let j = 0; j < 16; j++)
        add('plus', hero.x + rand(-36, 36) * u, floor - rand(0, 70) * u, { vy: rand(-0.11, -0.04) * u, life: rand(500, 950), size: rand(5, 11) * u, col: '#9dffae' })
      if (sound) beep()
    }
    async function drink(n) {
      focus(hero.x + 30 * u, 1.25)
      hero.potion = 1
      tween(hero, { r: -0.16 }, 180)
      await wait(380)
      hero.potion = 0
      tween(hero, { r: 0 }, 120)
      recover(n)
      await wait(420)
    }

    // 받는 피해가 여러 번에 나뉘어도 합은 정산 결과와 같다.
    async function wound(n, power, { col, x, y } = {}) {
      if (info.action === 'guard') {
        const bx = hero.x + 34 * u,
          by = chest(hero)
        freeze = 70
        quake(6 * power)
        clang()
        add('dome', hero.x, chest(hero), { size: 74 * u, life: 420 })
        sparks(bx, by, 16, '#bdf6ff', 1.1)
        star(bx, by, 44)
        dust(hero.x, 6)
        tween(hero, { x: Math.max(34 * u, hero.x - 13 * power * u) }, 130)
        label(bx, by - 46 * u, info.taken ? '방어 -' + n : '완벽 방어!', '#bdf6ff', 25)
        if (n) life.set(life.hp - n)
      } else if (!info.taken) {
        label(hero.x, chest(hero) - 62 * u, '회피!', '#c8fff1', 28)
      } else {
        strike(hero, n, { power, col, x, y })
      }
    }
    // 피하는 턴에는 맞기 직전에 뛰어오른다.
    const evade = () => {
      if (info.taken || info.action === 'guard') return
      tween(hero, { r: -TAU }, 430, soft).then(() => (hero.r = 0))
      leap(hero, Math.max(34 * u, hero.x - 20 * u), 100, 430)
    }
    const prepare = async () => {
      if (info.action === 'guard') {
        tween(hero, { guard: 1, sy: 0.94, sx: 1.05 }, 140)
        say('방패를 들고 버텨요!')
      }
    }
    async function basic(n) {
      say(info.name + '의 일격!', 'foe')
      focus((hero.x + boss.x) / 2, 1.12)
      tween(boss, { r: 0.13, sx: 0.95, sy: 1.07, x: boss.x + 14 * u }, 210)
      await wait(230)
      const style = foe.blow
      if (style === 'sting') {
        tween(boss, { y: 74 * u }, 180)
        await wait(190)
        tween(boss, { y: 12 * u, r: -0.42 }, 150, slow)
      } else if (style === 'bite') leap(boss, nearHero(), 48, 200)
      evade()
      await run(boss, nearHero(), style === 'fist' ? 230 : 160)
      if (style === 'claw' || style === 'bite')
        for (let j = 0; j < 3; j++) slash(hero.x + (j * 12 - 6) * u, chest(hero) + (j * 14 - 14) * u, 74, 2.5, foe.col, -1, 240)
      if (style === 'fist') {
        ring(hero.x, chest(hero), 90, '#fff')
        rocks(hero.x, 6)
      }
      if (style === 'sting') add('streak', hero.x + 60 * u, chest(hero) - 10 * u, { vx: -0.6 * u, life: 200, size: 130 * u, dir: -1, col: foe.col })
      await wound(n, 1.3)
    }
    async function smash(n) {
      say(info.name + '의 강타!', 'foe')
      label(boss.x - 20 * u, floor - foe.size * 0.95 * u, '!', '#ff6a4a', 60)
      tween(boss, { sx: 1.13, sy: 0.82 }, 260, soft)
      await wait(280)
      tween(boss, { sx: 0.93, sy: 1.12, y: h * 1.05 }, 260, fast)
      dust(boss.x, 14)
      quake(7)
      await wait(240)
      const to = Math.max(foe.size * 0.36 * u, hero.x + 26 * u)
      add('shade', to, floor, { size: 96 * u, life: 430 })
      focus(to, 1.1, 300)
      await wait(270)
      evade()
      boss.x = to
      tween(boss, { y: 0, sx: 1, sy: 1 }, 150, slow)
      await wait(145)
      view.white = 0.32
      tween(view, { white: 0 }, 200)
      ring(to, floor, 270, '#fff', 0.22, 520)
      ring(to, floor, 180, foe.col, 0.22, 420)
      add('crack', to, floor, { size: 130 * u, life: 1300, col: foe.col, seed: rand(0, 99) })
      rocks(to, 22)
      dust(to, 18, foe.dust, 2.6)
      tween(boss, { sy: 0.84, sx: 1.12 }, 60).then(() => tween(boss, { sy: 1, sx: 1 }, 260, bump))
      await wound(n, 2.2)
      quake(24)
      thud(2.4)
    }
    const specials = [
      // 덩굴 강타
      async (n) => {
        tween(boss, { r: -0.16, sy: 0.92 }, 200)
        quake(8)
        rocks(boss.x - 50 * u, 8)
        await wait(180)
        for (let j = 0; j < 5; j++) {
          const x = lerp(boss.x - 70 * u, hero.x - 6 * u, j / 4)
          if (j === 3) evade()
          add('vine', x, floor, { size: (60 + j * 16) * u, life: 760, lean: rand(-0.5, 0.1), col: '#5aa83a' })
          dust(x, 3)
          quake(6)
          await wait(80)
        }
        await wound(n, 1.7)
      },
      // 서리 갑각
      async (n) => {
        ring(boss.x, chest(boss), 170, '#bff6ff')
        add('hex', boss.x, chest(boss), { size: foe.size * 0.58 * u, life: 620, col: '#bff6ff' })
        for (let j = 0; j < 22; j++) add('gather', boss.x, chest(boss), { angle: rand(0, TAU), size: rand(60, 150) * u, life: rand(260, 460), col: '#dffaff' })
        await wait(400)
        for (let j = 0; j < 6; j++) {
          const x = lerp(boss.x - 66 * u, hero.x, j / 5)
          if (j === 4) evade()
          add('spike', x, floor, { size: (46 + j * 13) * u, col: '#6fd6ff', edge: '#f2feff', life: 760 })
          sparks(x, floor - 20 * u, 4, '#dffaff', 0.6)
          noise(90, 4200, 0.06, 'highpass')
          await wait(58)
        }
        await wound(n, 1.7, { col: '#c8f7ff' })
      },
      // 독침 세례
      async (n) => {
        await tween(boss, { y: 96 * u, r: 0.14 }, 260)
        const parts = split(n, [0.2, 0.2, 0.2, 0.4])
        for (let j = 0; j < 12; j++) {
          const from = { x: boss.x - 34 * u, y: floor - 130 * u },
            goal = { x: hero.x + rand(-34, 40) * u, y: j % 3 ? floor : chest(hero) }
          add('needle', from.x, from.y, { from, goal, life: 180, size: 13 * u, col: '#fff0a0' })
          swish()
          if (j === 2) evade()
          if (j % 3 === 2 && (n || j === 11)) wait(150).then(() => wound(parts[(j - 2) / 3], j === 11 ? 1.4 : 0.5, { col: '#c5f04a' }))
          await wait(52)
        }
        await wait(190)
        for (let j = 0; j < 8; j++) add('puff', hero.x + rand(-26, 26) * u, chest(hero) + rand(-20, 30) * u, { vy: -0.05 * u, life: 700, size: rand(8, 18) * u, col: '#a5d83a' })
        tween(boss, { y: 0, r: 0 }, 260)
      },
      // 달빛 사냥
      async (n) => {
        add('moon', w * 0.5, h * 0.24, { size: 46 * u, life: 1500 })
        tween(view, { dim: 0.6 }, 240)
        await wait(330)
        const parts = split(n, [0.2, 0.25, 0.55])
        for (const [j, v] of parts.entries()) {
          const left = j % 2 === 0
          tween(boss, { o: 0.9 }, 30)
          for (let q = 0; q < 8; q++) add('streak', boss.x - q * 22 * u * (left ? 1 : -1), chest(boss) + rand(-54, 54) * u, { vx: (left ? -0.8 : 0.8) * u, life: 260, size: rand(80, 170) * u, dir: left ? -1 : 1, col: foe.col })
          if (j === 0) evade()
          boss.flip = !left
          tween(boss, { x: left ? 34 * u : home.boss() }, 125, line)
          swish()
          await wait(68)
          for (let q = 0; q < 3; q++) slash(hero.x + (q * 12 - 12) * u, chest(hero) + (q * 13 - 13) * u, 84 + j * 14, left ? 2.5 : 0.6, foe.col, left ? -1 : 1, 260)
          if (n || j === 2) await wound(v, j === 2 ? 1.8 : 0.7)
          await wait(125)
        }
        boss.flip = false
        await tween(boss, { x: home.boss() }, 150)
        tween(view, { dim: 0 }, 260)
      },
      // 용의 숨결
      async (n) => {
        tween(boss, { r: 0.17, sx: 1.05, y: 14 * u }, 380, soft)
        const mouth = () => ({ x: boss.x - foe.size * 0.27 * u, y: floor - foe.size * 0.66 * u })
        for (let j = 0; j < 24; j++) add('gather', mouth().x, mouth().y, { angle: rand(0, TAU), size: rand(40, 110) * u, life: rand(260, 420), col: j % 2 ? '#ffb03a' : '#ff5a2a' })
        tween(view, { dim: 0.35 }, 260)
        await wait(400)
        tween(boss, { r: -0.13, y: 0 }, 120)
        noise(1000, 900, 0.22)
        const parts = split(n, [0.2, 0.25, 0.55])
        for (let j = 0; j < 20; j++) {
          const from = mouth()
          if (j === 2) evade()
          for (let q = 0; q < 9; q++) {
            const tx = hero.x + rand(-46, 20) * u,
              ty = chest(hero) + rand(-34, 48) * u,
              ms = rand(230, 330)
            add('flame', from.x, from.y, { vx: (tx - from.x) / ms, vy: (ty - from.y) / ms, life: ms * 1.5, size: rand(15, 33) * u })
          }
          quake(6)
          if (j > 4 && j % 5 === 4) {
            const k = (j - 9) / 5
            if (n || k === 2) wound(parts[k], k === 2 ? 1.9 : 0.6, { col: '#ff9a3a' })
          }
          await wait(34)
        }
        tween(view, { dim: 0 }, 260)
        tween(boss, { r: 0, sx: 1 }, 200)
      },
    ]
    async function foeTurn() {
      const n = info.taken
      await prepare()
      if (info.special) {
        await banner(info.plan, '보스 특수 공격', boss)
        say(info.plan + '!', 'foe')
        await specials[i](n)
      } else await (info.smash ? smash(n) : basic(n))
      await wait(200)
    }
    const settle = (ms = 230) => {
      actor.dataset.pose = 'walk'
      tween(boss, { x: home.boss(), y: 0, r: 0, sx: 1, sy: 1, o: 1 }, ms, soft)
      focus(w / 2, 1, ms)
      return tween(hero, { x: home.hero(), y: 0, r: 0, sx: 1, sy: 1, arm: 0, guard: 0 }, ms, soft).then(() => (actor.dataset.pose = ''))
    }
    async function finale() {
      if (info.end === 'win' || info.end === 'seal') {
        rate = 0.3
        view.white = 0.55
        tween(view, { white: 0 }, 150)
        focus(boss.x, 1.28, 90)
        await wait(210)
        rate = 1
        if (info.end === 'seal') {
          boss.shield = 0
          noise(700, 6400, 0.2, 'highpass')
          for (let j = 0; j < 46; j++) {
            const a = rand(0, TAU),
              d = foe.size * 0.52 * u
            add('shard', boss.x + Math.cos(a) * d, chest(boss) + Math.sin(a) * d * 0.9, { vx: Math.cos(a) * rand(0.05, 0.4) * u, vy: Math.sin(a) * 0.25 * u - rand(0.05, 0.3) * u, g: 0.001 * u, life: rand(600, 1150), size: rand(8, 24) * u, spin: rand(-0.01, 0.01), col: '#a8e6ff' })
          }
          ring(boss.x, chest(boss), 260, '#c9f3ff', 1, 600)
          quake(18)
          say('결계가 산산이 부서졌어요!', 'big')
          tween(boss, { r: 0.12, x: boss.x + 12 * u }, 200)
          await wait(1150)
        } else {
          for (let j = 0; j < 10; j++) {
            boss.x += (j % 2 ? 1 : -1) * 7 * u
            const x = boss.x + rand(-70, 70) * u,
              y = chest(boss) + rand(-70, 60) * u
            star(x, y, rand(34, 60))
            sparks(x, y, 7, foe.col)
            if (j % 3 === 0) thud(0.8)
            quake(8)
            await wait(62)
          }
          for (let j = 0; j < 9; j++) add('ray', boss.x, chest(boss), { angle: (j / 9) * TAU + rand(-0.2, 0.2), size: 260 * u, life: 900, col: '#fff2b0' })
          tween(boss, { r: 0.3, y: -16 * u, o: 0, sx: 0.8, sy: 0.7 }, 620, slow)
          await wait(300)
          ring(boss.x, chest(boss), 300, '#fff2b0', 1, 700)
          for (let j = 0; j < 60; j++) add('spark', boss.x + rand(-60, 60) * u, chest(boss) + rand(-70, 70) * u, { vx: rand(-0.12, 0.12) * u, vy: rand(-0.32, -0.04) * u, life: rand(600, 1300), size: rand(2, 5) * u, col: j % 2 ? foe.col : '#fff6c9' })
          quake(20)
          thud(2.4)
          say('토벌 성공!', 'big')
          focus(w / 2, 1.05, 420)
          await wait(260)
          for (let j = 0; j < 2; j++) {
            actor.dataset.pose = ''
            await leap(hero, hero.x, 40, 330)
          }
          await wait(400)
        }
      } else if (info.end === 'down') {
        rate = 0.45
        tween(hero, { y: 34 * u, x: Math.max(40 * u, hero.x - 30 * u), r: -1 }, 170).then(() => tween(hero, { y: 0, r: -1.5 }, 170, slow))
        await wait(330)
        rate = 1
        dust(hero.x, 14)
        quake(8)
        tween(view, { dim: 0.62 }, 500)
        focus(hero.x + 30 * u, 1.25, 500)
        say('쓰러졌어요. 숲지기들이 구하러 와요!', 'big')
        await wait(1150)
      } else if (info.end === 'timeout') {
        await settle()
        say('8턴이 끝나 마을로 돌아가요.', 'big')
        await wait(900)
      } else await settle()
    }
    const kit = { info, hero, boss, view, wait, tween, say, clash, dodge, melee, ranged, skill, drink, foeTurn, finale, settle, focus, strike, nearBoss, el, root, arm, quake, thud, noise }

    function draw(dt) {
      c.setTransform(dpr, 0, 0, dpr, 0, 0)
      c.clearRect(0, 0, w, h)
      if (boss.shield) {
        const y = chest(boss),
          r = foe.size * 0.55 * u,
          g = c.createRadialGradient(boss.x, y, r * 0.5, boss.x, y, r)
        g.addColorStop(0, '#7fd4ff00')
        g.addColorStop(1, '#8fdcff66')
        c.fillStyle = g
        c.strokeStyle = '#d3f5ffb0'
        c.lineWidth = 2 * u
        hexagon(boss.x, y, r * (1 + Math.sin(time / 420) * 0.015), time / 9000)
        c.fill()
        c.stroke()
      }
      for (const b of bits) {
        const p = Math.min(1, b.t / b.life),
          left = 1 - p
        c.save()
        c.globalAlpha = left
        c.fillStyle = c.strokeStyle = b.col
        c.lineCap = 'round'
        paint[b.k](b, p, left)
        c.restore()
        b.t += dt
        b.x += b.vx * dt
        b.y += b.vy * dt
        b.vy += b.g * dt
      }
      bits = bits.filter((b) => b.t < b.life)
      if (view.lines > 0) {
        c.save()
        c.globalAlpha = view.lines * 0.5
        c.strokeStyle = '#fff'
        for (let j = 0; j < 34; j++) {
          const a = (j / 34) * TAU + Math.sin(j * 77 + Math.floor(time / 45)) * 0.1,
            r = Math.max(w, h)
          c.lineWidth = (1 + (j % 4)) * u
          c.beginPath()
          c.moveTo(w / 2 + Math.cos(a) * r * 0.42, h / 2 + Math.sin(a) * r * 0.42)
          c.lineTo(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r)
          c.stroke()
        }
        c.restore()
      }
      if (view.white > 0) {
        c.fillStyle = 'rgba(255,255,255,' + view.white + ')'
        c.fillRect(-w, -h, w * 3, h * 3)
      }
    }
    function hexagon(x, y, r, turn = 0) {
      c.beginPath()
      for (let j = 0; j < 6; j++) c.lineTo(x + Math.cos(turn + (j / 6) * TAU) * r, y + Math.sin(turn + (j / 6) * TAU) * r * 0.95)
      c.closePath()
    }
    const poly = (...pts) => {
      c.beginPath()
      for (let j = 0; j < pts.length; j += 2) c.lineTo(pts[j], pts[j + 1])
      c.closePath()
    }
    const along = (b, p) => {
      const x = lerp(b.from.x, b.goal.x, p),
        y = lerp(b.from.y, b.goal.y, p) + Math.sin(p * Math.PI) * (b.arc || 0)
      return [x, y]
    }
    const glow = () => (c.globalCompositeOperation = 'lighter')
    const paint = {
      spark(b) {
        glow()
        c.lineWidth = b.size
        c.beginPath()
        c.moveTo(b.x, b.y)
        c.lineTo(b.x - b.vx * 38, b.y - b.vy * 38)
        c.stroke()
      },
      puff(b, p, left) {
        c.globalAlpha = left * 0.5
        c.beginPath()
        c.arc(b.x, b.y, b.size * (0.5 + p), 0, TAU)
        c.fill()
      },
      rock(b, p, left) {
        c.globalAlpha = Math.min(1, left * 3)
        c.translate(b.x, Math.min(b.y, floor + 14 * u))
        c.rotate(b.spin * b.t)
        c.fillRect(-b.size / 2, -b.size / 2, b.size, b.size * 0.8)
        c.fillStyle = '#ffffff40'
        c.fillRect(-b.size / 2, -b.size / 2, b.size, b.size * 0.25)
      },
      ring(b, p, left) {
        glow()
        c.lineWidth = 11 * u * left
        c.beginPath()
        c.ellipse(b.x, b.y, b.size * fast(p), b.size * fast(p) * b.flat, 0, 0, TAU)
        c.stroke()
      },
      // 초승달 모양 검기. 앞쪽이 먼저 나타나고 꼬리가 뒤따라 사라진다.
      slash(b, p, left) {
        glow()
        c.translate(b.x, b.y)
        c.rotate(b.angle)
        c.scale(b.dir, 1)
        const a = -2 + fast(Math.min(1, p * 2.2)) * 3.1,
          z = -2 + fast(Math.max(0, p * 1.6 - 0.5)) * 3.1
        if (a - z < 0.05) return
        for (const [fill, k] of [
          [b.col, 1],
          ['#fff', 0.5],
        ]) {
          c.fillStyle = fill
          c.globalAlpha = Math.min(1, left * 2)
          c.beginPath()
          for (let j = 0; j <= 14; j++) {
            const t = lerp(z, a, j / 14)
            c.lineTo(Math.cos(t) * b.size, Math.sin(t) * b.size * 0.62)
          }
          for (let j = 14; j >= 0; j--) {
            const t = lerp(z, a, j / 14),
              r = b.size * (1 - 0.34 * k * Math.sin((j / 14) * Math.PI))
            c.lineTo(Math.cos(t) * r, Math.sin(t) * r * 0.62)
          }
          c.fill()
        }
      },
      star(b, p) {
        c.globalAlpha = 1 - p * 0.6
        c.translate(b.x, b.y)
        c.rotate(b.angle)
        for (const [fill, k] of [
          ['#ffcf4a', 1],
          ['#fff', 0.68],
        ]) {
          c.fillStyle = fill
          c.beginPath()
          for (let j = 0; j < 18; j++) {
            const r = b.size * k * (j % 2 ? 0.34 : j % 4 ? 0.74 : 1.12) * (0.7 + 0.5 * p)
            c.lineTo(Math.cos((j / 18) * TAU) * r, Math.sin((j / 18) * TAU) * r)
          }
          c.fill()
        }
      },
      text(b, p, left) {
        const s = p < 0.12 ? lerp(0.4, 1.35, p / 0.12) : p < 0.24 ? lerp(1.35, 1, (p - 0.12) / 0.12) : 1
        c.globalAlpha = Math.min(1, left * 2.6)
        c.translate(Math.min(w - 34 * u, Math.max(34 * u, b.x)), Math.max(70 * u, b.y))
        c.scale(s, s)
        c.font = b.size + 'px Jua, sans-serif'
        c.textAlign = 'center'
        c.lineJoin = 'round'
        c.lineWidth = b.size * 0.24
        c.strokeStyle = '#2d1420'
        c.strokeText(b.text, 0, 0)
        c.fillText(b.text, 0, 0)
      },
      streak(b, p, left) {
        glow()
        c.globalAlpha = left * 0.55
        c.lineWidth = 2.6 * u
        c.beginPath()
        c.moveTo(b.x, b.y)
        c.lineTo(b.x - b.size * b.dir, b.y)
        c.stroke()
      },
      arrow(b, p) {
        glow()
        c.globalAlpha = 1
        const [x, y] = along(b, p),
          [q, r] = along(b, Math.max(0, p - 0.34))
        const g = c.createLinearGradient(q, r, x, y)
        g.addColorStop(0, b.col + '00')
        g.addColorStop(1, b.col)
        c.strokeStyle = g
        c.lineWidth = b.size * 0.62
        c.beginPath()
        c.moveTo(q, r)
        c.lineTo(x, y)
        c.stroke()
        c.translate(x, y)
        c.rotate(Math.atan2(y - r, x - q))
        c.fillStyle = '#fff'
        poly(b.size * 1.5, 0, -b.size * 0.4, -b.size * 0.72, 0, 0, -b.size * 0.4, b.size * 0.72)
        c.fill()
      },
      orb(b, p) {
        glow()
        c.globalAlpha = 1
        for (let j = 5; j >= 0; j--) {
          const [x, y] = along(b, Math.max(0, p - j * 0.07)),
            r = b.size * (1.5 - j * 0.2),
            g = c.createRadialGradient(x, y, 0, x, y, r)
          g.addColorStop(0, j ? b.col : '#fff')
          g.addColorStop(1, b.col + '00')
          c.fillStyle = g
          c.beginPath()
          c.arc(x, y, r, 0, TAU)
          c.fill()
        }
      },
      drain(b, p) {
        glow()
        const [x, y] = along(b, soft(p))
        c.globalAlpha = 1
        c.beginPath()
        c.arc(x, y, b.size, 0, TAU)
        c.fill()
      },
      needle(b, p) {
        const [x, y] = along(b, p)
        c.globalAlpha = 1
        c.translate(x, y)
        c.rotate(Math.atan2(b.goal.y - b.from.y, b.goal.x - b.from.x))
        poly(b.size * 1.3, 0, -b.size, -b.size * 0.26, -b.size, b.size * 0.26)
        c.fill()
        c.strokeStyle = '#5b3a12'
        c.lineWidth = 1.4 * u
        c.stroke()
      },
      gather(b, p) {
        glow()
        c.globalAlpha = p
        const d = b.size * (1 - slow(p)),
          a = b.angle + p * 1.6
        c.lineWidth = 3 * u
        c.beginPath()
        c.moveTo(b.x + Math.cos(a) * d, b.y + Math.sin(a) * d)
        c.lineTo(b.x + Math.cos(a - 0.12) * d * 1.25, b.y + Math.sin(a - 0.12) * d * 1.25)
        c.stroke()
      },
      wind(b, p, left) {
        glow()
        c.globalAlpha = left * 0.75
        c.lineWidth = 3 * u
        const a = b.angle + p * 9
        c.beginPath()
        c.ellipse(b.x, b.y, b.size, b.size * 0.28, 0, a, a + 2)
        c.stroke()
      },
      spike(b, p) {
        const up = p < 0.14 ? fast(p / 0.14) : p > 0.72 ? 1 - (p - 0.72) / 0.28 : 1,
          y = b.size * up,
          s = b.size * 0.34
        c.globalAlpha = 1
        for (const [dx, k] of [
          [-s * 0.8, 0.62],
          [s * 0.8, 0.7],
          [0, 1.1],
        ]) {
          c.fillStyle = b.col
          poly(b.x + dx - s * 0.6, b.y, b.x + dx - s * 0.12, b.y - y * k, b.x + dx + s * 0.6, b.y)
          c.fill()
          c.strokeStyle = '#2d1a28'
          c.lineWidth = 2 * u
          c.stroke()
          c.fillStyle = b.edge
          poly(b.x + dx - s * 0.12, b.y - y * k, b.x + dx + s * 0.16, b.y, b.x + dx - s * 0.24, b.y)
          c.fill()
        }
      },
      vine(b, p) {
        const up = p < 0.22 ? fast(p / 0.22) : p > 0.7 ? 1 - (p - 0.7) / 0.3 : 1,
          tip = [b.x + b.lean * b.size * up + Math.sin(b.t / 60) * 4 * u, b.y - b.size * up]
        c.globalAlpha = 1
        for (const [col, lw] of [
          ['#24401f', 15],
          [b.col, 10],
          ['#a8dc5a', 3],
        ]) {
          c.strokeStyle = col
          c.lineWidth = lw * u
          c.beginPath()
          c.moveTo(b.x, b.y)
          c.quadraticCurveTo(b.x + 26 * u, b.y - b.size * 0.5 * up, ...tip)
          c.stroke()
        }
        c.fillStyle = '#e8ffb0'
        for (const k of [0.35, 0.65, 0.95]) {
          const y = b.y - b.size * k * up
          poly(b.x + 8 * u, y, b.x + 26 * u, y - 8 * u, b.x + 11 * u, y - 9 * u)
          c.fill()
        }
      },
      beam(b, p, left) {
        glow()
        const s = b.size * Math.min(1, p * 8) * Math.min(1, left * 2.2),
          g = c.createLinearGradient(b.x - s, 0, b.x + s, 0)
        g.addColorStop(0, b.col + '00')
        g.addColorStop(0.35, b.col)
        g.addColorStop(0.5, '#fff')
        g.addColorStop(0.65, b.col)
        g.addColorStop(1, b.col + '00')
        c.globalAlpha = 1
        c.fillStyle = g
        c.fillRect(b.x - s, -h * 0.4, s * 2, b.y + h * 0.4)
        c.beginPath()
        c.ellipse(b.x, b.y, s * 1.5, s * 0.36, 0, 0, TAU)
        c.fill()
      },
      sun(b, p, left) {
        glow()
        const y = b.y - fast(Math.min(1, p * 1.8)) * 190 * u,
          g = c.createRadialGradient(b.x, y, 0, b.x, y, b.size)
        g.addColorStop(0, '#fff6c4')
        g.addColorStop(0.42, '#ffc63a')
        g.addColorStop(1, '#ff7a1a00')
        c.globalAlpha = Math.min(0.72, left * 2)
        c.fillStyle = g
        c.beginPath()
        c.arc(b.x, y, b.size, 0, TAU)
        c.fill()
      },
      moon(b, p, left) {
        glow()
        c.globalAlpha = Math.min(1, p * 5, left * 4)
        const g = c.createRadialGradient(b.x, b.y, b.size * 0.8, b.x, b.y, b.size * 2.3)
        g.addColorStop(0, '#cfa6ff90')
        g.addColorStop(1, '#8a4dff00')
        c.fillStyle = g
        c.beginPath()
        c.arc(b.x, b.y, b.size * 2.3, 0, TAU)
        c.fill()
        c.fillStyle = '#f6ecff'
        c.beginPath()
        c.arc(b.x, b.y, b.size, 0, TAU)
        c.fill()
      },
      flame(b, p, left) {
        glow()
        const r = b.size * (0.45 + p * 1.1),
          g = c.createRadialGradient(b.x, b.y, 0, b.x, b.y, r)
        g.addColorStop(0, p < 0.35 ? '#fff3b8' : '#ffb347')
        g.addColorStop(0.5, p < 0.6 ? '#ff8424' : '#c5331a')
        g.addColorStop(1, '#6b150a00')
        c.globalAlpha = Math.min(0.8, left * 1.5)
        c.fillStyle = g
        c.beginPath()
        c.arc(b.x, b.y, r, 0, TAU)
        c.fill()
      },
      plus(b, p, left) {
        c.globalAlpha = Math.min(1, left * 2)
        c.fillRect(b.x - b.size / 2, b.y - b.size / 6, b.size, b.size / 3)
        c.fillRect(b.x - b.size / 6, b.y - b.size / 2, b.size / 3, b.size)
      },
      hex(b, p, left) {
        glow()
        c.lineWidth = 6 * u * left
        hexagon(b.x, b.y, b.size * (1 + p * 0.12))
        c.stroke()
        c.globalAlpha = left * 0.28
        c.fill()
      },
      dome(b, p, left) {
        glow()
        const g = c.createRadialGradient(b.x, b.y, b.size * 0.5, b.x, b.y, b.size)
        g.addColorStop(0, '#7feaff00')
        g.addColorStop(1, '#8ff0ffaa')
        c.fillStyle = g
        c.strokeStyle = '#e4fdff'
        c.lineWidth = 3 * u
        c.beginPath()
        c.arc(b.x, b.y, b.size * (1 + p * 0.1), 0, TAU)
        c.fill()
        c.stroke()
      },
      shade(b, p) {
        c.globalAlpha = 0.6 * p
        c.fillStyle = '#1a0a18'
        c.beginPath()
        c.ellipse(b.x, b.y, b.size * (0.4 + 0.6 * p), b.size * 0.2 * (0.4 + 0.6 * p), 0, 0, TAU)
        c.fill()
      },
      crack(b, p, left) {
        c.globalAlpha = Math.min(1, left * 2.4)
        for (const [col, lw] of [
          ['#1d0f16', 6],
          [b.col, 1.8],
        ]) {
          c.strokeStyle = col
          c.lineWidth = lw * u
          for (let j = 0; j < 7; j++) {
            const a = (j / 7) * TAU + Math.sin(b.seed + j) * 0.3
            c.beginPath()
            c.moveTo(b.x, b.y)
            for (let k = 1; k < 5; k++) {
              const d = (b.size * k * Math.min(1, p * 14)) / 4,
                q = a + Math.sin(b.seed * 3 + j * 5 + k * 9) * 0.24
              c.lineTo(b.x + Math.cos(q) * d, b.y + Math.sin(q) * d * 0.26)
            }
            c.stroke()
          }
        }
      },
      shard(b, p, left) {
        c.globalAlpha = Math.min(0.9, left * 2)
        c.translate(b.x, b.y)
        c.rotate(b.spin * b.t)
        c.scale(Math.cos(b.t / 130), 1)
        poly(-b.size * 0.4, -b.size * 0.5, b.size * 0.5, -b.size * 0.1, -b.size * 0.1, b.size * 0.6)
        c.fill()
        c.strokeStyle = '#fff'
        c.lineWidth = 1.5 * u
        c.stroke()
      },
      ray(b, p, left) {
        glow()
        c.globalAlpha = Math.min(0.7, left)
        c.translate(b.x, b.y)
        c.rotate(b.angle + p * 0.3)
        const d = b.size * fast(p)
        poly(0, 0, d, -d * 0.09, d, d * 0.09)
        c.fill()
      },
    }
    function place(e, who, lift = 0) {
      const live = who === boss ? Math.sin(time / 420) : Math.sin(time / 260)
      const size = who === boss ? foe.size * u : 132 * u
      const bob = who === boss && foe.fly ? (foe.fly + live * 6) * u : 0
      e.box.style.transform = `translate(${who.x - size / 2}px,${floor - size}px)`
      e.box.style.setProperty('--lift', Math.max(0.35, 1 - who.y / (240 * u)))
      e.body.style.transform = `translateY(${-who.y - bob + lift}px) rotate(${who.r}rad) scale(${who.sx * (who.flip ? -1 : 1)},${who.sy * (1 + live * 0.012)})`
      e.body.style.opacity = who.o
      e.body.style.filter = who.fl > 0.05 ? `brightness(${1 + who.fl * 2.4}) saturate(${1 - who.fl * 0.7})` : ''
    }
    function tick(at) {
      if (over) return
      frame = requestAnimationFrame(tick)
      if (stage.clientWidth !== w || stage.clientHeight !== h) measure()
      let real = Math.min(48, at - prev)
      prev = at
      // 멈칫하는 동안에도 불꽃은 천천히 움직여 화면이 멈춘 것처럼 보이지 않는다.
      const held = Math.min(freeze, real)
      freeze -= held
      const dt = (real - held) * rate
      time += dt
      for (const t of [...tweens]) {
        const p = Math.min(1, (time - t.at) / t.ms)
        for (const k in t.to) t.obj[k] = lerp(t.from[k], t.to[k], t.ease(p))
        if (p === 1) {
          tweens.splice(tweens.indexOf(t), 1)
          t.done()
        }
      }
      shake *= 0.86 ** (real / 16)
      const sx = shake > 0.4 ? rand(-shake, shake) : 0,
        sy = shake > 0.4 ? rand(-shake, shake) * 0.7 : 0
      // 확대해도 무대 밖이 보이지 않도록 시야를 가둔다.
      const mx = (w / 2) * (1 - 1 / view.z),
        my = (h / 2) * (1 - 1 / view.z),
        fx = Math.max(w / 2 - mx, Math.min(w / 2 + mx, view.x)),
        fy = Math.max(h / 2 - my, Math.min(h / 2 + my, view.y))
      cam.style.transform = `translate(${w / 2 + sx}px,${h / 2 + sy}px) scale(${view.z}) translate(${-fx}px,${-fy}px)`
      stage.style.setProperty('--dim', view.dim)
      place(bossEl, boss, 2 * u)
      place(heroEl, hero, 11 * u)
      blade.style.transform = `rotate(${hero.arm}deg)`
      guard.style.opacity = hero.guard
      guard.style.transform = `scale(${0.6 + hero.guard * 0.4})`
      potion.style.opacity = hero.potion
      draw(dt + held * 0.18)
    }
    return new Promise((done) => {
      const end = () => {
        if (over) return
        over = true
        cancelAnimationFrame(frame)
        root.onpointerdown = root.onkeydown = root.oncancel = null
        stop = null
        root.close()
        root.replaceChildren()
        done()
      }
      stop = end
      // 앞 버튼을 두 번 누른 손가락이 장면까지 넘기지 않도록 잠깐 기다린다.
      const opened = performance.now()
      const jump = () => performance.now() - opened > 350 && end()
      root.onpointerdown = jump
      root.oncancel = (e) => {
        e.preventDefault()
        end()
      }
      root.onkeydown = (e) => {
        if (!['Enter', ' '].includes(e.key) || e.repeat) return
        e.preventDefault()
        jump()
      }
      frame = requestAnimationFrame(tick)
      script(kit).then(end, end)
    })
  }

  const play = (info) =>
    scene(info, async (k) => {
      const { hero, boss } = k
      await k.wait(120)
      if (info.action === 'guard') {
        await k.foeTurn()
        k.say('빈틈이에요! 방패로 밀어쳐요.')
        hero.guard = 1
        await k.tween(hero, { x: k.nearBoss() }, 150, slow)
        k.strike(boss, info.dealt, { power: 1, col: '#ffe9a0' })
        await k.wait(260)
        hero.guard = 0
      } else {
        if (info.action === 'heal') await k.drink(info.heal)
        else if (info.action === 'skill') await k.skill(info.dealt, info.heal)
        else {
          const close = ['blade', 'axe'].includes(k.arm.kind)
          if (close) await (info.turn % 2 ? k.clash() : k.dodge())
          k.say(Raid.gear[info.weapon].name + '의 연속 공격!')
          await (close ? k.melee(info.dealt) : k.ranged(info.dealt))
        }
        if (!['win', 'seal'].includes(info.end)) {
          await k.settle(200)
          await k.foeTurn()
        }
      }
      await k.finale()
    })
  // 출전할 때 두 싸움꾼을 마주 세운다.
  const versus = (info) =>
    scene(info, async (k) => {
      const { hero, boss, el } = k
      const gap = hero.x
      hero.x = -80
      boss.x += gap * 3
      const card = el(k.root, 'duel-versus')
      const a = el(card, 'duel-side mine'),
        b = el(card, 'duel-side foe')
      el(a, 'duel-face').append(Actors.sprite())
      el(a, 'duel-title', Actors.names[Actors.profile().icon])
      el(b, 'duel-face').append(Raid.art(info.i, true))
      el(b, 'duel-title', info.name)
      await k.wait(330)
      el(card, 'duel-vs', 'VS')
      k.thud(2)
      k.quake(14)
      await k.wait(850)
      card.classList.add('leaving')
      k.settle(420)
      k.say(info.phase ? '드디어 본체가 나타났어요!' : '먼저 결계를 깨야 해요!', 'big')
      await k.wait(560)
      k.noise(620, 520, 0.24)
      k.quake(13)
      k.tween(boss, { sx: 1.09, sy: 1.09, r: -0.05 }, 180)
      await k.wait(420)
      k.tween(boss, { sx: 1, sy: 1, r: 0 }, 200)
      await k.wait(300)
    })
  return { play, versus, skip: () => stop?.() }
})()
