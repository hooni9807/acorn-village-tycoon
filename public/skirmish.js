// 작은 전투판에서 쓰는 움직임. 협동 토벌과 수정 동굴에서 때리고, 맞고, 막는 장면을 함께 쓴다.
// 결과는 이미 저장된 뒤라 장면이 중간에 사라져도 수치는 달라지지 않는다.
window.Skirmish = (() => {
  const TAU = Math.PI * 2
  const rand = (a, b) => a + Math.random() * (b - a)
  const wait = (ms) => new Promise((done) => setTimeout(done, ms))
  const still = () => Paint.still.matches
  const far = ['bow', 'cannon', 'staff', 'orb', 'fan']
  // 기본 장비는 순서대로 검, 도끼, 활, 지팡이다.
  const basic = { 0: ['blade', '#8fe9ff'], 1: ['axe', '#ff8a4a'], 2: ['bow', '#c9f56a'], 3: ['staff', '#d29bff'], 7: ['blade', '#ffd34a'] }
  function arm(i) {
    const g = Raid.gear[i]
    if (g?.crafted) return [g.kind, Raid.elements[g.element][1]]
    return basic[i] || ['blade', '#ffe9b0']
  }
  const add = (host, cls, x, y) => {
    const e = document.createElement('i')
    e.className = 'sk-bit ' + cls
    e.style.left = x + 'px'
    e.style.top = y + 'px'
    host.append(e)
    return e
  }
  const fly = (e, frames, ms, easing = 'ease-out') => {
    const a = e.animate(frames, { duration: ms, easing, fill: 'both' })
    a.onfinish = () => e.remove()
    // 판이 새로 그려져 끝난 신호를 못 받아도 남지 않게 한다.
    setTimeout(() => e.remove(), ms + 200)
    return a
  }
  const middle = (host, node) => {
    const a = host.getBoundingClientRect(),
      b = node.getBoundingClientRect()
    return { x: b.left - a.left - host.clientLeft + b.width / 2, y: b.top - a.top - host.clientTop + b.height / 2, size: Math.min(b.width, b.height) }
  }
  function impact(host, at, col, power = 1) {
    const n = Math.round(9 + 7 * power),
      reach = at.size * (0.45 + 0.3 * power)
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + rand(-0.2, 0.2),
        d = reach * rand(0.6, 1.25)
      const e = add(host, 'sk-spark', at.x, at.y)
      e.style.background = i % 3 ? col : '#fff'
      e.style.width = e.style.height = rand(4, 8) * (0.7 + power * 0.3) + 'px'
      fly(e, [{ transform: 'translate(-50%,-50%) scale(1.4)' }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d + 8}px) scale(0)` }], rand(280, 480))
    }
    const ring = add(host, 'sk-ring', at.x, at.y)
    ring.style.width = ring.style.height = at.size * (0.9 + power * 0.4) + 'px'
    ring.style.borderColor = col
    fly(ring, [{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 1 }, { transform: 'translate(-50%,-50%) scale(1.15)', opacity: 0 }], 340)
  }
  function slash(host, at, col, turn) {
    const e = add(host, 'sk-slash', at.x, at.y)
    e.style.width = e.style.height = at.size * 1.35 + 'px'
    e.innerHTML = `<svg viewBox="0 0 100 100"><path d="M8 78Q58 74 88 14Q82 88 8 78Z" fill="${col}"/><path d="M16 77Q62 72 87 20Q76 80 16 77Z" fill="#fff"/></svg>`
    fly(e, [{ transform: `translate(-50%,-50%) rotate(${turn - 60}deg) scale(.4)`, opacity: 1 }, { transform: `translate(-50%,-50%) rotate(${turn}deg) scale(1.1)`, opacity: 1, offset: 0.5 }, { transform: `translate(-50%,-50%) rotate(${turn + 18}deg) scale(1.15)`, opacity: 0 }], 270)
  }
  function shield(host, at) {
    const e = add(host, 'sk-shield', at.x, at.y)
    e.style.width = at.size * 0.72 + 'px'
    fly(e, [{ transform: 'translate(-50%,-50%) scale(.4)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(1.2)', opacity: 1, offset: 0.2 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 1, offset: 0.75 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 0 }], 720)
  }
  function number(host, at, text, cls) {
    const e = add(host, 'sk-number ' + cls, at.x, at.y - at.size * 0.3)
    e.textContent = text
    fly(e, [{ transform: 'translate(-50%,0) scale(.4)' }, { transform: 'translate(-50%,-18px) scale(1.25)', offset: 0.2 }, { transform: 'translate(-50%,-24px) scale(1)', opacity: 1, offset: 0.7 }, { transform: 'translate(-50%,-44px) scale(1)', opacity: 0 }], 950)
  }
  const shake = (node, n = 6) => node.animate([0, 1, 2, 3, 4].map((i) => ({ translate: i === 4 ? '0 0' : `${rand(-n, n)}px ${rand(-n, n)}px` })), 230)
  const recoil = (node, x) => node.animate([{ transform: 'none', filter: 'brightness(1)' }, { transform: `translateX(${x}px) rotate(${x > 0 ? 9 : -9}deg)`, filter: 'brightness(2.8) saturate(.5)', offset: 0.25 }, { transform: `translateX(${-x / 3}px)`, filter: 'brightness(1)', offset: 0.6 }, { transform: 'none' }], 360)
  // 한 번 주고받는 장면
  // host 판, hero 때리는 사람, foe 보스 그림, weapon 든 무기, guard 막기, dealt/taken 숫자(없으면 숨김), kill 쓰러뜨림, all 반격을 맞을 사람들
  async function trade({ host, hero, foe, weapon, guard, dealt, taken, kill, power = 1, all = [hero] }) {
    if (still() || !host.isConnected) return
    const [kind, col] = arm(weapon)
    const from = middle(host, hero),
      to = middle(host, foe)
    const dx = to.x - from.x,
      dy = to.y - from.y,
      dist = Math.hypot(dx, dy) || 1,
      side = dx < 0 ? -1 : 1
    const strike = async () => {
      const tool = Raid.gearArt(weapon >= 0 ? weapon : 0)
      const holder = add(host, 'sk-arm', from.x, from.y)
      holder.append(tool)
      holder.style.width = Math.max(22, from.size * 0.66) + 'px'
      const base = `translate(${side > 0 ? '-8%' : '-92%'},-70%) scaleX(${side})`
      if (far.includes(kind)) {
        fly(holder, [{ transform: base + ' rotate(-30deg) scale(.8)' }, { transform: base + ' rotate(12deg) scale(1.15)', offset: 0.6 }, { transform: base }], 420)
        hero.animate([{ transform: 'none' }, { transform: 'translateY(-16%) scale(1.05)' }, { transform: 'none' }], 400)
        await wait(170)
        for (let i = 0; i < 3; i++) {
          const shot = add(host, kind === 'bow' ? 'sk-arrow' : 'sk-orb', from.x, from.y - from.size * 0.15)
          shot.style.color = col
          const turn = (Math.atan2(dy, dx) * 180) / Math.PI
          fly(shot, [{ transform: `translate(-50%,-50%) rotate(${turn}deg)` }, { transform: `translate(calc(-50% + ${dx + rand(-9, 9)}px),calc(-50% + ${dy + rand(-9, 9)}px)) rotate(${turn}deg)` }], 170, 'ease-in')
          await wait(60)
        }
        await wait(110)
      } else {
        const near = Math.max(0, dist - (from.size + to.size) * 0.36) / dist
        const move = { duration: 430, easing: 'ease-in-out' }
        const steps = (rest) => [{ translate: '0 0' }, { translate: `${-dx * 0.08}px ${-dy * 0.08}px`, offset: 0.2 }, { translate: `${dx * near}px ${dy * near}px`, offset: 0.45 }, { translate: `${dx * near}px ${dy * near}px`, offset: 0.7 }, { translate: rest }]
        hero.animate(steps('0 0'), move)
        holder.animate(steps('0 0'), move)
        fly(holder, [{ transform: base + ' rotate(-100deg)' }, { transform: base + ' rotate(-125deg)', offset: 0.38 }, { transform: base + ' rotate(60deg)', offset: 0.55 }, { transform: base + ' rotate(20deg)' }], 460, 'linear')
        await wait(200)
        slash(host, to, col, side > 0 ? 0 : 90)
        if (power > 1) setTimeout(() => slash(host, to, '#fff3b0', side > 0 ? 70 : 160), 90)
      }
      impact(host, to, col, power)
      shake(host, 3 + power * 3)
      recoil(foe, side * 12)
      if (dealt) number(host, to, '-' + dealt, 'hit')
    }
    const counter = async () => {
      const targets = all.filter((n) => n.isConnected)
      foe.animate([{ translate: '0 0', scale: 1 }, { translate: `${side * 8}px 0`, scale: 1.08, offset: 0.3 }, { translate: `${-dx * 0.45}px ${-dy * 0.45}px`, scale: 1.12, offset: 0.55 }, { translate: '0 0', scale: 1 }], { duration: 470, easing: 'ease-in-out' })
      await wait(230)
      for (const node of targets) {
        const at = middle(host, node)
        if (guard) shield(host, at)
        impact(host, at, guard ? '#a9eaff' : '#ff7a62', guard ? 0.7 : 1)
        if (!guard) recoil(node, -side * 11)
      }
      shake(host, guard ? 3 : 7)
      if (taken || guard) number(host, from, guard ? '막음!' : '-' + taken, guard ? 'block' : 'hurt')
      await wait(260)
    }
    if (guard) await counter()
    await strike()
    await wait(260)
    if (kill) {
      for (let i = 0; i < 3; i++) {
        impact(host, { x: to.x + rand(-0.3, 0.3) * to.size, y: to.y + rand(-0.3, 0.3) * to.size, size: to.size * 0.8 }, i % 2 ? '#fff' : col, 1.3)
        await wait(90)
      }
      foe.animate([{ transform: 'none', opacity: 1 }, { transform: 'scale(1.15)', filter: 'brightness(3)', opacity: 1, offset: 0.3 }, { transform: 'scale(.4) translateY(40%)', filter: 'brightness(4)', opacity: 0 }], { duration: 420, fill: 'forwards' })
      await wait(420)
    } else if (!guard) await counter()
  }
  return { trade, far }
})()
