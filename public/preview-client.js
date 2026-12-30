export async function connect(notify, network) {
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
    }
    return result
  }
  await request('list')
  setInterval(() => {
    if (key || document.querySelector('#party[open]')) request('list').catch(() => {})
  }, 1000)
  addEventListener('pagehide', () => {
    if (key) navigator.sendBeacon('/_party', JSON.stringify({ action: 'leave', key }))
  })
  return {
    async join(room, icon, home) {
      return (await request('join', { room, icon, home })).seat
    },
    async leave() {
      await request('leave')
    },
    presence: (place, emote, home) => request('presence', { place, emote, home }),
    help: (peer, plot, rev, crop) => request('help', { peer, plot, rev, crop }),
    hunt: (n, peer, move) => request('hunt', { n, peer, move }),
    festival: (kind, n, peer, move) => request('festival', { kind, n, peer, move }),
    play: (n) => request('play', { n }),
  }
}
