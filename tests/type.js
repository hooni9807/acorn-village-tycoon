() => {
  const FLOOR = 11.8 // 화면에 보이는 글자 크기(px)
  const out = []
  const pen = document.createElement('canvas').getContext('2d')
  const px = (v) => parseFloat(v) || 0
  const rgba = (s) => {
    const m = s.match(/rgba?\(([^)]+)\)/)
    if (!m) return null
    const v = m[1].split(/[ ,/]+/).map(Number)
    return [v[0], v[1], v[2], v[3] ?? 1]
  }
  const over = (a, b) => [0, 1, 2].map((i) => a[i] * a[3] + b[i] * (1 - a[3])).concat(1)
  const light = (c) => {
    const [r, g, b] = c.map((v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }
  const ratio = (a, b) => {
    const [x, y] = [light(a), light(b)].sort((p, q) => q - p)
    return (x + 0.05) / (y + 0.05)
  }
  const label = (e) => {
    const own = e.id ? '#' + e.id : e.tagName.toLowerCase() + [...e.classList].slice(0, 3).map((c) => '.' + c).join('')
    const up = e.parentElement?.closest('[class],[id]')
    return (up ? (up.id ? '#' + up.id : '.' + (up.classList[0] || up.tagName)) + ' ' : '') + own
  }
  const root = [...document.querySelectorAll('dialog[open]')].at(-1) || document.body
  const roots = [root, ...document.querySelectorAll('#hunt')].filter((e, i, a) => !a.some((o) => o !== e && o.contains(e)))
  const shown = (e) => e.checkVisibility({ opacityProperty: true, visibilityProperty: true })
  // 칸: 배경이나 테두리가 있어 글자를 담는 요소
  const boxed = (e) => {
    for (; e && e !== root.parentElement; e = e.parentElement) {
      const s = getComputedStyle(e)
      if (/auto|scroll/.test(s.overflowY + s.overflowX)) return null
      if (s.display === 'inline' && !e.matches('button')) continue
      const bg = rgba(s.backgroundColor)
      if (bg?.[3] > 0.15 || /gradient|url/.test(s.backgroundImage) || (px(s.borderTopWidth) && px(s.borderLeftWidth))) return e
    }
    return null
  }
  const ground = (e) => {
    // 글자 뒤의 색. 그림이 깔려 있으면 재지 않는다.
    const layers = []
    for (; e; e = e.parentElement) {
      const s = getComputedStyle(e)
      if (/url/.test(s.backgroundImage)) return null
      const layer = s.backgroundImage.split(/,\s*(?=(?:repeating-)?(?:linear|radial|conic)-gradient)/).find((g) => (g.match(/rgba?\([^)]+\)/g) || []).some((c) => rgba(c)[3] > 0.95)) || s.backgroundImage
      const stops = [...layer.matchAll(/rgba?\([^)]+\)/g)].map((m) => rgba(m[0]))
      if (stops.length) {
        // 은은한 빛처럼 비치는 색이 섞여 있으면 불투명한 바탕만 본다.
        const solid = stops.filter((c) => c[3] > 0.95)
        layers.push(solid.length ? solid : stops)
        if (solid.length) break
      }
      const bg = rgba(s.backgroundColor)
      if (bg?.[3]) layers.push([bg])
      if (bg?.[3] > 0.95) break
      if (s.position === 'absolute' && e.matches('.realm *,.roads *')) return null
    }
    if (!layers.length || layers.at(-1).some((c) => c[3] < 0.95)) return null
    let base = layers.pop()
    while (layers.length) {
      const top = layers.pop()
      base = top.flatMap((t) => base.map((b) => over(t, b)))
    }
    return base
  }
  const inks = []
  for (const top of roots) {
    const walk = document.createTreeWalker(top, NodeFilter.SHOW_TEXT)
    while (walk.nextNode()) {
      const n = walk.currentNode, e = n.parentElement
      if (!n.data.trim() || e.closest('script,style,option,[aria-hidden=true],.sr,noscript,.float') || !shown(e)) continue
      const r = document.createRange()
      r.selectNodeContents(n)
      const rects = [...r.getClientRects()].filter((q) => q.width > 1)
      if (!rects.length) continue
      const s = getComputedStyle(e)
      pen.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`
      const text = n.data.trim().replace(/\s+/g, ' ')
      const m = pen.measureText(text)
      // 줄여서 그리는 장면 안에서는 글자도 그만큼 작아진다.
      const tall = m.fontBoundingBoxAscent + m.fontBoundingBoxDescent
      const zoom = e.closest('.vi-view') ? rects[0].height / tall : 1
      const size = zoom * px(s.fontSize) * (/^Jua/.test(s.fontFamily) ? 0.78 : 1)
      const symbol = !/[\p{L}\p{N}]/u.test(text)
      const say = (kind, detail, at = e) => out.push([kind, label(at), text.slice(0, 18), detail])
      // 줄마다 획의 위아래
      const lines = []
      for (const q of rects) {
        const base = q.top + (q.height - tall * zoom) / 2 + m.fontBoundingBoxAscent * zoom
        const line = { left: q.left, right: q.right, top: base - m.actualBoundingBoxAscent * zoom, bottom: base + m.actualBoundingBoxDescent * zoom, e, text }
        lines.push(line)
      }
      inks.push(...lines)
      if (!symbol && size < FLOOR) say('작음', size.toFixed(1))
      // 낱말 가운데서 끊긴 줄
      if (rects.length > 1 && !e.matches('input,textarea')) {
        let last = null
        for (let i = 0; i < n.data.length; i++) {
          r.setStart(n, i)
          r.setEnd(n, i + 1)
          const q = r.getClientRects()[0]
          if (!q?.width) continue
          if (last && q.top > last.top + 4 && /[\p{L}\p{N}]/u.test(n.data[i]) && /[\p{L}\p{N}]/u.test(n.data[i - 1] || ' ')) {
            say('낱말 끊김', n.data.slice(Math.max(0, i - 4), i) + '|' + n.data.slice(i, i + 4))
            break
          }
          last = q
        }
      }
      const faded = e.closest('button:disabled,[aria-disabled=true]')
      const bg = ground(e), ink = rgba(s.color)
      if (bg && ink && !symbol && s.webkitTextStrokeWidth === '0px' && !/px/.test(s.textShadow)) {
        const worst = Math.min(...bg.map((b) => ratio(over(ink, b), b)))
        if (worst < (faded ? 3 : 4.5)) say('흐림', worst.toFixed(1))
      }
      // 칸의 테두리와 획 사이
      const box = boxed(e)
      if (!box || box === document.body) continue
      const b = box.getBoundingClientRect(), c = getComputedStyle(box)
      if (b.width < 4) continue
      const lip = Math.max(0, ...[...c.boxShadow.matchAll(/(-?[\d.]+)px (-?[\d.]+)px (-?[\d.]+)px (-?[\d.]+)px inset/g)].map((v) => (+v[3] < 3 ? -v[2] : 0)))
      const inner = { left: b.left + px(c.borderLeftWidth), right: b.right - px(c.borderRightWidth), top: b.top + px(c.borderTopWidth), bottom: b.bottom - px(c.borderBottomWidth) - lip }
      const L = Math.min(...lines.map((l) => l.left)) - inner.left, R = inner.right - Math.max(...lines.map((l) => l.right))
      const T = Math.min(...lines.map((l) => l.top)) - inner.top, B = inner.bottom - Math.max(...lines.map((l) => l.bottom))
      const button = box.matches('button:not(.mm-land),a,[role=button]')
      const round = Math.min(px(c.borderTopLeftRadius), b.height / 2)
      const side = button ? 4.9 : b.height < 34 && round > 6 ? 5 : 4
      const small = b.width < 30 // 숫자 배지
      if (!symbol) {
        if (L < (small ? 1.5 : side) || R < (small ? 1.5 : side)) say(L < 0 || R < 0 ? '넘침' : '좌우 닿음', `${L.toFixed(1)}/${R.toFixed(1)}`, box)
        if (T < (button ? 4 : 2) || B < (button ? 3.4 : 2)) say(T < 0 || B < 0 ? '넘침' : '위아래 닿음', `${T.toFixed(1)}/${B.toFixed(1)}`, box)
        // 글자만 있는 버튼은 가운데에 와야 한다.
        if (box.innerText.trim().replace(/\s+/g, ' ') === text && ![...box.querySelectorAll('*')].some((x) => !x.contains(n) && x.getBoundingClientRect().width) && !/url/.test(c.backgroundImage) && !['::before', '::after'].some((k) => /^["u]/.test(getComputedStyle(box, k).content)) && b.height < 90) {
          if (Math.abs(T - B) > 4.5) say('위아래 치우침', `${T.toFixed(1)}/${B.toFixed(1)}`, box)
          if (/center/.test(c.textAlign) && Math.abs(L - R) > 5) say('좌우 치우침', `${L.toFixed(1)}/${R.toFixed(1)}`, box)
        }
      }
      for (let up = e; up && up !== root; up = up.parentElement) {
        const u = getComputedStyle(up)
        if (/auto|scroll/.test(u.overflowX + u.overflowY) || up.matches('.vi-view')) break
        if (!/hidden|clip/.test(u.overflowX)) continue
        const q = up.getBoundingClientRect()
        if (Math.max(...lines.map((l) => l.right)) > q.right + 1 || Math.min(...lines.map((l) => l.left)) < q.left - 1 || Math.max(...lines.map((l) => l.bottom)) > q.bottom + 1) {
          say('잘림', u.textOverflow, up)
          break
        }
      }
    }
  }
  // 배지가 글자를 덮거나 버튼이 제 칸 밖으로 나간 곳
  for (const l of inks) {
    const own = l.e.closest('button,a')
    if (getComputedStyle(l.e).pointerEvents === 'none') continue
    for (const [x, y] of [0.2, 0.5, 0.8].flatMap((t) => [[l.left + 2, l.top + (l.bottom - l.top) * t], [l.right - 2, l.top + (l.bottom - l.top) * t]])) {
      const h = document.elementFromPoint(x, y)
      if (!h || h === l.e || l.e.contains(h) || h.contains(l.e) || h.closest('#chat,#hunt,#toast,[role=status]')) continue
      const q = h.getBoundingClientRect()
      if ((own && h.closest('button,a') === own) || (getComputedStyle(h).position === 'absolute' && q.width < 44 && !h.matches('img,svg,canvas'))) {
        out.push(['가림', label(l.e), l.text.slice(0, 18), label(h)])
        break
      }
    }
  }
  for (const b of root.querySelectorAll('button')) {
    if (!shown(b) || !b.offsetWidth || b.matches('.cell') || b.closest('#hunt') || /absolute|fixed/.test(getComputedStyle(b).position)) continue
    const q = b.getBoundingClientRect()
    for (let up = b.parentElement; up && up !== document.body && root.contains(up); up = up.parentElement) {
      const s = getComputedStyle(up)
      if (/auto|scroll/.test(s.overflowX) && up.scrollWidth > up.clientWidth + 1 && up !== root) break
      if (/fixed/.test(s.position) || b.closest('#chat')) break
      const card = rgba(s.backgroundColor)?.[3] > 0.15 || /gradient/.test(s.backgroundImage) || px(s.borderLeftWidth)
      const w = up.getBoundingClientRect()
      if (card && w.width > 60 && (q.right > w.right - px(s.borderRightWidth) - 2 || q.left < w.left + px(s.borderLeftWidth) + 2)) {
        out.push(['칸 밖', label(b), b.innerText.slice(0, 18), label(up)])
        break
      }
    }
  }
  // 서로 겹친 글자
  const front = (l) => {
    const h = document.elementFromPoint((l.left + l.right) / 2, (l.top + l.bottom) / 2)
    return h && (l.e.contains(h) || h.contains(l.e))
  }
  const live = inks.filter(front)
  for (let i = 0; i < live.length; i++)
    for (let j = i + 1; j < live.length; j++) {
      const a = live[i], b = live[j]
      if (a.e === b.e) continue
      const w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)
      if (w > 1 && h > 1) out.push(['겹침', label(a.e), a.text.slice(0, 18), b.text.slice(0, 18) + ' ' + label(b.e)])
    }
  return out
}
