// 배경음악. 음원 파일 없이 악보를 적어 두고 그 자리에서 연주한다. 가락과 편곡은 모두 이 게임을 위해 지었다.
window.Music = (() => {
  const M = (S.music ??= { on: sound, vol: 60 })
  // 악보는 songs.js에 있다.
  const songs = window.Songs
  const scale = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }
  const shift = { '#': 1, b: -1 }
  const kinds = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11] }
  const pitch = (text) => {
    const [, k, s, o] = /^([A-G])([#b]?)(\d)$/.exec(text)
    return 12 * (+o + 1) + scale[k] + (shift[s] || 0)
  }
  const hz = (midi) => 440 * 2 ** ((midi - 69) / 12)
  // 화음을 가운데 음역에 가까운 자리바꿈으로 펼친다.
  function chord(text) {
    const [, k, s, kind] = /^([A-G])([#b]?)(.*)$/.exec(text)
    const root = scale[k] + (shift[s] || 0)
    return { root: 36 + ((root + 12) % 12), notes: kinds[kind].map((n) => 55 + ((root + n - 55 + 120) % 12)).sort((a, b) => a - b) }
  }
  const tune = (text) => {
    let at = 0
    return text.split(' ').flatMap((x) => {
      const [name, long] = x.split('/')
      const note = { at, long: Number(long), midi: name === '-' ? 0 : pitch(name) }
      at += note.long
      return note.midi ? [note] : []
    })
  }

  // ── 악기 ─────────────────────────────────
  // 한 곡의 소리는 모두 bus로 모아 곡이 바뀔 때 함께 잦아든다. 메아리로 숲의 울림을 만든다.
  let hiss
  function stage(ctx, out) {
    const bus = ctx.createGain(),
      send = ctx.createGain(),
      echo = ctx.createDelay(1),
      back = ctx.createGain(),
      soft = ctx.createBiquadFilter()
    send.gain.value = 0.3
    echo.delayTime.value = 0.31
    back.gain.value = 0.34
    soft.type = 'lowpass'
    soft.frequency.value = 2100
    send.connect(echo).connect(soft)
    soft.connect(back).connect(echo)
    soft.connect(bus)
    bus.connect(out)
    if (hiss?.sampleRate !== ctx.sampleRate) {
      hiss = ctx.createBuffer(1, ctx.sampleRate * 0.4, ctx.sampleRate)
      const wave = hiss.getChannelData(0)
      for (let i = 0; i < wave.length; i++) wave[i] = Math.random() * 2 - 1
    }
    return { ctx, bus, send, live: true }
  }
  function tone(o, type, freq, at, long, volume, { rise = 0.006, cut = 0, wet = 1, hold = false, bend = 0 } = {}) {
    const { ctx } = o,
      osc = ctx.createOscillator(),
      amp = ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, at)
    if (bend) osc.frequency.exponentialRampToValueAtTime(bend, at + long)
    amp.gain.setValueAtTime(0.0001, at)
    amp.gain.exponentialRampToValueAtTime(volume, at + rise)
    if (hold) amp.gain.setValueAtTime(volume, at + Math.max(rise, long * 0.7))
    amp.gain.exponentialRampToValueAtTime(0.0001, at + long)
    let last = osc
    if (cut) {
      const low = ctx.createBiquadFilter()
      low.type = 'lowpass'
      low.frequency.setValueAtTime(cut, at)
      if (!hold) low.frequency.exponentialRampToValueAtTime(Math.max(220, cut / 5), at + long)
      last = last.connect(low)
    }
    last.connect(amp).connect(o.bus)
    if (wet) amp.connect(o.send)
    osc.start(at)
    osc.stop(at + long + 0.03)
    return osc
  }
  function brush(o, at, long, volume, low) {
    const s = o.ctx.createBufferSource(),
      f = o.ctx.createBiquadFilter(),
      g = o.ctx.createGain()
    s.buffer = hiss
    f.type = low > 3000 ? 'highpass' : 'bandpass'
    f.frequency.value = low
    g.gain.setValueAtTime(volume, at)
    g.gain.exponentialRampToValueAtTime(0.0001, at + long)
    s.connect(f).connect(g).connect(o.bus)
    s.start(at)
    s.stop(at + long + 0.02)
  }
  const lead = {
    bell(o, m, at, long) {
      tone(o, 'sine', hz(m), at, Math.max(0.7, long * 1.5), 0.17)
      tone(o, 'sine', hz(m) * 4, at, 0.16, 0.035)
      tone(o, 'triangle', hz(m) * 2, at, 0.3, 0.02)
    },
    flute(o, m, at, long) {
      const main = tone(o, 'sine', hz(m), at, long * 0.98 + 0.05, 0.125, { rise: 0.05, hold: true })
      tone(o, 'triangle', hz(m), at, long * 0.95 + 0.04, 0.045, { rise: 0.07, hold: true, cut: 2200 })
      // 긴 음은 끝을 살짝 떤다.
      if (long < 0.8) return
      const sway = o.ctx.createOscillator(),
        deep = o.ctx.createGain()
      sway.frequency.value = 5.2
      deep.gain.setValueAtTime(0, at)
      deep.gain.linearRampToValueAtTime(hz(m) * 0.006, at + long * 0.7)
      sway.connect(deep).connect(main.frequency)
      sway.start(at)
      sway.stop(at + long + 0.1)
    },
    pluck(o, m, at, long) {
      tone(o, 'triangle', hz(m), at, Math.max(0.45, long), 0.2, { cut: 3600 })
      tone(o, 'sawtooth', hz(m), at, 0.22, 0.03, { cut: 2600 })
    },
    // 목관: 둥글고 살짝 코맹맹이인 소리
    reed(o, m, at, long) {
      tone(o, 'square', hz(m), at, long * 0.92 + 0.03, 0.036, { rise: 0.03, hold: true, cut: 1500 })
      tone(o, 'sine', hz(m), at, long * 0.95 + 0.03, 0.1, { rise: 0.035, hold: true })
    },
    marimba(o, m, at, long) {
      tone(o, 'sine', hz(m), at, Math.max(0.32, long * 0.8), 0.2, { rise: 0.003 })
      tone(o, 'sine', hz(m) * 3.9, at, 0.07, 0.05, { rise: 0.002 })
    },
    harp(o, m, at, long) {
      tone(o, 'triangle', hz(m), at, Math.max(1.1, long * 1.7), 0.15, { cut: 3000 })
      tone(o, 'sine', hz(m) * 2, at, 0.6, 0.03)
    },
    // 합창: 조금씩 어긋난 두 소리가 겹친다.
    choir(o, m, at, long) {
      for (const off of [0.996, 1.004]) tone(o, 'triangle', hz(m) * off, at, long * 1.05 + 0.08, 0.068, { rise: Math.min(0.16, long / 3), hold: true, cut: 1700 })
      tone(o, 'sine', hz(m) / 2, at, long + 0.05, 0.035, { rise: 0.12, hold: true })
    },
    brass(o, m, at, long) {
      tone(o, 'sawtooth', hz(m), at, long * 0.94, 0.062, { rise: 0.02, hold: true, cut: 1900 })
      tone(o, 'triangle', hz(m), at, long * 0.94, 0.09, { rise: 0.015, hold: true })
    },
  }
  const pad = (o, notes, at, long, volume) => notes.forEach((m) => tone(o, 'triangle', hz(m), at, long * 1.04, volume, { rise: Math.min(0.5, long / 3), hold: true, cut: 900 }))
  const bass = (o, m, at, long, volume = 0.17) => tone(o, 'triangle', hz(m), at, long, volume, { cut: 700, wet: 0 })
  const string = (o, m, at, volume = 0.062) => tone(o, 'triangle', hz(m), at, 0.5, volume, { cut: 2400 })

  // ── 편곡 ─────────────────────────────────
  // t(박자)는 마디 안의 시각을 돌려준다. n은 처음부터 센 마디 번호다.
  const styles = {
    cozy(o, { root, notes }, t, from, beats, n) {
      bass(o, root, t(from), t(1.6) - t(0))
      if (beats > 2) bass(o, root + 7, t(from + 2), t(1.6) - t(0), 0.13)
      for (let k = 0; k < beats * 2; k++) string(o, notes[[0, 1, 2, 1][k % 4] % notes.length] + (k % 8 === 6 ? 12 : 0), t(from + k / 2))
      for (let k = 0; k < beats; k++) brush(o, t(from + k + 0.5), 0.05, 0.028, 6200)
      if (n >= 16) pad(o, notes, t(from), t(beats) - t(0), 0.018)
    },
    waltz(o, { root, notes }, t, from, beats, n) {
      bass(o, root + (n % 2 ? 7 : 0), t(from), t(1.2) - t(0))
      for (const k of [1, 2]) for (const m of notes) string(o, m, t(from + k), 0.042)
      if (n % 2) string(o, notes[2] + 12, t(from + 2.5), 0.04)
      pad(o, notes, t(from), t(beats) - t(0), 0.014)
    },
    walk(o, { root, notes }, t, from, beats, n) {
      ;[0, 1.5, 2, 3.5].forEach((k, i) => k < beats && bass(o, root + (i === 3 ? 7 : i === 2 ? 12 : 0), t(from + k), t(0.7) - t(0), 0.15))
      for (let k = 0; k < beats * 2; k++) if (k % 2 || n >= 8) string(o, notes[(k + n) % 3] + (k % 4 === 3 ? 12 : 0), t(from + k / 2), 0.05)
      for (let k = 0; k < beats * 2; k++) brush(o, t(from + k / 2), 0.04, k % 4 === 2 ? 0.05 : 0.02, 7000)
      pad(o, notes, t(from), t(beats) - t(0), 0.012)
    },
    bossa(o, { root, notes }, t, from) {
      ;[[0, 0], [1.5, 7], [2, 7], [3.5, 0]].forEach(([k, up]) => bass(o, root + up, t(from + k), t(0.55) - t(0), 0.15))
      for (const k of [0, 1, 2.5, 3.5]) for (const m of notes) string(o, m, t(from + k), 0.034)
      for (let k = 0; k < 8; k++) brush(o, t(from + k / 2), 0.05, k % 2 ? 0.018 : 0.03, 6600)
      for (const k of [0, 1.5, 3]) tone(o, 'sine', 1650, t(from + k), 0.045, 0.028, { wet: 0 })
    },
    drive(o, { root, notes }, t, from, beats, n) {
      for (let k = 0; k < beats * 2; k++) bass(o, root + (k % 4 === 3 ? 12 : 0), t(from + k / 2), t(0.42) - t(0), 0.16)
      for (let k = 0; k < beats; k++) {
        if (k % 2) brush(o, t(from + k), 0.13, 0.12, 1700)
        else tone(o, 'sine', 125, t(from + k), 0.17, 0.3, { bend: 42, wet: 0 })
        brush(o, t(from + k + 0.5), 0.035, 0.03, 8000)
      }
      if (n % 8 === 7) for (const k of [2, 2.5, 3, 3.25, 3.5, 3.75]) brush(o, t(from + k), 0.09, 0.08, 1200)
      pad(o, notes, t(from), t(beats) - t(0), 0.02)
    },
  }
  Object.assign(styles, {
    // 자장가: 넓게 펼친 분산화음
    lull(o, { root, notes }, t, from, beats, n) {
      bass(o, root, t(from), t(beats) - t(0), 0.13)
      const wave = [0, 1, 2, 1]
      for (let k = 0; k < beats * 2; k++) string(o, notes[wave[(k + 1) % 4] % notes.length] + (k % 4 === 2 ? 12 : 0), t(from + k / 2), k ? 0.042 : 0.052)
      pad(o, notes, t(from), t(beats) - t(0), n % 2 ? 0.014 : 0.018)
    },
    // 비: 처마에서 떨어지는 물방울
    drip(o, { root, notes }, t, from, beats, n) {
      bass(o, root, t(from), t(beats * 0.9) - t(0), 0.12)
      for (let k = 0; k < beats * 2; k++) string(o, notes[(k * 2 + n) % notes.length] + (k % 3 === 2 ? 12 : 0), t(from + k / 2), 0.04)
      for (const k of [0.75, 1.5, 2.75, 3.25]) if (k < beats && (n + k * 4) % 3 < 2) tone(o, 'sine', 1500 + ((n * 7 + k * 40) % 5) * 180, t(from + k), 0.07, 0.022, { bend: 900 })
      brush(o, t(from), t(beats) - t(0), 0.012, 5200)
      pad(o, notes, t(from), t(beats) - t(0), 0.016)
    },
    // 통통 튀는 발걸음
    swing(o, { root, notes }, t, from, beats, n) {
      for (let k = 0; k < beats; k++) bass(o, root + [0, 7, 12, 7][k % 4], t(from + k), t(0.62) - t(0), 0.14)
      for (let k = 0; k < beats; k++) {
        if (k % 2) for (const m of notes) string(o, m, t(from + k), 0.04)
        brush(o, t(from + k), 0.05, k % 2 ? 0.045 : 0.02, 6800)
        brush(o, t(from + k + 0.66), 0.03, 0.02, 7600)
      }
      if (n % 4 === 3) string(o, notes[0] + 24, t(from + beats - 0.34), 0.05)
    },
    // 대장간: 둘째와 넷째 박에 모루가 울린다
    anvil(o, { root, notes }, t, from, beats, n) {
      ;[0, 0.75, 1.5, 2, 3, 3.5].forEach((k, i) => k < beats && bass(o, root + (i === 3 ? 12 : i === 5 ? 7 : 0), t(from + k), t(0.5) - t(0), 0.16))
      for (let k = 0; k < beats; k++) {
        if (k % 2) {
          tone(o, 'square', 2093, t(from + k), 0.16, 0.016, { rise: 0.002 })
          tone(o, 'sine', 3136, t(from + k), 0.34, 0.03, { rise: 0.002 })
        } else tone(o, 'sine', 110, t(from + k), 0.16, 0.24, { bend: 46, wet: 0 })
        brush(o, t(from + k + 0.5), 0.05, 0.03, 4200)
      }
      for (const k of [1, 3]) if (k < beats) for (const m of notes) string(o, m, t(from + k + (n % 2 ? 0.5 : 0)), 0.034)
      pad(o, notes, t(from), t(beats) - t(0), 0.012)
    },
    // 동굴: 낮게 깔린 울림과 멀리서 반짝이는 수정
    cavern(o, { root, notes }, t, from, beats, n) {
      tone(o, 'triangle', hz(root), t(from), t(beats) - t(0), 0.13, { rise: 0.3, hold: true, cut: 420 })
      for (const k of [0, 1.5, 3]) if (k < beats) string(o, notes[(n + k * 2) % notes.length] + 12, t(from + k), 0.04)
      if (n % 2) tone(o, 'sine', hz(notes[1] + 24), t(from + beats * 0.6), 1.1, 0.022)
      if (n % 4 === 2) tone(o, 'sine', 1300, t(from + 1.25), 0.09, 0.03, { bend: 700 })
      pad(o, notes, t(from), t(beats) - t(0), 0.022)
    },
    // 뱃노래: 파도처럼 첫 박이 크다
    shanty(o, { root, notes }, t, from, beats, n) {
      bass(o, root, t(from), t(1.4) - t(0), 0.18)
      if (n % 2) bass(o, root + 7, t(from + 2), t(0.8) - t(0), 0.12)
      for (const k of [1, 2]) if (k < beats) for (const m of notes) string(o, m, t(from + k), 0.044)
      brush(o, t(from), t(beats * 0.9) - t(0), n % 2 ? 0.014 : 0.024, 900)
      brush(o, t(from + 1), 0.05, 0.03, 6000)
      pad(o, notes, t(from), t(beats) - t(0), 0.013)
    },
    // 야시장: 작은북과 방울
    lantern(o, { root, notes }, t, from, beats, n) {
      ;[0, 1.5, 2.5].forEach((k, i) => k < beats && bass(o, root + (i ? 7 : 0), t(from + k), t(0.6) - t(0), 0.15))
      for (const k of [0, 0.75, 1.5, 2, 2.75, 3.5]) if (k < beats) tone(o, 'sine', k % 1 ? 300 : 210, t(from + k), 0.09, 0.08, { bend: 140, wet: 0 })
      for (let k = 0; k < beats * 2; k++) string(o, notes[(k + n) % notes.length] + (k % 4 === 3 ? 12 : 0), t(from + k / 2), 0.036)
      if (n % 2) tone(o, 'sine', 4186, t(from + beats - 1), 0.5, 0.012)
      for (let k = 0; k < beats; k++) brush(o, t(from + k + 0.5), 0.04, 0.026, 7800)
    },
    // 신나는 놀이: 쿵짝쿵짝
    romp(o, { root, notes }, t, from, beats, n) {
      for (let k = 0; k < beats; k++) {
        if (k % 2 === 0) bass(o, root + (k % 4 === 2 ? 7 : 0), t(from + k), t(0.6) - t(0), 0.17)
        for (const m of notes) string(o, m, t(from + k + 0.5), 0.036)
        if (k % 2) brush(o, t(from + k), 0.09, 0.07, 2400)
        else tone(o, 'sine', 120, t(from + k), 0.12, 0.2, { bend: 50, wet: 0 })
        brush(o, t(from + k + 0.5), 0.03, 0.03, 8200)
      }
      if (n % 8 === 7) for (const k of [3, 3.25, 3.5, 3.75]) if (k < beats) brush(o, t(from + k), 0.06, 0.06, 1800)
    },
    march(o, { root, notes }, t, from, beats, n) {
      for (let k = 0; k < beats; k++) bass(o, root + (k % 2 ? 7 : 0), t(from + k), t(0.7) - t(0), 0.15)
      for (const k of [0, 1, 1.5, 2, 3, 3.25, 3.5, 3.75]) if (k < beats) brush(o, t(from + k), 0.07, k % 2 === 1 ? 0.06 : 0.032, 1900)
      tone(o, 'sine', 105, t(from), 0.2, 0.26, { bend: 48, wet: 0 })
      for (const k of [0.5, 1.5, 2.5, 3.5]) if (k < beats) for (const m of notes) string(o, m, t(from + k), 0.03)
      pad(o, notes, t(from), t(beats) - t(0), n >= 16 ? 0.024 : 0.017)
    },
    hymn(o, { root, notes }, t, from, beats, n) {
      bass(o, root, t(from), t(beats) - t(0), 0.14)
      pad(o, notes, t(from), t(beats) - t(0), 0.03)
      pad(o, [notes[0] + 12], t(from), t(beats) - t(0), 0.014)
      for (let k = 0; k < beats * 2; k++) if (n >= 8 || k % 2 === 0) string(o, notes[k % notes.length] + (k > beats ? 12 : 0), t(from + k / 2), 0.034)
      if (n % 8 === 0) tone(o, 'sine', hz(notes[2] + 24), t(from), 1.8, 0.02)
    },
    // 월드 보스: 큰북과 쉬지 않는 저음
    epic(o, { root, notes }, t, from, beats, n) {
      for (let k = 0; k < beats * 4; k++) if (k % 4 !== 1) bass(o, root + (k % 8 === 6 ? 12 : k % 8 === 7 ? 7 : 0), t(from + k / 4), t(0.24) - t(0), k % 4 ? 0.1 : 0.16)
      for (const k of [0, 1.5, 2, 3]) if (k < beats) tone(o, 'sine', k === 3 ? 92 : 78, t(from + k), 0.34, 0.3, { bend: 36, wet: 1 })
      for (let k = 1; k < beats; k += 2) brush(o, t(from + k), 0.16, 0.11, 1400)
      for (let k = 0; k < beats * 2; k++) brush(o, t(from + k / 2), 0.03, 0.022, 8600)
      if (n % 4 === 3) for (const k of [3, 3.25, 3.5, 3.75]) if (k < beats) tone(o, 'sine', 150 - (k - 3) * 70, t(from + k), 0.16, 0.2, { bend: 50, wet: 0 })
      pad(o, notes, t(from), t(beats) - t(0), 0.034)
      pad(o, [notes[0] - 12], t(from), t(beats) - t(0), 0.03)
    },
  })
  // 세 번 도는 동안 악기가 바뀌고, 마지막에는 가락이 한 구절 쉬어 간다.
  const form = (song) => [
    ['a', song.lead[0]], ['a', song.lead[1]], ['b', song.lead[1]], ['a', song.lead[0]],
    ['b', song.lead[2]], ['a', null], ['b', song.lead[0]], ['a', song.lead[1]],
  ].flatMap(([part, who]) => song[part].map((bar) => [...bar, who]))
  const length = (song) => (song.beats * 60) / song.bpm
  function bar(o, song, n, at) {
    const list = song.list ??= form(song)
    const [harmony, melody, who] = list[n % list.length]
    const t = (beat) => at + (beat * 60) / song.bpm
    const parts = harmony.split(' '),
      each = song.beats / parts.length
    parts.forEach((c, i) => styles[song.style](o, chord(c), t, i * each, each, n % list.length))
    if (who) for (const x of tune(melody)) lead[who](o, x.midi, t(x.at), (x.long * 60) / song.bpm)
  }

  // ── 재생 ─────────────────────────────────
  let now = null, // 지금 곡
    volume,
    woken = false
  const level = () => (M.vol / 100) ** 1.6 * 0.85
  const $open = (id) => {
    const d = document.getElementById(id)
    return d?.open ? d : null
  }
  // 열린 화면과 그 안의 상황으로 곡을 고른다. 위에 있을수록 먼저 본다. 빈 글자는 조용히, null은 듣던 곡 그대로.
  const places = {
    movie: (d) => ({ calm: 'tale', joy: 'victory', dark: 'omen', hope: 'hope' })[d.dataset.mood] ?? '',
    lair(d) {
      const end = d.querySelector('.la-show:is(.win, .lose)')
      if (end) return end.classList.contains('win') ? 'victory' : 'defeat'
      if (!d.querySelector('.la-field')) return 'camp'
      // 보스의 체력이 얼마 남지 않으면 곡이 급해진다.
      if (d.querySelector('.la-foe.angry')) return 'crisis'
      return d.dataset.rank || 'battle'
    },
    cafe: () => 'cafe',
    visit: () => 'friends',
    realm: (d) => ({ cave: 'cave', market: 'market', fortune: 'fortune', spa: 'spa', sled: 'sled', dungeon: 'cave' })[d.dataset.mode] || 'cave',
    harbor: () => 'harbor',
    forest: (d) => ({ 1: 'pond', 2: 'cave', 6: 'forge', 8: 'plaza' })[d.dataset.screen] || 'trail',
    tales: () => 'tree',
    orchard: () => 'farm',
    store: () => 'shop',
    vault: () => 'forge',
    skill: () => 'tree',
    raid: (d) => ['camp', 'shop', 'forge', 'shop', 'forge'][d.dataset.room] || 'camp',
    rest: () => 'night',
    party: (d) => (d.querySelector('.fair-head') ? 'fair' : 'plaza'),
  }
  function wanted() {
    if (!M.on || document.hidden || main.inert) return ''
    for (const id in places) {
      const d = $open(id)
      if (d) return places[id](d)
    }
    if (window.Pace?.modal()) return now?.key || home()
    return home()
  }
  function home() {
    const outside = document.body
    if (outside.classList.contains('rain')) return 'rain'
    if (!main.classList.contains('town')) return 'farm'
    return outside.dataset.season === '3' ? 'snow' : 'town'
  }
  // 들렀다 돌아오면 처음이 아니라 듣던 구절부터 잇는다.
  const left = {}
  function hush(o, long) {
    const g = o.bus.gain,
      t = ac.currentTime
    g.cancelScheduledValues(t)
    g.setValueAtTime(g.value, t)
    g.linearRampToValueAtTime(0, t + long)
    setTimeout(() => o.bus.disconnect(), long * 1000 + 200)
  }
  function tick() {
    if (!woken) return
    const key = wanted()
    if ((now?.key || '') !== key) {
      if (now) {
        left[now.key] = now.n - (now.n % 8)
        // 전투의 고비와 끝은 늘어지지 않게 빨리 바꾼다.
        hush(now.o, document.hidden || !M.on ? 0.15 : songs[key]?.style === 'drive' || key === 'victory' ? 0.5 : 1.1)
      }
      now = null
      if (key) {
        try {
          ac ??= new AudioContext()
        } catch {
          return
        }
        if (!volume) {
          volume = ac.createGain()
          const even = ac.createDynamicsCompressor()
          even.threshold.value = -16
          even.ratio.value = 3
          volume.connect(even).connect(ac.destination)
          volume.gain.value = level()
        }
        now = { key, o: stage(ac, volume), n: key === 'victory' || key === 'defeat' ? 0 : left[key] || 0, at: 0 }
      }
      label()
    }
    if (!now) return
    if (ac.state !== 'running') return void ac.resume().catch(() => {})
    if (!now.at) {
      now.at = ac.currentTime + 0.25
      now.o.bus.gain.setValueAtTime(0, ac.currentTime)
      now.o.bus.gain.linearRampToValueAtTime(songs[now.key].gain, ac.currentTime + 1.2)
    }
    const song = songs[now.key]
    // 화면이 잠시 멈췄다 돌아오면 밀린 마디를 건너뛴다.
    if (now.at < ac.currentTime) now.at = ac.currentTime + 0.1
    while (now.at < ac.currentTime + 0.9) {
      bar(now.o, song, now.n++, now.at)
      now.at += length(song)
    }
  }
  setInterval(tick, 200)
  // 브라우저는 처음 한 번 누르거나 글쇠를 눌러야 소리를 허락한다.
  const wake = () => {
    woken = true
    tick()
  }
  for (const kind of ['pointerup', 'keydown']) addEventListener(kind, wake, { once: true, capture: true })
  document.addEventListener('visibilitychange', tick)

  // ── 소리 설정 ─────────────────────────────
  const el = (parent, tag, cls = '', text) => {
    const e = document.createElement(tag)
    e.className = cls
    if (text != null) e.textContent = text
    parent?.append(e)
    return e
  }
  const box = el(document.body, 'div', 'sound-box')
  box.id = 'sound-box'
  box.role = 'dialog'
  box.ariaLabel = '소리 설정'
  if ('popover' in box) box.popover = 'auto'
  function face() {
    icon(mute.firstChild, 4)
    mute.ariaLabel = mute.title = '소리 설정 · 배경음악 ' + (M.on ? '켜짐' : '꺼짐') + ', 효과음 ' + (sound ? '켜짐' : '꺼짐')
    mute.ariaPressed = String(sound || M.on)
  }
  function toggle(name, get, set) {
    const line = el(box, 'button', 'sound-line')
    line.type = 'button'
    line.role = 'switch'
    el(line, 'span', '', name)
    el(line, 'i')
    const show = () => (line.ariaChecked = String(get()))
    line.onclick = () => {
      set(!get())
      show()
      face()
      save()
    }
    show()
    return line
  }
  el(box, 'b', '', '소리 설정')
  toggle('배경음악', () => M.on, (on) => {
    M.on = on
    range.disabled = !on
    wake()
  }).id = 'music-switch'
  const slide = el(box, 'label', 'sound-range')
  el(slide, 'span', '', '음악 크기')
  const range = el(slide, 'input')
  range.type = 'range'
  range.id = 'music-volume'
  Object.assign(range, { min: 5, max: 100, step: 5, value: M.vol, disabled: !M.on })
  range.oninput = () => {
    M.vol = Number(range.value)
    volume?.gain.setTargetAtTime(level(), ac.currentTime, 0.05)
  }
  range.onchange = () => save()
  toggle('효과음', () => sound, (on) => {
    S.sound = sound = on
    beep()
  }).id = 'sound-switch'
  const playing = el(box, 'small', 'sound-now')
  function label() {
    playing.textContent = now ? '지금 곡 · ' + songs[now.key].name : '장소와 날씨마다 ' + Object.keys(songs).length + '곡이 흘러요'
  }
  mute.onclick = () => {
    label()
    box.togglePopover?.()
  }
  face()
  if (navigator.userActivation?.hasBeenActive) wake()
  return { songs, stage, bar, length, form, on: () => M.on, playing: () => now?.key || '' }
})()
