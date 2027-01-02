import { roster } from '../public/party.mjs'
import { dungeonResult } from '../public/dungeon.mjs'
import { advance } from '../public/festival.mjs'
import { crew } from '../public/team.mjs'
import { reduce, pack, unpack } from '../public/boss.mjs'
import { members } from '../public/party.mjs'
import { initializeApp } from 'firebase/app'
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  connectAuthEmulator,
} from 'firebase/auth'
import {
  getDatabase,
  get,
  ref,
  onValue,
  set,
  remove,
  onDisconnect,
  push,
  update,
  runTransaction,
  query,
  orderByChild,
  limitToLast,
  serverTimestamp,
  connectDatabaseEmulator,
} from 'firebase/database'

let auth, db
export async function accounts() {
  const emulator =
    ['localhost', '127.0.0.1'].includes(location.hostname) && location.search.includes('emulator=1')
  const config = emulator
    ? {
        apiKey: 'demo-acorn',
        projectId: 'demo-acorn',
        authDomain: 'demo-acorn.firebaseapp.com',
        databaseURL: 'https://demo-acorn-default-rtdb.firebaseio.com',
      }
    : await fetch('/__/firebase/init.json', { cache: 'no-store' }).then((r) => r.json())
  if (!config.databaseURL) throw Error('NO_DATABASE')
  const app = initializeApp(config, 'village')
  auth = getAuth(app)
  db = getDatabase(app)
  if (emulator) {
    connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
    connectDatabaseEmulator(db, '127.0.0.1', 9000)
  }
  await auth.authStateReady()
  const provider = new GoogleAuthProvider()
  provider.setCustomParameters({ prompt: 'select_account' })
  return {
    current: auth.currentUser,
    login: () => signInWithPopup(auth, provider).then((result) => result.user),
    logout: () => signOut(auth),
    watch: (fn) => onAuthStateChanged(auth, fn),
    online: (fn) => onValue(ref(db, '.info/connected'), (snap) => fn(snap.val())),
    // .info는 이 기기 안의 값이라 get으로 읽을 수 없다.
    clock: () =>
      new Promise((resolve) =>
        onValue(
          ref(db, '.info/serverTimeOffset'),
          (snap) => resolve(Date.now() + (snap.val() || 0)),
          { onlyOnce: true },
        ),
      ),
    async read(uid) {
      return (await get(ref(db, 'villages/' + uid))).val()
    },
    async write(uid, version, payload) {
      if (auth.currentUser?.uid !== uid) throw Error('ACCOUNT_CHANGED')
      await set(ref(db, 'villages/' + uid), { version, payload, updated: serverTimestamp() })
    },
  }
}
// 콘솔에서 고칠 수 있는 숫자 칸. '수정'과 '확인'이 다르면 콘솔에서 고쳤지만 게임이 아직 받지 않은 값이다.
export function records(receive) {
  const uid = auth?.currentUser?.uid
  if (!uid) throw Error('LOGIN_REQUIRED')
  const path = ref(db, 'players/' + uid)
  const stop = onValue(
    path,
    (snap) => receive(snap.val() || {}),
    () => {},
  )
  return {
    stop,
    // 트랜잭션으로 써서, 동시에 콘솔에서 고친 값을 게임의 옛 값으로 덮지 않는다.
    sync: (values, info, taken) =>
      runTransaction(
        path,
        (previous) => {
          const edit = { ...previous?.수정 },
            seen = { ...previous?.확인 },
            next = { 수정: {}, 확인: {}, 정보: info }
          for (const [key, value] of Object.entries(values)) {
            const waiting = edit[key] !== seen[key]
            if (waiting && !(key in taken && taken[key] === edit[key])) {
              // 콘솔에 숫자가 아닌 값을 넣었거나 지웠다면 게임의 값으로 되돌리는 처리도 taken으로 들어온다.
              if (edit[key] !== undefined) next.수정[key] = edit[key]
              if (seen[key] !== undefined) next.확인[key] = seen[key]
            } else next.수정[key] = next.확인[key] = value
          }
          return next
        },
        { applyLocally: false },
      ),
  }
}
// 운영자가 아니면 null이다. 화면에서 숨기는 것과 별개로 규칙이 읽기와 쓰기를 막는다.
export async function admin() {
  const uid = auth?.currentUser?.uid
  if (!uid || (await get(ref(db, 'admins/' + uid))).val() !== true) return null
  let off
  const stop = () => {
    off?.()
    off = null
  }
  return {
    stop,
    watch(receive, failed) {
      stop()
      off = onValue(ref(db, 'players'), (snap) => receive(snap.val() || {}), failed)
    },
    save: (id, values) => update(ref(db, 'players/' + id + '/수정'), values),
  }
}
// 친구는 요청을 받은 사람이 수락해야 맺어지고, 맺은 뒤에만 서로의 접속 상태를 읽을 수 있다.
export async function friends(notify, seed, nick = (name) => name) {
  const uid = auth?.currentUser?.uid
  if (!uid) throw Error('LOGIN_REQUIRED')
  const at = (path) => ref(db, path)
  const state = { uid, me: null, list: {}, requests: {}, sent: {}, connected: false, offset: 0 }
  const live = new Map()
  let stopped = false,
    session
  const publish = () => !stopped && notify(state)
  // 이름을 정하지 않은 예전 계정도 읽기 좋은 닉네임으로 보여 준다.
  const named = (card) => card && { ...card, name: nick(card.name) }
  const alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'
  const cardPath = 'friendCards/' + uid
  state.me = (await get(at(cardPath))).val()
  for (let n = 0; !state.me && n < 5; n++) {
    const code = [...crypto.getRandomValues(new Uint8Array(8))].map((b) => alphabet[b % 32]).join('')
    const card = { ...seed, code, name: nick('숲지기 ' + code.slice(0, 4)) }
    try {
      await update(at('/'), { [cardPath]: card, ['friendCodes/' + code]: uid })
      state.me = card
    } catch {
      // 다른 탭에서 먼저 만들었거나 코드가 겹친 경우다.
      state.me = (await get(at(cardPath))).val()
    }
  }
  if (!state.me) throw Error('NO_CODE')
  onValue(at('.info/serverTimeOffset'), (snap) => {
    state.offset = snap.val() || 0
  })
  const sessions = at('presence/' + uid + '/sessions'),
    last = at('presence/' + uid + '/last')
  onValue(at('.info/connected'), async (snap) => {
    state.connected = !!snap.val()
    publish()
    if (!state.connected || stopped) return
    // 기기와 탭마다 자리를 따로 두고, 끊길 때 할 일을 서버에 먼저 맡긴 뒤 접속을 알린다.
    const mine = (session = push(sessions))
    try {
      await onDisconnect(mine).remove()
      await onDisconnect(last).set(serverTimestamp())
      if (stopped || session !== mine) return
      await set(mine, serverTimestamp())
      await set(last, serverTimestamp())
    } catch {} // 다시 연결되면 새 자리로 알린다.
  })
  function follow(peer) {
    const entry = (state.list[peer] = { card: null, online: false, last: 0 })
    const lost = () => unfollow(peer)
    live.set(peer, [
      onValue(
        at('friendCards/' + peer),
        (snap) => {
          entry.card = named(snap.val())
          publish()
        },
        lost,
      ),
      onValue(
        at('presence/' + peer),
        (snap) => {
          entry.online = snap.child('sessions').exists()
          entry.last = snap.child('last').val() || 0
          entry.ready = true
          publish()
        },
        lost,
      ),
    ])
  }
  function unfollow(peer) {
    live.get(peer)?.forEach((off) => off())
    live.delete(peer)
    delete state.list[peer]
    publish()
  }
  onValue(at('friends/' + uid), (snap) => {
    const now = snap.val() || {}
    for (const peer of live.keys()) if (!now[peer]) unfollow(peer)
    for (const peer of Object.keys(now)) if (!live.has(peer)) follow(peer)
    state.loaded = true
    publish()
  })
  for (const [key, path] of [
    ['requests', 'friendRequests/'],
    ['sent', 'friendSent/'],
  ])
    onValue(at(path + uid), (snap) => {
      state[key] = snap.val() || {}
      if (key === 'requests') for (const card of Object.values(state[key])) card.name = nick(card.name)
      publish()
    })
  const online = () => {
    if (!state.connected) throw Error('OFFLINE')
  }
  const clear = (peer) => ({
    ['friendRequests/' + uid + '/' + peer]: null,
    ['friendRequests/' + peer + '/' + uid]: null,
    ['friendSent/' + uid + '/' + peer]: null,
    ['friendSent/' + peer + '/' + uid]: null,
  })
  async function accept(peer) {
    online()
    await update(at('/'), {
      ...clear(peer),
      ['friends/' + uid + '/' + peer]: serverTimestamp(),
      ['friends/' + peer + '/' + uid]: serverTimestamp(),
    })
  }
  return {
    accept,
    async add(code) {
      online()
      if (code === state.me.code) throw Error('SELF')
      const peer = (await get(at('friendCodes/' + code))).val()
      if (!peer) throw Error('NOBODY')
      if (state.list[peer]) throw Error('ALREADY')
      if (state.requests[peer]) {
        await accept(peer)
        return 'accepted'
      }
      if (Object.keys(state.list).length + Object.keys(state.sent).length >= 30) throw Error('FULL')
      const { name, icon, wear, honor, level } = state.me
      await update(at('/'), {
        ['friendRequests/' + peer + '/' + uid]: {
          code,
          name,
          icon,
          wear,
          honor,
          level,
          at: serverTimestamp(),
        },
        ['friendSent/' + uid + '/' + peer]: { code, at: serverTimestamp() },
      })
      return 'sent'
    },
    // 거절과 요청 취소는 같은 기록을 지운다.
    async dismiss(peer) {
      online()
      await update(at('/'), clear(peer))
    },
    async remove(peer) {
      online()
      await update(at('/'), {
        ['friends/' + uid + '/' + peer]: null,
        ['friends/' + peer + '/' + uid]: null,
      })
    },
    async card(change) {
      online()
      const next = { ...state.me, ...change }
      await set(at(cardPath), next)
      state.me = next
      publish()
    },
    async stop() {
      stopped = true
      for (const peer of [...live.keys()]) unfollow(peer)
      if (!state.connected || !session) return
      await onDisconnect(session).cancel()
      await onDisconnect(last).cancel()
      await update(at('presence/' + uid), {
        ['sessions/' + session.key]: null,
        last: serverTimestamp(),
      })
    },
  }
}
// 같은 곳에 있는 사람끼리의 대화. 말하는 사람마다 열 칸을 돌려 써서 기록이 끝없이 쌓이지 않는다.
function conversation(uid, path, speaker, receive) {
  let off,
    timer,
    last = {},
    stopped = false
  const at = () => ref(db, path())
  function listen() {
    off = onValue(
      at(),
      (snap) => {
        last = snap.val() || {}
        receive(Object.values(last).flatMap((slots) => Object.values(slots || {}).filter(Boolean)))
      },
      () => {
        // 끊겼다 돌아온 직후에는 자리가 아직 비어 있어 읽지 못한다. 자리를 찾은 뒤 다시 듣는다.
        if (!stopped) timer = setTimeout(listen, 1200)
      },
    )
  }
  listen()
  return {
    async send(message) {
      const said = Object.values(last[speaker()] || {}).filter(Boolean)
      const n = said.length ? Math.max(...said.map((m) => m.n)) + 1 : 0
      await set(ref(db, path() + '/' + speaker() + '/' + (n % 10)), { ...message, uid, n, at: serverTimestamp() })
    },
    stop() {
      stopped = true
      clearTimeout(timer)
      off?.()
    },
  }
}
// 친구 농장 방문. 주인이 문을 연 농장만 읽을 수 있고, 주인이 접속하지 않아도 놀러 갈 수 있다.
export async function farms(notify) {
  const uid = auth?.currentUser?.uid
  if (!uid) throw Error('LOGIN_REQUIRED')
  const at = (path) => ref(db, path)
  const state = { uid, own: {}, open: {}, connected: false, offset: 0 }
  const publish = () => notify(state)
  let trip = null,
    hosting = null,
    left = Promise.resolve()
  onValue(at('.info/serverTimeOffset'), (snap) => {
    state.offset = snap.val() || 0
  })
  onValue(at('.info/connected'), async (snap) => {
    state.connected = !!snap.val()
    publish()
    // 끊긴 사이 서버가 지운 내 자리를 다시 만든다.
    hosting = null
    if (state.connected && trip?.me) {
      const last = trip
      await onDisconnect(last.seat).remove().catch(() => {})
      await set(last.seat, { ...last.me, at: serverTimestamp() }).catch(() => last === trip && last.lost())
    }
  })
  for (const key of ['guests', 'water', 'gifts', 'book'])
    onValue(at('farms/' + uid + '/' + key), (snap) => {
      state.own[key] = snap.val() || {}
      state.own.ready = true
      publish()
    })
  let list
  const online = () => {
    if (!state.connected) throw Error('OFFLINE')
  }
  const visiting = () => {
    online()
    if (!trip) throw Error('CLOSED')
    return 'farms/' + trip.host + '/'
  }
  const leave = () => (left = depart())
  async function depart() {
    const last = trip
    if (!last) return
    trip = null
    last.off?.()
    if (!state.connected) return
    if (last.host !== uid) await remove(at('farmChat/' + last.host + '/' + uid)).catch(() => {})
    await remove(last.seat).catch(() => {})
    await onDisconnect(last.seat).cancel()
  }
  // 손님이 와 있는 동안 주인이 자기 농장 화면에 있으면 그 자리도 함께 올려 서로 보이게 한다.
  const porch = at('farms/' + uid + '/guests/' + uid)
  async function stand(me) {
    if (!state.connected || trip) return
    if (!me) {
      if (!hosting) return
      hosting = null
      await remove(porch).catch(() => {})
      return onDisconnect(porch).cancel()
    }
    const first = !hosting
    hosting = me
    await left.catch(() => {})
    if (first) await onDisconnect(porch).remove()
    if (hosting === me && !trip) await set(porch, { ...me, at: serverTimestamp() })
  }
  return {
    host: stand,
    // 문을 모두에게 연 농장만 목록에 올리고, 문을 닫으면 함께 지운다.
    async home(home) {
      online()
      const { name, icon, wear, level, gate } = home
      await update(at('/'), {
        ['farms/' + uid + '/home']: { ...home, at: serverTimestamp() },
        ['openFarms/' + uid]: gate === 2 ? { name, icon, wear, level, at: serverTimestamp() } : null,
      })
    },
    browse(on) {
      if (!on) {
        list?.()
        list = null
      } else
        list ??= onValue(query(at('openFarms'), orderByChild('at'), limitToLast(21)), (snap) => {
          state.open = snap.val() || {}
          publish()
        })
    },
    // 문이 닫혔거나 아직 농장을 올리지 않은 친구는 null이다.
    peek: (peer) =>
      get(at('farms/' + peer + '/home'))
        .then((snap) => snap.val())
        .catch(() => null),
    async enter(host, me, receive, lost) {
      online()
      await leave()
      await stand(null)
      const farm = (await get(at('farms/' + host)).catch(() => null))?.val()
      if (!farm?.home || (host !== uid && !farm.home.gate)) throw Error('CLOSED')
      const crowd = Object.entries(farm.guests || {}).filter(
        ([id, g]) => id !== uid && id !== host && Date.now() + state.offset - g.at < 90000,
      )
      if (host !== uid && crowd.length >= 7) throw Error('FULL')
      const seat = at('farms/' + host + '/guests/' + uid)
      const mine = (trip = { host, seat, me, lost })
      await onDisconnect(seat).remove()
      await set(seat, { ...me, at: serverTimestamp() })
      if (trip !== mine) throw Error('CLOSED')
      mine.off = onValue(at('farms/' + host), (snap) => trip === mine && receive(snap.val() || {}), () => trip === mine && lost())
    },
    async move(me) {
      if (!trip || !state.connected) return
      trip.me = me
      await set(trip.seat, { ...me, at: serverTimestamp() })
    },
    leave,
    // 손님의 말은 떠날 때, 주인의 농장에 남은 말은 손님이 모두 떠난 뒤에 지운다.
    talk(host, receive) {
      const path = 'farmChat/' + host
      if (host !== uid) onDisconnect(at(path + '/' + uid)).remove().catch(() => {})
      const talk = conversation(uid, () => path, () => uid, receive)
      return {
        async send(message) {
          online()
          await talk.send(message)
        },
        stop() {
          talk.stop()
          if (host === uid) remove(at(path)).catch(() => {})
          else onDisconnect(at(path + '/' + uid)).cancel().catch(() => {})
        },
      }
    },
    water: async (plot, id) => set(at(visiting() + 'water/' + plot + '/' + uid), id),
    gift: async (gift) => set(at(visiting() + 'gifts/' + uid), { ...gift, at: serverTimestamp() }),
    note: async (note) => set(at(visiting() + 'book/' + uid), { ...note, at: serverTimestamp() }),
    // 두 기기에서 함께 눌러도 선물은 한 번만 받는다.
    async claim(guest) {
      online()
      let gift = null
      const result = await runTransaction(
        at('farms/' + uid + '/gifts/' + guest),
        (prev) => {
          gift = prev
          return null
        },
        { applyLocally: false },
      )
      return result.committed ? gift : null
    },
    async kick(guest) {
      online()
      await remove(at('farms/' + uid + '/guests/' + guest))
    },
    async erase(guest) {
      online()
      await remove(at('farms/' + uid + '/book/' + guest))
    },
  }
}
export async function connect(notify, network) {
  const uid = auth?.currentUser?.uid
  if (!uid) throw Error('LOGIN_REQUIRED')
  let state = {},
    connected = false,
    active = null,
    offset = 0
  onValue(ref(db, '.info/serverTimeOffset'), (snap) => {
    offset = snap.val() || 0
  })
  function publish() {
    notify(state, uid, offset)
  }
  const rooms = ref(db, 'acornRooms')
  onValue(
    rooms,
    (snap) => {
      state = snap.val() || {}
      publish()
    },
    () => network(false, '접속 권한을 확인해 주세요.'),
  )
  onValue(ref(db, '.info/connected'), async (snap) => {
    connected = !!snap.val()
    if (connected && active) {
      const seat = active
      try {
        // onDisconnect가 자리를 지운 경우 같은 방과 계정으로만 복구한다.
        const previous = (await get(seat.path)).val()
        if (!previous)
          Object.assign(seat.profile, { joined: serverTimestamp(), ready: false, gems: 0 })
        await set(seat.path, { ...seat.profile, at: serverTimestamp() })
        seat.profile.joined = (await get(seat.path)).child('joined').val()
        if (active === seat) await onDisconnect(seat.path).remove()
      } catch {
        await revive(seat).catch(() => {
          if (active === seat) active = null
        })
      }
    }
    network(connected)
    if (connected) publish()
  })
  // 혼자 기다리던 방장이 잠시 끊기면 빈방이 된다. 출발 전이라면 같은 초대 링크로 다시 연다.
  async function revive(last) {
    const path = ref(db, 'acornRooms/' + last.room)
    const group = (await get(path)).val()
    if (active !== last || group?.started || (group && group.tag !== last.profile.tag))
      throw Error('STALE')
    Object.assign(last.profile, { joined: serverTimestamp(), ready: false, gems: 0 })
    await set(path, {
      topic: last.topic,
      tag: last.profile.tag,
      players: { 0: { ...last.profile, at: serverTimestamp() } },
    })
    last.seat = '0'
    last.path = ref(db, 'acornRooms/' + last.room + '/players/0')
    last.profile.joined = (await get(last.path)).child('joined').val()
    if (active === last) await onDisconnect(last.path).remove()
  }
  return {
    uid,
    async join(room, icon, home, create, tag) {
      if (!connected) throw Error('OFFLINE')
      const seats = state[room]?.players || {}
      const started = state[room]?.started || {}
      const mine =
        Object.keys(seats).find((i) => seats[i]?.uid === uid) ??
        (create ? undefined : [0, 1, 2, 3, 4, 5].map(String).find((i) => started[i] === uid))
      for (let i = 0; i < (create ? 1 : 6); i++) {
        if (!create && mine != null && String(i) !== mine) continue
        const existing = seats[i]
        if (
          !create &&
          existing &&
          existing.uid !== uid &&
          Date.now() + offset - existing.at < 90000
        )
          continue
        const seat = String(i)
        const path = ref(db, 'acornRooms/' + room + '/players/' + seat)
        const previous = !create && existing?.uid === uid ? existing : null
        const profile = {
          ...home,
          joined: previous?.joined ?? serverTimestamp(),
          ready: previous?.ready ?? false,
          icon,
          tag,
          place: create || state[room]?.topic,
          emote: '',
          uid,
        }
        try {
          const player = { ...profile, at: serverTimestamp() }
          if (create)
            await set(ref(db, 'acornRooms/' + room), { topic: create, tag, players: { 0: player } })
          else await set(path, player)
        } catch (err) {
          if (err.code === 'PERMISSION_DENIED') {
            if (create || tag !== state[room]?.tag) throw Error('STALE')
            continue
          }
          throw err
        }
        try {
          profile.joined = (await get(path)).child('joined').val()
          await onDisconnect(path).remove()
        } catch (e) {
          await remove(path).catch(() => {})
          throw e
        }
        active = { room, seat, path, profile, topic: create || state[room].topic }
        // 같은 번호를 쓰던 지난 방의 대화를 비운다.
        if (create) await remove(ref(db, 'roomChat/' + room)).catch(() => {})
        return seat
      }
      throw Error('FULL')
    },
    async leave() {
      const last = active
      active = null
      if (last && connected) {
        const alone = !Object.entries(state[last.room]?.players || {}).some(([k, p]) => p && k !== last.seat)
        if (alone) await remove(ref(db, 'roomChat/' + last.room)).catch(() => {})
        await remove(last.path)
        await onDisconnect(last.path).cancel()
        // 마지막 참가자가 나갔을 때만 규칙이 방 삭제를 허용한다.
        if (!Object.values(state[last.room]?.players || {}).some(Boolean))
          await remove(ref(db, 'acornRooms/' + last.room)).catch(() => {})
      }
    },
    talk(receive) {
      const mine = active
      const talk = conversation(uid, () => 'roomChat/' + mine.room + '/' + mine.profile.tag, () => mine.seat, receive)
      return {
        ...talk,
        async send(message) {
          if (!connected) throw Error('OFFLINE')
          await talk.send(message)
        },
      }
    },
    async presence(place, emote, home, icon) {
      if (!active || !connected) return
      Object.assign(active.profile, { ...home, place, emote, icon })
      await set(active.path, { ...active.profile, at: serverTimestamp() })
    },
    async ready(ready) {
      if (!active || !connected) throw Error('OFFLINE')
      const { path, profile } = active
      await set(path, { ...profile, ready, at: serverTimestamp() })
      profile.ready = ready
    },
    async start() {
      if (!active || !connected) throw Error('OFFLINE')
      const { room, seat, profile } = active
      const list = roster(state[room], Date.now() + offset)
      if (!list || list.host !== seat || list.tag !== profile.tag) throw Error('STALE')
      const result = await runTransaction(
        ref(db, 'acornRooms/' + room + '/started'),
        (previous) => (previous ? undefined : list),
        { applyLocally: false },
      )
      if (!result.committed) throw Error('STALE')
    },
    async finish() {
      if (!active || !connected) throw Error('OFFLINE')
      const group = state[active.room]
      if (!group || group.cleared || group.tag !== active.profile.tag) return
      const result = dungeonResult(group, Date.now() + offset)
      if (!result || result[active.seat] !== uid) return
      // 로컬 예상 결과로 지급하지 않고 서버가 승인한 명단만 구독자에게 전달한다.
      await runTransaction(
        ref(db, 'acornRooms/' + active.room + '/cleared'),
        (previous) => (previous ? undefined : result),
        { applyLocally: false },
      )
    },
    // 보스 원정. 같은 순간에 여럿이 골라도 트랜잭션이 하나씩 이어 붙인다.
    async boss(action) {
      if (!active || !connected) throw Error('OFFLINE')
      const { room, seat } = active
      const { started } = state[room] || {}
      const result = await runTransaction(
        ref(db, 'acornRooms/' + room + '/boss'),
        (prev) => {
          const now = Date.now() + offset
          const live = members(state[room], now)
            .map(([k]) => k)
            .filter((k) => started?.[k])
          let next
          try {
            next = reduce(unpack(prev), action, { seat, uid, size: crew(started), live, now })
          } catch {
            return
          }
          return { ...pack(next), n: (prev?.n || 0) + 1, uid, seat, at: serverTimestamp() }
        },
        { applyLocally: false },
      )
      if (!result.committed) throw Error('STALE')
    },
    async festival(kind, n, peer, move) {
      if (!active || !connected) throw Error('OFFLINE')
      const { room, seat } = active
      const path = ref(db, 'acornRooms/' + room + '/festival/' + kind)
      const result = await runTransaction(
        path,
        (prev) => {
          if ((prev?.n || 0) !== n) return
          return advance(
            kind,
            prev,
            { uid, seat, peer },
            move,
            Date.now() + offset,
            serverTimestamp(),
          )
        },
        { applyLocally: false },
      )
      if (!result.committed) throw Error('STALE')
    },
  }
}

// 공개 원정 기록만 별도로 구독한다. 창을 닫으면 순위 구독을 해제한다.
export function bossLeague() {
  const uid=auth.currentUser?.uid
  if(!uid)throw Error('LOGIN_REQUIRED')
  const board=key=>key?'bossPeriods/'+key:'bossRanks'
  const best=(key,scope,metric)=>query(ref(db,board(key)),orderByChild(scope+'/'+metric),limitToLast(100))
  return {
    uid,
    publish: async (card,periods)=>{
      if(auth.currentUser?.uid!==uid)throw Error('ACCOUNT_CHANGED')
      const changes={['bossRanks/'+uid]:card}
      for(const [key,row] of Object.entries(periods))changes[board(key)+'/'+uid]=row
      await update(ref(db),changes)
    },
    async score(key,scope,metrics){
      if(auth.currentUser?.uid!==uid)throw Error('ACCOUNT_CHANGED')
      const connection=ref(db,'.info/connected')
      const online=()=>new Promise(resolve=>onValue(connection,s=>resolve(s.val()),{onlyOnce:true}))
      if(!await online())throw Error('OFFLINE')
      const own=(await get(ref(db,board(key)+'/'+uid))).val()?.[scope]
      if(!own)return null
      const ranks=await Promise.all(metrics.filter(m=>own[m]>0).map(async metric=>{
        const data=(await get(best(key,scope,metric))).val()||{}
        const rank=1+Object.values(data).filter(row=>row[scope][metric]>own[metric]).length
        return {rank,metric,points:own[metric]}
      }))
      if(!await online() || auth.currentUser?.uid!==uid)throw Error('OFFLINE')
      return ranks.sort((a,b)=>a.rank-b.rank)[0]||null
    },
    watch(scope,metric,receive,fail,key,closed){
      const top=best(key,scope,metric)
      if(closed){
        let active=true
        Promise.all([get(top),get(ref(db,board(key)+'/'+uid))]).then(([list,own])=>{
          if(!active)return
          const rows=list.val()||{}
          if(own.exists())rows[uid]=own.val()
          receive(rows)
        }).catch(()=>{if(active)fail()})
        return ()=>{active=false}
      }
      return onValue(top,snap=>receive(snap.val()||{}),fail)
    },
  }
}
