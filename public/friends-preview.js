// 체험 계정 전용. 서버에 연결하지 않고 이 화면 안에서만 바뀌는 예시 친구를 보여 준다.
export async function friends(notify, seed) {
  const hour = 3600000,
    t = Date.now()
  const pal = (name, icon, wear, honor, level, rate, online, ago) => ({
    card: { name, icon, wear, honor, level, rate },
    online,
    last: t - ago,
    ready: true,
  })
  const state = {
    uid: 'preview',
    me: { ...seed, code: 'TRYACRN2', name: '체험 숲지기' },
    list: {
      a: pal('예시 루루', '1', '120', 3, 9, 0.24, true, 0),
      b: pal('예시 마루', '2', '030', 9, 14, 0.41, false, 3 * hour + 1),
      c: pal('예시 단풍', '6', '312', 0, 4, 0.12, false, 52 * hour),
    },
    requests: {
      d: { name: '예시 콩이', icon: '4', wear: '510', honor: 0, level: 6, at: t - 25 * 60000 },
    },
    sent: {},
    connected: true,
    loaded: true,
    offset: 0,
  }
  const publish = () => queueMicrotask(() => notify(state))
  publish()
  return {
    async add(code) {
      if (code === state.me.code) throw Error('SELF')
      if (Object.values(state.sent).some((s) => s.code === code)) throw Error('ALREADY')
      state.sent[code] = { code, at: Date.now() }
      publish()
      return 'sent'
    },
    async accept(id) {
      const { name, icon, wear, honor, level } = state.requests[id]
      state.list[id] = pal(name, icon, wear, honor, level, 0.15, true, 0)
      delete state.requests[id]
      publish()
    },
    async dismiss(id) {
      delete state.requests[id]
      delete state.sent[id]
      publish()
    },
    async remove(id) {
      delete state.list[id]
      publish()
    },
    async card(change) {
      Object.assign(state.me, change)
      publish()
    },
    async stop() {},
  }
}
