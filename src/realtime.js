import { roster } from '../public/party.mjs'
import { dungeonResult } from '../public/dungeon.mjs'
import { advance } from '../public/festival.mjs'
import { strike } from '../public/team.mjs'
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
  runTransaction,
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
    async read(uid) {
      return (await get(ref(db, 'villages/' + uid))).val()
    },
    async write(uid, version, payload) {
      if (auth.currentUser?.uid !== uid) throw Error('ACCOUNT_CHANGED')
      await set(ref(db, 'villages/' + uid), { version, payload, updated: serverTimestamp() })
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
        return seat
      }
      throw Error('FULL')
    },
    async leave() {
      const last = active
      active = null
      if (last && connected) {
        await remove(last.path)
        await onDisconnect(last.path).cancel()
        // 마지막 참가자가 나갔을 때만 규칙이 방 삭제를 허용한다.
        if (!Object.values(state[last.room]?.players || {}).some(Boolean))
          await remove(ref(db, 'acornRooms/' + last.room)).catch(() => {})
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
    async help(peer, plot, rev, crop) {
      if (!active || !connected) throw Error('OFFLINE')
      const { room, seat } = active
      const path = ref(db, 'acornRooms/' + room + '/work/' + peer)
      const result = await runTransaction(
        path,
        (prev) =>
          prev?.rev === rev ? undefined : { rev, plot, crop, uid, seat, at: serverTimestamp() },
        { applyLocally: false },
      )
      if (!result.committed) throw Error('STALE')
    },
    async hunt(n, peer, move) {
      if (!active || !connected) throw Error('OFFLINE')
      const { room, seat } = active
      const path = ref(db, 'acornRooms/' + room + '/hunt')
      const result = await runTransaction(
        path,
        (prev) => {
          if ((prev?.n || 0) !== n || prev?.uid === uid) return
          return { ...strike(prev, move), uid, seat, peer, at: serverTimestamp() }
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
    async play(n, peer) {
      if (!active || !connected) throw Error('OFFLINE')
      const { room, seat } = active
      const path = ref(db, 'acornRooms/' + room + '/tree')
      const result = await runTransaction(
        path,
        (previous) => {
          if ((previous?.n || 0) !== n || previous?.uid === uid) return
          return { n: n + 1, uid, seat, peer, at: serverTimestamp() }
        },
        { applyLocally: false },
      )
      if (!result.committed) throw Error('STALE')
    },
  }
}
