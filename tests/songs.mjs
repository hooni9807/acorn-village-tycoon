// 악보 검사: 박자가 맞는지, 화음을 읽을 수 있는지, 가락이 화음과 어울리는지 본다.
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const window = {}
new Function('window', readFileSync(new URL('../public/songs.js', import.meta.url), 'utf8'))(window)
const music = readFileSync(new URL('../public/music.js', import.meta.url), 'utf8')
const semis = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }
const kinds = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11] }
const pc = (k, s) => (semis[k] + (s === '#' ? 1 : s === 'b' ? -1 : 0) + 12) % 12
const names = new Set()
for (const [key, song] of Object.entries(window.Songs)) {
  assert(!names.has(song.name), song.name + ' 이름이 겹쳐요')
  names.add(song.name)
  assert(new RegExp(`(^|\\W)${song.style}\\(o,`).test(music), `${key}: 편곡 ${song.style}이 없어요`)
  for (const who of song.lead) assert(music.includes(`    ${who}(o, m, at, long)`), `${key}: 악기 ${who}가 없어요`)
  let strong = 0,
    fits = 0
  for (const [part, bars] of [['a', song.a], ['b', song.b]]) {
    assert.equal(bars.length, 8, `${key}.${part}: 여덟 마디가 아니에요`)
    bars.forEach(([harmony, melody], i) => {
      const where = `${key}.${part}[${i}] ${harmony} | ${melody}`
      const chords = harmony.split(' ').map((c) => {
        const [, k, s, kind] = /^([A-G])([#b]?)(.*)$/.exec(c)
        assert(kinds[kind], where)
        return kinds[kind].map((n) => (pc(k, s) + n) % 12)
      })
      let at = 0
      for (const x of melody.split(' ')) {
        const m = /^(?:([A-G])([#b]?)([4-6])|-)\/(\d*\.?\d+)$/.exec(x)
        assert(m, where)
        if (m[1] && at % 1 === 0) {
          strong++
          const now = chords[Math.floor((at / song.beats) * chords.length)]
          if (now.includes(pc(m[1], m[2]))) fits++
        }
        at += Number(m[4])
      }
      assert.equal(at, song.beats, '박자가 맞지 않아요: ' + where)
    })
  }
  assert(fits / strong > 0.72, `${key}: 정박의 ${Math.round((100 * fits) / strong)}%만 화음과 맞아요`)
}
// 화면마다 고르는 곡이 모두 악보에 있어야 한다.
const chosen = music.slice(music.indexOf('const places = {'), music.indexOf('const left = {}'))
const used = new Set([...chosen.matchAll(/'([a-z]+)'/g)].map((m) => m[1]).filter((k) => window.Songs[k]))
for (const extra of ['hunt', 'world', 'battle']) used.add(extra)
for (const key of Object.keys(window.Songs)) assert(used.has(key), key + ' 곡을 트는 곳이 없어요')
console.log(`악보 ${names.size}곡 통과`)
