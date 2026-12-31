// 운영자 화면. 버튼은 데이터베이스의 admins 목록에 있는 계정에만 보이고, 권한은 규칙이 다시 확인한다.
window.Admin = (() => {
  if (window.villageAccount.preview) return { stop() {}, on: () => false }
  const panel = $('#admin')
  const { limits, lists } = window.Records
  const steps = (names) => names.map((name, i) => [i, name])
  const level = (max, first = '강화 전') => steps([first, ...Array.from({ length: max }, (_, i) => i + 1 + '단계')])
  // [칸 이름, 화면 이름, 고를 값 또는 더하기 버튼]
  const groups = [
    [
      '재화',
      [
        ['도토리', '도토리', null, [100, 1000]],
        ['골드', '골드', null, [1000, 10000]],
        ['쿠키', '쿠키', null, [10, 100]],
      ],
    ],
    ['칭호', [['칭호', '대표 칭호', steps(['칭호 없음', ...window.Awards.titles])]]],
    [
      '강화',
      [
        ['비옥한흙', '비옥한 흙', level(3)],
        ['화덕', '화덕', level(3)],
        ['반죽기', '반죽기', level(3)],
        ['창고단계', '도토리 창고', steps(['2시간', '4시간', '6시간', '8시간'])],
        ['등불단계', '야간 등불', steps(['20%', '25%', '30%', '35%', '40%'])],
      ],
    ],
    [
      '토벌과 기록',
      [
        ['물약', '물약', null, [1, 10]],
        ['보호석', '보호석', null, [1, 10]],
        ['누적수확', '누적 수확'],
        ['누적납품', '누적 납품'],
        ['만족한손님', '만족한 손님'],
      ],
    ],
  ]
  let api,
    stopped = false,
    players = null,
    chosen = '',
    query = '',
    draft = {},
    marks = {},
    hint = '',
    sent = false,
    busy = false,
    message = '',
    inputs = {},
    toggles = [],
    shelf = 0,
    rack = 0,
    view = {}
  const el = (parent, tag, cls = '', text) => {
    const e = document.createElement(tag)
    e.className = cls
    if (text != null) e.textContent = text
    parent.append(e)
    return e
  }
  const comma = (n) => n.toLocaleString('ko-KR')
  const saved = (key) => players?.[chosen]?.수정?.[key] ?? 0
  const pending = (id) => {
    const { 수정: edit = {}, 확인: seen = {} } = players?.[id] || {}
    return [...Object.keys(limits), ...Object.keys(lists)].some((key) => edit[key] !== seen[key])
  }
  // marks에는 '목록 이름:번호'마다 새로 고른 값만 담아, 그사이 달성한 것을 덮지 않는다.
  const savedBits = (key) => String(players?.[chosen]?.수정?.[key] || '').padEnd(lists[key], '0')
  const isOn = (key, id) => marks[key + ':' + id] ?? savedBits(key)[id - 1] === '1'
  const moved = () =>
    Object.entries(marks).filter(([mark, on]) => {
      const [key, id] = mark.split(':')
      return on !== (savedBits(key)[id - 1] === '1')
    }).length
  const listChanges = () =>
    Object.keys(lists).flatMap((key) => {
      const text = [...savedBits(key)].map((_, i) => (isOn(key, i + 1) ? 1 : 0)).join('')
      return text === savedBits(key) ? [] : [[key, text]]
    })
  const clear = () => {
    hint = ''
    draft = {}
    marks = {}
  }
  function mark(key, ids, on) {
    for (const id of ids) marks[key + ':' + id] = on
    edited()
  }
  // 고친 칸만 [이름, 숫자]로 돌려준다. 잘못된 값의 숫자는 NaN이다.
  const changes = () =>
    Object.entries(draft)
      .map(([key, text]) => {
        const plain = String(text).replace(/[,\s]/g, '')
        const n = /^\d+$/.test(plain) ? Number(plain) : NaN
        return [key, n <= limits[key] ? n : NaN]
      })
      .filter(([key, n]) => n !== saved(key))

  function choose(id) {
    if (busy || id === chosen) return
    chosen = id
    clear()
    sent = false
    message = ''
    build()
  }
  function people() {
    const found = Object.entries(players || {})
      .map(([id, p]) => ({ id, name: p.정보?.닉네임 || '이름 없음', code: p.정보?.친구코드 || '', level: p.정보?.레벨 || 1 }))
      .filter((p) => (p.name + p.code).toLowerCase().includes(query.replace(/\s/g, '').toLowerCase()) || !query)
      .sort((a, b) => a.name.localeCompare(b.name, 'ko'))
    const state = JSON.stringify([found, chosen, found.map((p) => pending(p.id))])
    if (view.people === state) return
    view.people = state
    const refocus = keepFocus(view.list)
    view.list.replaceChildren()
    for (const p of found) {
      const b = el(view.list, 'button', 'admin-person')
      b.ariaPressed = p.id === chosen
      const text = el(b, 'span')
      el(text, 'b', '', p.name)
      el(text, 'small', '', 'Lv.' + p.level + (p.code ? ' · ' + p.code.slice(0, 4) + ' ' + p.code.slice(4) : ''))
      if (pending(p.id)) el(b, 'em', '', '반영 대기')
      b.onclick = () => choose(p.id)
    }
    if (!found.length) el(view.list, 'p', '', query ? '찾는 숲지기가 없어요.' : '아직 기록이 없어요.')
    refocus()
  }
  function field(parent, [key, label, options, adds]) {
    const row = el(parent, 'div', 'admin-row')
    const name = el(row, 'label', '', label)
    name.htmlFor = 'admin-' + key
    const line = el(row, 'div', 'admin-input')
    for (const n of adds || []) {
      const b = el(line, 'button', '', '+' + comma(n))
      b.type = 'button'
      b.ariaLabel = label + ' ' + comma(n) + ' 더하기'
      b.onclick = () => {
        const now = changes().find(([k]) => k === key)?.[1] ?? saved(key)
        draft[key] = String(Math.min(limits[key], (Number.isNaN(now) ? saved(key) : now) + n))
        input.value = comma(Number(draft[key]))
        edited()
      }
    }
    const input = el(line, options ? 'select' : 'input')
    input.id = 'admin-' + key
    if (options) for (const [value, text] of options) el(input, 'option', '', text).value = value
    else {
      input.inputMode = 'numeric'
      input.autocomplete = 'off'
      input.onfocus = () => input.select()
    }
    input.oninput = () => {
      draft[key] = input.value
      edited()
    }
    inputs[key] = input
  }
  function edited() {
    sent = false
    message = ''
    refresh()
  }
  // 서버 값이 바뀌어도 입력 중인 칸은 그대로 둔다.
  function refresh() {
    if (!panel.open || !view.list) return
    people()
    if (!chosen || !view.save) return
    const list = changes()
    const wrong = list.filter(([, n]) => Number.isNaN(n)).map(([key]) => key)
    for (const [key, input] of Object.entries(inputs)) {
      const plain = input.tagName === 'SELECT' ? String(saved(key)) : comma(saved(key))
      if (!(key in draft) && document.activeElement !== input && input.value !== plain) input.value = plain
      input.disabled = busy
      input.ariaInvalid = wrong.includes(key)
      input.closest('.admin-row').classList.toggle('changed', list.some(([k]) => k === key))
    }
    for (const { key, id, node } of toggles) {
      const on = isOn(key, id)
      node.ariaPressed = String(on)
      node.disabled = busy
      node.classList.toggle('won', on)
      node.classList.toggle('changed', on !== (savedBits(key)[id - 1] === '1'))
    }
    for (const [node, key] of view.counts) {
      const n = [...savedBits(key)].filter((_, i) => isOn(key, i + 1)).length
      node.textContent = n + ' / ' + lists[key]
    }
    const size = list.length + moved()
    view.save.disabled = busy || !size || wrong.length > 0
    view.save.textContent = busy ? '저장 중' : size ? size + '개 저장' : '저장'
    view.undo.disabled = busy || !(Object.keys(draft).length + Object.keys(marks).length)
    const waiting = pending(chosen)
    view.note.textContent = wrong.length
      ? wrong.map((key) => key + '에는 0부터 ' + comma(limits[key]) + '까지 숫자만 넣어 주세요.').join(' ')
      : message ||
        (waiting
          ? '저장했어요. 게임을 켜면 바로 반영돼요.'
          : sent
            ? '게임에 반영됐어요!'
            : size
              ? hint || '저장을 눌러야 바뀌어요.'
              : '바꿀 숫자를 눌러 고쳐 주세요.')
    view.note.classList.toggle('wrong', wrong.length > 0 || !!message)
  }
  async function save() {
    const list = changes()
    if (busy || !(list.length + moved()) || list.some(([, n]) => Number.isNaN(n))) return
    busy = true
    message = ''
    refresh()
    try {
      await api.save(chosen, Object.fromEntries([...list, ...listChanges()]))
      clear()
      sent = true
      document.activeElement?.blur()
    } catch {
      message = '저장하지 못했어요. 연결과 운영자 권한을 확인해 주세요.'
    } finally {
      busy = false
      refresh()
    }
  }
  function toggle(parent, cls, key, id, name) {
    const b = el(parent, 'button', cls)
    b.type = 'button'
    b.ariaLabel = name
    b.onclick = () => {
      hint = name.replace(/ (칭호|업적|장비) (?:클리어|지급)\.? ?/, ' · ') + (isOn(key, id) ? ' 해제' : ' 부여')
      mark(key, [id], !isOn(key, id))
    }
    toggles.push({ key, id, node: b })
    return b
  }
  function heading(parent, title, key) {
    const h = el(parent, 'h3', '', title)
    view.counts.push([el(h, 'small'), key])
  }
  function grantTitles(body) {
    const box = el(body, 'section', 'stat-group')
    heading(box, '칭호 클리어', '칭호목록')
    const grid = el(box, 'div', 'admin-titles')
    window.Awards.titles.forEach((name, i) => {
      const b = toggle(grid, 'admin-title', '칭호목록', i + 1, name + ' 칭호 클리어. ' + window.Awards.effectText(i + 1))
      el(b, 'span', '', name)
      el(b, 'small', '', window.Awards.effectText(i + 1))
    })
  }
  function grantFeats(body) {
    const box = el(body, 'section', 'stat-group')
    heading(box, '업적 클리어', '업적목록')
    const { groups: fields, families, medal, info, total } = window.Feats
    const quick = el(box, 'div', 'admin-quick')
    const area = () => Array.from({ length: 25 }, (_, i) => shelf * 25 + i + 1)
    const all = Array.from({ length: total }, (_, i) => i + 1)
    for (const [text, run] of [
      ['이 분야 모두', () => mark('업적목록', area(), true)],
      [total + '개 모두', () => mark('업적목록', all, true)],
      ['모두 해제', () => mark('업적목록', all, false)],
    ]) {
      const b = el(quick, 'button', '', text)
      b.onclick = () => {
        hint = ''
        run()
      }
    }
    const nav = el(box, 'div', 'honor-tabs')
    const pages = fields.map((name, i) => {
      const b = el(nav, 'button', '', name)
      const page = el(box, 'div', 'admin-feats')
      const show = () => {
        shelf = i
        pages.forEach(([tab, p], j) => {
          tab.ariaPressed = String(i === j)
          p.hidden = i !== j
        })
      }
      b.onclick = show
      families.slice(i * 5, i * 5 + 5).forEach((f, k) => {
        const line = el(page, 'div', 'admin-feat')
        const title = el(line, 'span', '', f.label)
        el(title, 'small', '', info((i * 5 + k) * 5 + 1).effect.replace(/ [+−][^ ]*$/, ''))
        for (let g = 0; g < 5; g++) {
          const x = info((i * 5 + k) * 5 + g + 1)
          const m = toggle(line, 'feat-medal', '업적목록', x.id, x.name + ' 업적 클리어. ' + x.effect)
          m.title = x.name + ' · ' + x.need + ' · ' + x.effect
          m.append(medal(g))
        }
      })
      return [b, page, show]
    })
    pages[shelf][2]()
    el(box, 'small', '', '기록으로 달성한 칭호와 업적은 해제해도 다시 달성돼요.')
  }
  // 장비를 바로 만들어 숲지기의 창고에 넣는다.
  function grantGear(body) {
    const box = el(body, 'section', 'stat-group')
    heading(box, '장비 지급', '장비목록')
    const { gear, slots, contents } = Raid
    const shelves = [['기본', gear.flatMap((g, i) => (g.crafted ? [] : [i]))], ...contents.map((c) => [c.name, c.ids])]
    const nav = el(box, 'div', 'honor-tabs admin-shelves')
    const pages = shelves.map(([name, ids], i) => {
      const b = el(nav, 'button', '', name)
      const page = el(box, 'div', 'admin-gear')
      const show = () => {
        rack = i
        pages.forEach(([tab, p], j) => {
          tab.ariaPressed = String(i === j)
          p.hidden = i !== j
        })
      }
      b.onclick = show
      for (const id of ids) {
        const t = toggle(page, 'admin-item', '장비목록', id + 1, gear[id].name + ' 장비 지급. ' + slots[gear[id].slot])
        t.append(Raid.gearArt(id))
        el(t, 'span', '', gear[id].name)
        el(t, 'small', '', slots[gear[id].slot])
      }
      const all = el(page, 'button', 'admin-all', '이 묶음 모두')
      all.type = 'button'
      all.onclick = () => {
        hint = ''
        mark('장비목록', ids.map((n) => n + 1), true)
      }
      return [b, page, show]
    })
    pages[rack][2]()
    el(box, 'small', '', '게임을 켜면 바로 장비 창고에 들어가요. 회수하면 강화한 단계도 사라져요.')
  }
  function build() {
    inputs = {}
    toggles = []
    view = { counts: [] }
    panel.replaceChildren()
    const hero = el(panel, 'div', 'grove-banner admin-banner')
    const heading = el(hero, 'div', 'grove-heading')
    el(heading, 'small', '', '숲지기 ' + Object.keys(players || {}).length + '명')
    el(heading, 'h2', '', '운영자 화면').id = 'admin-label'
    hero.append(Paint.friend(4))
    const close = el(hero, 'button', 'grove-close', '닫기')
    close.onclick = () => panel.close()
    const body = el(panel, 'div', 'sheet')
    if (!players) {
      el(body, 'p', 'sheet-note', message || '숲지기 목록을 불러오고 있어요')
      return
    }
    if (Object.keys(players).length > 5) {
      const search = el(body, 'input', 'admin-search')
      search.placeholder = '닉네임이나 친구 코드로 찾기'
      search.ariaLabel = '숲지기 찾기'
      search.value = query
      search.oninput = () => {
        query = search.value
        people()
      }
    }
    view.list = el(body, 'div', 'admin-people')
    if (players[chosen]) {
      for (const [title, fields] of groups) {
        const box = el(body, 'section', 'stat-group')
        el(box, 'h3', '', title)
        for (const f of fields) field(box, f)
        if (title === '칭호') {
          grantTitles(body)
          grantFeats(body)
          grantGear(body)
        }
      }
      const bar = el(panel, 'div', 'admin-bar')
      view.note = el(bar, 'p')
      view.note.role = 'status'
      view.undo = el(bar, 'button', '', '되돌리기')
      view.undo.onclick = () => {
        clear()
        edited()
      }
      view.save = el(bar, 'button', 'green', '저장')
      view.save.onclick = save
    }
    refresh()
    view.list.querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'nearest' })
  }
  function receive(next) {
    const first = !players
    players = next
    if (!players[chosen]) {
      chosen = Object.keys(players).length === 1 ? Object.keys(players)[0] : ''
      clear()
      if (panel.open) return build()
    }
    if (panel.open) first ? build() : refresh()
  }
  import('./realtime.js')
    .then(({ admin }) => admin())
    .then((granted) => {
      if (!granted || stopped) return
      api = granted
      const launch = document.createElement('button')
      launch.id = 'to-admin'
      launch.className = 'green'
      launch.textContent = '운영자 화면'
      launch.onclick = () => {
        $('#profile').close()
        api.watch(receive, () => {
          players = null
          message = '목록을 불러오지 못했어요. 운영자 권한을 확인해 주세요.'
          if (panel.open) build()
        })
        panel.showModal()
        build()
        panel.scrollTop = 0
      }
      $('.account-body').prepend(launch)
    })
    .catch(() => {})
  // 창을 닫으면 다른 숲지기의 기록을 더 받지 않는다.
  panel.addEventListener('close', () => {
    api?.stop()
    clear()
    sent = false
    message = ''
  })
  return {
    on: () => !!api && !stopped,
    stop() {
      stopped = true
      api?.stop()
    },
  }
})()
