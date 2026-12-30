import { createFair } from './fair.js'
import { games, kinds } from './festival.mjs'
import { encounter } from './team.mjs'
// 개인 저장 데이터를 공유하지 않고 방문에 필요한 배치와 밭 상태만 공개한다.
const pane = document.querySelector('#party')
const launch = document.querySelector('#to-party')
const rooms = ['', '새싹 언덕', '노을 호수', '달빛 정원']
const avatars = ['토리', '루루', '마루', '밤이', '콩이', '두부']
const messages = { hello: '안녕!', thanks: '고마워!', ready: '내가 도울게!' }
const places = {
  fair: '축제 광장',
  ...Object.fromEntries(kinds.map((k) => [k, games[k][0]])),
  tree: '별나무',
  visit: '방문 중',
  hunt: '협동 토벌',
  town: '마을',
  farm: '농장',
}
const steps = [
  '씨앗 심기',
  '물 주기',
  '햇빛 모으기',
  '거름 주기',
  '물 주기',
  '꽃가루 나르기',
  '햇빛 모으기',
  '함께 수확',
]
const requested = location.hash.match(/^#channel=([123])$/)?.[1]
const label = document.createElement('span')
launch.lastChild.replaceWith(label)
let api,
  connecting = false,
  connected = false,
  busy = false,
  uid,
  room,
  seat,
  offset = 0,
  all = {},
  icon = String(S.partyIcon ?? 0)
let hintText = '',
  warning = '',
  signature = '',
  lastN = 0,
  participated = false,
  lastPlace = '',
  emote = '',
  timer
function el(parent, tag, cls = '', value) {
  const e = document.createElement(tag)
  e.className = cls
  if (value != null) e.textContent = value
  parent.append(e)
  return e
}
function button(parent, text, handler, cls = '', enabled = true) {
  const b = el(parent, 'button', cls, text)
  b.disabled = !enabled
  b.onclick = () => {
    if (!busy && b.isConnected) handler()
  }
  return b
}
const fair = createFair(el, button)
const current = () => all[room]?.tree || { n: 0 }
const players = (id) =>
  Object.entries(all[id]?.players || {}).filter(([, p]) => p && Date.now() + offset - p.at < 90000)
let talking = false
let mode = 'fair',
  target = '',
  lastBattle = 0,
  fought = false,
  result = '',
  syncKey = '',
  rev = '',
  ack = '',
  pending = null,
  report = '',
  outgoing = ''
function snapshot() {
  const farm = S.trees
    .map((t, i) =>
      t < 0 ? 'x' : t === 0 ? 'e' : t <= now() ? 's' : Orchard.inspect(i).watered ? 'w' : 'p',
    )
    .join('')
  const key = JSON.stringify(S.trees)
  if (syncKey !== key) {
    syncKey = key
    rev = Array.from(crypto.getRandomValues(new Uint8Array(8)), (x) =>
      x.toString(16).padStart(2, '0'),
    ).join('')
  }
  return {
    farm,
    honor: window.Awards?.equipped() || 0,
    lots: V.lots.join(''),
    armed: S.raid.weapon >= 0,
    rev,
    ack,
  }
}
function updateHome() {
  const data = all[room],
    work = data?.work?.[seat],
    home = snapshot()
  if (pending) {
    const host = data?.players?.[pending.key]
    if (host?.ack === pending.rev) {
      S.gold += 5
      save()
      render()
      beep()
      report = '일손을 보탰어요! 5골드 획득'
      pending = null
    } else if (host?.rev !== pending.rev || Date.now() - pending.at > 12000) {
      pending = null
      report = '밭이 바뀌었어요. 다시 확인해 주세요.'
    }
  }
  // 요청한 밭이 여전히 같은 상태일 때만 주인의 기기에서 농장 동작을 한 번 실행한다.
  if (work && work.rev === rev) {
    if (
      home.farm[work.plot] !== work.crop ||
      work.uid === uid ||
      data.players?.[work.seat]?.uid !== work.uid ||
      Math.abs(now() + offset - work.at) > 10000
    ) {
      syncKey = ''
      presence(true)
      return
    }
    if (!Orchard.help(work.plot)) {
      syncKey = ''
      presence(true)
      return
    }
    ack = rev
    report = avatars[data.players[work.seat].icon] + ' 친구가 ' + (work.plot + 1) + '번 밭을 도왔어요!'
    say(report)
    presence(true)
  }
}
function battleUpdate() {
  const h = all[room]?.hunt
  if (!h || h.n <= lastBattle) return
  if (h.turn === 1) {
    fought = false
    result = ''
  }
  if (h.uid === uid) fought = true
  if (h.hp <= 0 || h.life <= 0) {
    if (h.hp <= 0 && fought && lastBattle === h.n - 1) {
      const gold = 80 + 40 * h.stage
      S.gold += gold
      S.raid.shards++
      S.teamWins = (S.teamWins || 0) + 1
      result = '토벌 성공! ' + gold + '골드 · 보호석 1개 획득'
      say(result)
    } else
      result =
        h.hp <= 0 ? '토벌 성공! 다음 전투에 참여해 보세요.' : '원정대가 쓰러졌어요. 강타를 막아 보세요.'
    fought = false
  }
  lastBattle = h.n
}
function selectMode(next) {
  talking = false
  mode = next
  pane.scrollTop = 0
  warning = ''
  report = ''
  paint()
  presence()
}
function titleFor(k, p) {
  return avatars[p.icon] + ' ' + (+k + 1)
}
function visit(root, list) {
  const guests = list.filter(([, p]) => p.uid !== uid)
  const [key, p] =
    guests.find(([, p]) => p.uid === target) || guests[0] || list.find(([k]) => k === seat) || []
  if (!p) return
  const own = key === seat
  target = own ? '' : p.uid
  el(
    root,
    'h3',
    '',
    own ? '내 마을 미리보기' : titleFor(key, p) + (mode === 'town' ? '의 마을' : '의 농장'),
  )
  const grid = el(root, 'div', 'visit-map ' + (mode === 'town' ? 'village-map' : 'field-map'))
  const crops = {
    x: ['잠김', -1],
    e: ['심기', 0],
    p: ['물 주기', 2],
    w: ['급수 완료', 3],
    s: ['수확', 4],
  }
  const names = { x: '잠김', e: '빈 밭', p: '자라는 중', w: '급수 완료', s: '수확 가능' }
  for (let i = 0; i < 6; i++) {
    if (mode === 'town') {
      const tile = el(grid, 'div', 'building')
      tile.append(Paint.shop(+p.lots[i]))
      el(tile, 'span', '', types[p.lots[i]])
    } else {
      const state = p.farm[i]
      const b = button(
        grid,
        own ? names[state] : crops[state][0],
        () =>
          perform(async () => {
            pending = { key, rev: p.rev, at: Date.now() }
            report = '농장 주인의 확인을 기다리고 있어요.'
            try {
              await api.help(key, i, p.rev, state)
            } catch (e) {
              pending = null
              report = ''
              throw e
            }
          }),
        'field',
        !own &&
          state !== 'x' &&
          state !== 'w' &&
          !pending &&
          connected &&
          !busy &&
          all[room]?.work?.[key]?.rev !== p.rev,
      )
      const cv = document.createElement('canvas')
      Paint.tree(cv, crops[state][1])
      b.prepend(cv)
      b.ariaLabel = i + 1 + '번 밭 ' + b.textContent
    }
  }
  el(
    root,
    'p',
    'caption',
    own
      ? '친구가 입장하면 서로 방문할 수 있어요.'
      : mode === 'town'
        ? '다른 친구를 만나려면 위에서 동물을 골라요.'
        : report || '밭을 누르면 친구가 수확물을 받고 나는 5골드를 받아요.',
  )
  if (mode === 'town') button(root, '농장으로 이동', () => selectMode('farm'), 'cooperate green')
}
function battle(root, list) {
  const h = all[room]?.hunt
  const { stage, hp, life, damage, turn, n, finished } = encounter(h)
  const friend = list.find(([, p]) => p.uid !== uid && p.armed)
  const myWeapon = S.raid.weapon
  const active =
    connected &&
    !busy &&
    !!friend &&
    !!all[room]?.players?.[seat]?.armed &&
    h?.uid !== uid &&
    myWeapon >= 0
  const boss = Raid.bosses[stage]
  const arena = el(root, 'div', 'team-arena')
  arena.style.backgroundPosition = 'center ' + [0, 50, 0, 50, 100][stage] + '%'
  el(arena, 'span', 'foe-label', stage + 1 + '단계 · ' + boss.name)
  const foe = el(arena, 'span', 'monster')
  foe.style.backgroundPosition = (stage % 3) * 50 + '% ' + Math.floor(stage / 3) * 100 + '%'
  for (const [name, val, max] of [
    ['보스', hp, 10 + stage * 4],
    ['우리 팀', life, 10],
  ]) {
    const meter = el(root, 'div', 'team-meter')
    el(meter, 'span', '', name)
    const bar = el(meter, 'div')
    el(bar, 'i').style.width = (100 * val) / max + '%'
    el(meter, 'span', '', val + ' / ' + max)
  }
  const warn = turn % 3 === 0
  const prompt =
    myWeapon < 0
      ? '무기를 착용하면 참가할 수 있어요.'
      : !friend
        ? '무기를 착용한 친구 한 명이 더 필요해요.'
        : h?.uid === uid
          ? '친구 차례예요.'
          : '내 차례예요!'
  el(root, 'p', 'caption' + (warn ? ' danger' : ''), (finished && result ? result + ' · ' : '') + prompt)
  if (myWeapon < 0) {
    button(
      root,
      '수호단에서 무기 준비',
      () => {
        pane.close()
        document.querySelector('.raid-launch').click()
      },
      'green cooperate',
    )
  } else {
    el(
      root,
      'small',
      'forecast' + (warn ? ' danger' : ''),
      turn +
        '턴 · ' +
        (warn ? boss.skill + ' 예고! 피해 6' : '반격 피해 1') +
        ' · ' +
        Raid.gear[myWeapon].name +
        ' 착용',
    )
    const actions = el(root, 'div', 'battle-actions')
    const action = (move) =>
      perform(async () => {
        await api.hunt(n, friend[0], move)
        beep()
      })
    button(
      actions,
      (damage === 3 ? '연계 공격' : '공격') + ' −' + damage,
      () => action('attack'),
      'green strike',
      active && !waitHunt(),
    )
    button(
      actions,
      '방어 반격 −1',
      () => action('guard'),
      'guard',
      active && damage !== 3 && !waitHunt(),
    )
  }
  el(
    root,
    'small',
    'fine',
    '번갈아 싸워요. 방어하면 피해를 막고 다음 공격이 강해져요. 승리 보상은 보호석 1개와 ' +
      (80 + stage * 40) +
      '골드예요.',
  )
}
function waitHunt() {
  const h = all[room]?.hunt
  return h && Date.now() + offset - h.at < (h.hp <= 0 || h.life <= 0 ? 2400 : 650)
}

function reset() {
  mode = 'fair'
  target = ''
  lastBattle = 0
  fought = false
  result = ''
  syncKey = ''
  ack = ''
  pending = null
  report = ''
  outgoing = ''

  room = seat = undefined
  participated = false
  lastN = 0
  lastPlace = ''
  emote = ''
  clearTimeout(timer)
}
function receive(data, id, skew) {
  all = data
  uid = id
  offset = skew
  if (room && (!uid || (!busy && connected && all[room]?.players?.[seat]?.uid !== uid))) {
    reset()
    warning = '자리가 비었어요. 다시 입장하세요.'
  }
  if (room) {
    updateHome()
    battleUpdate()
    fair.settle(all[room]?.festival, room, seat)
    const tree = current()
    if (tree.n > lastN) {
      if (tree.uid === uid) participated = true
      if (tree.n % steps.length === 0) {
        if (participated && lastN === tree.n - 1) {
          S.gold += 60
          S.nuts += 3
          S.teamHarvests = (S.teamHarvests || 0) + 1
          save()
          render()
          beep()
          hintText = '수확 성공! 60골드와 도토리 3개를 받았어요.'
          if (!pane.open) say(hintText)
        }
        participated = false
      } else hintText = ''
      lastN = tree.n
    }
  }
  paint()
}
function online(ok, msg) {
  connected = ok
  if (msg) warning = msg
  else if (ok) warning = ''
  paint()
}
async function connect() {
  if (api || connecting) return
  connecting = true
  warning = ''
  paint()
  try {
    // 미리보기와 실제 파이어베이스의 채널은 분리한다.
    const local = ['localhost', '127.0.0.1'].includes(location.hostname)
    const preview =
      location.hostname.endsWith('.preview.chatgpt.site') ||
      location.hostname.endsWith('--preview.chatgpt.site') ||
      local
    const useFirebase =
      !preview || (local && new URLSearchParams(location.search).get('emulator') === '1')
    const transport = await import(useFirebase ? './realtime.js' : './preview-client.js')
    api = await transport.connect(receive, online)
  } catch (e) {
    warning = '채널 서버에 연결하지 못했어요. 혼자 플레이는 계속할 수 있어요.'
  } finally {
    connecting = false
    paint()
  }
}
function show() {
  if (document.querySelector('dialog[open]')) return
  pane.showModal()
  pane.scrollTop = 0
  connect()
  paint()
  presence()
}
window.leaveChannel = async () => {
  if (room && api) await api.leave()
  reset()
}
launch.onclick = show
function place() {
  return pane.open ? (['town', 'farm'].includes(mode) ? 'visit' : mode) : view ? 'town' : 'farm'
}
function presence(force = false) {
  if (!room || !api || !connected || busy) return
  const home = snapshot(),
    out = JSON.stringify(home)
  if (!force && lastPlace === place() && outgoing === out) return
  outgoing = out
  lastPlace = place()
  api.presence(lastPlace, emote, home).catch(() => {
    lastPlace = ''
    warning = '접속 상태를 다시 확인하고 있어요.'
    paint()
  })
}
window.addEventListener('village-move', () => presence())
pane.addEventListener('close', () => {
  presence()
  paint()
})
setInterval(() => presence(true), 25000)
setInterval(() => {
  if (room) {
    presence()
    if (pending) updateHome()
  }
}, 600)
function react(code) {
  emote = code
  presence(true)
  clearTimeout(timer)
  timer = setTimeout(() => {
    emote = ''
    presence(true)
  }, 4500)
}
async function perform(fn) {
  if (busy) return
  busy = true
  warning = ''
  paint()
  try {
    await fn()
  } catch (e) {
    warning =
      e.message === 'FULL'
        ? '빈자리가 없어요. 다른 채널을 골라 주세요.'
        : e.message === 'LOST'
          ? '연결이 끊겼어요. 다시 입장하세요.'
          : '상태가 달라졌어요. 잠시 후 다시 시도하세요.'
  } finally {
    busy = false
    paint()
    presence()
  }
}
function join(id) {
  perform(async () => {
    const selected = await api.join(id, icon, snapshot())
    room = id
    seat = selected
    fair.join(all[id]?.festival)
    lastN = current().n
    lastBattle = all[id]?.hunt?.n || 0
    hintText = ''
    S.partyIcon = Number(icon)
    save()
    pane.scrollTop = 0
  })
}
function leave() {
  perform(async () => {
    await api.leave()
    reset()
    hintText = ''
    pane.scrollTop = 0
    if (location.hash.startsWith('#channel='))
      history.replaceState(null, '', location.pathname + location.search)
  })
}
function contribute() {
  const tree = current(),
    peer = players(room).find(([, p]) => p.uid !== uid)
  if (!peer || tree.uid === uid) return
  perform(async () => {
    await api.play(tree.n, peer[0])
    beep()
  })
}
function waiting() {
  const t = current()
  return Math.max(0, (t.at || 0) + (t.n % 8 === 0 ? 4500 : 600) - Date.now() - offset)
}
function drawLobby(root) {
  el(root, 'h3', '', '함께할 동물을 골라요')
  const friends = el(root, 'div', 'friends')
  avatars.forEach((name, i) => {
    const b = button(
      friends,
      name,
      () => {
        icon = String(i)
        paint()
      },
      'avatar',
    )
    b.prepend(Paint.friend(i))
    b.ariaPressed = String(icon === String(i))
  })
  el(root, 'p', 'caption', '친구와 같은 채널에서 축제와 협동 토벌을 즐겨요.')
  for (let i of ['1', '2', '3']) {
    let n = players(i).length
    const line = el(root, 'div', 'room-row' + (requested === i ? ' invited' : ''))
    line.append(Paint.item([0, 4, 3, 9][i]))
    const name = el(line, 'div', '', '' + i + '채널 · ' + rooms[i])
    el(
      name,
      'small',
      '',
      connected ? (requested === i ? '초대받은 채널 · ' : '') + n + ' / 6명' : '접속 확인 중',
    )
    button(
      line,
      n === 6 ? '가득 참' : '입장',
      () => join(i),
      'green enter',
      !!api && connected && !busy && n < 6,
    )
  }
  if (!api && !connecting) button(root, '다시 연결', connect, 'retry')
  el(
    root,
    'small',
    'fine',
    '입장하면 칭호와 마을 배치, 밭 상태를 공개하고 친구의 농장 도움을 받아요. 골드와 장비는 각자 보관해요.',
  )
}
function drawRoom(root) {
  const tree = current(),
    n = tree.n % 8,
    others = players(room),
    next = tree.uid !== uid
  const complete = tree.n > 0 && n === 0 && waiting() > 0
  const menus = el(root, 'div', 'party-modes')
  for (const [id, name] of Object.entries({
    fair: '축제',
    tree: '별나무',
    town: '마을 방문',
    farm: '농장 돕기',
    hunt: '협동 토벌',
  })) {
    const b = button(menus, name, () => selectMode(id), 'mode-' + id)
    b.ariaPressed = String(mode === id || (id === 'fair' && kinds.includes(mode)))
  }
  const visiting = ['town', 'farm'].includes(mode)
  if (visiting && !others.some(([, p]) => p.uid === target)) {
    target = others.find(([, p]) => p.uid !== uid)?.[1].uid || ''
    report = ''
  }
  const list = el(root, 'div', 'party-list')
  for (const [key, p] of others) {
    const mine = key === seat
    const person = button(
      list,
      '',
      () => {
        if (mine) {
          pane.close()
          return
        }
        if (!visiting && kinds.includes(p.place)) {
          selectMode(p.place)
          return
        }
        target = p.uid
        selectMode(mode === 'farm' ? 'farm' : 'town')
      },
      'member' + (mine ? ' me' : '') + (visiting && target === p.uid ? ' visiting' : ''),
    )
    person.title = mine
      ? '내 화면으로 돌아가기'
      : !visiting && kinds.includes(p.place)
        ? '같이 놀기'
        : '친구 방문'
    person.append(Paint.friend(+p.icon))
    const honor = window.Awards?.title(p.honor)
    if (honor) el(person, 'em', 'member-title', honor)
    el(person, 'span', '', titleFor(key, p) + (mine ? ' · 나' : ''))
    el(
      person,
      'small',
      p.emote ? 'speaking' : '',
      messages[p.emote] || (mode === 'hunt' ? (p.armed ? '준비 완료' : '무기 필요') : places[p.place]),
    )
  }
  if (mode === 'fair' || kinds.includes(mode)) {
    fair.draw(root, {
      mode,
      others,
      uid,
      seat,
      select: selectMode,
      events: all[room]?.festival,
      now: Date.now() + offset,
      connected,
      busy,
      submit: (...args) =>
        perform(async () => {
          await api.festival(...args)
          beep()
        }),
    })
  } else if (visiting) visit(root, others)
  else if (mode === 'hunt') battle(root, others)
  else {
    const stage = el(root, 'div', 'grove')
    const plant = el(stage, 'canvas', 'community-tree')
    Paint.tree(plant, complete ? 4 : Math.floor(n / 2))
    const info = el(root, 'div', 'tree-info')
    el(info, 'h3', '', '별나무 ' + (Math.floor(tree.n / 8) + (complete ? 0 : 1)) + '회차')
    el(info, 'span', '', (complete ? 8 : n) + ' / 8')
    const meter = el(root, 'div', 'tree-progress')
    for (let i = 0; i < 8; i++) el(meter, 'span', complete || i < n ? 'lit' : '')
    const alone = others.length < 2
    const text = complete
      ? hintText || '다 함께 별나무를 수확했어요!'
      : alone
        ? '한 명 더 들어오면 함께 키울 수 있어요.'
        : !next
          ? '다른 친구가 도울 차례예요.'
          : n
            ? '내가 도울 수 있어요!'
            : '첫 번째 주자가 되어 보세요.'
    el(root, 'p', 'caption', text).role = 'status'
    const ready = connected && !busy && !alone && next && !waiting()
    button(root, complete ? '다음 나무 준비 중' : steps[n], contribute, 'cooperate green', ready)
    el(root, 'small', 'fine', '참여하고 수확까지 함께하면 60골드와 도토리 3개!')
  }
  const reacts = el(root, 'div', 'reactions')
  Object.entries(messages).forEach(([k, v]) => button(reacts, v, () => react(k), '', connected))
  const tools = el(root, 'div', 'party-tools')
  button(tools, '초대 링크 복사', async () => {
    const href = new URL(location.pathname, location.origin)
    href.hash = 'channel=' + room
    try {
      await navigator.clipboard.writeText(href.href)
      warning = '초대 링크를 복사했어요.'
      paint()
    } catch {
      prompt('아래 주소를 복사해 친구에게 전해 주세요.', href.href)
    }
  })
  if (mode === 'fair' || kinds.includes(mode)) {
    reacts.hidden = !talking
    const toggle = button(tools, talking ? '말풍선 닫기' : '한마디', () => {
      talking = !talking
      paint()
      if (talking) pane.scrollTop = pane.scrollHeight
    })
    toggle.ariaExpanded = String(talking)
  }
  button(tools, '채널 나가기', leave, 'exit')
}
function paint() {
  const tree = current()
  const count = room ? players(room).length : 0
  const title = room ? room + '채널' : '채널'
  if (label.textContent !== title) label.textContent = title
  launch.classList.toggle('joined', !!room && connected)
  launch.ariaLabel = room ? title + ' · ' + count + '명 접속' : '채널'
  launch.title = room ? title + ' · ' + count + '명 접속 (5)' : '채널 (5)'
  if (!pane.open) {
    signature = ''
    return
  }
  const members = room
    ? players(room).map(([k, p]) => [
        k,
        p.uid,
        p.icon,
        p.place,
        p.emote,
        p.armed,
        p.honor,
        p.lots,
        p.farm,
        p.rev,
      ])
    : [1, 2, 3].map((i) => players(i).length)
  const sig = JSON.stringify([
    members,
    talking,
    fair.key(mode, all[room]?.festival, Date.now() + offset, uid),
    mode,
    target,
    report,
    result,
    !!pending,
    all[room]?.hunt?.n,
    waitHunt(),
    S.raid.weapon,
    !!api,
    room,
    seat,
    icon,
    tree.n,
    connected,
    busy,
    warning,
    hintText,
    connecting,
    waiting() > 0,
  ])
  if (sig === signature) return
  signature = sig
  const scroll = pane.scrollTop
  const focus = Array.from(pane.querySelectorAll('button')).indexOf(document.activeElement)
  pane.replaceChildren()
  const top = el(pane, 'div', 'biz-head')
  el(top, 'h2', '', room ? room + '채널 · ' + rooms[room] + '  ' + count + '/6' : '친구와 함께')
  button(top, room ? '접기' : '닫기', () => pane.close(), 'collapse')
  const root = el(pane, 'div', 'party-content')
  const message =
    warning ||
    (connecting
      ? '채널에 연결하고 있어요.'
      : !connected && api
        ? '재연결 중이에요. 잠시만 기다려 주세요.'
        : '')
  if (message) el(root, 'small', 'message', message).role = 'status'
  room ? drawRoom(root) : drawLobby(root)
  pane.querySelectorAll('button')[focus]?.focus({ preventScroll: true })
  pane.scrollTop = scroll
}
if (requested) {
  if (document.querySelector('#forest[open]'))
    document.querySelector('#forest').addEventListener('close', show, { once: true })
  else show()
}
setInterval(() => {
  if (pane.open) fair.tick(Date.now() + offset)
  if (room || pane.open) paint()
}, 250)
paint()
