// 체험 계정 전용. 서버 없이 예시 친구의 농장과 놀러 온 손님을 보여 준다.
export async function farms(notify) {
  const t = Date.now()
  const bed = (kind, id = 0, from = 0, to = 0) => ({ kind, id, from, to })
  const farm = (name, icon, wear, honor, level, lots, decor, gate, beds) => ({
    home: { gate, name, icon, wear, honor, level, lots, decor, at: t, beds: Object.fromEntries(beds.map((b, i) => [i, b])) },
    guests: {},
    water: {},
    gifts: {},
    book: {},
  })
  const world = {
    a: farm('예시 루루', '1', '120', 3, 9, '123450', '111', 1, [bed('1', 11, t - 9e3, t + 9e4), bed('0', 12, t - 6e4, t - 1), bed('2', 13, t - 4e4, t + 3e4), bed('1', 14, t - 1e3, t + 12e4), bed('e'), bed('x')]),
    b: farm('예시 마루', '2', '030', 9, 14, '312453', '101', 1, [0, 1, 2, 0, 1, 2].map((k, i) => bed(String(k), 21 + i, t - 7e4, t - 1))),
    c: farm('예시 단풍', '6', '312', 0, 4, '120300', '000', 0, [bed('0', 31, t - 1e3, t + 9e4), bed('e'), bed('e'), bed('e'), bed('x'), bed('x')]),
    z: farm('예시 하늘이', '9', '221', 6, 11, '532141', '110', 2, [bed('2', 41, t - 2e4, t + 6e4), bed('2', 42, t - 5e4, t + 9e3), bed('1', 43, t - 5e4, t - 1), bed('0', 44, t - 4e3, t + 8e4), bed('e'), bed('x')]),
  }
  world.a.guests.a = { name: '예시 루루', icon: '1', wear: '120', honor: 3, x: 330, y: 600, step: 1, act: 'idle', say: 0, at: t }
  world.a.water[1] = { b: 12, z: 12 }
  world.a.book.b = { name: '예시 마루', icon: '2', wear: '030', note: 1, at: t - 3e6 }
  world.b.water[2] = { a: 23 }
  const me = 'preview'
  const own = (world[me] = { guests: {}, water: {}, gifts: {}, book: {} })
  const { name, icon, wear, honor, level } = world.z.home
  const state = { uid: me, own: { ...own, ready: true }, open: { z: { name, icon, wear, level, at: t } }, connected: true, offset: 0 }
  const publish = () => queueMicrotask(() => notify(state))
  let trip, acting
  const tell = (host) => {
    if (host === me) {
      state.own = { ...world[me], ready: true }
      publish()
    }
    if (trip?.host === host) {
      const { receive } = trip
      queueMicrotask(() => receive(structuredClone(world[host])))
    }
  }
  const leave = async () => {
    clearInterval(acting)
    if (!trip) return
    const { host } = trip
    delete world[host].guests[me]
    trip = null
    tell(host)
  }
  let called = false
  publish()
  return {
    async home(home) {
      world[me].home = { ...home, at: Date.now() }
      tell(me)
      if (called || !home.gate) return
      // 문을 열면 예시 손님이 한 번 놀러 와 물과 선물, 방명록을 남긴다.
      called = true
      setTimeout(() => {
        const { name, icon, wear, honor } = world.a.home
        own.guests.a = { name, icon, wear, honor, x: 420, y: 960, step: 1, act: 'wave', say: 1, at: Date.now() }
        const [plot, b] = Object.entries(world[me].home.beds).find(([, b]) => b.id) || []
        if (b) own.water[plot] = { a: b.id }
        own.gifts.a = { item: 'berry', n: 1, name, at: Date.now() }
        own.book.a = { name, icon, wear, note: 0, at: Date.now() }
        tell(me)
        // 손님은 농장을 천천히 돌아다닌다.
        const path = [[300, 800, 'walk'], [300, 800, 'water'], [560, 990, 'walk'], [700, 820, 'walk'], [700, 820, 'wave'], [420, 960, 'walk']]
        let n = 0
        setInterval(() => {
          const [x, y, act] = path[n++ % path.length]
          Object.assign(own.guests.a, { x, y, act, step: own.guests.a.step + 1, at: Date.now() })
          tell(me)
        }, 3000)
      }, 9000)
    },
    async host(look) {
      if (trip?.host === me) return
      if (look) own.guests[me] = { ...look, at: Date.now() }
      else delete own.guests[me]
    },
    browse() {},
    peek: async (peer) => (world[peer]?.home?.gate ? structuredClone(world[peer].home) : null),
    async enter(host, look, receive, lost) {
      await leave()
      if (!world[host]?.home || (host !== me && !world[host].home.gate)) throw Error('CLOSED')
      trip = { host, receive, lost }
      world[host].guests[me] = { ...look, at: Date.now() }
      tell(host)
      const h = world[host].guests[host]
      if (h && host !== me) {
        let n = 0
        acting = setInterval(() => {
          const spots = [[420, 960], [600, 800], [330, 600], [700, 990]]
          const [x, y] = spots[n % 4]
          Object.assign(h, { x, y, step: h.step + 1, act: 'walk', say: n % 4 ? 0 : 1 + ((n / 4) % 6), at: Date.now() })
          n++
          tell(host)
        }, 3800)
      }
    },
    async move(look) {
      if (!trip) return
      world[trip.host].guests[me] = { ...look, at: Date.now() }
      tell(trip.host)
    },
    leave,
    // 예시 친구가 몇 마디 대답한다.
    talk(host, receive) {
      let lines = [],
        timer
      const add = (uid, { name, icon, wear }, text, mark) => {
        const id = Array.from(crypto.getRandomValues(new Uint8Array(8)), (x) => x.toString(16).padStart(2, '0')).join('')
        lines = [...lines, { id, uid, name, icon, wear, text, ...(mark != null && { mark }), at: Date.now() }]
        receive(lines)
      }
      queueMicrotask(() => receive(lines))
      const answers = [['어서 와요! 반가워요', null], ['고마워!', 2], ['천천히 구경하고 가요', null], ['ㅋㅋㅋ', 3]]
      let n = 0
      return {
        async send(message) {
          lines = [...lines, { ...message, uid: me, at: Date.now() }]
          receive(lines)
          const [id, g] = Object.entries(world[host].guests).find(([id]) => id !== me) || []
          if (g) timer = setTimeout(() => add(id, g, ...answers[n++ % answers.length]), 1400)
        },
        stop: () => clearTimeout(timer),
      }
    },
    async water(plot, id) {
      ;(world[trip.host].water[plot] ??= {})[me] = id
      tell(trip.host)
    },
    async gift(gift) {
      if (world[trip.host].gifts[me]) throw Error('ALREADY')
      world[trip.host].gifts[me] = { ...gift, at: Date.now() }
      tell(trip.host)
    },
    async note(note) {
      world[trip.host].book[me] = { ...note, at: Date.now() }
      tell(trip.host)
    },
    async claim(guest) {
      const gift = own.gifts[guest] || null
      delete own.gifts[guest]
      tell(me)
      return gift
    },
    async kick(guest) {
      delete own.guests[guest]
      tell(me)
    },
    async erase(guest) {
      delete own.book[guest]
      tell(me)
    },
  }
}
