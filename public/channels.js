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
  tree: ['별나무', '함께 키우기', 'herb'],
  hunt: ['협동 토벌', '많을수록 강해져요', 'pick'],
  farm: ['농장 돕기', '심기와 수확', 'carrot'],
  town: ['마을 방문', '친구네 구경', 'compass'],
}
const messages = { hello: '안녕!', thanks: '고마워!', ready: '내가 도울게!' }
const places = {
  dungeon: '수정 던전',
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
const players = (id) => liveMembers(all[id], Date.now() + offset)
let talking = false
let mode = 'fair',
  target = '',
  lastBattle = 0,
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
    ...motion,
    wear: Actors.profile().wear,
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
    report =
      avatars[data.players[work.seat].icon] + ' 친구가 ' + (work.plot + 1) + '번 밭을 도왔어요!'
    say(report)
    presence(true)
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
            travel(
              { p: 'water', s: 'gather', e: 'plant' }[state],
              25 + (i % 3) * 24,
              48 + Math.floor(i / 3) * 29,
            )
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
  const arena = el(root, 'div', 'team-arena')
  arena.style.backgroundPosition = 'center ' + [0, 50, 0, 50, 100][stage] + '%'
  el(arena, 'span', 'foe-label', stage + 1 + '단계 · ' + boss.name)
  const foe = el(arena, 'span', 'monster')
  foe.style.backgroundPosition = (stage % 3) * 50 + '% ' + Math.floor(stage / 3) * 100 + '%'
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
  target = ''
  lastBattle = 0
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
    updateHome()
    battleUpdate()
    settleDungeon()
    fair.settle(all[room]?.festival, room, seat, channelTag)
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
  return pane.open ? (['town', 'farm'].includes(mode) ? 'visit' : mode) : view ? 'town' : 'farm'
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
    if (pending) updateHome()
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
    lastN = current().n
    lastBattle = all[id]?.hunt?.n || 0
    hintText = ''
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
    hintText = ''
    pane.scrollTop = 0
    if (location.hash.startsWith('#channel='))
      history.replaceState(null, '', location.pathname + location.search)
    requested = null
  })
}
function contribute() {
  const tree = current(),
    peer = players(room).find(([, p]) => p.uid !== uid)
  if (!peer || tree.uid === uid) return
  perform(async () => {
    travel(
      ['plant', 'water', 'wave', 'plant', 'water', 'gather', 'wave', 'gather'][tree.n % 8],
      seat % 2 ? 65 : 35,
      70,
    )
    await api.play(tree.n, peer[0])
    beep()
  })
}
function waiting() {
  const t = current()
  return Math.max(0, (t.at || 0) + (t.n % 8 === 0 ? 4500 : 600) - Date.now() - offset)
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
  ]) {
    const b = button(options, '', fn, 'solo-' + key)
    window.Way.guard(b, key === 'hunt' ? 'ember' : 'crystal')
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
  button(intro, '꾸미기', Actors.dress, 'customize')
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
    '최대 6명 · 참여하면 캐릭터와 위치, 칭호, 마을 배치와 밭 상태를 공유해요.',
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
  if (group.topic === 'hunt' && list.some(([, p]) => !p.armed))
    el(
      root,
      'small',
      'fine',
      '토벌은 무기를 착용한 2명이 필요해요. 접기 → 토벌에서 장착할 수 있어요.',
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
  const tree = current(),
    n = tree.n % 8,
    others = players(room),
    next = tree.uid !== uid
  const complete = tree.n > 0 && n === 0 && waiting() > 0
  if (others.length < 2)
    el(root, 'p', 'message', '혼자 남았어요. 다른 친구와 플레이하려면 채널을 나가 새 방을 여세요.')
  const menus = el(root, 'div', 'party-modes')
  for (const [id, name] of Object.entries({
    fair: '축제',
    dungeon: '던전',
    tree: '별나무',
    town: '방문',
    farm: '농장',
    hunt: '토벌',
  })) {
    const b = button(menus, name, () => selectMode(id), 'mode-' + id)
    b.ariaPressed = String(mode === id || (id === 'fair' && kinds.includes(mode)))
  }
  const visiting = ['town', 'farm'].includes(mode)
  if (visiting && !others.some(([, p]) => p.uid === target)) {
    target = others.find(([, p]) => p.uid !== uid)?.[1].uid || ''
    report = ''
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
        ? '새 방에서 친구와 함께 키워 보세요.'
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
  const tree = current()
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
    target,
    report,
    result,
    !!pending,
    all[room]?.hunt?.n,
    waitHunt(),
    idle(),
    S.raid.weapon,
    !!api,
    room,
    seat,
    Actors.profile(),
    creating,
    topic,
    tree.n,
    connected,
    busy,
    warning,
    hintText,
    connecting,
    waiting() > 0,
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
