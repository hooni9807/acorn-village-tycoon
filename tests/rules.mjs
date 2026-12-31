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
  const path = (key) => ref(db, 'acornRooms/r3/' + key)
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
    ready: false,
    joined: serverTimestamp(),
    tag: '1234567890abcdef',
    wear: '031',
    x: 35,
    y: 60,
    step: 0,
    gems: 0,
    action: 'idle',
    icon: '2',
    place: 'tree',
    emote: '',
    at: serverTimestamp(),
    armed: true,
    ack: '',
    lots: '012304',
    farm: 'spwexx',
    honor: 24,
    level: 7,
    rev: 'abcdef1234567890',
  }
  users.push({ app, me })
  if (seat === '0')
    await set(path(''), { topic: 'tree', tag: profile.tag, players: { 0: profile } })
  else await set(me, profile)
  profile.joined = (await get(me)).child('joined').val()
  return { uid, path, profile, seat, db }
}
try {
  const a = await player('0')
  await assert.rejects(set(users[0].me, { ...a.profile, honor: 25 }), /permission_denied/i)
  for (const patch of [
    { x: 100 },
    { wear: '673' },
    { action: 'unknown' },
    { gems: 5 },
    { tag: '0000000000000000' },
  ]) {
    await assert.rejects(set(users[0].me, { ...a.profile, ...patch }), /permission_denied/i)
  }
  await assert.rejects(remove(a.path('')), /permission_denied/i)
  await assert.rejects(set(a.path('cleared'), true), /permission_denied/i)
  await assert.rejects(set(a.path('players/1'), a.profile), /permission_denied/i)
  const current = (await get(a.path('tree'))).val()
  const play = (p, n, peer = '0') =>
    set(p.path('tree'), { uid: p.uid, seat: p.seat, peer, n, at: serverTimestamp() })
  const n = (current?.n || 0) + 1
  await assert.rejects(play(a, n, '1'), /permission_denied/i)
  const b = await player('1'),
    c = await player('2')
  await assert.rejects(
    set(a.path(''), { topic: 'farm', tag: a.profile.tag, players: { 0: a.profile } }),
    /permission_denied/i,
  )
  const dig = (p, gems) =>
    set(p.path('players/' + p.seat), { ...p.profile, gems, place: 'dungeon', action: 'mine' })
  const roster = { tag: a.profile.tag, 0: a.uid, 1: b.uid }
  const start = (p, patch = {}) =>
    set(p.path('started'), { ...roster, 2: c.uid, host: '0', ...patch })
  const ready = (p, value) => {
    p.profile.ready = value
    return set(p.path('players/' + p.seat), p.profile)
  }
  await assert.rejects(dig(a, 1), /permission_denied/i)
  await assert.rejects(play(a, n, '1'), /permission_denied/i)
  await assert.rejects(start(a), /permission_denied/i)
  await assert.rejects(set(users[1].me, { ...b.profile, joined: 1 }), /permission_denied/i)
  await ready(b, true)
  await ready(c, true)
  await ready(c, false)
  await assert.rejects(start(a), /permission_denied/i)
  await ready(c, true)
  await ready(a, true)
  await assert.rejects(start(b, { host: '1' }), /permission_denied/i)
  await assert.rejects(start(b), /permission_denied/i)
  await assert.rejects(start(a, { 2: null }), /permission_denied/i)
  await start(a)
  await assert.rejects(start(a), /permission_denied/i)
  await assert.rejects(set(users[1].me, { ...b.profile, ready: false }), /permission_denied/i)
  for (let i = 1; i <= 3; i++) await Promise.all([dig(a, i), dig(b, i)])
  const finish = (p, result) => set(p.path('cleared'), result)
  await assert.rejects(finish(a, roster), /permission_denied/i)
  await Promise.all([dig(a, 4), dig(b, 4)])
  await assert.rejects(finish(a, { ...roster, 2: c.uid }), /permission_denied/i)
  await assert.rejects(finish(b, { tag: roster.tag, 0: a.uid }), /permission_denied/i)
  await assert.rejects(finish(c, roster), /permission_denied/i)
  await finish(b, roster)
  await assert.rejects(dig(c, 1), /permission_denied/i)
  await assert.rejects(finish(a, roster), /permission_denied/i)
  console.log('수정 던전 참여자 명단, 목표 미달, 관전자, 사후 채굴 및 중복 완료 차단 확인')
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
  // 세 명이면 팀 체력 20, 공격 3이다. 인원에 맞지 않는 값과 이어 치기는 막고, 8초가 지나면 이어서 칠 수 있다.
  const hit = (p, peer, patch) =>
    set(p.path('hunt'), {
      uid: p.uid, seat: p.seat, peer, at: serverTimestamp(), stage: 0, move: 'attack', turn: 1, n: 1, hp: 7, life: 19, ...patch,
    })
  for (const patch of [{ hp: 8 }, { hp: 6 }, { life: 9 }, { life: 24 }, { move: 'guard', life: 20 }])
    await assert.rejects(hit(a, '1', patch), /permission_denied/i)
  await hit(a, '1')
  await new Promise((resolve) => setTimeout(resolve, 600))
  const second = { n: 2, turn: 2, move: 'guard', hp: 5, life: 19 }
  await assert.rejects(hit(a, '1', second), /permission_denied/i)
  await hit(b, '0', second)
  await new Promise((resolve) => setTimeout(resolve, 8100))
  await assert.rejects(hit(b, '0', { n: 3, turn: 3, hp: 1, life: 13 }), /permission_denied/i)
  await hit(b, '0', { n: 3, turn: 3, hp: 1, life: 15 })
  console.log('인원별 협동 보너스, 강타 피해, 자리를 비운 친구 대신 이어 치기 확인')
  // 보스 원정: 차례 번호, 자리, 체력 감소 한도를 지켜야 한다.
  const lair = (p, n, patch = {}) =>
    set(p.path('boss'), { n, uid: p.uid, seat: p.seat, at: serverTimestamp(), boss: 0, stage: 'gather', round: 0, hp: 1000, max: 1000, data: 'x', ...patch })
  await assert.rejects(lair(a, 1, { hp: 500 }), /permission_denied/i)
  await assert.rejects(lair(a, 1, { seat: '1' }), /permission_denied/i)
  await assert.rejects(lair(a, 1, { stage: 'fight', round: 1 }), /permission_denied/i)
  await lair(a, 1)
  await assert.rejects(lair(b, 1), /permission_denied/i)
  await lair(b, 2, { stage: 'fight', round: 1 })
  await assert.rejects(lair(a, 3, { stage: 'fight', round: 2, hp: 700 }), /permission_denied/i)
  await assert.rejects(lair(a, 3, { stage: 'over', round: 1, hp: 0 }), /permission_denied/i)
  await assert.rejects(lair(a, 3, { stage: 'fight', round: 2, hp: 900, max: 900 }), /permission_denied/i)
  await assert.rejects(lair(a, 3, { stage: 'fight', round: 2, hp: 900, data: 'x'.repeat(14001) }), /permission_denied/i)
  await lair(a, 3, { stage: 'fight', round: 2, hp: 850 })
  await assert.rejects(remove(a.path('boss')), /permission_denied/i)
  console.log('보스 원정의 차례, 자리, 한 턴 피해 한도 확인')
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
