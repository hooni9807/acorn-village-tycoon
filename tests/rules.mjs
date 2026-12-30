// 파이어베이스 에뮬레이터의 3채널에서 권한과 충돌 처리를 확인한다.
import assert from 'node:assert/strict'
import { initializeApp, deleteApp } from 'firebase/app'
import { getAuth, connectAuthEmulator, signInAnonymously } from 'firebase/auth'
import {
  getDatabase,
  goOffline,
  connectDatabaseEmulator,
  ref,
  set,
  get,
  remove,
  serverTimestamp,
} from 'firebase/database'
const users = []
async function player(seat) {
  const app = initializeApp(
    {
      apiKey: 'demo-acorn',
      projectId: 'demo-acorn',
      databaseURL: 'https://demo-acorn-default-rtdb.firebaseio.com',
    },
    seat,
  )
  const auth = getAuth(app),
    db = getDatabase(app)
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
  connectDatabaseEmulator(db, '127.0.0.1', 9000)
  const path = (key) => ref(db, 'acornRooms/3/' + key)
  const uid = (await signInAnonymously(auth)).user.uid
  const me = path('players/' + seat)
  const profile = {
    uid,
    icon: '2',
    place: 'tree',
    emote: '',
    at: serverTimestamp(),
    armed: true,
    ack: '',
    lots: '012304',
    farm: 'speexx',
    rev: 'abcdef1234567890',
  }
  users.push({ app, me })
  await set(me, profile)
  return { uid, path, profile, seat }
}
try {
  const a = await player('0')
  const current = (await get(a.path('tree'))).val()
  const play = (p, n, peer = '0') =>
    set(p.path('tree'), { uid: p.uid, seat: p.seat, peer, n, at: serverTimestamp() })
  const n = (current?.n || 0) + 1
  await assert.rejects(play(a, n, '1'), /permission_denied/i)
  const b = await player('1'),
    c = await player('2')
  await assert.rejects(set(a.path('players/1'), a.profile), /permission_denied/i)
  await assert.rejects(set(a.path('players/6'), a.profile), /permission_denied/i)
  await assert.rejects(play(b, n + 1), /permission_denied/i)
  await assert.rejects(
    set(b.path('hunt'), {
      uid: b.uid,
      seat: '1',
      peer: '0',
      at: serverTimestamp(),
      turn: 1,
      n: 1,
      hp: 0,
      stage: 0,
      move: 'attack',
      life: 10,
    }),
    /permission_denied/i,
  )
  const raced = await Promise.allSettled([play(b, n), play(c, n)])
  assert.equal(raced.filter((r) => r.status === 'fulfilled').length, 1)
  assert.equal((await get(a.path('tree'))).val().n, n)
  console.log('단독 보상, 자리 침범, 인원 초과, 진행도 조작과 보스 즉사 거부 및 동시 행동 1회 확인')
} finally {
  await Promise.all(
    users.map(async ({ me, app }) => {
      await remove(me)
      goOffline(getDatabase(app))
      await deleteApp(app)
    }),
  )
}

// 인증 SDK의 백그라운드 타이머를 기다리지 않고, 모든 정리 작업이 끝나면 종료한다.
process.exit(0)
