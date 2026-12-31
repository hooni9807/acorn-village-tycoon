// 함께 노는 사람끼리의 실시간 대화. 채널 방과 친구 농장이 같은 화면을 쓰고, 전투처럼 다른 창이 열려도 그 위로 따라온다.
window.Chat = (() => {
  const longest = 60
  const ink = '#4a2a22'
  // ── 도토리 스티커 ──────────────────────────
  const eyes = {
    dot: '<circle cx="38" cy="58" r="4.5" fill="#4a2a22" stroke="none"/><circle cx="62" cy="58" r="4.5" fill="#4a2a22" stroke="none"/><circle cx="39.6" cy="56.4" r="1.5" fill="#fff" stroke="none"/><circle cx="63.6" cy="56.4" r="1.5" fill="#fff" stroke="none"/>',
    happy: '<path d="M32 60Q38 51 44 60M56 60Q62 51 68 60" fill="none"/>',
    tight: '<path d="M33 53L43 58L33 63M67 53L57 58L67 63" fill="none"/>',
    sad: '<path d="M32 57Q38 63 44 57M56 57Q62 63 68 57" fill="none"/>',
    heart: '<path d="M38 65C28 58 31 50 38 54C45 50 48 58 38 65ZM62 65C52 58 55 50 62 54C69 50 72 58 62 65Z" fill="#ef4d64" stroke-width="2"/>',
    brave: '<path d="M31 50L44 55M69 50L56 55" fill="none"/><circle cx="39" cy="60" r="4" fill="#4a2a22" stroke="none"/><circle cx="61" cy="60" r="4" fill="#4a2a22" stroke="none"/>',
  }
  const mouths = {
    smile: '<path d="M43 68Q50 75 57 68" fill="none"/>',
    open: '<path d="M41 66H59Q58 80 50 80Q42 80 41 66Z" fill="#b83d45"/><path d="M45 76Q50 72 55 76" fill="none" stroke="#ff9aa0" stroke-width="3"/>',
    small: '<path d="M45 71Q50 67 55 71" fill="none"/>',
    flat: '<path d="M44 70H56" fill="none"/>',
  }
  const hand = (x, y, r = 0) => `<ellipse cx="${x}" cy="${y}" rx="7.5" ry="9" fill="#e9a457" transform="rotate(${r} ${x} ${y})"/>`
  const acorn = (eye, mouth, extra = '', tilt = 0, back = '') =>
    `<svg viewBox="0 0 100 100" aria-hidden="true" stroke="${ink}" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round">${back}<g transform="rotate(${tilt} 50 60)"><path d="M22 47Q21 74 41 87L50 93L59 87Q79 74 78 47Z" fill="#f0b062"/><path d="M27 52Q28 72 42 83" fill="none" stroke="#ffd795" stroke-width="4"/><path d="M50 20Q48 12 56 8" fill="none" stroke-width="5"/><path d="M15 45Q14 20 50 19Q86 20 85 45Q84 50 76 49H24Q16 50 15 45Z" fill="#8d5836"/><path d="M27 33L34 40M41 27L50 37M59 27L68 38M43 41L48 46M74 33L77 40" fill="none" stroke="#6b3e27" stroke-width="3"/><ellipse cx="30" cy="68" rx="5" ry="3" fill="#ff8f7a" stroke="none"/><ellipse cx="70" cy="68" rx="5" ry="3" fill="#ff8f7a" stroke="none"/>${eyes[eye]}${mouths[mouth]}</g>${extra}</svg>`
  const star = (x, y, s, c) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -10L3 -3L10 0L3 3L0 10L-3 3L-10 0L-3 -3Z" fill="${c}"/>`
  const heart = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 9C-14 0 -9 -10 0 -4C9 -10 14 0 0 9Z" fill="#ff6f86"/>`
  const stickers = [
    ['안녕!', acorn('happy', 'open', hand(88, 42, 24) + '<path d="M92 24Q98 29 97 36M83 25Q80 20 82 15" fill="none"/>', -6)],
    ['최고야!', acorn('happy', 'smile', '<path d="M80 75Q77 64 82 62Q83 54 88 53Q92 56 89 63H95Q99 68 96 78Q90 84 81 80Z" fill="#e9a457"/>' + star(14, 18, 1, '#ffd84f') + star(90, 26, 0.7, '#ffd84f'), 5)],
    ['고마워!', acorn('heart', 'smile', heart(12, 30, 0.9) + heart(90, 22, 1.1), 0)],
    ['ㅋㅋㅋ', acorn('tight', 'open', '<path d="M20 60Q12 66 18 71Q24 68 20 60ZM80 60Q76 68 82 71Q88 66 80 60Z" fill="#8fd6ff" stroke-width="2.4"/>', -10)],
    ['힘내자!', acorn('brave', 'open', hand(86, 34, 10) + hand(13, 36, -10) + '<path d="M22 32L50 29L78 32" fill="none" stroke="#e5413f" stroke-width="7"/><path d="M80 32L92 28M80 33L91 38" stroke="#e5413f" stroke-width="5"/>', 0)],
    ['미안해…', acorn('sad', 'small', '<path d="M83 24Q76 34 83 38Q91 35 83 24Z" fill="#8fd6ff" stroke-width="2.6"/>', 9)],
    ['도와줘!', acorn('dot', 'open', hand(90, 60, 40) + hand(10, 60, -40) + '<path d="M91 12L89 27M89 35V36" stroke="#e5413f" stroke-width="6" fill="none"/>', 0)],
    ['잠깐만!', acorn('dot', 'flat', '<circle cx="82" cy="76" r="15" fill="#fffaea"/><path d="M82 67V76L88 80" fill="none"/>', -4)],
  ]
  const icons = {
    chat: `<svg viewBox="0 0 64 64" aria-hidden="true" stroke="${ink}" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"><path d="M6 27Q6 9 32 9T58 27Q58 45 34 46L20 57L21 44Q6 41 6 27Z" fill="#fffaea"/><circle cx="21" cy="28" r="3.6" fill="#8d5836" stroke="none"/><circle cx="32" cy="28" r="3.6" fill="#e08a35" stroke="none"/><circle cx="43" cy="28" r="3.6" fill="#8d5836" stroke="none"/></svg>`,
    send: `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M5 19L35 5L27 35L18 24Z" fill="#fff"/><path d="M18 24L35 5" stroke="#2c7a4f" stroke-width="2.6"/></svg>`,
  }
  // 상황에 맞는 빠른 말
  const quick = {
    wait: ['안녕하세요!', '준비됐어요?', '조금만 기다려 줘요', '바로 시작해요!', '잘 부탁해요'],
    fair: ['같이 놀아요!', '한 판 더!', '잘했어요!', '아깝다!', '다음엔 뭐 할까요?'],
    dungeon: ['저쪽 광맥 캘게요', '거의 다 모았어요!', '여기예요!', '고생했어요!'],
    boss: ['약점을 노려요!', '이번엔 버텨요!', '응원해 줘요!', '물약 마실게요', '조금만 더!', '잘했어요!'],
    farm: ['농장 예쁘다!', '물 주고 갈게요', '선물 두고 가요', '따라와요!', '또 놀러 올게요'],
  }

  // 심한 말은 도토리로 가리고, 낯선 주소는 누를 수 없게 지운다.
  const rude = /씨+[\s\d]*발|시\s*발|ㅅ\s*ㅂ|ㅆ\s*ㅂ|병\s*신|ㅂ\s*ㅅ|개\s*새\s*끼|새끼|지\s*랄|ㅈ\s*ㄹ|좆|존\s*나|꺼\s*져|닥\s*쳐|미친\s*(?:놈|년)|썅|니\s*애미|f+u+c+k+\w*|s+h+i+t+\w*|b+i+t+c+h+\w*/gi
  const link = /(?:https?:\/\/|www\.)\S+|\b[\w-]+\.(?:com|net|org|kr|io|gg|me|xyz|co)\b\S*/gi
  const clean = (text) => String(text).replace(link, '(주소)').replace(rude, (w) => '●'.repeat(Math.min(4, w.replace(/\s/g, '').length)))

  // ── 화면 뼈대 ──────────────────────────────
  const make = (parent, tag, cls = '', text) => {
    const e = document.createElement(tag)
    if (cls) e.className = cls
    if (text != null) e.textContent = text
    parent?.append(e)
    return e
  }
  const press = (parent, cls, text, act) => {
    const b = make(parent, 'button', cls, text)
    b.type = 'button'
    b.onclick = act
    return b
  }
  const root = make(null, 'div')
  root.id = 'chat'
  root.popover = 'manual'
  const knob = press(root, 'ch-knob', '', () => !dragged && show())
  knob.innerHTML = icons.chat
  const dot = make(knob, 'span', 'dot')
  const toasts = make(root, 'div', 'ch-toasts')
  toasts.ariaHidden = 'true'
  const live = make(root, 'span', 'ch-live')
  live.role = 'status'
  const sheet = make(root, 'section', 'ch-sheet')
  sheet.role = 'group'
  sheet.ariaLabel = '채팅'
  sheet.hidden = true
  const head = make(sheet, 'div', 'ch-head')
  const heading = make(head, 'div', 'ch-title')
  const title = make(heading, 'strong')
  const count = make(heading, 'small')
  press(head, 'ch-close', '접기', () => hide())
  const tabs = make(sheet, 'div', 'ch-tabs')
  tabs.role = 'tablist'
  const people = make(sheet, 'div', 'ch-people')
  const log = make(sheet, 'div', 'ch-log')
  log.tabIndex = 0
  log.ariaLabel = '대화 내용'
  const below = press(sheet, 'ch-below', '새 이야기 ↓', () => bottom())
  below.hidden = true
  const tray = make(sheet, 'div', 'ch-stickers')
  tray.hidden = true
  stickers.forEach(([name, art], i) => {
    const b = press(tray, '', '', () => {
      say(name, i)
      toggleTray(false)
    })
    b.innerHTML = art
    make(b, 'span', '', name)
  })
  const chips = make(sheet, 'div', 'ch-quick')
  const form = make(sheet, 'form', 'ch-form')
  const smile = press(form, 'ch-smile', '', () => toggleTray(tray.hidden))
  smile.innerHTML = stickers[0][1]
  smile.ariaLabel = '도토리 스티커'
  const input = make(form, 'input')
  input.maxLength = longest
  input.placeholder = '하고 싶은 말을 적어요'
  input.ariaLabel = '채팅 입력'
  input.autocomplete = 'off'
  input.enterKeyHint = 'send'
  const send = make(form, 'button', 'ch-send')
  send.innerHTML = icons.send
  send.ariaLabel = '보내기'
  const note = make(sheet, 'p', 'ch-note')
  note.role = 'status'
  note.hidden = true

  // ── 대화 장소 ──────────────────────────────
  const places = new Map()
  const muted = new Set()
  let current = null,
    typing = false,
    dragged = false,
    noteTimer
  const place = () => places.get(current)
  function join(id, options) {
    if (places.has(id)) return
    const p = { id, lines: new Map(), people: new Map(), unread: 0, ready: false, order: 0, ...options }
    places.set(id, p)
    p.talk = p.open((list) => places.get(id) === p && hear(p, list))
    // 내가 찾아간 곳의 대화를 앞에 두고, 우리 집에 온 손님은 탭으로만 알린다.
    if (current == null || p.front) current = id
    seat()
    draw()
  }
  function part(id) {
    const p = places.get(id)
    if (!p) return
    places.delete(id)
    p.talk.stop()
    if (current === id) current = places.keys().next().value ?? null
    if (!places.size) {
      hide(false)
      toasts.replaceChildren()
      input.value = ''
      root.remove()
    } else draw()
  }
  // 드나드는 사람을 알린다. list는 [uid, {name, icon, wear}]의 배열이다.
  function crowd(id, list) {
    const p = places.get(id)
    if (!p) return
    const now = new Map(list)
    const key = JSON.stringify(list)
    if (p.key === key) return
    p.key = key
    if (p.met) {
      for (const [uid, who] of now) if (!p.people.has(uid)) system(p, who.name + ' 님이 왔어요')
      for (const [uid, who] of p.people) if (!now.has(uid)) system(p, who.name + ' 님이 떠났어요')
    }
    p.met = true
    p.people = now
    draw()
  }
  function system(p, text) {
    const id = 'system' + p.order
    p.lines.set(id, { id, system: true, text, at: Date.now(), order: p.order++ })
    trim(p)
  }
  function trim(p) {
    while (p.lines.size > 120) p.lines.delete(p.lines.keys().next().value)
  }
  function hear(p, list) {
    const fresh = []
    for (const m of list.sort((a, b) => a.at - b.at)) {
      const old = p.lines.get(m.id)
      // 서버가 정한 시각이 오면 내가 먼저 그린 줄의 시각만 바로잡는다.
      if (old) old.at = m.at
      else {
        p.lines.set(m.id, { ...m, text: clean(m.text), order: p.order++ })
        fresh.push(p.lines.get(m.id))
      }
    }
    trim(p)
    const first = !p.ready
    p.ready = true
    if (first || !fresh.length) return draw()
    const reading = !sheet.hidden && current === p.id && !document.hidden
    for (const m of fresh) {
      if (muted.has(m.uid)) continue
      // 전투나 광장에 말한 사람이 보이면 그 머리 위에 말풍선을 띄운다.
      const shown = !dispatchEvent(new CustomEvent('chat-say', { cancelable: true, detail: m }))
      if (m.uid === p.uid) continue
      live.textContent = m.name + ': ' + m.text
      if (reading) continue
      p.unread++
      if (!shown || !sheet.hidden) toast(p, m)
    }
    if (fresh.some((m) => m.uid !== p.uid && !muted.has(m.uid))) beep()
    draw()
  }
  function face(parent, m) {
    const f = make(parent, 'span', 'ch-face')
    f.append(Actors.sprite({ icon: m.icon, wear: m.wear }))
    return f
  }
  function words(parent, m) {
    if (m.mark != null && stickers[m.mark]) {
      parent.classList.add('ch-sticker')
      parent.innerHTML = stickers[m.mark][1]
      make(parent, 'span', '', stickers[m.mark][0])
    } else parent.textContent = m.text
    return parent
  }
  function toast(p, m) {
    const t = press(toasts, 'ch-toast', '', () => {
      current = p.id
      show()
    })
    t.tabIndex = -1
    face(t, m)
    const w = make(t, 'span')
    make(w, 'b', '', m.name)
    words(make(w, 'span', 'ch-text'), m)
    while (toasts.children.length > 3) toasts.firstChild.remove()
    setTimeout(() => t.remove(), 5600)
  }
  // 장면 밖으로 잘리지 않도록 말풍선만 안쪽으로 밀고, 꼬리는 캐릭터를 가리킨다.
  function inward(parent, b) {
    const scene = parent.closest('.square, .la-field, .vi-scene')?.getBoundingClientRect()
    if (!scene) return
    const box = parent.getBoundingClientRect(),
      zoom = box.width / parent.offsetWidth || 1
    const half = (b.offsetWidth * zoom) / 2 + 5,
      middle = box.x + box.width / 2
    const x = Math.min(0, scene.right - middle - half) + Math.max(0, scene.x - middle + half)
    const y = Math.max(0, scene.y + 5 - (box.y + (b.offsetTop * zoom)))
    b.style.setProperty('--x', x / zoom + 'px')
    b.style.setProperty('--down', y / zoom + 'px')
  }
  // 캐릭터 머리 위의 말풍선
  function bubble(parent, m) {
    parent.querySelector(':scope > .ch-bubble')?.remove()
    const b = words(make(null, 'span', 'ch-bubble'), m)
    // 이름표를 마지막 자식으로 쓰는 화면이 있어 그 앞에 넣는다.
    parent.insertBefore(b, parent.lastChild)
    // 줄 바꿈이 자연스럽도록 글 길이에 맞춰 폭을 정한다.
    b.style.setProperty('--wide', Math.min(11, Math.max(2, m.text.length)) + 'em')
    inward(parent, b)
    setTimeout(() => b.remove(), 5200)
  }

  // ── 그리기 ────────────────────────────────
  const clock = new Intl.DateTimeFormat('ko-KR', { hour: 'numeric', minute: '2-digit' })
  const others = (p) => [...p.people.keys()].filter((uid) => uid !== p.uid)
  let drawn = ''
  function bottom() {
    log.scrollTop = log.scrollHeight
    below.hidden = true
  }
  log.onscroll = () => {
    if (log.scrollHeight - log.scrollTop - log.clientHeight < 30) below.hidden = true
  }
  function draw() {
    const p = place()
    if (!p) return
    if (!sheet.hidden) p.unread = 0
    const unread = [...places.values()].reduce((n, x) => n + x.unread, 0)
    dot.hidden = !unread
    dot.textContent = unread > 9 ? '9+' : unread
    // 혼자 있을 때는 말할 상대가 없으니 단추를 숨긴다.
    knob.hidden = !sheet.hidden || ![...places.values()].some((x) => others(x).length || [...x.lines.values()].some((m) => !m.system))
    knob.ariaLabel = '채팅' + (unread ? ' · 안 읽은 말 ' + unread + '개' : '')
    if (sheet.hidden) return
    title.textContent = p.title
    count.textContent = others(p).length ? others(p).length + 1 + '명이 함께 있어요' : '아직 혼자 있어요'
    tabs.hidden = places.size < 2
    if (tabs.dataset.key !== (tabs.dataset.key = JSON.stringify([...places.values()].map((x) => [x.id, x.title, x.unread, x === p])))) {
      tabs.replaceChildren()
      for (const x of places.values()) {
        const b = press(tabs, '', x.title, () => {
          current = x.id
          drawn = ''
          draw()
          bottom()
        })
        b.role = 'tab'
        b.ariaSelected = String(x === p)
        if (x.unread) make(b, 'span', 'dot', x.unread)
      }
    }
    const faces = JSON.stringify([p.id, [...p.people], [...muted]])
    if (people.dataset.key !== faces) {
      people.dataset.key = faces
      const held = [...people.children].indexOf(document.activeElement)
      people.replaceChildren()
      for (const [uid, who] of p.people) {
        if (uid === p.uid) continue
        const off = muted.has(uid)
        const b = press(people, 'ch-person', '', () => {
          off ? muted.delete(uid) : muted.add(uid)
          drawn = ''
          tell(who.name + (off ? ' 님의 말이 다시 보여요.' : ' 님의 말을 가렸어요. 다시 누르면 보여요.'))
          draw()
        })
        face(b, who)
        make(b, 'span', '', who.name)
        b.ariaPressed = String(off)
        b.title = who.name + (off ? ' · 다시 보기' : ' · 말 가리기')
        b.ariaLabel = b.title
      }
      people.children[held]?.focus()
    }
    people.hidden = !people.children.length
    const phrases = quick[p.mood?.()] || quick.fair
    if (chips.dataset.key !== phrases[0]) {
      chips.dataset.key = phrases[0]
      chips.replaceChildren(...phrases.map((t) => press(null, '', t, () => say(t))))
      chips.scrollLeft = 0
    }
    const list = [...p.lines.values()].filter((m) => m.system || !muted.has(m.uid)).sort((a, b) => a.at - b.at || a.order - b.order)
    const key = p.id + ' ' + others(p).length + ' ' + list.length + (list.at(-1)?.id || '') + list.at(-1)?.at
    if (key === drawn) return
    const stick = !drawn.startsWith(p.id + ' ') || log.scrollHeight - log.scrollTop - log.clientHeight < 60
    const known = new Set(drawn.startsWith(p.id + ' ') ? [...log.querySelectorAll('[data-id]')].map((e) => e.dataset.id) : list.map((m) => m.id))
    drawn = key
    const top = log.scrollTop
    log.replaceChildren()
    let group, before
    for (const m of list) {
      if (m.system) {
        const line = make(log, 'p', 'ch-system', m.text)
        line.dataset.id = m.id
        before = null
        continue
      }
      const mine = m.uid === p.uid
      const near = before && before.uid === m.uid && m.at - before.at < 60000
      if (!near) {
        const row = make(log, 'div', 'ch-row' + (mine ? ' mine' : ''))
        if (!mine) face(row, m)
        group = make(row, 'div', 'ch-lines')
        if (!mine) make(group, 'b', '', m.name)
      } else group.lastChild.remove()
      const said = words(make(group, 'span', 'ch-said'), m)
      said.dataset.id = m.id
      if (!known.has(m.id)) said.classList.add('ch-new')
      const time = make(group, 'time', '', clock.format(m.at))
      time.dateTime = new Date(m.at).toISOString()
      before = m
    }
    if (!list.length) {
      const empty = make(log, 'div', 'ch-empty')
      empty.innerHTML = stickers[0][1]
      make(empty, 'p', '', others(p).length ? '먼저 인사를 건네 볼까요?' : '친구가 오면 여기서 이야기해요.')
    }
    if (stick || list.at(-1)?.uid === p.uid) bottom()
    else {
      log.scrollTop = top
      below.hidden = false
    }
  }
  function tell(text) {
    note.textContent = text
    note.hidden = !text
    clearTimeout(noteTimer)
    noteTimer = setTimeout(() => (note.hidden = true), 3400)
  }
  function toggleTray(on) {
    tray.hidden = !on
    smile.ariaExpanded = String(on)
  }

  // ── 보내기 ────────────────────────────────
  let free = 0,
    sending = false
  async function say(text, mark) {
    const p = place()
    text = text.trim().replace(/\s+/g, ' ').slice(0, longest)
    if (!p || !text || sending) return false
    sending = true
    const id = Array.from(crypto.getRandomValues(new Uint8Array(8)), (x) => x.toString(16).padStart(2, '0')).join('')
    const { icon, wear } = Actors.profile()
    const message = { id, name: p.name().slice(0, 16), icon, wear, text }
    if (mark != null) message.mark = mark
    try {
      // 너무 빨리 이어 보내면 서버가 받지 않으므로 잠깐 쉬었다 보낸다.
      await new Promise((ok) => setTimeout(ok, Math.max(0, free - Date.now())))
      await p.talk.send(message)
      free = Date.now() + 700
      note.hidden = true
      return true
    } catch (e) {
      p.lines.delete(id)
      drawn = ''
      draw()
      tell(e.message === 'OFFLINE' ? '연결이 끊겼어요. 다시 연결되면 보내 주세요.' : '보내지 못했어요. 한 번 더 눌러 주세요.')
      return false
    } finally {
      sending = false
    }
  }
  form.onsubmit = async (e) => {
    e.preventDefault()
    const text = input.value
    if (sending || !text.trim()) return
    input.value = ''
    if (!(await say(text)) && !input.value) input.value = text
  }
  // 한글을 조합하는 중의 Enter는 글자를 마치는 데 쓰인다.
  input.onkeydown = (e) => {
    if (e.key === 'Enter' && (e.isComposing || e.keyCode === 229)) e.preventDefault()
  }
  input.onfocus = () => {
    typing = true
    toggleTray(false)
  }
  input.onblur = () => setTimeout(() => root.isConnected && document.activeElement !== input && (typing = false))

  // ── 열고 닫기 ──────────────────────────────
  function show(id) {
    if (typeof id === 'string' && places.has(id)) current = id
    if (!place()) return
    seat()
    sheet.hidden = false
    toasts.replaceChildren()
    drawn = ''
    draw()
    bottom()
    // 휴대폰에서는 자판이 바로 올라와 대화를 가리지 않게 한다.
    if (matchMedia('(hover: hover)').matches) input.focus({ preventScroll: true })
    else log.focus({ preventScroll: true })
  }
  function hide(focus = true) {
    if (sheet.hidden) return
    typing = false
    sheet.hidden = true
    toggleTray(false)
    draw()
    if (focus && !knob.hidden) knob.focus({ preventScroll: true })
  }
  // 대화창의 글쇠와 누름이 뒤에 있는 게임으로 새지 않게 한다.
  for (const type of ['keydown', 'click', 'pointerdown', 'pointerup']) root.addEventListener(type, (e) => e.stopPropagation())
  // 대화창이 열려 있으면 Esc는 뒤의 창보다 대화창을 먼저 접는다.
  addEventListener(
    'keydown',
    (e) => {
      if (e.key !== 'Escape' || e.isComposing || sheet.hidden || !root.isConnected) return
      e.preventDefault()
      e.stopPropagation()
      tray.hidden ? hide() : toggleTray(false)
    },
    true,
  )

  // ── 자리: 가장 위에 열린 창을 따라다닌다 ────
  const stack = []
  const inside = new MutationObserver(() => !root.isConnected && seat())
  function seat() {
    if (!places.size) return
    for (let i = stack.length; i--; ) if (!stack[i].open || !stack[i].isConnected) stack.splice(i, 1)
    for (const d of document.querySelectorAll('dialog[open]')) if (!stack.includes(d)) stack.push(d)
    const home = stack.at(-1) || document.body
    if (root.parentNode !== home) {
      const top = log.scrollTop
      home.append(root)
      inside.disconnect()
      inside.observe(home, { childList: true })
      if (root.showPopover && !root.matches(':popover-open')) root.showPopover()
      log.scrollTop = top
      if (typing && !sheet.hidden) input.focus({ preventScroll: true })
    }
    draw()
  }
  new MutationObserver(seat).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] })

  // 단추는 끌어서 옮길 수 있고, 놓으면 가까운 가장자리에 붙는다.
  let spot = { right: true, y: 0.44 }
  try {
    const kept = JSON.parse(localStorage.getItem('acorn-chat-spot'))
    if (kept && Number.isFinite(kept.y)) spot = { right: !!kept.right, y: Math.max(0, Math.min(1, kept.y)) }
  } catch {}
  function settle() {
    root.classList.toggle('left', !spot.right)
    root.style.setProperty('--y', spot.y)
  }
  settle()
  let from
  knob.onpointerdown = (e) => {
    dragged = false
    from = { x: e.clientX, y: e.clientY, box: knob.getBoundingClientRect() }
    knob.setPointerCapture(e.pointerId)
  }
  knob.onpointermove = (e) => {
    if (!from) return
    const dx = e.clientX - from.x,
      dy = e.clientY - from.y
    if (!dragged && Math.hypot(dx, dy) < 8) return
    dragged = true
    knob.style.translate = `${dx}px ${dy}px`
  }
  knob.onpointerup = knob.onpointercancel = (e) => {
    if (dragged && from) {
      const middle = from.box.y + from.box.height / 2 + e.clientY - from.y
      spot = { right: e.clientX > innerWidth / 2, y: Math.max(0, Math.min(1, (middle - 40) / Math.max(1, innerHeight - 80))) }
      settle()
      try {
        localStorage.setItem('acorn-chat-spot', JSON.stringify(spot))
      } catch {}
    }
    knob.style.translate = ''
    from = null
  }
  // 휴대폰 자판이 올라오면 그 위로 올린다.
  const view = window.visualViewport
  function fit() {
    if (!view) return
    root.style.setProperty('--keys', Math.max(0, innerHeight - view.height - view.offsetTop) + 'px')
    root.style.setProperty('--tall', view.height + 'px')
  }
  view?.addEventListener('resize', fit)
  view?.addEventListener('scroll', fit)
  fit()

  return { join, part, crowd, show, bubble, has: (id) => places.has(id) }
})()
