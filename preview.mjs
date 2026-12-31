// 로컬 시연 전용. 호스팅에는 public 폴더만 배포한다.
import { roster } from './public/party.mjs'
import { dungeonResult } from './public/dungeon.mjs'
import { advance, kinds } from './public/festival.mjs'
import { crew, validHome } from './public/team.mjs'
import { reduce, pack, unpack } from './public/boss.mjs'
import { createServer } from 'node:http'
import { randomUUID } from 'node:crypto'
import { createReadStream, statSync } from 'node:fs'
import { extname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
const root = fileURLToPath(new URL('./public/', import.meta.url))
const rooms = Object.create(null)
function release(client) {
  const group = rooms[client.room]
  delete group.players[client.seat]
  if (!Object.keys(group.players).length) delete rooms[client.room]
}
const talks = new WeakMap()
const clients = new Map()
const expire = () => {
  for (const [key, s] of clients) {
    if (Date.now() - s.active > 30000) {
      release(s)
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
    (!validHome(home) ||
      Object.keys(home).length !== 13 ||
      typeof home.wear !== 'string' ||
      !/^[0-5][0-3][0-3]$/.test(home.wear) ||
      !Number.isInteger(home.honor) ||
      !Number.isInteger(home.level) ||
      !['idle', 'walk', 'wave', 'water', 'mine', 'fish', 'plant', 'gather', 'attack'].includes(
        home.action,
      ) ||
      ![home.x, home.y, home.gems, home.step].every(Number.isInteger) ||
      home.x < 8 ||
      home.x > 92 ||
      home.y < 32 ||
      home.y > 90 ||
      home.gems < 0 ||
      home.gems > 5 ||
      home.step < 0 ||
      home.step > 999999)
  )
    throw Error('INPUT')
  const client = clients.get(key)
  if (client) client.active = Date.now()
  if (action === 'join') {
    const { create, tag } = payload
    if (
      !/^r[1-9][0-9]{0,3}$/.test(room) ||
      typeof room !== 'string' ||
      !/^\d$/.test(icon) ||
      typeof icon !== 'string' ||
      typeof tag !== 'string' ||
      !/^[a-f0-9]{16}$/.test(tag) ||
      home.gems !== 0
    )
      throw Error('INPUT')
    if (create) {
      if (!['fair', 'tree', 'farm', 'hunt', 'dungeon', 'town', 'boss'].includes(create))
        throw Error('INPUT')
      if (rooms[room]) throw Error('STALE')
      rooms[room] = { topic: create, tag, players: {} }
    }
    if (rooms[room]?.tag !== tag || rooms[room].started) throw Error('STALE')
    const uid = randomUUID(),
      secret = randomUUID()
    const { players } = rooms[room]
    const seat = ['0', '1', '2', '3', '4', '5'].find((i) => !players[i])
    if (!seat) throw Error('FULL')
    players[seat] = {
      ...home,
      joined: Date.now(),
      ready: false,
      uid,
      icon,
      tag,
      place: rooms[room].topic,
      emote: '',
      at: Date.now(),
    }
    clients.set(secret, { room, seat, uid, active: Date.now() })
    return { key: secret, uid, seat, rooms }
  }
  if (action === 'list' && !key) return { rooms }
  if (!client) throw Error('LOST')
  const group = rooms[client.room]
  const self = group.players[client.seat]
  self.at = Date.now()
  if (action === 'ready') {
    if (group.started || typeof payload.ready !== 'boolean') throw Error('STALE')
    self.ready = payload.ready
  }
  if (action === 'start') {
    const list = roster(group, Date.now())
    if (!list || list.host !== client.seat) throw Error('STALE')
    group.started = list
  }
  if (!group.started && ['help', 'play', 'festival', 'boss'].includes(action)) throw Error('STALE')
  if (action === 'leave') {
    clients.delete(key)
    release(client)
  }
  if (action === 'presence') {
    if (
      !['dungeon', 'tree', 'town', 'farm', 'visit', 'hunt', 'boss', 'fair', ...kinds].includes(place) ||
      !['', 'hello', 'thanks', 'ready'].includes(emote)
    )
      throw Error('INPUT')
    if (typeof icon !== 'string' || !/^[0-9]$/.test(icon)) throw Error('INPUT')
    if (
      home.gems !== self.gems &&
      (!group.started ||
        group.cleared ||
        home.gems !== self.gems + 1 ||
        place !== 'dungeon' ||
        home.action !== 'mine')
    )
      throw Error('STALE')
    Object.assign(self, { ...home, icon, place, emote })
    if (!group.cleared && home.gems > 0) {
      const result = dungeonResult(group, Date.now())
      if (result) group.cleared = result
    }
  }
  if (action === 'chat') {
    const { id, name, text, mark } = payload.message
    if (
      !/^[a-f0-9]{16}$/.test(id) ||
      typeof name !== 'string' ||
      typeof text !== 'string' ||
      !text ||
      text.length > 60 ||
      !(mark === undefined || (Number.isInteger(mark) && mark >= 0 && mark <= 7))
    )
      throw Error('INPUT')
    const lines = talks.get(group) || []
    talks.set(group, [...lines, { id, name, text, mark, icon: self.icon, wear: self.wear, uid: client.uid, at: Date.now() }].slice(-60))
  }
  if (action === 'help') {
    const other = group.players[peer]
    if (!other || other === self || !other.uid) throw Error('STALE')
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
  }
  if (action === 'boss') {
    const live = Object.keys(group.players)
    const next = reduce(unpack(group.boss), payload.move || {}, {
      seat: client.seat,
      uid: client.uid,
      size: crew(group.started),
      live,
      now: Date.now(),
    })
    group.boss = { ...pack(next), n: (group.boss?.n || 0) + 1, uid: client.uid, seat: client.seat, at: Date.now() }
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
  // 대화는 같은 방 사람에게만 돌려준다.
  return { rooms, chat: talks.get(group) || [] }
}
const types = {
  '.mjs': 'text/javascript',
  '.js': 'text/javascript',
  '.html': 'text/html',
  '.css': 'text/css',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
}
createServer(async (req, res) => {
  if (!URL.canParse(req.url, 'http://localhost')) {
    res.writeHead(400)
    res.end()
    return
  }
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
        JSON.stringify({
          error: ['STALE', 'LOST', 'FULL'].includes(e.message) ? e.message : 'INPUT',
        }),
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
}).listen(Number(process.env.PORT) || 3000, process.env.HOST || '0.0.0.0')
