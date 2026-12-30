// 파이어베이스 에뮬레이터의 3채널에서 권한과 충돌 처리를 확인한다.
import assert from 'node:assert/strict'
import { initializeApp, deleteApp } from 'firebase/app'
import {
  getAuth,
  connectAuthEmulator,
  signInAnonymously,
  signInWithCredential,
  GoogleAuthProvider,
} from 'firebase/auth'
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
  if (seat === '0') {
    await signInAnonymously(auth)
    await assert.rejects(get(path('tree')), /permission.denied/i)
    await assert.rejects(get(ref(db, 'villages/' + auth.currentUser.uid)), /permission.denied/i)
  }
  // 인증 에뮬레이터가 지원하는 가상 Google 사용자다.
  const credential = GoogleAuthProvider.credential(
    JSON.stringify({
      sub: 'local-player-' + seat,
      email: 'test-' + seat + '@example.test',
      email_verified: true,
    }),
  )
  const uid = (await signInWithCredential(auth, credential)).user.uid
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
    farm: 'spwexx',
    honor: 16,
    rev: 'abcdef1234567890',
  }
  users.push({ app, me })
  await set(me, profile)
  return { uid, path, profile, seat, db }
}
try {
  const a = await player('0')
  await assert.rejects(set(users[0].me, { ...a.profile, honor: 17 }), /permission_denied/i)
  const current = (await get(a.path('tree'))).val()
  const play = (p, n, peer = '0') =>
    set(p.path('tree'), { uid: p.uid, seat: p.seat, peer, n, at: serverTimestamp() })
  const n = (current?.n || 0) + 1
  await assert.rejects(play(a, n, '1'), /permission_denied/i)
  const b = await player('1'),
    c = await player('2')
  const own = ref(a.db, 'villages/' + a.uid)
  const other = ref(b.db, 'villages/' + a.uid)
  const currentVersion = (await get(own)).val()?.version || 0
  const body = { version: currentVersion + 1, updated: serverTimestamp(), payload: '{"gold":100}' }
  await set(own, body)
  await assert.rejects(get(other), /permission.denied/i)
  await assert.rejects(set(other, { ...body, version: body.version + 1 }), /permission.denied/i)
  await assert.rejects(set(own, body), /permission.denied/i)
  await assert.rejects(remove(own), /permission.denied/i)
  console.log('익명 사용자, 다른 계정 읽기와 쓰기, 오래된 저장 및 삭제 차단 확인')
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
  const rail = (p) => p.path('festival/rail')
  const old = (await get(rail(a))).val()
  const first = {
    n: (old?.n || 0) + 1,
    uid: a.uid,
    seat: '0',
    peer: '1',
    at: serverTimestamp(),
    started: serverTimestamp(),
    move: '1',
    moves: '1',
    trail: '0',
    chain: 1,
  }
  await set(a.path('players/0'), { ...a.profile, place: 'rail' })
  await assert.rejects(set(rail(a), first), /permission_denied/i)
  await set(b.path('players/1'), { ...b.profile, place: 'rail' })
  if (!old || Date.now() - old.at > 120000) {
    await set(rail(a), first)
    const last = (await get(rail(a))).val()
    const next = {
      ...first,
      n: first.n + 1,
      started: last.started,
      trail: '01',
      uid: b.uid,
      seat: '1',
      peer: '0',
      moves: '11',
    }
    await new Promise((resolve) => setTimeout(resolve, 600))
    await assert.rejects(
      set(rail(a), { ...first, n: next.n, started: last.started, moves: '11', trail: '00' }),
      /permission_denied/i,
    )
    await assert.rejects(set(rail(b), { ...next, moves: '21' }), /permission_denied/i)
    await set(rail(b), next)
    assert.equal((await get(rail(a))).val().moves, '11')
  }
  console.log('서로 다른 종목 참가 차단과 턴 검증 확인')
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
