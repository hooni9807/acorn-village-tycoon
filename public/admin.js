// 운영자 화면. 버튼은 데이터베이스의 admins 목록에 있는 계정에만 보이고, 권한은 규칙이 다시 확인한다.
window.Admin = (() => {
  if (window.villageAccount.preview) return { stop() {}, on: () => false }
  const panel = $('#admin')
  const { limits, lists, counts, bag, spread } = window.Records
  const steps = (names) => names.map((name, i) => [i, name])
  const level = (max, first = '강화 전') => steps([first, ...Array.from({ length: max }, (_, i) => i + 1 + '단계')])
  // [칸 이름, 화면 이름, 고를 값 또는 더하기 버튼]
  const wealth = [
    [
      '재화',
      [
        ['도토리', '도토리', null, [100, 1000]],
        ['골드', '골드', null, [1000, 10000]],
        ['쿠키', '쿠키', null, [10, 100]],
      ],
    ],
    [
      '마을 시설',
      [
        ['비옥한흙', '비옥한 흙', level(3)],
        ['화덕', '화덕', level(3)],
        ['반죽기', '반죽기', level(3)],
        ['창고단계', '도토리 창고', steps(['2시간', '4시간', '6시간', '8시간'])],
        ['등불단계', '야간 등불', steps(['20%', '25%', '30%', '35%', '40%'])],
      ],
    ],
    [
      '누적 기록',
      [
        ['누적수확', '누적 수확'],
        ['누적납품', '누적 납품'],
        ['만족한손님', '만족한 손님'],
      ],
    ],
  ]
  const tools = [
    ['물약', '산딸기 물약', null, [1, 10]],
    ['보호석', '보호석', null, [1, 10]],
  ]
  const honor = ['칭호', '대표 칭호', steps(['칭호 없음', ...window.Awards.titles])]
  let api,
    stopped = false,
    players = null,
    chosen = '',
    query = '',
    draft = {},
    marks = {},
    nums = {},
    hint = '',
    sent = false,
    busy = false,
    message = '',
    inputs = {},
    toggles = [],
    shelf = 0,
    rack = 0,
    tab = 0,
    each = 10,
    dials = [],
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
    return [...Object.keys(limits), ...Object.keys(lists), ...Object.keys(counts)].some((key) => edit[key] !== seen[key])
  }
  // marks에는 '목록 이름:번호'마다 새로 고른 값만 담아, 그사이 달성한 것을 덮지 않는다.
  const savedBits = (key) => String(players?.[chosen]?.수정?.[key] || '').padEnd(lists[key], '0')
  const isOn = (key, id) => marks[key + ':' + id] ?? savedBits(key)[id - 1] === '1'
  // nums에는 '목록 이름:자리'마다 새로 적은 수를 담는다. 강화 단계는 가진 장비에만 있다.
  const numberCache=new Map()
  function savedNum(key,i){
    const text=players?.[chosen]?.수정?.[key]
    const cached=numberCache.get(key)
    if(cached && cached.text===text)return cached.items[i]
    const items=spread(text,counts[key].size)
    numberCache.set(key,{text,items})
    return items[i]
  }
  const width=Raid.gear.length
  const supported=key=>String(players?.[chosen]?.확인?.[key]||'').split(',').length>=counts[key].size
  function advancement(card,id,t){
    const key='강화목록',g=Raid.gear[id],mode=Raid.source(id)
    const controls=el(card,'div','gm-upgrade')
    const entries=[]
    function choice(offset,label,options){
      const input=el(controls,'select')
      input.ariaLabel=g.name+' '+label
      options.forEach((title,n)=>el(input,'option','',title).value=n)
      input.onchange=()=>{
        const n=Number(input.value)
        if(!supported(key)||busy)return
        if(n>0)marks['장비목록:'+(id+1)]=true
        setNum(key,id+offset,n)
      }
      entries.push([input,id+offset])
    }
    if(mode)choice(width,'등급',['기본','희귀','전설','레전드',...['초월','신화'].flatMap(name=>Array.from({length:10},(_,i)=>name+' ★'+(i+1)))])
    choice(2*width,'한계돌파',Array.from({length:11},(_,i)=>'한계돌파 '+i+'단계'))
    let last=''
    view.growth.push(()=>{
      const grade=numOf(key,id+width),limit=numOf(key,id+2*width)
      for(const [input,index] of entries){
        input.disabled=busy||!supported(key)
        input.value=numOf(key,index)
        const min=savedNum(key,index)
        for(const option of input.options)option.disabled=Number(option.value)<min
      }
      const code=[grade,limit,numOf(key,id)].join()
      if(code!==last){
        last=code
        const star=grade<4?0:(grade-4)%10+1
        const art=Raid.gearArt(id,numOf(key,id)||0,star?3:0,star,grade>=14)
        t.querySelector('.equipment')?.replaceWith(art)
      }
    })
  }
  const has = (key, i) => key !== '강화목록' || i>=3*width || isOn('장비목록', i%width + 1)
  const numOf = (key, i) => {
    if (!has(key, i)) return 0
    const text = nums[key + ':' + i]
    if (text == null) return savedNum(key, i)
    const plain = String(text).replace(/[,\s]/g, '')
    return /^\d+$/.test(plain) && Number(plain) <= counts[key].max ? Number(plain) : NaN
  }
  // 상대의 게임이 이 칸을 아직 모르면(예전 버전이면) 고치지 않는다.
  const known = (key) => players?.[chosen]?.확인?.[key] !== undefined
  const turned = () =>
    Object.keys(nums).filter((name) => {
      const [key, i] = name.split(':')
      return has(key, +i) && numOf(key, +i) !== savedNum(key, +i)
    })
  const countChanges = () =>
    [...new Set(turned().map((name) => name.split(':')[0]))].map((key) => [key, Array.from({ length: counts[key].size }, (_, i) => (`${key}:${i}` in nums && has(key, i) ? numOf(key, i) : savedNum(key, i))).join()])
  function setNum(key, i, n, quiet) {
    if (!known(key)) return
    const next = Math.max(0, Math.min(counts[key].max, n))
    if (key === '강화목록' && i<width && !isOn('장비목록', i + 1)) {
      if (!next) return
      marks['장비목록:' + (i + 1)] = true // 없는 장비를 강화하면 함께 지급한다.
    }
    nums[key + ':' + i] = String(next)
    if (!quiet) edited()
  }
  const bump = (key, i, n, quiet) => setNum(key, i, (numOf(key, i) || 0) + n, quiet)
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
    nums = {}
  }
  function mark(key, ids, on) {
    for (const id of ids) {
      marks[key + ':' + id] = on
      // 거두는 장비의 강화 단계는 함께 사라진다.
      if (key === '장비목록' && !on) for(const offset of [0,width,2*width])delete nums['강화목록:' + (id-1+offset)]
    }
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
      .map(([id, p]) => ({ id, name: Actors.nick(p.정보?.닉네임 || '이름 없음'), code: p.정보?.친구코드 || '', level: p.정보?.레벨 || 1 }))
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
    for (const { key, i, input, card, less, more } of dials) {
      const n = numOf(key, i),
        on = has(key, i),
        wrongNum = Number.isNaN(n)
      if (wrongNum) wrong.push(key === '강화목록' ? '강화 단계' : window.Armory.itemName(bag[i]))
      if (document.activeElement !== input && !wrongNum) input.value = key === '강화목록' ? '+' + n : comma(n)
      input.disabled = busy || !known(key) || (key === '강화목록' && !on)
      input.ariaInvalid = wrongNum
      if (less) less.disabled = busy || !known(key) || !n
      if (more) more.disabled = busy || !known(key) || n >= counts[key].max
      card.classList.toggle('filled', n > 0)
      card.classList.toggle('changed', on && n !== savedNum(key, i))
    }
    for(const update of view.growth)update()
    for (const [node, key] of view.old) node.hidden = known(key)
    for (const [node, key] of view.kinds) node.textContent = Array.from({ length: counts[key].size }, (_, i) => numOf(key, i)).filter((n) => n > 0).length + ' / ' + counts[key].size
    view.tabs.forEach(([b, dirty]) => b.classList.toggle('edited', dirty()))
    const size = list.length + moved() + turned().length
    view.save.disabled = busy || !size || wrong.length > 0
    view.save.textContent = busy ? '저장 중' : size ? size + '개 저장' : '저장'
    view.undo.disabled = busy || !(Object.keys(draft).length + Object.keys(marks).length + Object.keys(nums).length)
    const waiting = pending(chosen)
    view.note.textContent = wrong.length
      ? [...new Set(wrong)].map((key) => key + '에는 0부터 ' + comma(limits[key] ?? (key === '강화 단계' ? counts.강화목록.max : counts.아이템목록.max)) + '까지 숫자만 넣어 주세요.').join(' ')
      : message ||
        (waiting
          ? '저장했어요. 게임을 켜면 바로 반영돼요.'
          : sent
            ? '게임에 반영됐어요!'
            : size
              ? hint || '저장을 눌러야 바뀌어요.'
              : '바꾸고 싶은 것을 고른 뒤 저장해 주세요.')
    view.note.classList.toggle('wrong', wrong.length > 0 || !!message)
  }
  async function save() {
    const list = changes()
    if (busy || view.save.disabled) return
    busy = true
    message = ''
    refresh()
    try {
      await api.save(chosen, Object.fromEntries([...list, ...listChanges(), ...countChanges()]))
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
  const quick = (parent, list) => {
    const row = el(parent, 'div', 'admin-quick')
    for (const [text, run, name] of list) {
      const b = el(row, 'button', '', text)
      b.type = 'button'
      if (name) b.ariaLabel = name
      b.onclick = () => {
        hint = ''
        run()
      }
    }
    return row
  }
  function outdated(parent, key) {
    const p = el(parent, 'p', 'admin-old', '이 숲지기가 새 버전의 게임을 한 번 켜야 고칠 수 있어요.')
    view.old.push([p, key])
  }
  function dial(card, key, i, name) {
    const input = el(card, 'input')
    input.inputMode = 'numeric'
    input.autocomplete = 'off'
    input.ariaLabel = name
    input.onfocus = () => input.select()
    input.oninput = () => {
      nums[key + ':' + i] = input.value.replace(/^\+/, '')
      edited()
    }
    input.onblur = () => refresh()
    const entry = { key, i, input, card }
    dials.push(entry)
    return entry
  }
  // 재료를 눌러 담는다. 한 번 누를 때 더할 수를 위에서 고른다.
  function grantItems(body) {
    const head = el(body, 'section', 'stat-group admin-pour')
    const title = el(head, 'h3', '', '한 번에 담을 수')
    view.kinds.push([el(title, 'small'), '아이템목록'])
    outdated(head, '아이템목록')
    const row = el(head, 'div', 'admin-each')
    const sizes = [1, 10, 100, 1000].map((n) => {
      const b = el(row, 'button', '', '+' + comma(n))
      b.type = 'button'
      b.onclick = () => {
        each = n
        show()
      }
      return [b, n]
    })
    const show = () => sizes.forEach(([b, n]) => (b.ariaPressed = String(n === each)))
    show()
    const { materials, contents, trophies } = Raid
    const groups = [
      ['탐험과 텃밭 재료', Object.keys(trailItems)],
      ['놀이 재료', contents.filter((c) => c.part).map((c) => c.part[0])],
      ['토벌과 보스 재료', [...Object.keys(materials), ...trophies.map(([k]) => k)]],
      ['상점 물품', Object.keys(Raid.goods)],
      ...(supported('아이템목록')?[
        ['주문서',Object.keys(Raid.scrolls)],
        ['신화 소재',Raid.mythDrops.map(r=>r.key)],
        ...Raid.gradeOrder.slice(1).map(j=>[Raid.grades[j]+' 소재',Raid.modes.map(c=>c.keys[j])]),
        ['추가 식재료',Object.keys(Kitchen.extras)],
        ...Array.from({length:10},(_,i)=>[Kitchen.recipes[i*10].category||'마을 식탁',Kitchen.recipes.slice(i*10,i*10+10).map(r=>'meal'+r.id)])
      ]:[]),
    ]
    if(!supported('아이템목록'))el(head,'small','','새 버전에 접속한 유저에게 요리와 등급 소재를 지급할 수 있어요.')
    const search=el(head,'input','gm-search')
    search.type='search'
    search.placeholder='아이템 · 요리 · 소재 찾기'
    const nav=el(body,'div','honor-tabs admin-shelves')
    const sections=[]
    let current=0
    const filterItems=()=>{
      const q=search.value.trim()
      sections.forEach(([tab,box,name,keys],index)=>{
        tab.ariaPressed=String(!q&&index===current)
        const cards=[...box.querySelectorAll('.admin-stock')]
        cards.forEach((card,k)=>card.hidden=!!q&&!name.includes(q)&&!Armory.itemName(keys[k]).includes(q))
        box.hidden=q?!cards.some(c=>!c.hidden):index!==current
        box.querySelector('.admin-quick').hidden=!!q
      })
    }
    search.oninput=filterItems
    for (const [name, keys] of groups) {
      const box = el(body, 'section', 'stat-group')
      el(box, 'h3', '', name)
      const tab=el(nav,'button','',name)
      const index=sections.length
      sections.push([tab,box,name,keys])
      tab.onclick=()=>{search.value='';current=index;filterItems()}
      const grid = el(box, 'div', 'admin-items')
      for (const k of keys) {
        const i = bag.indexOf(k),
          label = window.Armory.itemName(k)
        const card = el(grid, 'div', 'admin-stock')
        const b = el(card, 'button', 'admin-pick')
        b.type = 'button'
        b.append(window.Armory.itemArt(k))
        el(b, 'span', '', label)
        b.ariaLabel = label + ' 담기'
        b.onclick = () => {
          hint = label + ' +' + comma(each)
          bump('아이템목록', i, each)
        }
        dial(card, '아이템목록', i, label + ' 보유 수').more = b
      }
      const pour = (n) => {
        keys.forEach((k) => (n ? bump('아이템목록', bag.indexOf(k), n(), true) : setNum('아이템목록', bag.indexOf(k), 0, true)))
        edited()
      }
      quick(box, [['모두 담기', () => pour(() => each), name + ' 모두 담기'], ['모두 비우기', () => pour(), name + ' 모두 비우기']])
    }
    filterItems()
    const box = el(body, 'section', 'stat-group')
    el(box, 'h3', '', '토벌 도구')
    for (const f of tools) field(box, f)
  }
  // 장비를 바로 만들어 숲지기의 창고에 넣고 강화 단계를 정한다.
  function grantGear(body) {
    const box = el(body, 'section', 'stat-group')
    heading(box, '장비와 강화', '장비목록')
    outdated(box, '강화목록')
    const { gear, slots, contents } = Raid
    el(box,'small','',supported('강화목록')?'등급과 한계돌파는 현재 단계 이상만 지급할 수 있어요.':'새 버전에 접속한 유저만 등급과 한계돌파를 지급할 수 있어요.')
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
        const card = el(page, 'div', 'admin-arms')
        const t = toggle(card, 'admin-item', '장비목록', id + 1, gear[id].name + ' 장비 지급. ' + slots[gear[id].slot])
        t.append(Raid.gearArt(id,0,0,0,false))
        el(t, 'span', '', gear[id].name)
        el(t, 'small', '', slots[gear[id].slot])
        const row = el(card, 'div', 'admin-level')
        const step = (text, n, say) => {
          const b = el(row, 'button', '', text)
          b.type = 'button'
          b.ariaLabel = gear[id].name + ' 강화 ' + say
          b.onclick = () => {
            hint = gear[id].name + ' 강화 ' + say
            bump('강화목록', id, n)
          }
          return b
        }
        const less = step('−', -1, '한 단계 내리기')
        const entry = dial(row, '강화목록', id, gear[id].name + ' 강화 단계')
        entry.card = card
        entry.less = less
        entry.more = step('+', 1, '한 단계 올리기')
        advancement(card,id,t)
      }
      const mode=Raid.source(ids[0])
      if(mode){
        const key='강화목록',index=3*width+Raid.modes.indexOf(mode)
        const seal=el(page,'button','gm-seal')
        const icon=el(seal,'img')
        icon.src='art/expedition/asc-seal-'+Raid.modes.indexOf(mode)+'.webp'
        icon.alt=''
        const name=el(seal,'span')
        seal.onclick=()=>setNum(key,index,1)
        view.growth.push(()=>{
          name.textContent=mode.seal+(numOf(key,index)?' · 보유':' 지급')
          seal.disabled=busy||!supported(key)||!!numOf(key,index)
        })
      }
      const mine = (run) => () => {
        ids.filter((id) => isOn('장비목록', id + 1)).forEach(run)
        edited()
      }
      quick(page, [
        ['모두 지급', () => mark('장비목록', ids.map((n) => n + 1), true), '이 묶음 모두 지급'],
        ['모두 +5', mine((id) => bump('강화목록', id, 5, true)), '가진 장비 모두 5단계 올리기'],
        ['강화 지우기', mine((id) => setNum('강화목록', id, 0, true)), '가진 장비 모두 0단계로'],
      ])
      return [b, page, show]
    })
    pages[rack][2]()
    el(box, 'small', '', '강화 단계는 +' + counts.강화목록.max + '까지 정해요. 안 가진 장비를 올리면 함께 지급하고, 회수하면 단계도 사라져요.')
  }
  function build() {
    inputs = {}
    toggles = []
    dials = []
    view = { growth:[], counts: [], old: [], kinds: [], tabs: [] }
    // 다시 그려도 보던 자리를 지킨다.
    const top = panel.scrollTop,
      shelfTop = panel.querySelector('.gm-cards')?.scrollTop || 0
    panel.replaceChildren()
    const hero = el(panel, 'div', 'grove-banner admin-banner')
    const heading = el(hero, 'div', 'grove-heading')
    el(heading, 'small', '', '숲지기 ' + Object.keys(players || {}).length + '명')
    el(heading, 'h2', '', '운영자 화면').id = 'admin-label'
    hero.append(Paint.friend(4))
    const close = el(hero, 'button', 'grove-close', '닫기')
    close.onclick = () => panel.close()
    const body = el(panel, 'div', 'sheet')
    AdminWorkshop.mount(body)
    el(body,'h3','admin-title','유저 관리 · 선택한 계정')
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
      const who = players[chosen].정보 || {}
      const badge = el(body, 'div', 'admin-who')
      el(badge, 'b', '', Actors.nick(who.닉네임 || '이름 없음'))
      el(badge, 'small', '', 'Lv.' + (who.레벨 || 1) + ' 숲지기를 고치는 중')
      const nav = el(body, 'div', 'admin-tabs')
      nav.role = 'group'
      nav.ariaLabel = '고칠 내용'
      const near = (keys) => () => keys.some((key) => key in draft || Object.keys(marks).some((m) => m.startsWith(key + ':')) || Object.keys(nums).some((m) => m.startsWith(key + ':')))
      const sections = [
        ['재화·기록', () => Paint.item(0), wealth.flatMap(([, f]) => f.map(([k]) => k)), (page) => wealth.forEach(([title, fields]) => {
          const box = el(page, 'section', 'stat-group')
          el(box, 'h3', '', title)
          for (const f of fields) field(box, f)
        })],
        ['아이템', () => window.Armory.itemArt('gem'), ['아이템목록', '물약', '보호석'], grantItems],
        ['장비·강화', () => Raid.gearArt(7), ['장비목록', '강화목록'], grantGear],
        ['칭호·업적', () => Paint.item(10), ['칭호', '칭호목록', '업적목록'], (page) => {
          const box = el(page, 'section', 'stat-group')
          el(box, 'h3', '', '대표 칭호')
          field(box, honor)
          grantTitles(page)
          grantFeats(page)
        }],
      ]
      const pages = sections.map(([name, art, keys, draw], i) => {
        const b = el(nav, 'button')
        b.type = 'button'
        b.append(art())
        el(b, 'span', '', name)
        const page = el(body, 'div', 'admin-page')
        draw(page)
        b.onclick = () => open(i)
        view.tabs.push([b, near(keys)])
        return [b, page]
      })
      const open = (n) => {
        tab = n
        pages.forEach(([b, page], i) => {
          b.ariaPressed = String(i === n)
          page.hidden = i !== n
        })
        if (nav.offsetTop < panel.scrollTop) panel.scrollTop = nav.offsetTop - 8
      }
      open(tab)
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
    panel.scrollTop = top
    const cards = panel.querySelector('.gm-cards')
    if (cards) cards.scrollTop = shelfTop
  }
  function receive(next) {
    const first = !players
    players = next
    // 유저를 고르지 않았을 때는 목록만 새로 고친다. 예전에는 기록이 올 때마다 화면을 새로 그려 맨 위로 올라갔다.
    const before = chosen
    if (!players[chosen]) {
      chosen = Object.keys(players).length === 1 ? Object.keys(players)[0] : ''
      if (chosen !== before) {
        clear()
        if (panel.open) return build()
      }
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
