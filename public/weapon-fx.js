// 손잡이 각도, 준비/타격 각도, 준비 시간, 도약 높이, 이동 거리, 효과 모양과 색
window.WeaponFX = (() => {
  const styles = {
    0: [-20, -109, 65, 165, 18, 52, 'dawn', '#419df7', '#fffab5'],
    1: [0, -162, 102, 272, 80, 64, 'lotus', '#ee3040', '#ffc352'],
    2: [0, -15, 21, 195, 4, 15, 'pine', '#249861', '#dcff85'],
    3: [0, -68, 28, 235, 18, 14, 'moon', '#5963dd', '#bdecff'],
    7: [0, 97, -103, 210, 44, 62, 'sun', '#ff6e21', '#fff185'],
    9: [0, -113, 10, 280, 6, 18, 'tree', '#149557', '#9affca'],
    12: [30, 16, 30, 172, 12, 74, 'mist', '#0099af', '#adfffd'],
    15: [0, -46, 14, 233, 22, 21, 'vine', '#4f9d26', '#b6ff63'],
    18: [0, -157, 109, 325, 106, 66, 'quartz', '#774cc5', '#ffc774'],
    21: [0, 115, -178, 205, 37, 67, 'harvest', '#d58a12', '#fff6ad'],
    24: [0, 72, -88, 151, 24, 51, 'skillet', '#f84a20', '#ffdb5d'],
    27: [0, -64, 127, 145, 32, 56, 'coral', '#119ed7', '#ffb9a8'],
    30: [0, -24, 21, 275, 2, 33, 'salute', '#d64081', '#fff18e'],
    33: [0, -135, 119, 310, 58, 73, 'rune', '#545af7', '#6dffff'],
    36: [0, -55, 32, 230, 30, 15, 'star', '#7947e3', '#ffdf87'],
    39: [28, -49, 18, 211, 47, 78, 'frost', '#368bff', '#deffff'],
    42: [0, 110, -53, 189, 17, 25, 'steam', '#ff9365', '#fff6df'],
    46: [0, -185, 171, 286, 64, 65, 'caldera', '#c92b23', '#ffac38'],
    48: [30, 78, 39, 245, 30, 81, 'tide', '#006ad9', '#63ffe4'],
    50: [0, -145, 55, 259, 26, 24, 'eclipse', '#a9024f', '#ff7d95'],
    52: [0, 36, -26, 246, 34, 18, 'rose', '#dc245e', '#ffb4ca'],
    54: [0, -146, 108, 344, 118, 69, 'comet', '#f9511c', '#ffdf78'],
    56: [0, 74, -34, 268, 46, 18, 'dream', '#ae59ed', '#afffff'],
  }
  const sheets = {
    0: [64, 8, 128, 128, 64, 64],
    1: [14, 3, 180, 90, 90, 73],
    2: [38, 6, 112, 104, 56, 92],
    3: [52, 7, 140, 120, 70, 106],
    7: [63, 6, 180, 103, 90, 74],
    9: [54, 8, 124, 120, 62, 108],
    12: [41, 5, 176, 100, 88, 78],
    15: [52, 6, 180, 112, 90, 100],
    18: [33, 5, 180, 97, 69, 80],
    21: [49, 7, 160, 160, 80, 60],
    24: [87, 9, 180, 144, 90, 118],
    27: [14, 4, 164, 108, 44, 92],
    30: [59, 8, 174, 180, 87, 73],
    33: [63, 9, 164, 180, 82, 157],
    36: [30, 5, 180, 130, 90, 107],
    39: [46, 5, 180, 90, 55, 72],
    42: [81, 8, 180, 122, 90, 108],
    46: [81, 11, 129, 180, 65, 163],
    48: [15, 4, 144, 112, 76, 56],
    50: [62, 8, 180, 159, 90, 132],
    52: [39, 4, 180, 71, 37, 60],
    54: [59, 8, 180, 166, 90, 142],
    56: [47, 5, 180, 96, 90, 73],
  }
  const assets = new Map()
  function prepare(id) {
    if (!styles[id] || assets.has(id)) return
    const img = new Image()
    img.src = 'art/skills/' + id + '.webp'
    assets.set(id, img)
  }
  const tau = Math.PI * 2
  const clamp = (n) => Math.min(1, Math.max(0, n))
  const melee = ['blade', 'axe', 'hammer', 'spear', 'great', 'pan', 'scythe']
  async function play({
    p,
    e,
    u,
    unit,
    heroAt,
    foeAt,
    move,
    rest,
    lunge,
    retreat,
    add,
    land,
    buff,
    swish,
    noise,
    thud,
    skip,
    accent,
  }) {
    const id = p.gear,
      kind = p.kind,
      m = e.m,
      k = e.who
    const [idle, back, finish, wind, lift, reach, style, ink, shine] = styles[id]
    const rank = AstralFX.profile(p,m,style)
    const support = e.dmg == null && !e.miss
    const close = !support && (melee.includes(kind) ? m !== 2 : m === 2 && kind !== 'bow')
    const heavy = m === 1
    const attack = foeAt()
    const target = { ...attack }
    if (e.miss) target.y -= 85 * unit
    const start = heroAt(k)
    const delay = wind + [0, 105, 53, 65][m]
    const flight = close ? (heavy ? 172 : 121) : kind === 'bow' ? 212 : kind === 'cannon' ? 315 : 276
    const hits = heavy
      ? ['quartz', 'comet', 'salute'].includes(style)
        ? 1
        : kind === 'blade' || kind === 'axe'
          ? 3
          : 2
      : style === 'coral' && m === 0
        ? 2
        : 1
    const thrust = kind === 'spear' || (kind === 'blade' && m === 3)
    const spin = heavy && (kind === 'axe' || kind === 'scythe')
    const recoil = kind === 'cannon' && !close
    const point = (x, y) => x * unit + 'px ' + y * unit + 'px'
    const animate = (el, frames, ms) => el && move(el, frames, ms, 'cubic-bezier(.35,.04,.2,1)')
    const fx = (phase, from, to, life, extra = {}) =>
      add('weapon', 0, 0, {
        phase,
        rank,
        id,
        kind,
        m,
        from,
        to,
        life,
        unit,
        style,
        ink,
        shine,
        accent,
        clock: performance.now(),
        ...extra,
      })
    const arm = u.arm
    const torso = u.actor.querySelector('.view-side .torso')
    const paw = u.actor.querySelector('.view-side .paw.near')
    const foot = u.actor.querySelector('.view-side .foot.far')
    const motion = {arm, body:u.body, point, move, idle, back, delay, flight, hits, close, spin, thrust, kind, support}
    const charge = () => {
      const here = heroAt(k)
      u.actor.dataset.pose = 'skill'
      if (rank) AstralFX.pose(rank,motion)
      else {
        const crouch = close ? 9 : 2
        const lean = kind === 'bow' ? -16 : close ? -12 : -6
        const pull = kind === 'bow' ? -12 : thrust ? -19 : -4
        animate(
          u.body,
          [
            { transform: 'none' },
            { transform: 'translateY(' + crouch * unit + 'px) rotate(' + lean + 'deg)' },
            { transform: 'none' },
          ],
          delay + 95,
        )
        animate(
          arm,
          [
            { rotate: idle + 'deg' },
            { rotate: back + 'deg', translate: point(pull, -lift * 0.11), offset: 0.82 },
            { rotate: back + 'deg', translate: point(pull, -lift * 0.11) },
          ],
          delay + 20,
        )
      }
      animate(
        torso,
        [{ rotate: '0deg' }, { rotate: lean + 'deg', offset: 0.62 }, { rotate: '7deg' }, { rotate: '0deg' }],
        delay + flight + 90,
      )
      animate(
        paw,
        [{ translate: '0 0' }, { translate: kind === 'bow' ? '-8px -9px' : '12px -12px' }, { translate: '0 0' }],
        delay + flight,
      )
      animate(foot, [{ translate: '0 0' }, { translate: '-10px -3px' }, { translate: '0 0' }], delay + flight)
      fx('charge', here, here, delay)
    }
    if (close) {
      const near = { x: attack.x - reach * unit, y: attack.y + 24 * unit }
      const height = lift + (rank ? rank.jump * rank.power : 0)
      fx('dash', start, near, wind + 135, { lift:height })
      await lunge(k, near, wind, height * unit)
    }
    if (skip()) return
    charge()
    HonorStrike.launch(p,e,u,close?{x:attack.x-reach*unit,y:attack.y+24*unit}:start,attack,unit,delay,flight,move,add)
    await rest(delay)
    if (skip()) return
    const here = heroAt(k)
    const from = { x: here.x + 24 * unit, y: here.y - 12 * unit }
    const angle = support ? (kind === 'fan' ? 80 : -38) : thrust ? 32 : close && !melee.includes(kind) ? 112 : finish
    const release = thrust ? 30 : kind === 'bow' ? 14 : recoil ? -16 : 8
    const follow = spin ? angle + 360 : angle
    const span = flight + 230 + (hits - 1) * 120
    if (rank) AstralFX.pose(rank,{...motion,span,angle,release})
    else {
      const frames = [{ rotate: back + 'deg', translate: point(0, -lift * 0.11), offset: 0 }]
      for (let i = 0; i < hits; i++) {
        const a = i % 2 ? back : follow
        const impact = flight + i * 120
        frames.push(
          { rotate: a + 'deg', translate: point(release, -7), offset: (impact - 32) / span },
          { rotate: a + 'deg', translate: point(release, -7), offset: (impact + 19) / span },
        )
      }
      frames.push({ rotate: idle + 'deg', translate: '0 0', offset: 1 })
      animate(arm, frames, span)
      animate(
        u.body,
        [
          { transform: 'none' },
          {
            transform:
              'translate(' +
              point(recoil ? -11 : 6, close ? -4 : -lift * 0.5).replace(' ', ',') +
              ') rotate(' +
              (recoil ? -19 : close ? 16 : 7) +
              'deg)',
            offset: 0.34,
          },
          { transform: 'none' },
        ],
        span,
      )
    }
    if (recoil) thud(1.15)
    else if (close) swish()
    else noise(185, kind === 'bow' ? 2200 : 1200, 0.1, 'bandpass')
    if (support) {
      const dest = e.fx === 'mark' ? attack : here
      fx('bless', from, dest, 790, { support: e.fx })
      await buff(e)
    } else {
      for (let i = 0; i < hits; i++)
        fx(close ? 'cut' : 'shot', from, target, flight + 160, { lag: 120 * i, index: i, flight, thrust })
      await rest(flight)
      if (skip()) return
      if (!e.miss) fx('impact', m === 3 && kind === 'scythe' ? start : from, attack, heavy ? 690 : 510)
      await land(hits)
      if (close) await retreat(k)
    }
    u.actor.dataset.pose = ''
  }
  function draw(c, b) {
    const { phase, id, kind, m, from, to, style, shine, ink, accent, life, t, unit } = b
    const a = t / life,
      u = unit * [1, 1.32, 1.09, 1.16][m]
    const { x, y } = to
    const dx = x - from.x,
      dy = y - from.y
    const theta = Math.atan2(dy, dx)
    const color = m === 2 ? accent : shine
    const is = (...names) => names.includes(style)
    c.save()
    c.lineJoin = c.lineCap = 'round'
    function path(points, col, width = 0) {
      c.beginPath()
      for (const [px, py] of points) c.lineTo(px, py)
      if (width) {
        c.lineWidth = width * u
        c.strokeStyle = col
        c.stroke()
      } else {
        c.fillStyle = col
        c.fill()
      }
    }
    function glow(px, py, r) {
      if (r < 0.01) return
      const g = c.createRadialGradient(px, py, 0, px, py, r)
      g.addColorStop(0, '#fffff0')
      g.addColorStop(0.28, shine + 'ea')
      g.addColorStop(0.62, ink + '79')
      g.addColorStop(1, ink + '00')
      c.fillStyle = g
      c.fillRect(px - r, py - r, r * 2, r * 2)
    }
    function circle(px, py, r, tilt, col) {
      c.strokeStyle = col
      c.lineWidth = 1.6 * u
      c.beginPath()
      c.ellipse(px, py, r, r * tilt, 0, 0, tau)
      c.stroke()
    }
    function mote(px, py, r, angle) {
      c.save()
      c.translate(px, py)
      c.rotate(angle)
      c.scale(r, r)
      if (is('tree', 'vine', 'pine', 'rose', 'harvest', 'lotus')) {
        path(
          [
            [-1, 0],
            [0, -0.58],
            [1, -0.16],
            [0.3, 0.46],
          ],
          color,
        )
        path(
          [
            [-1, 0],
            [0.8, -0.14],
            [0.3, 0.46],
          ],
          ink,
        )
      } else if (is('frost', 'quartz', 'rune', 'comet')) {
        path(
          [
            [0, -1.4],
            [0.64, 0],
            [0, 1.4],
            [-0.64, 0],
          ],
          color,
        )
        path(
          [
            [0, -1.4],
            [0.64, 0],
            [0, 1.4],
          ],
          ink,
        )
      } else if (is('dream')) {
        for (let i = 0; i < 2; i++) {
          c.scale(-1, 1)
          path(
            [
              [0, 0],
              [1.3, -1],
              [0.95, 0.1],
              [0.45, 0.14],
              [0.7, 0.78],
              [0, 0.4],
            ],
            i ? color : shine,
          )
        }
      } else if (is('salute', 'skillet')) {
        path(
          [
            [-1, -0.5],
            [1, -0.5],
            [1, 0.5],
            [-1, 0.5],
          ],
          ['#ff6272', '#fff574', '#6effcf', '#ff99ea'][Math.floor(Math.abs(angle) * 5) % 4],
        )
      } else {
        path(
          [
            [0, -1.6],
            [0.25, -0.24],
            [1, 0],
            [0.25, 0.24],
            [0, 1.6],
            [-0.25, 0.24],
            [-1, 0],
            [-0.25, -0.24],
          ],
          color,
        )
      }
      c.restore()
    }
    function sheet(px, py, scale) {
      const img = assets.get(id)
      if (!img?.naturalWidth) return
      const [count, cols, w, h, ox, oy] = sheets[id]
      const f = Math.min(count - 1, Math.floor(a * count))
      const s = scale * u
      const base = oy > h * 0.63 ? 28 * u : 0
      c.drawImage(img, (f % cols) * w, Math.floor(f / cols) * h, w, h, px - ox * s, py + base - oy * s, w * s, h * s)
    }
    if (phase === 'dash') {
      const q = clamp(t / (life - 135))
      c.globalAlpha = 0.68 * (1 - a)
      for (let i = 0; i < 9; i++) {
        const v = q * (1 - i / 9)
        mote(
          from.x + dx * v,
          from.y + dy * v - 2 * b.lift * unit * Math.min(v, 1 - v),
          u * (8 - i * 0.65),
          theta + i * 0.5,
        )
      }
    } else if (phase === 'charge') {
      if (kind === 'bow') {
        const bx = x + 28 * u,
          by = y - 8 * u
        path(
          [
            [bx, by - 27 * u],
            [bx - (9 + 22 * a) * u, by],
            [bx, by + 27 * u],
          ],
          color,
          1.5,
        )
        path(
          [
            [bx - (9 + 22 * a) * u, by],
            [bx + 16 * u, by],
          ],
          shine,
          2,
        )
      }
      c.globalAlpha = Math.min(1, a * 4)
      const cx = x + 17 * u,
        cy = y - 14 * u
      glow(cx, cy, (9 + 21 * a) * u)
      if (m !== 0) circle(x, y + 24 * u, (18 + 15 * a) * u, 0.32, color)
      for (let j = 0; j < 7; j++) {
        const angle = (j * tau) / 7 + a * (m + 1)
        const d = (54 - 42 * a) * u
        mote(cx + Math.cos(angle) * d, cy + Math.sin(angle) * d, 5 * a * u, angle)
      }
    } else if (phase === 'impact' || phase === 'bless') {
      c.globalAlpha = clamp((1 - a) * 3)
      sheet(x, y, phase === 'bless' ? 0.84 : 1.05)
      if (phase === 'bless') {
        if (b.support === 'up') {
          for (let j = -2; j <= 2; j++)
            path(
              [
                [x + j * 13 * u, y + 28 * u],
                [x + j * 13 * u, y + (18 - a * 76) * u],
              ],
              color,
              2,
            )
        }
        const radius = (24 + 14 * Math.sin(Math.PI * a)) * u
        circle(x, y, radius, 1, color)
        if (b.support === 'mark') {
          for (let j = 0; j < 4; j++) {
            const angle = (j * tau) / 4 + a * 1.57
            path(
              [0.61, 1.32].map((r) => [x + Math.cos(angle) * radius * r, y + Math.sin(angle) * radius * r]),
              ink,
              3,
            )
          }
        }
      }
      if (m === 3 && phase === 'impact') {
        if (kind === 'scythe') {
          for (let i = 0; i < 5; i++) {
            const v = clamp(a * 1.5 - i * 0.11)
            glow(x - dx * v, y - dy * v - 44 * u * Math.sin(v * Math.PI), 10 * u)
          }
        } else if (kind === 'hammer') {
          for (let i = 0; i < 3; i++)
            mote(
              x + 36 * u * Math.cos((i * tau) / 3 + a * 7),
              y - 46 * u + 10 * u * Math.sin((i * tau) / 3 + a * 7),
              10 * u,
              a * 6,
            )
        } else if (kind === 'pan') {
          for (let i = -2; i <= 2; i++) glow(x + i * 13 * u, y + (20 - a * (56 + 12 * Math.cos(i))) * u, 15 * u)
        } else {
          for (const side of [-1, 1])
            path(
              [
                [x + side * 48 * u * a, y - 36 * u],
                [x, y],
                [x - side * 48 * u * a, y + 36 * u],
              ],
              shine,
              2,
            )
        }
      }
      const count = m === 1 ? 18 : 10
      for (let j = 0; j < count; j++) {
        const angle = (j * tau) / count + a * (is('coral', 'vine', 'dream') ? 3 : 0.6)
        const r = u * (29 + (j % 5) * 11) * (1 - (1 - a) ** 3)
        mote(
          x + Math.cos(angle) * r,
          y + Math.sin(angle) * r + (phase === 'bless' ? -a * 35 : a * a * 28) * u,
          (1 - a) * u * (6 + (j % 4)),
          angle,
        )
      }
    } else {
      const q = clamp(t / b.flight)
      c.globalAlpha = clamp((life - t) / 160)
      if (phase === 'cut' && !b.thrust) {
        const radius = (kind === 'great' ? 83 : kind === 'scythe' ? 73 : 55) * u
        const sign = (b.index % 2 ? -1 : 1) * (is('sun', 'harvest', 'skillet') ? -1 : 1)
        const sweep = m === 1 ? 4.8 : kind === 'hammer' ? 1.3 : 2.95
        const tilt = is('quartz', 'comet', 'lotus') ? 1.2 : is('coral') ? -0.53 : 0.18
        const edge = (i, r) => {
          const angle = tilt + sign * sweep * (q - 0.61 - i * 0.041)
          return [x - radius * 0.48 + Math.cos(angle) * r, y + Math.sin(angle) * r * 0.83]
        }
        for (let i = 14; i >= 0; i--) {
          const seg = [edge(i, radius), edge(i + 1, radius)]
          const w = (1 - i / 15) * q
          path(seg, ink + '96', 22 * w + 0.1)
          path(seg, color, 10 * w + 0.1)
          path(seg, '#fff', 3 * w + 0.1)
        }
        glow(...edge(0, radius), 19 * u)
        if (is('quartz', 'comet', 'rune') && q > 0.8) {
          for (const sign of [-1, 1])
            path(
              Array.from({ length: 9 }, (_, j) => [x + j * sign * 10 * u, y + (33 + (j % 2) * 7) * u]),
              color,
              2,
            )
        }
      } else {
        const lanes = is('tide')
          ? 3
          : m === 1 && is('rose', 'pine', 'salute', 'star')
            ? 3
            : is('vine', 'dream', 'eclipse')
              ? 2
              : 1
        for (let j = 0; j < lanes; j++) {
          const lane = j - (lanes - 1) / 2
          const point = (v) => {
            const wave = Math.sin(Math.PI * v)
            const curve = is('vine', 'dream', 'mist', 'tide', 'steam')
              ? Math.sin(v * tau * 1.5 + j * Math.PI) * 25
              : is('salute', 'comet', 'star')
                ? -98
                : is('moon', 'rose', 'harvest')
                  ? -46
                  : is('frost')
                    ? -14
                    : 0
            return [from.x + dx * v, from.y + dy * v + (curve + lane * 49) * wave * u]
          }
          const [hx, hy] = point(q)
          const points = Array.from({ length: 20 }, (_, i) => point(q * (1 - i * (b.thrust ? 0.05 : 0.028))))
          path(points, ink + '8c', 13)
          path(points, color, 5)
          path(points, '#fff', 1.6)
          glow(hx, hy, u * (kind === 'cannon' ? 31 : 17))
          c.save()
          c.translate(hx, hy)
          c.rotate(Math.atan2(hy - points[1][1], hx - points[1][0]))
          if (kind === 'bow' || b.thrust || kind === 'spear') {
            path(
              [
                [15 * u, 0],
                [-7 * u, -7 * u],
                [-3 * u, 0],
                [-7 * u, 7 * u],
              ],
              '#fff',
            )
            path(
              [
                [-4 * u, 0],
                [-36 * u, 0],
              ],
              shine,
              3,
            )
          } else if (is('moon', 'eclipse', 'harvest', 'steam') || m === 2) {
            path(
              Array.from({ length: 17 }, (_, i) => [(12 - (i - 8) ** 2 * 0.45) * u, (i - 8) * 4 * u]),
              color,
              5,
            )
          } else {
            mote(0, 0, 14 * u, q * tau)
            circle(0, 0, 12 * u, 1, shine)
          }
          c.restore()
          for (let i = 2; i < 19; i += 4) mote(...points[i], u * 4, i + q * 5)
        }
      }
    }
    c.restore()
    if (b.rank && phase !== 'dash') AstralFX.draw(c,b)
  }
  return { prepare, play, draw, has: (id) => !!styles[id] }
})()
