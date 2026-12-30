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
        await set(seat.path, { ...seat.profile, at: serverTimestamp() })
        if (active === seat) await onDisconnect(seat.path).remove()
      } catch {
        active = null
      }
    }
    network(connected)
    if (connected) publish()
  })
  return {
    uid,
    async join(room, icon, home) {
      if (!connected) throw Error('OFFLINE')
      const seats = state[room]?.players || {}
      for (let i = 0; i < 6; i++) {
        const existing = seats[i]
        if (existing && existing.uid !== uid && Date.now() + offset - existing.at < 90000) continue
        const seat = String(i)
        const path = ref(db, 'acornRooms/' + room + '/players/' + seat)
        const profile = { ...home, icon, place: 'tree', emote: '', uid }
        try {
          await set(path, { ...profile, at: serverTimestamp() })
        } catch (err) {
          if (err.code === 'PERMISSION_DENIED') continue
          throw err
        }
        try {
          await onDisconnect(path).remove()
        } catch (e) {
          await remove(path).catch(() => {})
          throw e
        }
        active = { room, seat, path, profile }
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
      }
    },
    async presence(place, emote, home) {
      if (!active || !connected) return
      Object.assign(active.profile, { ...home, place, emote })
      await set(active.path, { ...active.profile, at: serverTimestamp() })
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
          return advance(kind, prev, { uid, seat, peer }, move, Date.now() + offset, serverTimestamp())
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
