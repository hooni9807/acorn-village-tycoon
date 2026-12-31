export async function connect(notify, network) {
  let changing = false
  let hear
  let key,
    uid,
    poll = 0,
    version = 0
  async function request(action, data = {}) {
    const v = ++version
    let result
    try {
      const r = await fetch('/_party', {
        method: 'POST',
        body: JSON.stringify({ key, action, ...data }),
        signal: AbortSignal.timeout(6500),
      })
      result = await r.json()
    } catch (e) {
      network(false)
      throw e
    }
    if (result.error) {
      if (result.error === 'LOST') {
        key = uid = null
        notify({}, null, 0)
      }
      throw Error(result.error)
    }
    if (action === 'join') {
      key = result.key
      uid = result.uid
    }
    if (action === 'leave') key = uid = null
    if (v >= poll) {
      poll = v
      network(true)
      notify(result.rooms, uid, 0)
      if (result.chat) hear?.(result.chat)
    }
    return result
  }
  await request('list')
  setInterval(() => {
    if (!changing && (key || document.querySelector('#party[open]')))
      request('list').catch(() => {})
  }, 350)
  addEventListener('pagehide', () => {
    if (key) navigator.sendBeacon('/_party', JSON.stringify({ action: 'leave', key }))
  })
  return {
    async join(room, icon, home, create, tag) {
      changing = true
      try {
        return (await request('join', { room, icon, home, create, tag })).seat
      } finally {
        changing = false
      }
    },
    async leave() {
      changing = true
      try {
        await request('leave')
      } finally {
        changing = false
      }
    },
    ready: (ready) => request('ready', { ready }),
    start: () => request('start'),
    presence: (place, emote, home, icon) => request('presence', { place, emote, home, icon }),
    talk(receive) {
      hear = receive
      return { send: (message) => request('chat', { message }), stop: () => (hear = null) }
    },
    boss: (move) => request('boss', { move }),
    festival: (kind, n, peer, move) => request('festival', { kind, n, peer, move }),
  }
}
