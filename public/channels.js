import { members as liveMembers, roster } from './party.mjs'
import { goal, teamGoal, grantDungeonReward, rewardText, receipt } from './dungeon.mjs'
import { createSquare } from './square.js'
import { createFair } from './fair.js'
import { games, kinds } from './festival.mjs'
import { encounter, teamwork, crew, smash, patience } from './team.mjs'
// 개인 저장 데이터를 공유하지 않고 방문에 필요한 배치와 밭 상태만 공개한다.
const pane = document.querySelector('#party')
const launch = document.querySelector('#to-party')
const avatars = Actors.names
const activities = {
  fair: ['숲속 축제', '미니게임 5종', 'star'],
  dungeon: ['수정 던전', '함께 ' + teamGoal + '개 채굴', 'gem'],
  hunt: ['협동 토벌', '많을수록 강해져요', 'pick'],
  boss: ['보스 원정', '턴제로 싸우는 여섯 보스', 'star'],
}
const messages = { hello: '안녕!', thanks: '고마워!', ready: '내가 도울게!' }
const places = {
  dungeon: '수정 던전',
  fair: '축제 광장',
  ...Object.fromEntries(kinds.map((k) => [k, games[k][0]])),
  visit: '농장 방문 중',
  hunt: '협동 토벌',
  boss: '보스 원정',
  town: '마을',
  farm: '농장',
}
const invitation = () => location.hash.match(/^#channel=(r[1-9][0-9]{0,3})-([a-f0-9]{16})$/)
let requested = invitation()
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
  creating = false,
  topic = 'fair',
  channelTag = '',
  mining = false
let solo, motion
const world = createSquare((x, y) => travel('walk', x, y), mine)

let warning = '',
  signature = '',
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
const players = (id) => liveMembers(all[id], Date.now() + offset)
let talking = false
let mode = 'fair',
  lastBattle = 0,
  result = '',
  syncKey = '',
  rev = '',
  ack = '',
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
    ...motion,
    wear: Actors.profile().wear,
    farm,
    honor: window.Awards?.equipped() || 0,
    level: window.Status.level(),
    lots: V.lots.join(''),
    armed: S.raid.weapon >= 0,
    rev,
    ack,
  }
}
function battleUpdate() {
  const h = all[room]?.hunt
  if (!h || h.n <= lastBattle) return
  if (h.turn === 1) {
    result = ''
  }
  if (h.hp <= 0 || h.life <= 0) {
    // 빨리 이겨 차례가 오지 않은 친구도 함께 출발했다면 보상을 받는다.
    if (h.hp <= 0 && all[room].players?.[seat]?.armed && lastBattle === h.n - 1) {
      const gold = 80 + 40 * h.stage
      S.gold += gold
      S.raid.shards++
      S.teamWins = (S.teamWins || 0) + 1
      result = '토벌 성공! ' + gold + '골드 · 보호석 1개 획득'
      const loot = Raid.dungeonLoot(S.raid)
      if (loot.length) result += ' · ' + loot.join(' · ')
      dispatchEvent(new Event('dungeon-reward'))
      say(result)
    } else
      result =
        h.hp <= 0
          ? '토벌 성공! 무기를 갖추면 다음 전투부터 보상을 받아요.'
          : '원정대가 쓰러졌어요. 강타를 막아 보세요.'
  }
  lastBattle = h.n
}
// 보스 원정 화면에 방의 소식을 전한다.
function expedition() {
  const group = room && uid && all[room]
  if (!group?.started || group.tag !== channelTag || group.players?.[seat]?.uid !== uid) return window.Lair.connect(null)
  const list = players(room)
  window.Lair.connect({
    room: room + channelTag,
    seat,
    uid,
    offset,
    live: list.map(([k]) => k),
    people: Object.fromEntries(list),
    state: group.boss || null,
    send: async (move) => {
      if (!connected) throw Error('OFFLINE')
      await api.boss(move)
    },
  })
}
function camp(root) {
  const st = window.Lair.state()
  const box = el(root, 'div', 'boss-camp')
  if (!window.Lair.bosses.length) return
  const art = el(box, 'span', 'camp-art')
  art.append(BossArt.sprite(st?.boss ?? 1))
  const name = st && window.Lair.bosses[st.boss].name
  el(box, 'h3', '', !st || st.stage === 'over' ? '보스 원정' : name)
  el(
    box,
    'p',
    'caption',
    !st
      ? '보스를 고르면 친구 화면에도 원정이 열려요.'
      : st.stage === 'gather'
        ? '원정대를 모으고 있어요. 함께 싸워 볼까요?'
        : st.stage === 'fight'
          ? st.round + '턴째 싸우고 있어요.'
          : st.end === 'win'
            ? name + '에게 이겼어요!'
            : name + '에게 졌어요. 다시 도전해 봐요!',
  )
  button(
    box,
    !st || st.stage === 'over' ? '보스 고르기' : st.stage === 'gather' ? '원정대 보기' : '전투로 돌아가기',
    () => {
      pane.close()
      window.Lair.show()
    },
    'green cooperate',
    connected,
  )
  el(box, 'small', 'fine', '한 명이 행동을 고르면 기다렸다가 한꺼번에 움직여요. 혼자서는 이길 수 없어요.')
}
addEventListener('raid-party', () => {
  if (room || solo) return
  topic = 'boss'
  creating = true
  paint()
})
function selectMode(next) {
  talking = false
  mode = next
  pane.scrollTop = 0
  warning = ''
  paint()
  presence()
}
function titleFor(k, p) {
  return avatars[p.icon] + ' ' + (+k + 1)
}
// 토벌 무대는 화면을 새로 그려도 그대로 이어 써서 때리고 막는 장면이 끊기지 않는다.
const ring = { node: null, key: '', turn: 0, crew: {}, prev: null }
function theater(stage, boss, list) {
  const key = JSON.stringify([room, stage, list.map(([k, p]) => [k, p.icon, p.wear])])
  if (ring.key === key && ring.node) return ring.node
  const arena = document.createElement('div')
  arena.className = 'team-arena'
  arena.style.backgroundPosition = 'center ' + [0, 50, 0, 50, 100][stage] + '%'
  el(arena, 'span', 'foe-label', stage + 1 + '단계 · ' + boss.name)
  const foe = el(arena, 'span', 'monster')
  foe.style.backgroundPosition = (stage % 3) * 50 + '% ' + Math.floor(stage / 3) * 100 + '%'
  const crew = el(arena, 'div', 'team-crew')
  const nodes = {}
  for (const [k, p] of list) {
    nodes[p.uid] = el(crew, 'span')
    const actor = Actors.sprite(p)
    actor.dataset.dir = 'right'
    nodes[p.uid].append(actor)
  }
  Object.assign(ring, { node: arena, key, crew: nodes, foe, stage })
  return arena
}
function exchange(h) {
  if (!h || ring.turn === h.n) return
  const last = ring.prev?.n === h.n - 1 ? ring.prev : null
  ring.turn = h.n
  ring.prev = h
  // 뒤늦게 연 화면에서는 지난 차례의 장면을 틀지 않는다.
  if ((!last && h.turn > 1) || Date.now() + offset - h.at > 4000 || !pane.open || mode !== 'hunt') return
  const arena = ring.node,
    hero = ring.crew[h.uid]
  if (!hero) return
  const full = encounter(last, crew(all[room].started))
  let foe = ring.foe
  const kill = h.hp <= 0
  if (kill && ring.stage !== h.stage) {
    // 다음 보스가 이미 서 있으면 쓰러지는 보스를 앞에 잠깐 다시 세운다.
    const ghost = foe.cloneNode()
    ghost.style.backgroundPosition = (h.stage % 3) * 50 + '% ' + Math.floor(h.stage / 3) * 100 + '%'
    foe.animate([{ opacity: 0 }, { opacity: 0, offset: 0.9 }, { opacity: 1 }], 1900)
    arena.append(ghost)
    foe = ghost
    setTimeout(() => ghost.remove(), 1900)
  }
  Skirmish.trade({
    host: arena,
    hero,
    foe,
    weapon: h.uid === uid ? S.raid.weapon : 0,
    guard: h.move === 'guard',
    dealt: full.hp - h.hp,
    taken: full.life - h.life,
    kill,
    power: full.combo || kill ? 1.7 : 1,
    all: h.turn % 3 === 0 ? Object.values(ring.crew) : [hero],
  })
}
function battle(root, list) {
  const h = all[room]?.hunt
  const team = teamwork(crew(all[room]?.started))
  const { stage, hp, life, damage, counter, combo, turn, n, finished } = encounter(h, team.size)
  const friend = list.find(([, p]) => p.uid !== uid && p.armed)
  const myWeapon = S.raid.weapon
  const active =
    connected &&
    !busy &&
    !!friend &&
    !!all[room]?.players?.[seat]?.armed &&
    (h?.uid !== uid || idle()) &&
    myWeapon >= 0
  const boss = Raid.bosses[stage]
  root.append(theater(stage, boss, list))
  // 화면에 붙은 뒤에 자리를 재야 하므로 다음 그리기에서 시작한다.
  requestAnimationFrame(() => exchange(h))
  for (const [name, val, max] of [
    ['보스', hp, 10 + stage * 4],
    ['우리 팀', life, Math.max(life, team.life)],
  ]) {
    const meter = el(root, 'div', 'team-meter')
    el(meter, 'span', '', name)
    const bar = el(meter, 'div')
    el(bar, 'i').style.width = (100 * Math.max(0, val)) / max + '%'
    el(meter, 'span', '', Math.max(0, val) + ' / ' + max)
  }
  bonus(root, team.size)
  const warn = turn % 3 === 0
  const prompt =
    myWeapon < 0
      ? '무기를 착용하면 참가할 수 있어요.'
      : !friend
        ? '무기를 착용한 친구 한 명이 더 필요해요.'
        : h?.uid === uid
          ? idle()
            ? '친구가 잠시 쉬고 있어요. 내가 이어서 싸울 수 있어요!'
            : '친구 차례예요.'
          : '내 차례예요!'
  el(
    root,
    'p',
    'caption' + (warn ? ' danger' : ''),
    (finished && result ? result + ' · ' : '') + prompt,
  )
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
        (warn ? boss.skill + ' 예고! 피해 ' + smash : '반격 피해 1') +
        ' · ' +
        Raid.gear[myWeapon].name +
        ' 착용',
    )
    const actions = el(root, 'div', 'battle-actions')
    const action = (move) =>
      perform(async () => {
        travel(move === 'guard' ? 'wave' : 'attack')
        await api.hunt(n, friend[0], move)
        beep()
      })
    button(
      actions,
      (combo ? '연계 공격' : '공격') + ' −' + damage,
      () => action('attack'),
      'green strike',
      active && !waitHunt(),
    )
    button(
      actions,
      '방어 반격 −' + counter,
      () => action('guard'),
      'guard',
      active && !combo && !waitHunt(),
    )
  }
  el(
    root,
    'small',
    'fine',
    '번갈아 싸워요. 방어하면 피해를 막고 다음 공격이 강해져요. 이기면 함께 싸운 모두가 보상을 받아요. 승리 보상은 보호석 1개와 ' +
      (80 + stage * 40) +
      '골드예요. ' +
      Raid.lootGuide,
  )
}
// 친구가 오래 자리를 비우면 기다리지 않고 이어서 싸운다. 서버 시각과의 오차를 조금 둔다.
function idle() {
  const h = all[room]?.hunt
  return !!h && h.uid === uid && Date.now() + offset - h.at > patience + 400
}
function bonus(root, size) {
  const { life, power } = teamwork(size)
  const box = el(root, 'div', 'crew-bonus')
  el(box, 'strong', '', Math.max(2, size) + '명 협동')
  el(box, 'span', '', '팀 체력 ' + life)
  el(box, 'span', '', '공격 +' + power)
}
function waitHunt() {
  const h = all[room]?.hunt
  return h && Date.now() + offset - h.at < (h.hp <= 0 || h.life <= 0 ? 2400 : 650)
}

// 직접 나간 방은 진행 중에 다시 들어갈 수 없다.
const departed = new Set()
function reset() {
  solo = undefined
  mining = false
  channelTag = ''
  world.sync([], uid, '', null, false)

  mode = 'fair'
  lastBattle = 0
  result = ''
  syncKey = ''
  ack = ''
  outgoing = ''

  room = seat = undefined
  window.Lair.connect(null)
  Object.assign(ring, { node: null, key: '', turn: 0, prev: null })
  lastPlace = ''
  emote = ''
  clearTimeout(timer)
}
function receive(data, id, skew) {
  all = data
  uid = id
  offset = skew
  // 연결이 끊긴 사이 방을 되살리면 자리 번호가 바뀔 수 있다.
  if (room && uid && all[room]?.tag === channelTag && all[room].players?.[seat]?.uid !== uid) {
    const moved = players(room).find(([, p]) => p.uid === uid)
    if (moved) seat = moved[0]
  }
  if (
    room &&
    (!uid ||
      (!busy &&
        connected &&
        (all[room]?.tag !== channelTag || all[room]?.players?.[seat]?.uid !== uid)))
  ) {
    reset()
    warning = '자리가 비었어요. 다시 입장하세요.'
  }
  if (room && all[room]?.players?.[seat]?.uid === uid) {
    if (!mining) motion.gems = all[room].players[seat].gems
    battleUpdate()
    settleDungeon()
    fair.settle(all[room]?.festival, room, seat, channelTag)
  }
  expedition()
  paint()
}
function online(ok, msg) {
  connected = ok
  if (msg) warning = msg
  else if (ok && warning === '접속 상태를 다시 확인하고 있어요.') warning = ''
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
  return pane.open ? mode : window.Visit.active() ? 'visit' : view ? 'town' : 'farm'
}
function presence(force = false) {
  if (!room || !api || !connected || busy) return
  const home = snapshot(),
    out = JSON.stringify([home, Actors.profile().icon])
  if (!force && lastPlace === place() && outgoing === out) return
  outgoing = out
  lastPlace = place()
  api.presence(lastPlace, emote, home, Actors.profile().icon).catch(() => {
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
  if (room && !all[room]?.cleared && totalGems() >= need()) settleDungeon()
}, 3000)
setInterval(() => {
  if (room) {
    presence()
    // 친구가 자리를 비운 시간은 새 소식 없이 흐르므로 토벌 화면을 직접 새로 그린다.
    if (mode === 'hunt' && pane.open) paint()
  }
}, 600)
addEventListener('outfit', () => {
  paint()
  presence()
})
addEventListener('actor-work', (e) => {
  if (room && !pane.open) travel(e.detail)
})
document.addEventListener('keydown', (e) => {
  if ((!solo && (!room || !connected)) || !pane.open || busy || !world.area.isConnected) return
  Actors.controls(e, (dx, dy) => {
    const x = Math.max(8, Math.min(92, motion.x + dx * 9))
    const y = Math.max(32, Math.min(90, motion.y + dy * 12))
    if (x !== motion.x || y !== motion.y) travel('walk', x, y)
  })
})
function travel(action, x = motion.x, y = motion.y) {
  if (!solo && (!room || !connected)) return
  Object.assign(motion, { x, y, action, step: (motion.step + 1) % 1000000 })
  syncWorld()
  presence()
}
let finishing
function award(group, key, id) {
  if (grantDungeonReward(S, key, group, id, Raid.dungeonLoot)) {
    dispatchEvent(new Event('dungeon-reward'))
    const loot = receipt(S, key, group.tag)
    say('수정 던전 성공! ' + rewardText + (loot.length ? ' · ' + loot.join(' · ') : ''))
  }
}
function settleDungeon() {
  const group = all[room]
  if (!room || !group || group.tag !== channelTag || group.players?.[seat]?.uid !== uid) return
  if (group.cleared) {
    if (warning === '던전 완료 기록을 다시 확인하고 있어요.') warning = ''
    award(group, room, uid)
    return
  }
  // 다른 참가자의 최종 채굴이 늦게 도착하거나 마지막 채굴자가 끊겨도 완료를 확인한다.
  if (
    !api?.finish ||
    !connected ||
    !group.players[seat].gems ||
    totalGems() < need() ||
    finishing === group.tag
  )
    return
  finishing = group.tag
  api
    .finish()
    .catch(() => {
      if (channelTag === group.tag && !all[room]?.cleared) {
        warning = '던전 완료 기록을 다시 확인하고 있어요.'
        paint()
      }
    })
    .finally(() => {
      if (finishing === group.tag) finishing = undefined
    })
}
const need = () => (solo ? goal : teamGoal)
function totalGems() {
  if (solo) return motion.gems
  if (all[room]?.cleared) return need()
  return players(room).reduce((sum, [, p]) => sum + p.gems, 0)
}
function canMine() {
  if (busy || mining || totalGems() >= need()) return false
  return !!solo || (connected && !!all[room]?.started && motion.gems < 5)
}
async function mine(x, y) {
  if ((!solo && !room) || mode !== 'dungeon' || !canMine()) return
  // 같은 광맥에서도 자리 순서에 따라 양옆으로 나눠 선다.
  const side = (Number(seat) % 2 === 0 ? 1 : -1) * (x === 80 ? -1 : 1)
  x += side * 10
  y = Math.min(90, y + 6 + Math.floor(+seat / 2) * 6)
  const turn = motion
  mining = true
  warning = ''
  turn.gems++
  Object.assign(turn, { x, y, action: 'mine', step: (turn.step + 1) % 1000000 })
  syncWorld()
  try {
    if (solo) {
      if (turn.gems === goal) {
        solo.cleared = { tag: solo.tag, 0: 'self' }
        award(solo, 'solo', 'self')
        paint()
      }
    } else await api.presence('dungeon', emote, snapshot(), Actors.profile().icon)
    if (room && motion === turn) settleDungeon()
    beep()
  } catch {
    turn.gems = all[room]?.players?.[seat]?.gems || 0
    warning = '채굴 기록을 다시 확인해 주세요.'
    paint()
  }
  setTimeout(() => {
    if (turn === motion) {
      mining = false
      paint()
    }
  }, 1050)
}
function syncWorld() {
  if (solo)
    world.sync([['0', { ...Actors.profile(), uid: 'self' }]], 'self', mode, motion, canMine())
  else world.sync(players(room), uid, mode, motion, canMine())
  const card = pane.querySelector('.mine-card')
  if (mode !== 'dungeon' || !card) return
  const n = Math.min(totalGems(), need())
  const cleared = !!(solo || all[room])?.cleared
  const paid = receipt(S, solo ? 'solo' : room, channelTag)
  card.querySelector('h3').textContent = '수정 던전 · ' + n + ' / ' + need()
  card.querySelector('progress').value = n
  const message = cleared
    ? paid
      ? '탐험 성공! 내 보상을 받았어요.'
      : '탐험 완료 · 이번에는 채굴에 참여하지 않았어요.'
    : n === need()
      ? '참여자와 보상을 확인하고 있어요.'
      : solo
        ? '광맥을 눌러 수정 10개를 모으세요.'
        : motion.gems === 5
          ? '내 몫을 다 캤어요. 친구가 모을 차례예요.'
          : '한 명당 최대 5개 · 1개 이상 캐고 완료까지 함께해요.'
  const caption = card.querySelector('p')
  if (caption.textContent !== message) caption.textContent = message
  const reward = card.querySelector('.mine-reward')
  reward.hidden = cleared && !paid
  reward.querySelector('span').textContent = (paid ? '획득  ' : '1인당  ') + rewardText
  const extra = card.querySelector('.mine-extra')
  const label = paid?.length ? '추가 획득 · ' + paid.join(' / ') : ''
  if (extra.textContent !== label) extra.textContent = label
  extra.hidden = !label
  card.classList.toggle('won', cleared)
}
function react(code) {
  travel('wave')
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
function join(id, create, tag) {
  perform(async () => {
    const start = create || all[id]?.topic
    if (!start || (!create && tag !== all[id]?.tag)) throw Error('STALE')
    motion = { x: 24, y: 74, step: 0, action: 'idle', gems: 0 }
    let selected
    for (let attempt = 0; ; attempt++) {
      try {
        selected = await api.join(id, Actors.profile().icon, snapshot(), create, tag)
        break
      } catch (e) {
        if (!create || e.message !== 'STALE' || attempt >= 4) throw e
        id = 'r' + (+id.slice(1) + 1)
      }
    }
    room = id
    seat = selected
    channelTag = tag
    mode = start
    creating = false
    motion.x = [24, 76, 41, 59, 13, 87][+seat]
    motion.y = [75, 75, 54, 82, 49, 49][+seat]
    motion.step++
    motion.gems = all[id]?.players?.[seat]?.gems || 0
    settleDungeon()
    fair.join(all[id]?.festival)
    lastBattle = all[id]?.hunt?.n || 0
    expedition()
    save()
    pane.scrollTop = 0
  })
}
function leave() {
  perform(async () => {
    departed.add(channelTag)
    await api.leave()
    reset()
    // 직접 나간 경우에는 자리를 잃었다는 안내를 지운다.
    warning = ''
    pane.scrollTop = 0
    if (location.hash.startsWith('#channel='))
      history.replaceState(null, '', location.pathname + location.search)
    requested = null
  })
}
function activeRooms() {
  return Object.keys(all)
    .filter(
      (id) => /^r[1-9][0-9]{0,3}$/.test(id) && players(id).length && activities[all[id]?.topic],
    )
    .sort((a, b) => +a.slice(1) - b.slice(1))
}
function newTag() {
  return Array.from(crypto.getRandomValues(new Uint8Array(8)), (v) =>
    v.toString(16).padStart(2, '0'),
  ).join('')
}
function createRoom() {
  let i = 1
  while (players('r' + i).length) i++
  join('r' + i, topic, newTag())
}
function startSolo() {
  reset()
  warning = ''
  mode = 'dungeon'
  channelTag = newTag()
  solo = { tag: channelTag }
  seat = '0'
  motion = { x: 30, y: 78, step: 0, action: 'idle', gems: 0 }
  pane.scrollTop = 0
  paint()
}
function activityIcon(key) {
  if (key === 'boss') {
    const beast = BossArt.sprite(1)
    beast.classList.add('activity-icon')
    return beast
  }
  if (key !== 'dungeon' && key !== 'hunt') return Art.icon(activities[key][2])
  const img = new Image()
  img.alt = ''
  img.className = 'activity-icon'
  img.src = key === 'hunt' ? 'art/sun-blade.svg' : 'art/vein.svg'
  return img
}
function soloChoices(root) {
  const options = el(root, 'div', 'solo-choices')
  for (const [key, title, note, fn] of [
    ['dungeon', '수정 던전', '수정 10개 채굴', startSolo],
    [
      'hunt',
      '보스 토벌',
      '5단계 도전',
      () => {
        pane.close()
        document.querySelector('.raid-launch').click()
      },
    ],
    [
      'boss',
      '보스 원정',
      '턴제 전투 연습',
      () => {
        pane.close()
        window.Lair.show()
      },
    ],
  ]) {
    const b = button(options, '', fn, 'solo-' + key)
    window.Way.guard(b, key === 'dungeon' ? 'crystal' : 'ember')
    b.append(activityIcon(key))
    const label = el(b, 'span', '', title)
    el(label, 'small', '', note)
  }
}
function soloRoom(root) {
  root.append(world.area)
  mineCard(root)
  const tools = el(root, 'div', 'party-tools')
  button(
    tools,
    '방 목록',
    () => {
      reset()
      paint()
    },
    'exit',
  )
  if (solo.cleared) button(tools, '다시 도전', startSolo, 'green replay')
}
function drawLobby(root) {
  const profile = Actors.profile()
  const intro = el(root, 'div', 'room-intro')
  intro.append(Actors.sprite())
  const name = el(intro, 'div', '', avatars[profile.icon])
  el(name, 'small', '', '내 캐릭터')
  button(intro, '캐릭터 바꾸기', Actors.dress, 'customize')
  if (creating) {
    const heading = el(root, 'div', 'room-heading')
    el(heading, 'h3', '', '어디로 떠날까요?')
    button(
      heading,
      '목록',
      () => {
        creating = false
        paint()
      },
      'back-list',
    )
    const grid = el(root, 'div', 'activities')
    for (const [id, [label, info]] of Object.entries(activities)) {
      const b = button(
        grid,
        '',
        () => {
          topic = id
          paint()
        },
        'activity-' + id,
      )
      b.ariaPressed = String(topic === id)
      b.append(activityIcon(id))
      const block = el(b, 'span', '', label)
      el(block, 'small', '', info)
    }
    button(
      root,
      activities[topic][0] + ' 방 만들기',
      createRoom,
      'green create-room',
      !!api && connected && !busy,
    )
  } else {
    const fly = button(
      root,
      '',
      () => {
        pane.close()
        window.Visit.show()
      },
      'fly-out green',
    )
    fly.append(Paint.prop(3))
    const words = el(fly, 'span', '', '친구 농장 놀러 가기')
    el(words, 'small', '', '나무에 물을 주고 선물을 두고 와요')
    el(root, 'h3', 'solo-heading', '혼자 도전')
    soloChoices(root)
    const ids = activeRooms()
    const heading = el(root, 'div', 'room-heading')
    el(heading, 'h3', '', '멀티플레이 · 방 ' + ids.length + '개')
    button(
      heading,
      '＋ 방 만들기',
      () => {
        creating = true
        paint()
      },
      'green new-room',
      !!api && connected && !busy,
    )
    if (!ids.length && connected) {
      const empty = el(root, 'div', 'no-room', '아직 열린 방이 없어요')
      empty.prepend(Art.icon('compass'))
      el(empty, 'small', '', '먼저 활동을 골라 친구를 맞아 보세요.')
    }
    if (requested && connected && all[requested[1]]?.tag !== requested[2])
      el(root, 'p', 'caption', '초대받은 방은 이미 닫혔어요.')
    for (const id of ids) {
      const { topic, tag, started } = all[id]
      const n = players(id).length
      // 새로고침이나 끊김으로 빠진 참가자는 진행 중인 방의 자기 자리로 돌아온다.
      const back =
        !!started && !departed.has(tag) && Object.entries(started).some(([k, v]) => k < 6 && v === uid)
      const invited = requested?.[1] === id && requested[2] === tag
      const line = button(
        root,
        '',
        () => join(id, null, tag),
        'room-row enter' + (invited ? ' invited' : ''),
        !!api && connected && !busy && (started ? back : n < 6),
      )
      line.append(activityIcon(topic))
      const name = el(line, 'div', '', activities[topic][0])
      el(
        name,
        'small',
        '',
        (invited ? '초대 · ' : '') + '채널 ' + id.slice(1) + ' · ' + n + ' / 6명',
      )
      el(line, 'span', 'enter-label', back ? '돌아가기 ›' : started ? '진행 중' : n === 6 ? '가득 참' : '입장 ›')
    }
  }
  if (!api && !connecting) button(root, '다시 연결', connect, 'retry')
  el(
    root,
    'small',
    'fine',
    '최대 6명 · 참여하면 캐릭터와 위치, 칭호를 공유해요.',
  )
}
function mineCard(root) {
  const card = el(root, 'div', 'mine-card')
  el(card, 'h3')
  el(card, 'progress').max = need()
  const reward = el(card, 'div', 'mine-reward')
  reward.append(Art.icon('gem'))
  el(reward, 'span')
  el(card, 'div', 'mine-extra').role = 'status'
  el(card, 'p', 'caption').role = 'status'
  const info = el(card, 'details', 'drop-guide')
  el(info, 'summary', '', '추가 보상 확률 · 제작소 안내')
  el(
    info,
    'p',
    '',
    '무기와 방어구는 각각 ' +
      Raid.equipmentChance +
      '%예요. 보유하지 않은 일반 장비 중 하나를 받고, 해당 종류를 모두 보유하면 보호석 1개를 받아요.',
  )
  el(
    info,
    'p',
    '',
    Object.values(Raid.materials)
      .map((m) => m.name + ' ' + m.chance + '%')
      .join(' · ') + '예요. 네 가지 보상은 개인별로 각각 추첨해요.',
  )
  el(
    info,
    'p',
    '',
    '토벌 → 제작소에서 소재와 달수정으로 전용 장비를 만들 수 있어요. 보스 토벌에 성공해도 같은 확률로 추가 보상을 받아요.',
  )
}
function drawWaiting(root) {
  const group = all[room]
  const list = players(room)
  const host = list[0]?.[0] === seat
  const ready = !!group.players?.[seat]?.ready
  const guests = list.slice(1)
  const count = guests.filter(([, p]) => p.ready).length
  const canStart = !!roster(group, Date.now() + offset)
  const head = el(root, 'div', 'assembly ' + group.topic)
  head.append(activityIcon(group.topic))
  const text = el(head, 'div')
  el(text, 'strong', '', '원정대 대기실')
  el(text, 'small', '', activities[group.topic][1] + ' · 2~6명')
  el(head, 'span', '', guests.length ? '준비 ' + count + ' / ' + guests.length : '모집 중')
  const grid = el(root, 'div', 'seat-grid')
  for (let i = 0; i < 6; i++) {
    const pair = list[i]
    if (!pair) {
      const open = el(grid, 'div', 'party-seat vacant')
      el(open, 'span', '', '＋')
      el(open, 'small', '', '빈자리')
      continue
    }
    const [k, p] = pair
    const me = k === seat
    const card = el(
      grid,
      'div',
      'party-seat' + (me ? ' mine' : '') + (i === 0 ? ' leader' : p.ready ? ' confirmed' : ''),
    )
    card.append(Actors.sprite(p))
    el(card, 'span', '', titleFor(k, p) + (me ? ' · 나' : ''))
    el(card, 'small', '', i === 0 ? '★ 방장' : p.ready ? '✓ 준비 완료' : '준비 중')
  }
  const prompt = el(
    root,
    'p',
    'team-hint',
    !guests.length
      ? '초대 링크를 보내 친구를 불러 보세요.'
      : host
        ? canStart
          ? '모두 준비됐어요. 출발해 볼까요?'
          : '친구들이 모두 준비하면 시작할 수 있어요.'
        : ready
          ? '준비 완료! 방장이 시작하면 함께 입장해요.'
          : '준비를 누르면 방장에게 알려드려요.',
  )
  prompt.role = 'status'
  if (group.topic === 'hunt') {
    bonus(root, list.length)
    el(root, 'small', 'fine', '친구가 한 명 늘 때마다 팀 체력이 5씩 올라요. 네 명부터는 공격도 더 강해져요.')
  } else if (group.topic === 'dungeon')
    el(root, 'small', 'fine', '혼자서는 ' + goal + '개, 함께라면 ' + teamGoal + '개만 모으면 성공해요.')
  if (group.topic === 'boss')
    el(root, 'small', 'fine', '서로 다른 속성의 무기를 들면 보스의 여러 부위를 노리기 좋아요.')
  if (['hunt', 'boss'].includes(group.topic) && list.some(([, p]) => !p.armed))
    el(
      root,
      'small',
      'fine',
      '무기를 착용한 2명이 필요해요. 접기 → 토벌에서 장착할 수 있어요.',
    )
  if (host)
    button(
      root,
      '시작',
      () => perform(() => api.start()),
      'green start-room',
      canStart && !busy && connected,
    )
  else {
    const b = button(
      root,
      ready ? '준비 취소' : '준비',
      () => perform(() => api.ready(!ready)),
      'ready-up' + (ready ? '' : ' green'),
      !busy && connected,
    )
    b.ariaPressed = String(ready)
  }
  partyTools(root)
}
function drawRoom(root) {
  const others = players(room)
  if (others.length < 2)
    el(root, 'p', 'message', '혼자 남았어요. 다른 친구와 플레이하려면 채널을 나가 새 방을 여세요.')
  const menus = el(root, 'div', 'party-modes')
  for (const [id, name] of Object.entries({
    fair: '축제',
    dungeon: '던전',
    hunt: '토벌',
    boss: '원정',
  })) {
    const b = button(menus, name, () => selectMode(id), 'mode-' + id)
    b.ariaPressed = String(mode === id || (id === 'fair' && kinds.includes(mode)))
  }
  root.append(world.area)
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
        if (kinds.includes(p.place)) {
          selectMode(p.place)
          return
        }
        pane.close()
        window.Visit.go(p.uid)
      },
      'member' + (mine ? ' me' : ''),
    )
    person.title = mine
      ? '내 화면으로 돌아가기'
      : kinds.includes(p.place)
        ? '같이 놀기'
        : '농장에 놀러 가기'
    person.append(Actors.sprite(p))
    const honor = window.Awards?.title(p.honor)
    if (honor) el(person, 'em', 'member-title', honor)
    el(person, 'span', '', titleFor(key, p) + (mine ? ' · 나' : ''))
    el(
      person,
      'small',
      p.emote ? 'speaking' : '',
      messages[p.emote] ||
        (mode === 'hunt' ? (p.armed ? '준비 완료' : '무기 필요') : places[p.place]),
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
          travel(mode === 'derby' ? 'fish' : mode === 'kitchen' ? 'gather' : 'wave')
          await api.festival(...args)
          beep()
        }),
    })
  } else if (mode === 'dungeon') {
    mineCard(root)
  } else if (mode === 'boss') camp(root)
  else battle(root, others)
  const reacts = el(root, 'div', 'reactions')
  Object.entries(messages).forEach(([k, v]) => button(reacts, v, () => react(k), '', connected))
  partyTools(root, reacts)
}
function partyTools(root, reacts) {
  const tools = el(root, 'div', 'party-tools')
  if (!reacts)
    button(tools, '초대 링크 복사', async () => {
      const href = new URL(location.pathname + location.search, location.origin)
      href.hash = 'channel=' + room + '-' + channelTag
      try {
        await navigator.clipboard.writeText(href.href)
        warning = '초대 링크를 복사했어요.'
        paint()
      } catch {
        prompt('아래 주소를 복사해 친구에게 전해 주세요.', href.href)
      }
    })
  if (reacts && (mode === 'fair' || kinds.includes(mode))) {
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
  const count = room ? players(room).length : 0
  const title = solo ? '혼자 도전' : room ? '채널 ' + room.slice(1) : '채널'
  if (label.textContent !== title) label.textContent = title
  launch.classList.toggle('joined', !!room && connected)
  launch.ariaLabel = solo ? '수정 던전 계속하기' : room ? title + ' · ' + count + '명 접속' : '채널'
  launch.title = solo
    ? '수정 던전 계속하기 (5)'
    : room
      ? title + ' · ' + count + '명 접속 (5)'
      : '채널 (5)'
  if (!pane.open) {
    signature = ''
    return
  }
  const members = room
    ? players(room).map(([k, p]) => [
        k,
        p.uid,
        p.icon,
        p.wear,
        p.place,
        p.emote,
        p.ready,
        p.armed,
        p.honor,
        p.lots,
        p.farm,
        p.rev,
      ])
    : activeRooms().map((i) => [i, all[i].tag, all[i].topic, !!all[i].started, players(i).length])
  const sig = JSON.stringify([
    members,
    solo?.tag,
    !!solo?.cleared,
    !!all[room]?.started,
    talking,
    fair.key(mode, all[room]?.festival, Date.now() + offset, uid),
    mode,
    result,
    all[room]?.hunt?.n,
    all[room]?.boss?.n,
    window.Lair.bosses.length,
    waitHunt(),
    idle(),
    S.raid.weapon,
    !!api,
    room,
    seat,
    Actors.profile(),
    creating,
    topic,
    connected,
    busy,
    warning,
    connecting,
  ])
  if (sig === signature) {
    if (solo || all[room]?.started) syncWorld()
    return
  }
  signature = sig
  const scroll = pane.scrollTop
  const focus = Array.from(pane.querySelectorAll('button')).indexOf(document.activeElement)
  pane.replaceChildren()
  const top = el(pane, 'div', 'biz-head')
  el(
    top,
    'h2',
    '',
    solo
      ? '수정 던전 · 혼자 도전'
      : room
        ? '채널 ' +
          room.slice(1) +
          ' · ' +
          (activities[all[room]?.topic]?.[0] || '연결 중') +
          '  ' +
          count +
          '/6'
        : '모험 광장',
  )
  button(top, room || solo ? '접기' : '닫기', () => pane.close(), 'collapse')
  const root = el(pane, 'div', 'party-content')
  const message =
    warning ||
    (connecting
      ? '채널에 연결하고 있어요.'
      : !connected && api
        ? '재연결 중이에요. 잠시만 기다려 주세요.'
        : '')
  if (!solo && message) el(root, 'small', 'message', message).role = 'status'
  if (solo) soloRoom(root)
  else if (!room) drawLobby(root)
  else if (!all[room]?.started && all[room]) drawWaiting(root)
  else if (all[room]?.started) drawRoom(root)
  if (solo || all[room]?.started) syncWorld()
  pane.querySelectorAll('button')[focus]?.focus({ preventScroll: true })
  pane.scrollTop = scroll
}
addEventListener('hashchange', () => {
  requested = invitation()
  if (!requested) return
  signature = ''
  show()
  paint()
})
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
