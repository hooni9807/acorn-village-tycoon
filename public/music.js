// 배경음악. 음원 파일 없이 악보를 적어 두고 그 자리에서 연주한다. 가락과 편곡은 모두 이 게임을 위해 지었다.
window.Music = (() => {
  const M = (S.music ??= { on: sound, vol: 60 })
  // 마디마다 [화음, 가락]. 가락은 음/박자이고 -는 쉼표다.
  const songs = {
    town: {
      name: '도토리 마을', bpm: 98, beats: 4, style: 'cozy', lead: ['bell', 'flute', 'bell'],
      a: [
        ['C', 'E5/1 G5/.5 E5/.5 C5/1 D5/1'], ['Am', 'E5/1 C5/.5 D5/.5 A4/2'], ['F', 'F5/1 E5/.5 D5/.5 C5/1 A4/1'], ['G', 'B4/1 D5/1 G4/2'],
        ['C', 'E5/1 G5/.5 A5/.5 G5/1 E5/1'], ['Em', 'G5/1 E5/.5 D5/.5 B4/2'], ['F G', 'A4/.5 C5/.5 F5/1 D5/.5 B4/.5 G4/1'], ['C', 'C5/3 -/1'],
      ],
      b: [
        ['F', 'A5/1 F5/.5 A5/.5 C6/1 A5/1'], ['Em', 'G5/1 E5/.5 G5/.5 B5/2'], ['Dm', 'F5/1 D5/.5 F5/.5 A5/1 F5/1'], ['G', 'G5/3 -/1'],
        ['F', 'A5/1 C6/.5 A5/.5 F5/1 C5/1'], ['Em', 'E5/1 G5/1 B4/1 E5/1'], ['Dm', 'D5/.5 F5/.5 A5/1 F5/1 D5/1'], ['G', 'G4/.5 B4/.5 D5/1 G5/2'],
      ],
    },
    farm: {
      name: '햇살 농장', bpm: 104, beats: 3, style: 'waltz', lead: ['flute', 'bell', 'flute'],
      a: [
        ['G', 'B4/1 D5/1 G5/1'], ['Em', 'F#5/.5 E5/.5 B4/2'], ['C', 'C5/1 E5/1 G5/1'], ['D', 'F#5/1.5 E5/.5 D5/1'],
        ['G', 'D5/1 B4/.5 D5/.5 G5/1'], ['Em', 'E5/1 G5/1 B5/1'], ['D', 'A5/1 F#5/1 D5/1'], ['G', 'G5/3'],
      ],
      b: [
        ['C', 'E5/1 G5/1 C6/1'], ['G', 'B5/1.5 A5/.5 G5/1'], ['Am', 'A5/1 E5/1 C5/1'], ['D', 'D5/3'],
        ['C', 'E5/.5 F#5/.5 G5/1 E5/1'], ['G', 'D5/1 B4/1 G4/1'], ['D', 'A4/1 C5/1 F#5/1'], ['G', 'G5/3'],
      ],
    },
    trail: {
      name: '숲길 탐험', bpm: 110, beats: 4, style: 'walk', lead: ['flute', 'pluck', 'bell'],
      a: [
        ['D', 'F#5/1 A5/.5 F#5/.5 D5/1 E5/1'], ['Bm', 'F#5/1.5 E5/.5 D5/1 B4/1'], ['G', 'B4/.5 D5/.5 G5/1 F#5/.5 E5/.5 D5/1'], ['A', 'E5/3 -/1'],
        ['D', 'A5/1 B5/.5 A5/.5 F#5/1 D5/1'], ['Bm', 'B5/1.5 A5/.5 F#5/2'], ['Em', 'G5/.5 F#5/.5 E5/1 B4/1 E5/1'], ['A', 'C#5/1 E5/1 A4/2'],
      ],
      b: [
        ['G', 'G5/1 B5/1 D6/1.5 B5/.5'], ['D', 'A5/1.5 F#5/.5 D5/2'], ['Em', 'E5/.5 F#5/.5 G5/1 B5/1 G5/1'], ['A', 'A5/3 -/1'],
        ['G', 'B5/1 A5/.5 G5/.5 D5/1 G5/1'], ['D', 'F#5/.5 G5/.5 A5/1 F#5/2'], ['A', 'E5/1 C#5/1 E5/.5 F#5/.5 E5/1'], ['D', 'D5/3 -/1'],
      ],
    },
    cafe: {
      name: '도토리 카페', bpm: 116, beats: 4, style: 'bossa', lead: ['bell', 'flute', 'pluck'],
      a: [
        ['Fmaj7', 'A4/1.5 C5/.5 E5/1 C5/1'], ['Dm7', 'D5/1.5 C5/.5 A4/2'], ['Gm7', 'Bb4/1.5 D5/.5 F5/1 D5/1'], ['C7', 'E5/1.5 D5/.5 C5/2'],
        ['Am7', 'C5/.5 E5/1 G5/1.5 E5/1'], ['Dm7', 'F5/1.5 E5/.5 D5/1 A4/1'], ['Gm7', 'Bb4/.5 D5/1 F5/.5 D5/1 Bb4/1'], ['C7', 'G4/1 Bb4/1 E5/2'],
      ],
      b: [
        ['Bbmaj7', 'D5/1.5 F5/.5 A5/2'], ['C7', 'G5/1.5 E5/.5 C5/2'], ['Am7', 'C5/1 E5/.5 G5/.5 E5/2'], ['Dm7', 'F5/1.5 D5/.5 A4/2'],
        ['Gm7', 'Bb4/1 D5/1 G5/1 F5/1'], ['C7', 'E5/1.5 Bb4/.5 C5/2'], ['Fmaj7', 'A4/1 C5/1 E5/2'], ['C7', '-/2 G4/1 Bb4/1'],
      ],
    },
    battle: {
      name: '수호단의 결의', bpm: 144, beats: 4, style: 'drive', lead: ['brass', 'pluck', 'brass'],
      a: [
        ['Am', 'A4/.5 C5/.5 E5/1 E5/.5 D5/.5 C5/1'], ['F', 'A4/.5 C5/.5 F5/1 E5/1 C5/1'], ['G', 'B4/.5 D5/.5 G5/1 F5/.5 D5/.5 B4/1'], ['Em', 'E5/2 B4/1 G4/1'],
        ['Am', 'A5/1 G5/.5 E5/.5 C5/1 E5/1'], ['F', 'F5/1 E5/.5 C5/.5 A4/2'], ['Dm', 'D5/.5 F5/.5 A5/1 F5/1 D5/1'], ['E', 'E5/1 G#5/1 B5/2'],
      ],
      b: [
        ['F', 'C6/1.5 A5/.5 F5/2'], ['G', 'D6/1 B5/1 G5/2'], ['Em', 'B5/1 G5/.5 B5/.5 E5/2'], ['Am', 'C6/.5 B5/.5 A5/1 E5/2'],
        ['Dm', 'F5/1 A5/1 D6/1 A5/1'], ['Am', 'C6/1 A5/1 E5/2'], ['E', 'G#5/1 B5/1 E5/1 D5/1'], ['E', 'B4/1 E5/1 G#5/2'],
      ],
    },
  }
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
  const places = [
    ['#movie[open]', ''], // 이야기 장면은 제 가락이 따로 있다.
    ['#lair[open]', 'battle'],
    ['#cafe[open]', 'cafe'],
    ['#visit[open]', 'farm'],
    ['#forest[open], #harbor[open], #realm[open], #tales[open], #orchard[open]', 'trail'],
  ]
  function wanted() {
    if (!M.on || document.hidden || main.inert) return ''
    for (const [where, song] of places) if (document.querySelector(where)) return song
    if (document.querySelector('dialog[open]')) return now?.key || ''
    return main.classList.contains('town') ? 'town' : 'farm'
  }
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
      if (now) hush(now.o, document.hidden || !M.on ? 0.15 : 1.1)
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
        now = { key, o: stage(ac, volume), n: 0, at: 0 }
      }
    }
    if (!now) return
    if (ac.state !== 'running') return void ac.resume().catch(() => {})
    if (!now.at) {
      now.at = ac.currentTime + 0.25
      now.o.bus.gain.setValueAtTime(0, ac.currentTime)
      now.o.bus.gain.linearRampToValueAtTime(1, ac.currentTime + 1.4)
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
  if (navigator.userActivation?.hasBeenActive) wake()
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
  mute.onclick = () => {
    playing.textContent = now ? '지금 곡 · ' + songs[now.key].name : '숲길, 카페, 전투마다 다른 곡이 흘러요'
    box.togglePopover?.()
  }
  face()
  return { songs, stage, bar, length, form, on: () => M.on, playing: () => now?.key || '' }
})()
