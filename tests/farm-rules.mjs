// 에뮬레이터에서 농장 방문의 읽기와 쓰기 권한을 확인한다.
import assert from 'node:assert/strict'
import { initializeApp } from 'firebase/app'
import { getAuth, connectAuthEmulator, signInWithCredential, GoogleAuthProvider } from 'firebase/auth'
import { getDatabase, connectDatabaseEmulator, ref, set, get, update, serverTimestamp } from 'firebase/database'
const run = Date.now().toString(36)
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
  const face = { name, icon: '0', wear: '010', honor: 0 }
  return {
    uid,
    face,
    get: (path) => get(ref(db, path)).then((s) => s.val()),
    set: (path, value) => set(ref(db, path), value),
    update: (value) => update(ref(db), value),
  }
}
const denied = (task) => assert.rejects(task, /permission.denied/i)
const [a, b, c] = await Promise.all(['a', 'b', 'c'].map(user))
const at = serverTimestamp()
const farm = 'farms/' + a.uid + '/'
const bed = (id) => ({ kind: id ? '0' : 'e', id, from: id, to: id && id + 9 })
const home = (gate, id = 7) => ({ ...a.face, gate, level: 1, lots: '010000', decor: '000', at, beds: { 0: bed(id), 1: bed(0) } })
const seat = (u, x = 500) => ({ ...u.face, x, y: 900, step: 1, act: 'walk', say: 0, at })
// 친구 맺기는 tests/friend-rules.mjs에서 따로 보므로 여기서는 관리자 권한으로 만든다.
const befriend = (on) =>
  fetch(`http://127.0.0.1:9000/friends/${a.uid}/${b.uid}.json?ns=demo-acorn-default-rtdb`, {
    method: on ? 'PUT' : 'DELETE',
    headers: { Authorization: 'Bearer owner' },
    ...(on && { body: '1' }),
  })
await befriend(true)
// 대화는 농장에 와 있는 사람과 주인만 읽고 쓴다.
const chat = 'farmChat/' + a.uid
const line = (u, n = 0) => ({ uid: u.uid, id: '0123456789abcdef', name: 'x', icon: '0', wear: '010', text: '안녕', n, at })

// 문이 닫히면 친구도 못 들어오고, 친구만 열면 친구만, 모두 열면 누구나 들어온다.
await a.set(farm + 'home', home(0))
await denied(b.get(farm + 'home'))
await denied(b.set(farm + 'guests/' + b.uid, seat(b)))
await a.set(farm + 'home', home(1))
assert.equal((await b.get(farm + 'home')).name, 'a')
await denied(c.get(farm + 'home'))
await denied(c.set(farm + 'guests/' + c.uid, seat(c)))
await denied(b.set(farm + 'home', home(2)))
await denied(b.get(chat))
await denied(b.set(chat + '/' + b.uid + '/0', line(b)))
await b.set(farm + 'guests/' + b.uid, seat(b))
await b.set(chat + '/' + b.uid + '/0', line(b))
await a.set(chat + '/' + a.uid + '/0', line(a))
assert.equal(Object.keys(await b.get(chat)).length, 2)
await denied(c.get(chat))
await denied(b.set(chat + '/' + a.uid + '/1', line(b, 1)))
await denied(b.set(chat, null))
await b.set(chat + '/' + b.uid, null)
await b.set(farm + 'guests/' + b.uid, null)
await denied(b.set(farm + 'home/gate', 2))
await denied(a.set(farm + 'home', { ...home(1), note: 'x' }))
await denied(a.set(farm + 'home', { ...home(1), lots: '999999' }))
console.log('농장 문 세 단계와 남의 농장 수정 차단 확인')

// 농장에 들어온 손님만, 지금 자라는 나무에, 한 번만 물을 준다.
await denied(b.set(farm + 'water/0/' + b.uid, 7))
await b.set(farm + 'guests/' + b.uid, seat(b))
await denied(b.set(farm + 'guests/' + c.uid, seat(c)))
await denied(b.set(farm + 'guests/' + b.uid, seat(b, 5000)))
await denied(b.set(farm + 'water/0/' + b.uid, 8))
await denied(b.set(farm + 'water/1/' + b.uid, 0))
await b.set(farm + 'water/0/' + b.uid, 7)
await denied(b.set(farm + 'water/0/' + b.uid, 7))
await denied(b.set(farm + 'water/0/' + c.uid, 7))
await denied(a.set(farm + 'water/0/' + a.uid, 7))
await a.set(farm + 'home', home(1, 70))
await b.set(farm + 'water/0/' + b.uid, 70)
console.log('손님의 물 주기는 나무마다 한 번, 자기 농장과 대신 주기 차단 확인')

// 선물은 정해진 물건을 한 사람이 하나만 두고, 주인만 치운다. 방명록은 정해진 인사만 남긴다.
const gift = { item: 'berry', n: 1, name: 'b', at }
await denied(b.set(farm + 'gifts/' + b.uid, { ...gift, n: 99 }))
await denied(b.set(farm + 'gifts/' + b.uid, { ...gift, item: 'gold_bar' }))
await b.set(farm + 'gifts/' + b.uid, gift)
await denied(b.set(farm + 'gifts/' + b.uid, gift))
await denied(b.set(farm + 'gifts/' + b.uid, null))
await a.set(farm + 'gifts/' + b.uid, null)
await b.set(farm + 'gifts/' + b.uid, gift)
const { honor: _, ...face } = b.face
await denied(b.set(farm + 'book/' + b.uid, { ...face, note: '자유 글', at }))
await denied(b.set(farm + 'book/' + b.uid, { ...face, note: 8, at }))
await b.set(farm + 'book/' + b.uid, { ...face, note: 3, at })
await denied(c.set(farm + 'book/' + b.uid, null))
await a.set(farm + 'book/' + b.uid, null)
console.log('선물 수량과 종류, 정해진 방명록 인사, 주인의 정리 확인')

// 주인은 손님을 배웅할 수 있고, 배웅받거나 친구가 끊기면 더 손댈 수 없다.
await a.set(farm + 'guests/' + b.uid, null)
await denied(b.set(farm + 'book/' + b.uid, { ...face, note: 1, at }))
await b.set(farm + 'guests/' + b.uid, seat(b))
await befriend(false)
await denied(b.get(farm + 'home'))
await denied(b.set(farm + 'guests/' + b.uid, seat(b)))
await b.set(farm + 'guests/' + b.uid, null)
await denied(b.get(chat))
await a.set(chat, null)

// 모두에게 연 농장만 목록에 오른다.
const card = { ...face, name: 'a', level: 1, at }
await denied(a.set('openFarms/' + a.uid, card))
await a.update({ [farm + 'home']: home(2), ['openFarms/' + a.uid]: card })
assert.ok((await c.get('openFarms'))[a.uid])
await c.set(farm + 'guests/' + c.uid, seat(c))
await denied(c.set('openFarms/' + a.uid, null))
await a.update({ [farm + 'home']: home(0), ['openFarms/' + a.uid]: null })
await denied(c.get(farm + 'home'))
console.log('배웅과 친구 삭제 뒤 차단, 모두에게 연 농장 목록 확인')
process.exit(0)
