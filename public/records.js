// 파이어베이스 콘솔의 players/사용자ID/수정 칸과 게임의 숫자를 서로 맞춘다.
window.Records = (() => {
  if (window.villageAccount.preview) return { stop() {} }
  const R = S.rest
  // 이름: [최댓값, 읽기, 쓰기]. 이름과 최댓값은 database.rules.json과 같아야 한다.
  const fields = {
    골드: [1e12, () => S.gold, (n) => (S.gold = n)],
    도토리: [1e9, () => S.nuts, (n) => (S.nuts = n)],
    쿠키: [1e9, () => S.cookies, (n) => (S.cookies = n)],
    칭호목록: [24, () => window.Awards.bits(), (id, on) => window.Awards.grant(id, on)],
    업적목록: [125, () => window.Feats.bits(), (id, on) => window.Feats.grant(id, on)],
    장비목록: [Raid.gear.length, () => Raid.gear.map((_, i) => Number(!!S.raid.items[i])).join(''), (id, on) => Raid.give(S.raid, id - 1, on)],
    칭호: [24, () => window.Awards.equipped(), (n) => window.Awards.give(n)],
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
  // 목록은 번호 순서대로 달성은 1, 미달성은 0을 적은 글자다.
  const lists = { 칭호목록: 24, 업적목록: 125, 장비목록: Raid.gear.length }
  const values = () =>
    Object.fromEntries(
      Object.entries(fields).map(([key, [max, read]]) => [
        key,
        lists[key] ? read() : Math.min(max, Math.max(0, Math.floor(read() || 0))),
      ]),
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
      if (lists[key]) {
        if (!new RegExp('^[01]{1,' + max + '}$').test(edit[key])) continue
        // 운영자가 바꾼 자리만 따른다. 그사이 게임에서 달성한 것은 지우지 않는다.
        // 목록이 짧던 때의 기록은 뒤를 0으로 채워 읽는다.
        const before = String(seen[key] || '').padEnd(max, '0')
        const moved = [...edit[key].padEnd(max, '0')].flatMap((bit, i) => (bit === before[i] ? [] : [[i + 1, bit === '1']]))
        for (const [id, on] of moved) write(id, on)
        const given = moved.filter(([, on]) => on).length
        const name = key.slice(0, 2)
        if (given) changed.push(name + ' ' + given + '개 부여')
        if (moved.length > given) changed.push(name + ' ' + (moved.length - given) + '개 회수')
        continue
      }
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
    limits: Object.fromEntries(Object.entries(fields).flatMap(([key, [max]]) => (lists[key] ? [] : [[key, max]]))),
    lists,
    stop() {
      clearInterval(timer)
      api?.stop()
      api = null
    },
  }
})()
