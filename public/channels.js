import { members as liveMembers, roster } from './party.mjs'
import { goal, teamGoal, grantDungeonReward, rewardText, receipt } from './dungeon.mjs'
import { createSquare } from './square.js'
import { createFair } from './fair.js'
import { games, kinds } from './festival.mjs'
// 개인 저장 데이터를 공유하지 않고 방문에 필요한 배치와 밭 상태만 공개한다.
const pane = document.querySelector('#party')
const launch = document.querySelector('#to-party')
// 대화창이 같은 창 안에 얹히므로, 방 화면은 이 안에서만 다시 그린다.
const screen = document.createElement('div')
pane.append(screen)
const avatars = Actors.names
const activities = {
  fair: ['숲속 축제', '미니게임 5종', 'star'],
  dungeon: ['수정 던전', '함께 ' + teamGoal + '개 채굴', 'gem'],
  hunt: ['협동 토벌', '턴제로 싸우는 다섯 수호자', 'pick'],
  boss: ['보스 원정', '턴제로 싸우는 여섯 보스', 'star'],
}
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
  lastPlace = ''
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
let mode = 'fair',
  syncKey = '',
  rev = '',
  ack = '',
  outgoing = ''
// 채널 안에서 마을에 있는 친구들만 표시한다. 광장 좌표는 별도로 유지한다.
const townGuests = new Map()
function townPosition() {
  const [x,y] = Actors.place()
  return Math.round(Math.max(9,Math.min(91,x))) * 100 + Math.round(Math.max(25,Math.min(74,y)))
}
const battlePanel=document.getElementById('lair')
let townStamp=''
function showTownGuests() {
  const village = document.querySelector('#my-actor').parentElement
  const group = room && connected && all[room]?.tag === channelTag ? players(room) : []
  const guests = group.filter(([,p]) => p.uid !== uid && p.place === 'town')
  if(!guests.length && !townGuests.size)return
  const own=Actors.place()
  const stamp=JSON.stringify([innerWidth,own,guests.map(([k,p])=>[k,p.uid,p.townPos,Actors.lookKey(p),titleFor(k,p)])])
  if(stamp===townStamp)return
  townStamp=stamp
  for (const [id,entry] of townGuests) {
    if (guests.some(([,p])=>p.uid===id)) continue
    entry.node.remove()
    townGuests.delete(id)
  }
  const taken = [own]
  const gap = Math.min(20,Math.max(8,86/innerWidth*100))
  for (const [seatId,p] of guests) {
    let entry = townGuests.get(p.uid)
    const look = Actors.lookKey(p)
    if (!entry) {
      const node = document.createElement('div')
      node.className = 'town-guest'
      const actor = Actors.sprite(p)
      const label = document.createElement('span')
      node.append(actor,label)
      village.append(node)
      entry = {node,actor,label,look}
      townGuests.set(p.uid,entry)
    }
    const {node,actor,label} = entry
    if (look !== entry.look) {
      Actors.redress(actor,p)
      entry.look = look
    }
    if(entry.honor!==p.honor){
      entry.honor=p.honor
      node.querySelector(':scope > .name-tag')?.remove()
      if(HonorArt.read(p.honor)){
        Actors.tag(node,p)
        node.append(label)
      }
    }
    const name=titleFor(seatId,p)
    if(label.textContent!==name)label.textContent=name
    const pos = p.townPos ?? 4351
    const tx = Math.max(9,Math.min(91,Math.floor(pos/100)))
    const ty = Math.max(25,Math.min(74,pos%100))
    // 같은 곳에서 등장해도 다른 친구의 장비를 가리지 않도록 빈자리를 찾는다.
    let x=tx,y=ty
    for(const [i,j] of [[0,0],[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1],[2,0],[-2,0]]) {
      const left=tx+i*gap,top=ty+j*14
      if(left<8 || left>92 || top<23 || top>78) continue
      if(taken.some(([a,b])=>Math.abs(left-a)<gap*.85 && Math.abs(top-b)<12)) continue
      x=left
      y=top
      break
    }
    taken.push([x,y])
    if (entry.x!==undefined && (x!==entry.x || y!==entry.y))
      Actors.walk(actor,(x-entry.x)*innerWidth,(y-entry.y)*innerHeight,510)
    if(x!==entry.x)node.style.left=x+'%'
    if(y!==entry.y)node.style.top=y+'%'
    entry.x=x
    entry.y=y
  }
}
// 작은 장신구는 광장의 확대 보기에서도 같은 착용 정보를 사용한다.
let wardrobeOpen = false, inspecting = '', facing = 'down'
function wardrobe(root,others) {
  if (!others.length) return
  const box = el(root,'details','party-closet')
  box.open = wardrobeOpen
  box.ontoggle = () => { if (box.isConnected) wardrobeOpen = box.open }
  el(box,'summary','','장비 보기')
  const nav = el(box,'div','closet-tabs')
  const display = el(box,'div','closet-view')
  const tabs = []
  function show(key,p) {
    inspecting = p.uid
    for (const [tab,id] of tabs) tab.ariaPressed = String(id === inspecting)
    display.replaceChildren()
    const code = p.uid === uid ? Actors.gearCode() : p.kit
    const levels = GearLight.read(p.uid === uid ? GearLight.snapshot(S.raid) : p.glints)
    const model = p.uid === uid ? Actors.sprite() : Actors.sprite(p)
    const turn = button(display,'',()=>{
      facing = facing === 'down' ? 'right' : facing === 'right' ? 'up' : 'down'
      model.dataset.dir = facing
    },'closet-model')
    turn.ariaLabel = titleFor(key,p)+' 방향 바꾸기'
    model.dataset.dir = facing
    turn.append(model)
    el(turn,'small','','↻ 돌려보기')
    if (!/^[0-9]{16}$/.test(code || '')) {
      el(display,'p','','아직 장비 정보가 없어요.')
      return
    }
    const items = el(display,'div','closet-grid')
    Outfit.equipment(code).forEach(({id,slot,grade})=>{
      const tile = el(items,'div','closet-slot')
      const n = levels[slot]
      if (id>=0) tile.append(Raid.gearArt(id,n,grade,levels.stars[slot],levels.myth[slot]))
      const label = el(tile,'span')
      el(label,'small','',Raid.slots[slot])
      const title = el(label,'b','',id>=0 ? (grade===3?(levels.myth[slot]?'신화 ★':'초월 ★')+(levels.stars[slot]||1)+' ':'')+Raid.gear[id].name : '미착용')
      if (id>=0 && n) el(title,'span','', ' +' + n).style.color = GearLight.tone(n)[0]
    })
  }
  for (const [key,p] of others) {
    const tab = button(nav,p.uid===uid?'나':titleFor(key,p),()=>show(key,p),'')
    tabs.push([tab,p.uid])
  }
  show(...(others.find(([,p])=>p.uid===inspecting) || others.find(([,p])=>p.uid!==uid) || others[0]))
}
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
    kit: Actors.gearCode(),
    glints: GearLight.snapshot(S.raid),
    townPos: view ? townPosition() : 4351,
    farm,
    honor: window.Awards?.publicHonor() || 0,
    level: window.Status.level(),
    lots: V.lots.join(''),
    armed: S.raid.weapon >= 0,
    rev,
    ack,
  }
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
function camp(root, hunt) {
  // 방의 전투는 하나다. 다른 쪽 보스와 끝난 전투는 여기서 보여 주지 않는다.
  let st = window.Lair.state()
  if (st?.stage === 'over' && hunt !== st.boss >= 6) st = null
  const box = el(root, 'div', 'boss-camp')
  if (!window.Lair.bosses.length) return
  const art = el(box, 'span', 'camp-art')
  art.append(BossArt.sprite(st?.boss ?? (hunt ? 6 : 1)))
  const name = st && window.Lair.bosses[st.boss].name
  el(box, 'h3', '', !st || st.stage === 'over' ? places[hunt ? 'hunt' : 'boss'] : name)
  el(
    box,
    'p',
    'caption',
    !st
      ? '보스를 고르면 친구 화면에도 전투가 열려요.'
      : st.stage === 'gather'
        ? '원정대를 모으고 있어요. 함께 싸워 볼까요?'
        : st.stage === 'fight'
          ? st.turn === seat && st.team[seat]?.uid === uid
            ? '지금 내 차례예요! 친구들이 기다려요.'
            : st.round + '턴째 싸우고 있어요.'
          : st.end === 'win'
            ? name + '에게 이겼어요!'
            : name + '에게 졌어요. 다시 도전해 봐요!',
  )
  button(
    box,
    !st || st.stage === 'over' ? '보스 고르기' : st.stage === 'gather' ? '원정대 보기' : '전투로 돌아가기',
    () => {
      window.Lair.show(null, hunt)
    },
    'green cooperate',
    connected,
  )
  if (!hunt && (!st || st.stage === 'over')) button(box, '월드 보스', () => window.Lair.openWorld(), 'cooperate', connected)
  el(box, 'small', 'fine', '한 명이 행동을 고르면 기다렸다가 한꺼번에 움직여요. ' + (hunt ? '이기면 모두 ' + Raid.lootGuide : '혼자서는 이길 수 없어요.'))
}
addEventListener('chat-say', (e) => {
  if (pane.open && all[room]?.started && !document.querySelector('#lair[open]') && world.say(e.detail)) e.preventDefault()
})
addEventListener('raid-party', () => {
  if (room || solo) return
  topic = 'boss'
  creating = true
  paint()
})
function selectMode(next) {
  mode = next
  pane.scrollTop = 0
  warning = ''
  paint()
  presence()
}
function titleFor(k, p) {
  return avatars[p.icon] + ' ' + (+k + 1)
}
// 직접 나간 방은 진행 중에 다시 들어갈 수 없다.
const departed = new Set()
function reset() {
  solo = undefined
  mining = false
  channelTag = ''
  world.sync([], uid, '', null, false)

  mode = 'fair'
  syncKey = ''
  ack = ''
  outgoing = ''

  room = seat = undefined
  wardrobeOpen = false
  inspecting = ''
  showTownGuests()
  window.Lair.connect(null)
  lastPlace = ''
  window.Chat.part('room')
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
    settleDungeon()
    fair.settle(all[room]?.festival, room, seat, channelTag)
  }
  expedition()
  chatter()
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
  api.presence(lastPlace, '', home, Actors.profile().icon).catch(() => {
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
    if(!battlePanel.open && !pane.open)showTownGuests()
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
    } else await api.presence('dungeon', '', snapshot(), Actors.profile().icon)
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
  const heading=card.querySelector('h3'),progress=card.querySelector('progress')
  const text='수정 던전 · '+n+' / '+need()
  if(heading.textContent!==text)heading.textContent=text
  if(progress.value!==n)progress.value=n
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
  if(reward.hidden !== (cleared && !paid))reward.hidden = cleared && !paid
  const prize=reward.querySelector('span')
  const line=(paid ? '획득  ' : '1인당  ') + rewardText
  if(prize.textContent!==line)prize.textContent=line
  const extra = card.querySelector('.mine-extra')
  const label = paid?.length ? '추가 획득 · ' + paid.join(' / ') : ''
  if (extra.textContent !== label) extra.textContent = label
  if(extra.hidden!==!label)extra.hidden = !label
  card.classList.toggle('won', cleared)
}
// 방에 들어오면 대화를 시작하고, 드나드는 사람을 대화창에 알린다.
function chatter() {
  if (!room || !uid || all[room]?.tag !== channelTag || all[room].players?.[seat]?.uid !== uid) return
  if (!window.Chat.has('room'))
    window.Chat.join('room', {
      uid,
      front: true,
      title: '채널 ' + room.slice(1),
      name: () => titleFor(seat, Actors.profile()),
      mood: () => {
        const group = all[room]
        if (!group?.started) return 'wait'
        const at = document.querySelector('#lair[open]') ? 'boss' : pane.open ? mode : 'fair'
        return ['hunt', 'boss'].includes(at) ? 'boss' : at === 'dungeon' ? at : 'fair'
      },
      open: (hear) => api.talk(hear),
    })
  window.Chat.crowd('room', players(room).map(([k, p]) => [p.uid, { name: titleFor(k, p), icon: p.icon, wear: p.wear }]))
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
    expedition()
    chatter()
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
    card.append(me ? Actors.sprite() : Actors.sprite(p))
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
    el(root, 'small', 'fine', '혼자 하는 토벌보다 보스의 힘이 약해요. 함께할수록 한 사람이 맡을 몫도 줄어요.')
  } else if (group.topic === 'dungeon')
    el(root, 'small', 'fine', '혼자서는 ' + goal + '개, 함께라면 ' + teamGoal + '개만 모으면 성공해요.')
  if (group.topic === 'boss')
    el(root, 'small', 'fine', '보스마다 약한 속성이 달라요. 약점에 맞는 무기를 들면 두 배로 아파해요.')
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
    const face=mine?Actors.profile():p
    person.append(Actors.sprite({icon:face.icon,wear:face.wear},'front'))
    const honor = window.Awards?.title(p.honor)
    if (honor) HonorArt.mark(el(person, 'em', 'member-title', honor),p.honor)
    el(person, 'span', '', titleFor(key, p) + (mine ? ' · 나' : ''))
    el(
      person,
      'small',
      '',
      ['hunt', 'boss'].includes(mode) && !p.armed ? '무기 필요' : places[p.place],
    )
  }
  wardrobe(root,others)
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
  } else camp(root, mode === 'hunt')
  partyTools(root)
}
function partyTools(root) {
  const tools = el(root, 'div', 'party-tools')
  button(tools, '채팅하기', () => window.Chat.show('room'), 'talk-open')
  if (!all[room]?.started)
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
  button(tools, '채널 나가기', leave, 'exit')
}
function paint() {
  if(battlePanel.open)return
  if(!pane.open)showTownGuests()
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
        p.kit,
        p.glints,
        p.place,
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
    fair.key(mode, all[room]?.festival, Date.now() + offset, uid),
    mode,
    all[room]?.boss?.n,
    window.Lair.bosses.length,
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
  const focus = Array.from(screen.querySelectorAll('button')).indexOf(document.activeElement)
  screen.replaceChildren()
  const top = el(screen, 'div', 'biz-head')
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
  const root = el(screen, 'div', 'party-content')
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
  screen.querySelectorAll('button')[focus]?.focus({ preventScroll: true })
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
  if(document.hidden || battlePanel.open)return
  if (pane.open) fair.tick(Date.now() + offset)
  if (room || pane.open) paint()
}, 250)
battlePanel.addEventListener('close',paint)
paint()
