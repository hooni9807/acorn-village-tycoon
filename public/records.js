// 파이어베이스 콘솔의 players/사용자ID/수정 칸과 게임의 숫자를 서로 맞춘다.
window.Records = (() => {
  if (window.villageAccount.preview) return { stop() {} }
  const R = S.rest
  // 이름: [최댓값, 읽기, 쓰기]. 이름과 최댓값은 database.rules.json과 같아야 한다.
  const fields = {
    골드: [1e12, () => S.gold, (n) => (S.gold = n)],
    도토리: [1e9, () => S.nuts, (n) => (S.nuts = n)],
    쿠키: [1e9, () => S.cookies, (n) => (S.cookies = n)],
    칭호: [16, () => window.Awards.equipped(), (n) => window.Awards.give(n)],
    누적납품: [1e9, () => S.sold, (n) => (S.sold = n)],
    누적수확: [1e12, () => Orchard.stats().harvest || 0, (n) => (Orchard.stats().harvest = n)],
    만족한손님: [
      1e9,
      () => V.happy,
      (n) => {
        V.happy = n
        V.visits = Math.max(V.visits, n)
      },
    ],
    비옥한흙: [3, () => S.up[0], (n) => (S.up[0] = n)],
    화덕: [3, () => S.up[1], (n) => (S.up[1] = n)],
    반죽기: [3, () => S.up[2], (n) => (S.up[2] = n)],
    창고단계: [3, () => R.room, (n) => (R.room = n)],
    등불단계: [4, () => R.lamp, (n) => (R.lamp = n)],
    보호석: [1e6, () => S.raid.shards, (n) => (S.raid.shards = n)],
    물약: [1e6, () => S.raid.potions, (n) => (S.raid.potions = n)],
  }
  const values = () =>
    Object.fromEntries(
      Object.entries(fields).map(([key, [max, read]]) => [key, Math.min(max, Math.max(0, Math.floor(read() || 0)))]),
    )
  const info = () => {
    const me = window.Friends.me()
    return { 닉네임: me?.name || '', 친구코드: me?.code || '', 레벨: window.Status.level() }
  }
  let api,
    remote = null,
    working = false,
    last = '',
    next = 0,
    taken = {}
  // 콘솔에서 고친 칸만 게임에 넣는다.
  function follow() {
    const { 수정: edit = {}, 확인: seen = {} } = remote
    const changed = []
    for (const [key, [max, , write]] of Object.entries(fields)) {
      if (edit[key] === seen[key] || (key in taken && taken[key] === edit[key])) continue
      taken[key] = edit[key]
      const n = typeof edit[key] === 'string' && !edit[key].trim() ? NaN : Number(edit[key])
      // 지웠거나 숫자가 아니거나 범위를 벗어난 값은 넣지 않고 게임의 값으로 되돌린다.
      if (!Number.isFinite(n) || n < 0 || n > max) continue
      write(Math.floor(n))
      changed.push(key + ' ' + (key === '칭호' && n ? window.Awards.title(Math.floor(n)) : Math.floor(n).toLocaleString('ko-KR')))
    }
    if (changed.length)
      say('운영자가 바꿨어요 · ' + changed.slice(0, 2).join(', ') + (changed.length > 2 ? ' 외 ' + (changed.length - 2) + '개' : ''))
  }
  async function sync() {
    if (!api || !remote || working || window.villageAccount.paused) return
    working = true
    try {
      follow()
      const waiting = Object.keys(taken).length > 0
      const state = JSON.stringify([values(), info()])
      if (!waiting && (state === last || now() < next)) return
      // 마을 저장이 끝난 뒤에 받았다고 표시해야 중간에 꺼져도 수정이 사라지지 않는다.
      if (waiting && !(await window.villageAccount.settle())) return
      const done = { ...taken }
      const sent = JSON.stringify([values(), info()])
      const { committed } = await api.sync(values(), info(), done)
      if (!committed) return
      for (const key of Object.keys(done)) if (taken[key] === done[key]) delete taken[key]
      last = sent
      next = now() + 5000
    } catch {
      next = now() + 5000 // 연결이 돌아오면 다시 맞춘다.
    } finally {
      working = false
    }
  }
  import('./realtime.js').then(({ records }) => {
    api = records((data) => {
      remote = data
      if (!main.inert) sync()
    })
  })
  const timer = setInterval(() => main.inert || sync(), 1000)
  return {
    limits: Object.fromEntries(Object.entries(fields).map(([key, [max]]) => [key, max])),
    stop() {
      clearInterval(timer)
      api?.stop()
      api = null
    },
  }
})()
