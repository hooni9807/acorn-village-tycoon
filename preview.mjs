// 로컬 시연 전용. 호스팅에는 public 폴더만 배포한다.
import { advance, kinds } from './public/festival.mjs'
import { strike, validHome } from './public/team.mjs'
import { createServer } from 'node:http'
import { randomUUID } from 'node:crypto'
import { createReadStream, statSync } from 'node:fs'
import { extname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
const root = fileURLToPath(new URL('./public/', import.meta.url))
const rooms = Object.fromEntries(['1', '2', '3'].map((id) => [id, { players: {} }]))
const clients = new Map()
const expire = () => {
  for (const [key, s] of clients) {
    if (Date.now() - s.active > 30000) {
      delete rooms[s.room].players[s.seat]
      clients.delete(key)
    }
  }
}
setInterval(expire, 5000).unref()
function update(payload) {
  expire()
  const { action, key, n, room, icon, place, emote, home, peer, plot, rev, move, crop } = payload
  if (
    (action === 'join' || action === 'presence') &&
    (!validHome(home) || Object.keys(home).length !== (Object.hasOwn(home, 'honor') ? 6 : 5))
  )
    throw Error('INPUT')
  const client = clients.get(key)
  if (client) client.active = Date.now()
  if (action === 'join') {
    if (!['1', '2', '3'].includes(room) || !['0', '1', '2', '3', '4', '5'].includes(icon))
      throw Error('INPUT')
    const uid = randomUUID(),
      secret = randomUUID()
    const { players } = rooms[room]
    const seat = ['0', '1', '2', '3', '4', '5'].find((i) => !players[i])
    if (!seat) throw Error('FULL')
    players[seat] = { ...home, uid, icon, place: 'tree', emote: '', at: Date.now() }
    clients.set(secret, { room, seat, uid, active: Date.now() })
    return { key: secret, uid, seat, rooms }
  }
  if (action === 'list' && !key) return { rooms }
  if (!client) throw Error('LOST')
  const group = rooms[client.room]
  const self = group.players[client.seat]
  self.at = Date.now()
  if (action === 'leave') {
    clients.delete(key)
    delete group.players[client.seat]
  }
  if (action === 'presence') {
    if (
      !['tree', 'town', 'farm', 'visit', 'hunt', 'fair', ...kinds].includes(place) ||
      !['', 'hello', 'thanks', 'ready'].includes(emote)
    )
      throw Error('INPUT')
    Object.assign(self, {
      lots: home.lots,
      farm: home.farm,
      honor: home.honor,
      ack: home.ack,
      rev: home.rev,
      armed: home.armed,
      place,
      emote,
    })
  }
  if (action === 'help' || action === 'hunt') {
    const other = group.players[peer]
    if (!other || other === self || !other.uid) throw Error('STALE')
    if (action === 'help') {
      group.work ??= {}
      if (
        !Number.isInteger(plot) ||
        plot < 0 ||
        plot > 5 ||
        rev !== other.rev ||
        group.work[peer]?.rev === rev ||
        ['x', 'w'].includes(other.farm[plot]) ||
        other.farm[plot] !== crop
      )
        throw Error('STALE')
      group.work[peer] = { rev, plot, crop, seat: client.seat, uid: client.uid, at: Date.now() }
    } else {
      const last = group.hunt
      if (
        !self.armed ||
        !other.armed ||
        last?.uid === client.uid ||
        n !== (last?.n || 0) ||
        Date.now() - (last?.at || 0) < 500
      )
        throw Error('STALE')
      group.hunt = { ...strike(last, move), uid: client.uid, seat: client.seat, peer, at: Date.now() }
    }
  }
  if (action === 'festival') {
    const { kind } = payload
    const other = group.players[peer]
    if (
      !kinds.includes(kind) ||
      !other ||
      other === self ||
      other.place !== kind ||
      self.place !== kind ||
      typeof peer !== 'string' ||
      !/^[0-5]$/.test(peer)
    )
      throw Error('STALE')
    const events = (group.festival ??= {})
    if ((events[kind]?.n || 0) !== n) throw Error('STALE')
    events[kind] = advance(
      kind,
      events[kind],
      { uid: client.uid, seat: client.seat, peer },
      move,
      Date.now(),
    )
  }
  if (action === 'play') {
    const tree = group.tree
    if (
      Object.keys(group.players).length < 2 ||
      tree?.uid === client.uid ||
      n !== (tree?.n || 0) ||
      Date.now() - (tree?.at || 0) < 500
    )
      throw Error('STALE')
    group.tree = { n: n + 1, uid: client.uid, seat: client.seat, at: Date.now() }
  }
  return { rooms }
}
const types = {
  '.mjs': 'text/javascript',
  '.js': 'text/javascript',
  '.html': 'text/html',
  '.css': 'text/css',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
}
createServer(async (req, res) => {
  const pathname = new URL(req.url, 'http://localhost').pathname
  res.setHeader('Cache-Control', 'no-store')
  if (pathname === '/_party' && req.method === 'POST') {
    res.setHeader('Content-Type', 'application/json')
    try {
      let body = ''
      for await (const chunk of req) {
        body += chunk
        if (body.length > 1024) throw Error('INPUT')
      }
      const result = update(JSON.parse(body))
      res.end(JSON.stringify(result))
    } catch (e) {
      res.end(
        JSON.stringify({ error: ['STALE', 'LOST', 'FULL'].includes(e.message) ? e.message : 'INPUT' }),
      )
    }
    return
  }
  const path = resolve(root, pathname === '/' ? 'index.html' : pathname.slice(1))
  if (!path.startsWith(root) || !statSync(path, { throwIfNoEntry: false })?.isFile()) {
    res.writeHead(404)
    res.end()
    return
  }
  res.setHeader('Content-Type', types[extname(path)] || 'application/octet-stream')
  createReadStream(path).pipe(res)
}).listen(Number(process.env.PORT) || 3000, '0.0.0.0')
