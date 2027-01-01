// 친구 등록과 접속 상태. 상대가 수락한 친구끼리만 서로의 접속 시각을 볼 수 있다.
window.Friends = (() => {
  const panel = $('#friends')
  let api,
    state = null,
    connecting = false,
    failed = false,
    busy = false,
    message = '',
    naming = false,
    leaving = '',
    ideas = [],
    page = 'list',
    known = []
  const el = (parent, tag, cls = '', text) => {
    const e = document.createElement(tag)
    e.className = cls
    if (text != null) e.textContent = text
    parent.append(e)
    return e
  }
  const launch = document.createElement('button')
  launch.id = 'to-friends'
  const pair = el(launch, 'span', 'friends-icon')
  pair.ariaHidden = 'true'
  pair.append(Paint.friend(0), Paint.friend(1))
  el(launch, 'span', '', '친구')
  const mark = el(launch, 'i', 'dot')
  mark.hidden = true
  const dock = $('#to-pals')
  const open = (launch.onclick = () => {
    message = ''
    page = 'list'
    naming = false
    leaving = ''
    // 닫힌 창은 다시 그리지 않으므로 먼저 열어야 그동안 온 요청이 보인다.
    panel.showModal()
    connect()
    draw()
    panel.scrollTop = 0
  })
  $('aside').append(launch)
  $('aside').insertBefore(launch, $('#to-rest'))

  const profile = () => ({
    ...Actors.profile(),
    honor: window.Awards.equipped(),
    level: window.Status.level(),
    rate: Math.min(99, Math.round(window.Status.second() * 100) / 100),
  })
  const clock = () => Date.now() + (state?.offset || 0)
  function ago(time) {
    const m = Math.floor((clock() - time) / 60000)
    if (!time) return '접속 기록 없음'
    if (m < 1) return '방금 전 접속'
    if (m < 60) return m + '분 전 접속'
    if (m < 1440) return Math.floor(m / 60) + '시간 전 접속'
    if (m < 43200) return Math.floor(m / 1440) + '일 전 접속'
    return '한 달 넘게 쉬는 중'
  }
  const sorted = () =>
    Object.entries(state?.list || {}).sort(
      ([, a], [, b]) => b.online - a.online || b.last - a.last,
    )
  const errors = {
    SELF: '내 코드예요. 친구의 코드를 입력해 주세요.',
    NOBODY: '이 코드를 쓰는 숲지기가 없어요. 다시 확인해 주세요.',
    ALREADY: '이미 친구이거나 요청을 보낸 숲지기예요.',
    FULL: '친구와 보낸 요청을 합쳐 30명까지 등록할 수 있어요.',
    OFFLINE: '연결이 끊겼어요. 다시 연결되면 시도해 주세요.',
  }
  async function connect() {
    if (api || connecting) return
    connecting = true
    failed = false
    try {
      const { friends } = await import(
        window.villageAccount.preview ? './friends-preview.js' : './realtime.js'
      )
      api = await friends(receive, profile(), Actors.nick)
    } catch {
      failed = true
    } finally {
      connecting = false
      draw()
    }
  }
  function receive(next) {
    state = next
    const ids = Object.keys(state.requests)
    if (ids.some((id) => !known.includes(id)) && !panel.open)
      say('새 친구 요청이 왔어요 · 친구 창에서 확인하세요')
    known = ids
    greet()
    badge()
    draw()
  }
  // 친구가 들어오면 알린다. 처음 불러올 때와 잠깐 끊겼다 돌아온 때는 조용히 넘어간다.
  const met = {}
  let since = 0
  function greet() {
    if (!state.connected) return void (since = 0)
    since ||= Date.now()
    const came = []
    for (const [id, f] of Object.entries(state.list)) {
      if (!f.online) continue
      if (Date.now() - since > 6000 && Date.now() - (met[id] || 0) > 180000) came.push(f.card?.name)
      met[id] = Date.now()
    }
    const name = came.find(Boolean)
    if (name && !panel.open && !window.Pace.modal()) say(name + '님' + (came.length > 1 ? ' 외 ' + (came.length - 1) + '명' : '') + '이 접속했어요! · 친구 창에서 만나요')
  }
  function badge() {
    const asked = Object.keys(state?.requests || {}).length
    const waiting = asked + (window.Visit?.news() || 0)
    const online = sorted().filter(([, f]) => f.online).length
    for (const dot of [mark, dock.querySelector('.dot')]) {
      dot.hidden = !waiting && !online
      dot.textContent = waiting || online
      dot.classList.toggle('calm', !waiting)
    }
    dock.ariaLabel = launch.ariaLabel = launch.title =
      '친구 · ' + (asked ? '받은 요청 ' + asked + '건' : waiting ? '농장 새 소식 ' + waiting + '건' : '접속 중 ' + online + '명')
  }
  async function run(task, done) {
    if (busy || !api) return
    busy = true
    draw()
    try {
      const result = await task()
      message = typeof done === 'function' ? done(result) : done
    } catch (e) {
      message = errors[e.message] || '처리하지 못했어요. 잠시 뒤 다시 시도해 주세요.'
    } finally {
      busy = false
      draw()
    }
  }
  function button(parent, cls, text, action, disabled = busy) {
    const b = el(parent, 'button', cls, text)
    b.disabled = disabled
    b.onclick = action
    return b
  }
  function person(parent, card, cls) {
    const row = el(parent, 'li', 'pal ' + cls)
    const look = el(row, 'span', 'pal-face')
    if (card) look.append(Actors.sprite({ icon: card.icon, wear: card.wear }))
    const text = el(row, 'div', 'pal-text')
    const name = el(text, 'div', 'pal-name')
    el(name, 'b', '', card?.name || '불러오는 중')
    if (card) el(name, 'span', '', 'Lv.' + card.level)
    return { row, text }
  }
  function group(body, title, count) {
    const box = el(body, 'section', 'pal-group')
    const head = el(box, 'h3', '', title)
    if (count != null) el(head, 'span', '', count)
    return el(box, 'ul')
  }
  function mine(body) {
    const { me } = state
    const card = el(body, 'section', 'my-code')
    const face = el(card, 'span', 'pal-face')
    face.append(Actors.sprite())
    const top = el(card, 'div', 'my-name')
    if (naming) {
      const input = el(top, 'input')
      input.id = 'friend-name'
      input.maxLength = 12
      input.value = me.name
      input.ariaLabel = '친구에게 보일 닉네임'
      input.placeholder = '닉네임'
      const done = () => {
        const name = input.value.trim()
        if (!name) return
        run(async () => {
          await api.card({ name })
          naming = false
        }, '이제 친구에게 ‘' + name + '’ 이름으로 보여요.')
      }
      input.onkeydown = (e) => e.key === 'Enter' && !e.isComposing && done()
      button(top, 'green', '저장', done)
      const picks = el(card, 'div', 'nick-ideas')
      for (const idea of ideas) button(picks, '', idea, () => (input.value = idea))
      button(picks, 'nick-more', '다른 추천', () => {
        ideas = Actors.ideas(3)
        draw()
      })
    } else {
      const words = el(top, 'span')
      el(words, 'small', '', '내 닉네임')
      el(words, 'b', '', Actors.nick(me.name))
      const chosen = Actors.nick(me.name) !== Actors.nick('숲지기 ' + me.code.slice(0, 4))
      button(top, chosen ? 'rename' : 'rename green', chosen ? '바꾸기' : '닉네임 정하기', () => {
        naming = true
        ideas = Actors.ideas(3)
        draw()
        $('#friend-name').select()
      })
    }
    el(card, 'small', '', '내 친구 코드')
    const line = el(card, 'div', 'code-line')
    const code = el(line, 'output', '', me.code.slice(0, 4) + ' ' + me.code.slice(4))
    code.ariaLabel = '내 친구 코드 ' + [...me.code].join(' ')
    button(line, '', '복사', async () => {
      try {
        await navigator.clipboard.writeText(me.code)
        message = '내 코드를 복사했어요. 친구에게 보내 주세요.'
      } catch {
        message = '복사하지 못했어요. 코드를 직접 적어 보내 주세요.'
      }
      draw()
    })
  }
  function form(body) {
    const add = el(body, 'form', 'add-pal')
    const label = el(add, 'label', '', '친구 등록')
    label.htmlFor = 'friend-code'
    const input = el(add, 'input')
    input.id = 'friend-code'
    input.placeholder = '친구 코드 8자리'
    input.autocomplete = 'off'
    input.autocapitalize = 'characters'
    input.spellcheck = false
    input.maxLength = 12
    const send = el(add, 'button', 'green', '요청 보내기')
    send.disabled = busy
    add.onsubmit = (e) => {
      e.preventDefault()
      const code = input.value.toUpperCase().replace(/[\s-]/g, '')
      if (!/^[2-9A-HJ-NP-Z]{8}$/.test(code)) {
        message = '숫자와 영문으로 된 8자리 코드를 입력해 주세요. 0, 1, I, O는 쓰지 않아요.'
        draw()
        return
      }
      run(async () => {
        const result = await api.add(code)
        input.value = ''
        return result
      }, (result) =>
        result === 'accepted' ? '서로 요청해서 바로 친구가 됐어요!' : '요청을 보냈어요. 친구가 수락하면 목록에 나타나요.')
    }
  }
  let seen = ''
  function draw() {
    if (!panel.open && panel.childElementCount) {
      seen = ''
      return
    }
    // 접속 상태가 바뀌어도 쓰던 글자와 초점을 지킨다.
    const typed = ['friend-code', 'friend-name'].map((id) => $('#' + id)?.value)
    const active = panel.contains(document.activeElement) && document.activeElement
    const caret = active?.tagName === 'INPUT' && [active.id, active.selectionStart, active.selectionEnd]
    const refocus = keepFocus(panel)
    const scroll = panel.scrollTop
    panel.replaceChildren()
    const list = sorted(),
      here = list.filter(([, f]) => f.online),
      gone = list.filter(([, f]) => !f.online)
    meadow(here, list.length)
    const body = el(panel, 'div', 'sheet')
    if (!state) {
      const wait = el(body, 'div', 'pal-empty')
      wait.append(Paint.friend(failed ? 4 : 0))
      el(wait, 'p', '', failed ? '친구 목록을 불러오지 못했어요.' : '친구 목록을 불러오고 있어요')
      if (failed) button(wait, 'green', '다시 연결', () => {
        connect()
        draw()
      }, false)
      return
    }
    if (window.villageAccount.preview)
      el(body, 'small', 'sheet-note', '체험 화면이에요. 예시 친구를 보여 주며 요청은 전송하지 않아요.')
    if (!state.connected) el(body, 'p', 'pal-offline', '연결이 끊겼어요. 마지막으로 확인한 상태예요.')
    const asked = Object.entries(state.requests)
    const bar = el(body, 'div', 'pal-tabs')
    bar.role = 'tablist'
    for (const [key, name, n] of [['list', '친구 목록', asked.length], ['add', '친구 추가', 0]]) {
      const b = button(bar, '', name, () => {
        page = key
        message = ''
        draw()
        panel.scrollTop = 0
      }, false)
      b.role = 'tab'
      b.ariaSelected = String(page === key)
      b.dataset.page = key
      if (n) el(b, 'i', 'dot', n)
    }
    const note = el(body, 'p', 'pal-message', message)
    note.role = 'status'
    note.hidden = !message
    if (page === 'add') {
      mine(body)
      form(body)
      waiting(body)
    } else people(body, asked, here, gone)
    ;['friend-code', 'friend-name'].forEach((id, i) => {
      const input = $('#' + id)
      // 요청을 보낸 뒤에는 비운 값을 유지한다.
      if (input && typed[i] != null) input.value = typed[i]
    })
    if (caret && $('#' + caret[0])) {
      const input = $('#' + caret[0])
      input.focus({ preventScroll: true })
      input.setSelectionRange(caret[1], caret[2])
    } else refocus()
    panel.scrollTop = scroll
    seen = labels()
  }
  // 창 위쪽의 풀밭. 지금 접속 중인 친구가 나와서 손을 흔든다.
  function meadow(here, total) {
    const field = el(panel, 'div', 'pal-meadow' + (here.length ? '' : ' asleep'))
    const head = el(field, 'div', 'pal-head')
    el(head, 'h2', '', '내 친구').id = 'friends-label'
    if (state) {
      const live = el(head, 'span', 'pal-live' + (here.length ? ' on' : ''))
      el(live, 'i')
      live.append(here.length ? '접속 중 ' + here.length + '명' : '모두 쉬는 중')
      el(live, 'small', '', '전체 ' + total + '명')
    }
    const close = el(head, 'button', 'grove-close', '닫기')
    close.onclick = () => panel.close()
    const stand = el(field, 'div', 'pal-stand')
    if (!here.length) {
      el(stand, 'span', 'pal-moon').ariaHidden = 'true'
      el(stand, 'p', '', !state ? '' : total ? '친구가 들어오면 여기서 손을 흔들어요' : '첫 친구를 기다리고 있어요')
      return
    }
    for (const [id, { card }] of here.slice(0, 12)) {
      const b = el(stand, 'button', 'pal-hello')
      b.ariaLabel = (card?.name || '친구') + '네 농장에 놀러 가기'
      const a = Actors.sprite(card || undefined)
      a.dataset.pose = 'wave'
      b.append(a)
      el(b, 'span', '', card?.name || '친구')
      b.onclick = () => {
        panel.close()
        window.Visit.go(id, card)
      }
    }
  }
  function people(body, requests, here, gone) {
    if (requests.length) {
      const ul = group(body, '받은 요청', requests.length)
      ul.parentElement.classList.add('pal-asks')
      for (const [id, card] of requests) {
        const { row, text } = person(ul, card, 'asking')
        el(text, 'small', '', ago(card.at).replace('접속', '요청'))
        const acts = el(row, 'div', 'pal-actions')
        button(acts, 'green', '수락', () => run(() => api.accept(id), card.name + '님과 친구가 됐어요!'))
        button(acts, '', '거절', () => run(() => api.dismiss(id), '요청을 거절했어요.'))
      }
    }
    for (const [title, list, cls] of [['접속 중', here, 'pal-on'], ['쉬는 중', gone, 'pal-off']]) {
      if (!list.length) continue
      const ul = group(body, title, list.length)
      ul.parentElement.classList.add(cls)
      for (const [id, f] of list) friend(ul, id, f)
    }
    if (!here.length && !gone.length) {
      const empty = el(body, 'div', 'pal-empty')
      empty.append(Paint.friend(0), Paint.friend(1))
      el(empty, 'p', '', state.loaded ? '아직 친구가 없어요. 친구 코드를 주고받으면 접속한 모습이 보여요.' : '친구 목록을 불러오고 있어요')
      if (state.loaded) button(empty, 'green', '친구 추가하기', () => {
        page = 'add'
        draw()
        panel.scrollTop = 0
      })
    }
    const fly = button(body, 'green fly-out', '', () => {
      panel.close()
      window.Visit.show()
    })
    fly.append(Paint.prop(3))
    const words = el(fly, 'span', '', '친구 농장 놀러 가기')
    el(words, 'small', '', window.Visit.news() ? '우리 농장에 새 소식 ' + window.Visit.news() + '건!' : '물도 주고 선물도 두고 와요')
  }
  function friend(ul, id, f) {
    const { row, text } = person(ul, f.card, f.online ? 'online' : 'away')
    const status = el(text, 'small', 'pal-status', !f.ready ? '확인 중' : f.online ? '접속 중' : ago(f.last))
    if (!f.online && f.last) status.title = new Date(f.last).toLocaleString('ko-KR')
    if (f.card)
      el(text, 'small', '', [window.Awards.title(f.card.honor), '초당 ' + f.card.rate.toFixed(2) + '개'].filter(Boolean).join(' · '))
    const acts = el(row, 'div', 'pal-actions')
    if (leaving === id) {
      button(acts, 'danger', '삭제', () => {
        leaving = ''
        run(() => api.remove(id), '친구 목록에서 지웠어요.')
      })
      button(acts, '', '취소', () => {
        leaving = ''
        draw()
      })
    } else {
      const go = button(acts, f.online ? 'green' : '', '놀러 가기', () => {
        panel.close()
        window.Visit.go(id, f.card)
      })
      go.ariaLabel = (f.card?.name || '친구') + '네 농장에 놀러 가기'
      const b = button(acts, 'pal-more', '✕', () => {
        leaving = id
        draw()
      })
      b.ariaLabel = (f.card?.name || '친구') + ' 삭제'
    }
  }
  function waiting(body) {
    const sent = Object.entries(state.sent)
    if (sent.length) {
      const ul = group(body, '수락 기다리는 중', sent.length)
      for (const [id, s] of sent) {
        const row = el(ul, 'li', 'pal waiting')
        el(row, 'div', 'pal-text', s.code.slice(0, 4) + ' ' + s.code.slice(4))
        button(row, '', '요청 취소', () => run(() => api.dismiss(id), '요청을 취소했어요.'))
      }
    }
  }
  const labels = () => sorted().map(([, f]) => (f.online ? 1 : ago(f.last))).join()
  let next = now() + 1500,
    sending = false
  function tick() {
    if (now() < next) return
    next = now() + 5000
    // 게임을 켜 두면 친구 창을 열지 않아도 접속 중으로 표시한다.
    if (!api && !failed) connect()
    if (panel.open && state && labels() !== seen) draw()
    if (!api || !state?.connected || sending) return
    const mineNow = profile()
    // 이름을 정하지 않은 예전 계정은 코드 대신 읽기 좋은 닉네임으로 바꿔 둔다.
    if (Actors.nick(state.me.name) !== state.me.name) mineNow.name = Actors.nick(state.me.name)
    if (Object.keys(mineNow).every((k) => mineNow[k] === state.me[k])) return
    sending = true
    api
      .card(mineNow)
      .catch(() => {})
      .finally(() => (sending = false))
  }
  addEventListener('online', () => (failed = false))
  badge()
  return { open, tick, badge, list: () => sorted().map(([id, f]) => ({ id, card: f.card, online: f.online })), me: () => state?.me, leave: async () => api?.stop() }
})()
