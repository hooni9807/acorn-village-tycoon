// 에뮬레이터에서 친구 데이터의 읽기와 쓰기 권한을 확인한다.
import assert from 'node:assert/strict'
import { initializeApp } from 'firebase/app'
import { getAuth, connectAuthEmulator, signInWithCredential, GoogleAuthProvider } from 'firebase/auth'
import { getDatabase, connectDatabaseEmulator, ref, set, get, update, serverTimestamp } from 'firebase/database'
const run = Date.now().toString(36)
const alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'
const random = () => Array.from({ length: 8 }, () => alphabet[Math.floor(Math.random() * 32)]).join('')
async function user(name) {
  const app = initializeApp(
    {
      apiKey: 'demo-acorn',
      projectId: 'demo-acorn',
      databaseURL: 'https://demo-acorn-default-rtdb.firebaseio.com',
    },
    name,
  )
  const auth = getAuth(app),
    db = getDatabase(app)
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
  connectDatabaseEmulator(db, '127.0.0.1', 9000)
  const credential = GoogleAuthProvider.credential(
    JSON.stringify({ sub: name + run, email: name + run + '@example.test', email_verified: true }),
  )
  const { uid } = (await signInWithCredential(auth, credential)).user
  const code = random()
  const face = { name, icon: '0', wear: '010', honor: 0, level: 1 }
  return {
    uid,
    code,
    face,
    card: { ...face, code, rate: 0.1 },
    get: (path) => get(ref(db, path)).then((s) => s.val()),
    set: (path, value) => set(ref(db, path), value),
    update: (value) => update(ref(db), value),
  }
}
const denied = (task) => assert.rejects(task, /permission.denied/i)
const [a, b, c] = await Promise.all(['a', 'b', 'c'].map(user))
const at = serverTimestamp()
for (const u of [a, b, c])
  await u.update({ ['friendCards/' + u.uid]: u.card, ['friendCodes/' + u.code]: u.uid })

// 코드는 한 사람에 하나이고 목록으로 훑어볼 수 없다.
const extra = random()
await denied(a.set('friendCodes/' + extra, a.uid))
await denied(a.set('friendCodes/' + b.code, a.uid))
await denied(a.update({ ['friendCards/' + a.uid + '/code']: extra, ['friendCodes/' + extra]: a.uid }))
await denied(a.get('friendCodes'))
assert.equal(await a.get('friendCodes/' + b.code), b.uid)
await denied(a.set('friendCards/' + a.uid, { ...a.card, note: 'x' }))
await denied(a.set('friendCards/' + a.uid, { ...a.card, name: '가'.repeat(13) }))
console.log('친구 코드 중복과 목록 조회, 잘못된 소개 차단 확인')

// 친구가 아니면 이름과 접속 상태를 읽거나 혼자 친구를 맺을 수 없다.
await b.set('presence/' + b.uid, { last: at, sessions: { s1: at } })
await denied(a.get('presence/' + b.uid))
await denied(a.get('friendCards/' + b.uid))
await denied(a.set('presence/' + b.uid + '/last', at))
await denied(b.set('presence/' + b.uid + '/last', 1))
const pair = (x, y) => ({ ['friends/' + x.uid + '/' + y.uid]: at, ['friends/' + y.uid + '/' + x.uid]: at })
await denied(a.update(pair(a, b)))
const ask = (from, to, code) => ({
  ['friendRequests/' + to.uid + '/' + from.uid]: { ...from.face, code, at },
  ['friendSent/' + from.uid + '/' + to.uid]: { code, at },
})
await denied(a.update(ask(a, b, c.code)))
await a.update(ask(a, b, b.code))
await denied(a.update(pair(a, b)))
await denied(c.get('friendRequests/' + b.uid))
await denied(c.set('friendRequests/' + b.uid + '/' + a.uid, null))
await denied(b.set('friends/' + b.uid + '/' + a.uid, at))
console.log('요청 코드 확인, 일방적인 친구 맺기와 남의 요청 접근 차단 확인')

await b.update({
  ...pair(a, b),
  ['friendRequests/' + b.uid + '/' + a.uid]: null,
  ['friendSent/' + a.uid + '/' + b.uid]: null,
})
assert.ok((await a.get('presence/' + b.uid)).last > 0)
assert.equal((await a.get('friendCards/' + b.uid)).name, 'b')
await denied(c.get('presence/' + b.uid))
await denied(a.get('friends/' + b.uid))
await denied(a.update(ask(a, b, b.code)))
await a.update({ ['friends/' + a.uid + '/' + b.uid]: null, ['friends/' + b.uid + '/' + a.uid]: null })
await denied(a.get('presence/' + b.uid))
await denied(b.get('presence/' + a.uid))
console.log('수락한 친구만 접속 상태 조회, 삭제 뒤 즉시 차단 확인')
// 콘솔 수정 칸은 본인만 읽고 쓰며 정해진 이름과 숫자만 받는다.
const row = { 수정: { 골드: 1 }, 확인: { 골드: 1 }, 정보: { 닉네임: 'a', 친구코드: a.code, 레벨: 1 } }
await a.set('players/' + a.uid, row)
await denied(b.get('players/' + a.uid))
await denied(b.set('players/' + a.uid, row))
await denied(a.get('players'))
await denied(a.set('players/' + a.uid + '/수정/골드', '많이'))
await denied(a.set('players/' + a.uid + '/수정/칭호', 25))
await denied(a.set('players/' + a.uid + '/수정/없는칸', 1))
console.log('콘솔 수정 칸의 본인 확인과 값 제한 확인')

// 운영자는 다른 사람의 수정 칸만 고칠 수 있고, 앱에서는 아무도 운영자를 정할 수 없다.
await denied(c.set('admins/' + c.uid, true))
await denied(a.get('admins/' + c.uid))
const grant = await fetch(`http://127.0.0.1:9000/admins/${c.uid}.json?ns=demo-acorn-default-rtdb`, {
  method: 'PUT',
  headers: { Authorization: 'Bearer owner' },
  body: 'true',
})
assert.ok(grant.ok)
assert.ok((await c.get('players'))[a.uid])
await c.set('players/' + a.uid + '/수정/골드', 5)
await denied(c.set('players/' + a.uid + '/수정/골드', -1))
await c.set('players/' + a.uid + '/수정/업적목록', '1'.repeat(125))
await c.set('players/' + a.uid + '/수정/장비목록', '01'.repeat(29))
await denied(c.set('players/' + a.uid + '/수정/장비목록', '2'))
await c.set('players/' + a.uid + '/수정/강화목록', '0,12,99' + ',0'.repeat(80))
await c.set('players/' + a.uid + '/수정/아이템목록', Array(60).fill(999999).join())
for (const bad of ['1000000', '1,', '-1', '1,,2', 5]) await denied(c.set('players/' + a.uid + '/수정/강화목록', bad))
for (const bad of ['1000000', 'a', Array(300).fill(999999).join()]) await denied(c.set('players/' + a.uid + '/수정/아이템목록', bad))
await denied(b.set('players/' + a.uid + '/수정/아이템목록', '5'))
await denied(c.set('players/' + a.uid + '/수정/업적목록', '1'.repeat(99)))
await denied(c.set('players/' + a.uid + '/수정/칭호목록', '2'.repeat(24)))
await denied(c.set('players/' + a.uid + '/확인/골드', 5))
await denied(c.set('players/' + a.uid + '/정보/닉네임', 'x'))
await denied(c.set('players/' + a.uid + '/수정', null))
await denied(c.set('players/' + b.uid + '/수정/골드', 5))
await denied(c.set('admins/' + b.uid, true))
await denied(c.get('villages/' + a.uid))
await denied(b.set('players/' + a.uid + '/수정/골드', 5))
console.log('운영자만 다른 사람의 숫자 수정, 운영자 임의 지정 차단 확인')
process.exit(0)
