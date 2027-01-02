// 고르기 창. 휴대폰 기본 목록 대신 그림과 설명, 분류, 찾기가 있는 창으로 <select>를 고른다.
// 원래 <select>는 그대로 두고 값만 바꾸므로 쓰는 쪽은 달라지지 않는다. 항목의 꾸밈은 dress로 얹는다.
window.Picker = (() => {
  const looks = new WeakMap()
  // look: { art, name, sub, tags: [[글, 등급]], big, group } 가운데 필요한 것만 준다.
  const dress = (option, look) => (looks.set(option, look), option)
  const panel = document.createElement('dialog')
  panel.id = 'picker'
  panel.setAttribute('aria-labelledby', 'picker-title')
  document.body.append(panel)
  const el = (parent, tag, cls = '', text) => {
    const e = document.createElement(tag)
    e.className = cls
    if (text != null) e.textContent = text
    parent.append(e)
    return e
  }
  const plain = (t) => t.replace(/\s/g, '').toLowerCase()
  let from = null,
    keys = false

  function choose(option) {
    const select = from
    panel.close()
    if (!select || option.disabled || option.selected) return
    select.value = option.value
    for (const type of ['input', 'change']) select.dispatchEvent(new Event(type, { bubbles: true }))
  }
  function open(select, byKey = false) {
    if (!select || select.disabled || !select.options.length || panel.open) return
    from = select
    keys = byKey
    const list = [...select.options].map((option) => {
      const look = looks.get(option) || {}
      return { option, ...look, name: look.name ?? option.textContent, group: look.group ?? (option.parentElement.tagName === 'OPTGROUP' ? option.parentElement.label : '') }
    })
    const title = select.ariaLabel || select.labels?.[0]?.textContent || select.dataset.title || '고르기'
    const rich = list.some((x) => x.art || x.sub),
      short = !rich && list.length > 4 && list.every((x) => x.name.length <= 11),
      groups = [...new Set(list.map((x) => x.group).filter(Boolean))]
    panel.replaceChildren()
    panel.className = short ? 'pk-short' : rich ? 'pk-rich' : ''
    el(panel, 'span', 'pk-grip').ariaHidden = 'true'
    const head = el(panel, 'div', 'pk-head')
    const label = el(head, 'div')
    el(label, 'h2', '', title).id = 'picker-title'
    const now = list.find((x) => x.option.selected)
    el(label, 'small', '', '지금 · ' + (now ? now.name : '고르지 않음'))
    const shut = el(head, 'button', 'pk-close', '×')
    shut.type = 'button'
    shut.ariaLabel = '고르기 닫기'
    shut.onclick = () => panel.close()

    let word = '',
      tab = ''
    const box = el(panel, 'div', 'pk-list')
    if (list.length > (short ? 24 : 12)) {
      const find = el(panel, 'input', 'pk-find')
      box.before(find)
      Object.assign(find, { type: 'search', placeholder: '이름으로 찾기', ariaLabel: title + ' 찾기', autocomplete: 'off' })
      find.oninput = () => ((word = plain(find.value)), fill())
    }
    if (groups.length > 1) {
      const nav = el(panel, 'div', 'pk-tabs')
      box.before(nav)
      for (const g of ['', ...groups]) {
        const b = el(nav, 'button', '', g || '전체')
        b.type = 'button'
        el(b, 'small', '', String(g ? list.filter((x) => x.group === g).length : list.length))
        b.ariaPressed = String(!g)
        b.onclick = () => {
          tab = g
          for (const other of nav.children) other.ariaPressed = String(other === b)
          b.scrollIntoView({ block: 'nearest', inline: 'center' })
          fill()
          box.scrollTop = 0
        }
      }
    }
    function fill() {
      box.replaceChildren()
      const found = list.filter((x) => (!tab || x.group === tab) && (!word || plain([x.name, x.sub, x.group, ...(x.tags || []).map((t) => t[0])].join(' ')).includes(word)))
      // 같은 분류끼리 모아 보여 준다.
      if (groups.length > 1) found.sort((a, b) => groups.indexOf(a.group) - groups.indexOf(b.group))
      if (!found.length) return el(box, 'p', 'pk-none', '찾는 이름이 없어요. 다른 말로 찾아보세요.')
      let last = ''
      for (const x of found) {
        if (x.group && x.group !== last && groups.length > 1 && !tab) el(box, 'h3', '', x.group)
        last = x.group
        const b = el(box, 'button', 'pk-item')
        b.type = 'button'
        b.disabled = x.option.disabled
        b.ariaPressed = String(x.option.selected)
        b.dataset.value = x.option.value
        if (x.art) el(b, 'span', 'pk-art').append(x.art())
        const text = el(b, 'span', 'pk-text')
        el(text, 'b', '', x.name)
        if (x.tags?.length) {
          const tags = el(text, 'span', 'pk-tags')
          for (const [t, tone] of x.tags) el(tags, 'i', '', t).dataset.tone = tone || ''
        }
        if (x.sub) el(text, 'small', '', x.sub)
        if (x.big) el(b, 'strong', '', x.big)
        el(b, 'span', 'pk-mark').ariaHidden = 'true'
        b.onclick = () => choose(x.option)
      }
    }
    fill()
    panel.showModal()
    const on = box.querySelector('[aria-pressed=true]')
    ;(on || box.querySelector('button:enabled') || shut).focus({ preventScroll: true })
    if (on) box.scrollTop = on.offsetTop - box.offsetTop - (box.clientHeight - on.offsetHeight) / 2
  }
  panel.addEventListener('click', (e) => {
    // 창 바깥을 누르면 닫는다.
    const r = panel.getBoundingClientRect()
    if (e.target === panel && (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right)) panel.close()
  })
  panel.addEventListener('close', () => {
    if (panel.open) return
    if (keys && from?.isConnected) from.focus({ preventScroll: true })
    from = null
    panel.replaceChildren()
  })
  panel.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') return
    // 아래 화면의 단축키가 함께 눌리지 않게 한다.
    e.stopPropagation()
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]
    if (!step || (e.target.matches('input') && step !== 1)) return
    const all = [...panel.querySelectorAll('.pk-item:enabled')],
      at = all.indexOf(document.activeElement)
    if (!all.length || (e.target.matches('input') && e.key !== 'ArrowDown')) return
    e.preventDefault()
    all[at < 0 ? 0 : (at + step + all.length) % all.length].focus()
  })

  // ── 기본 목록 대신 열기 ────────────────────
  const hit = (e) => {
    const s = e.target.closest?.('select')
    return s && !s.multiple && !s.disabled ? s : null
  }
  let touch = null
  const quiet = { capture: true, passive: false }
  document.addEventListener('mousedown', (e) => e.button === 0 && hit(e) && e.preventDefault(), quiet)
  document.addEventListener('click', (e) => hit(e) && (e.preventDefault(), open(hit(e), !e.detail)), quiet)
  document.addEventListener('touchstart', (e) => (touch = e.touches.length === 1 && hit(e) ? e.touches[0] : null), { capture: true, passive: true })
  document.addEventListener(
    'touchend',
    (e) => {
      const s = touch && hit(e),
        t = e.changedTouches[0]
      // 화면을 넘기던 손가락이면 열지 않는다.
      if (s && Math.hypot(t.clientX - touch.clientX, t.clientY - touch.clientY) < 12) {
        e.preventDefault()
        open(s)
      }
      touch = null
    },
    quiet,
  )
  document.addEventListener(
    'keydown',
    (e) => {
      if (!hit(e) || ![' ', 'Enter', 'ArrowDown', 'ArrowUp', 'F4'].includes(e.key)) return
      e.preventDefault()
      e.stopPropagation()
      open(hit(e), true)
    },
    quiet,
  )
  return { dress, open }
})()
