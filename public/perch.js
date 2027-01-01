// 알림이 앉을 자리. 지금 보이는 버튼과 입력 칸을 피해 가장 덜 가리는 곳에 띄운다.
window.Perch = (() => {
  const targets = 'button, input, select, textarea, a[href], summary, [role=button]'
  const shown = (e) => e.checkVisibility?.({ visibilityProperty: true }) ?? e.offsetWidth > 0
  // 떠 있는 동안 화면을 넘기거나 내용이 바뀌어 버튼과 겹치면 다시 비킨다.
  const timers = new WeakMap()
  function place(box) {
    clearInterval(timers.get(box))
    settle(box, true)
    timers.set(box, setInterval(() => (box.matches(':popover-open') ? settle(box) : clearInterval(timers.get(box))), 250))
  }
  // 화면 가장자리에 붙는 단추의 빈자리. 엄지가 닿는 아래쪽부터 찾아 [오른쪽인지, 가운데 높이]를 준다.
  function edge(w, h, skip) {
    const root = [...document.querySelectorAll('dialog[open]')].at(-1) || main
    const list = []
    for (const e of [...root.querySelectorAll(targets), ...document.querySelectorAll('#chat button')]) {
      const r = e.getBoundingClientRect()
      if (!skip.contains(e) && r.width && r.bottom > 0 && r.top < innerHeight && shown(e)) list.push(r)
    }
    let best = [false, innerHeight * 0.8],
      least = Infinity
    for (let y = innerHeight - h - 8; y >= 8; y -= 10)
      for (const right of [false, true]) {
        const x = right ? innerWidth - w - 6 : 6
        let cover = 0
        for (const r of list) {
          const a = Math.min(x + w + 4, r.right) - Math.max(x - 4, r.left),
            b = Math.min(y + h + 4, r.bottom) - Math.max(y - 4, r.top)
          if (a > 0 && b > 0) cover += a * b
        }
        if (cover < least) (best = [right, y + h / 2]), (least = cover)
        if (!cover) return best
      }
    return best
  }
  function settle(box, fresh) {
    const W = innerWidth,
      H = innerHeight
    if (fresh) box.style.inset = '0 auto auto 0'
    const w = box.offsetWidth,
      h = box.offsetHeight
    // 창이 열려 있으면 맨 위의 창만, 아니면 마을 화면을 살핀다.
    const roots = [[...document.querySelectorAll('dialog[open]')].at(-1) || main, ...document.querySelectorAll('#hunt, #chat, .honor-toast:popover-open, #loot-toast:popover-open')]
    const spots = [], words = []
    for (const root of roots) {
      if (root === box) continue
      // 재료 표시판은 화면 전체를 덮는 투명한 판이라 그 안의 버튼만 센다.
      if (root.popover && root.id !== 'hunt') spots.push(root.getBoundingClientRect())
      for (const e of root.querySelectorAll(targets)) {
        const r = e.getBoundingClientRect()
        if (r.width && r.bottom > 0 && r.top < H && r.right > 0 && r.left < W && shown(e)) spots.push(r)
      }
    }
    const overlap = (list, x, y) => {
      let sum = 0
      for (const r of list) {
        const a = Math.min(x + w + 3, r.right) - Math.max(x - 3, r.left),
          b = Math.min(y + h + 3, r.bottom) - Math.max(y - 3, r.top)
        if (a > 0 && b > 0) sum += a * b
      }
      return sum
    }
    if (!fresh) {
      const now = [box.offsetLeft, box.offsetTop]
      if (now[0] + w <= W && now[1] + h <= H && !overlap(spots, ...now)) return
    }
    // 버튼이 먼저이고, 그다음으로 글자를 덜 가리는 곳을 고른다.
    for (const e of roots[0].querySelectorAll('h2, h3, b, p, small, output')) {
      const r = e.getBoundingClientRect()
      if (r.width && r.bottom > 0 && r.top < H && !e.closest('button') && shown(e)) words.push(r)
    }
    const safe = 6,
      step = 12,
      mid = (W - w) / 2
    let best, least = Infinity
    // 위에서부터 찾고, 같은 높이에서는 가운데가 먼저다.
    for (let y = safe; y <= H - h - safe; y += step)
      for (const x of [mid, safe, W - w - safe]) {
        const cover = overlap(spots, x, y) * 1000 + overlap(words, x, y)
        if (cover < least) (best = [x, y]), (least = cover)
        if (!cover) break
      }
    const [x, y] = best || [mid, safe]
    box.style.inset = `${Math.round(y)}px auto auto ${Math.round(Math.max(0, x))}px`
  }
  return { place, edge }
})()
