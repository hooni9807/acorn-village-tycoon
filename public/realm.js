// 먼 마을의 놀이: 수정 동굴 던전, 달빛 야시장, 별점 천막, 눈썰매, 노천 온천.
// 용바위 마을의 토벌과 대장간, 수정골의 광산은 기존 화면을 연다.
window.Realm = (() => {
  const panel = $('#realm')
  const D = (S.realm ??= { run: null, best: 0, clears: 0, market: null, card: '', sled: { best: 0, day: '' }, spa: 0, buffs: {} })
  const el = (parent, tag, cls = '', text) => {
    const e = document.createElement(tag)
    e.className = cls
    if (text != null) e.textContent = text
    parent.append(e)
    return e
  }
  const button = (parent, cls, text, run, ok = true) => {
    const b = el(parent, 'button', cls, text)
    b.type = 'button'
    b.disabled = !ok
    b.onclick = run
    return b
  }
  const comma = (n) => Math.floor(n).toLocaleString('ko-KR')
  const today = () => {
    const d = new Date(Date.now() + (window.villageAccount.offset || 0))
    return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-')
  }
  const bag = (k) => S.forest.items[k] || 0
  function gain(k, n) {
    S.forest.items[k] = bag(k) + n
    if (n > 0) S.forest.found[k] = true
  }
  const seeded = (text) => {
    let n = [...text].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 2147483647, 7) || 1
    return () => ((n = (n * 16807) % 2147483647) - 1) / 2147483646
  }

  // ── 그림 ────────────────────────────────
  const ink = '#4a2e20'
  const art = (inner, box = '0 0 100 100') => `<svg viewBox="${box}" aria-hidden="true" stroke="${ink}" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round">${inner}</svg>`
  const eyes = (x, y, gap = 16) => `<g stroke="none"><ellipse cx="${x - gap / 2}" cy="${y}" rx="3.6" ry="5" fill="#2b1a2e"/><ellipse cx="${x + gap / 2}" cy="${y}" rx="3.6" ry="5" fill="#2b1a2e"/><circle cx="${x - gap / 2 + 1.2}" cy="${y - 2}" r="1.4" fill="#fff"/><circle cx="${x + gap / 2 + 1.2}" cy="${y - 2}" r="1.4" fill="#fff"/></g>`
  const pics = {
    slime: art(`<path d="M14 78Q10 34 50 28Q90 34 86 78Q84 88 50 88Q16 88 14 78Z" fill="#58cfe0"/><path d="M27 52Q31 40 44 37" fill="none" stroke="#dffbff" stroke-width="6"/><path d="M40 30L46 12L56 29M58 31L70 19L70 37" fill="#b6f2ff"/>${eyes(52, 58, 22)}<path d="M46 69Q52 75 58 69" fill="none" stroke-width="3"/>`),
    bat: art(`<path d="M36 46Q18 22 4 36Q12 44 9 60Q22 54 34 66ZM64 46Q82 22 96 36Q88 44 91 60Q78 54 66 66Z" fill="#7a55b8"/><path d="M34 40L32 22L44 33H56L68 22L66 40Q74 76 50 80Q26 76 34 40Z" fill="#a07ce0"/>${eyes(50, 51, 18)}<path d="M41 63Q50 70 59 63L55 71L52 66H48L45 71Z" fill="#fff8ea" stroke-width="2.4"/>`),
    mush: art(`<path d="M34 54H66Q72 88 50 89Q28 88 34 54Z" fill="#ffe9c4"/><path d="M8 54Q12 14 50 13Q88 14 92 54Q70 63 50 60Q30 63 8 54Z" fill="#ff6f61"/><g fill="#fff4dc" stroke="none"><ellipse cx="32" cy="35" rx="8" ry="7"/><ellipse cx="60" cy="26" rx="7" ry="5"/><ellipse cx="74" cy="44" rx="7" ry="6"/></g>${eyes(50, 69, 17)}<path d="M45 78Q50 82 55 78" fill="none" stroke-width="2.6"/>`),
    golem: art(`<path d="M8 52L24 44L28 74L12 80ZM92 52L76 44L72 74L88 80Z" fill="#7787a6"/><path d="M26 88L22 40L38 18H66L80 40L74 88Z" fill="#94a5c4"/><path d="M38 18L46 34L66 18M46 34L22 42" fill="none" stroke-width="2.4"/><path d="M62 64L70 54L76 66L69 78Z" fill="#66e0ff" stroke-width="2.4"/><path d="M36 48L47 51M66 48L55 51" stroke-width="4"/><g stroke="none" fill="#66f0ff"><circle cx="42" cy="56" r="4.5"/><circle cx="60" cy="56" r="4.5"/></g>`),
    rock: art(`<path d="M12 86L18 58L36 48L58 54L82 50L90 86Z" fill="#62718f"/><path d="M30 60L26 30L38 14L48 32L44 62Z" fill="#5cc8f0"/><path d="M38 14L37 60" stroke="#c9f5ff" stroke-width="3"/><path d="M52 62L56 38L67 26L76 42L70 64Z" fill="#8f7cf0"/><path d="M67 26L63 62" stroke="#dcd4ff" stroke-width="3"/>`),
    chest: art(`<path d="M14 48H86V84H14Z" fill="#b56a35"/><path d="M14 48Q14 24 34 24H66Q86 24 86 48Z" fill="#d98a45"/><path d="M28 25V84M72 25V84" stroke="#f6c64b" stroke-width="7"/><path d="M42 42H58V60H42Z" fill="#ffdc5c"/><circle cx="50" cy="51" r="3" fill="${ink}" stroke="none"/>`),
    pile: art(`<path d="M10 82Q22 54 50 52Q78 54 90 82Z" fill="#f0a92e"/><g fill="#ffd34f"><ellipse cx="32" cy="70" rx="13" ry="8"/><ellipse cx="64" cy="72" rx="13" ry="8"/><ellipse cx="49" cy="57" rx="13" ry="8"/></g><path d="M70 22L73 31L82 34L73 37L70 46L67 37L58 34L67 31Z" fill="#fff7c4" stroke-width="2"/>`),
    fount: art(`<ellipse cx="50" cy="74" rx="40" ry="15" fill="#8a99b8"/><ellipse cx="50" cy="69" rx="32" ry="10" fill="#6fe3ee"/><path d="M50 66V34" stroke="#b9f7ff" stroke-width="9"/><path d="M50 32Q34 30 32 56M50 32Q66 30 68 56" fill="none" stroke="#b9f7ff" stroke-width="5"/><path d="M50 12Q41 2 34 11Q31 21 50 32Q69 21 66 11Q59 2 50 12Z" fill="#ff7d92"/>`),
    key: art(`<path d="M50 43L50 86M50 70H66M50 84H64" stroke-width="16"/><path d="M50 43L50 86M50 70H66M50 84H64" stroke="#ffcf3f" stroke-width="9"/><circle cx="50" cy="28" r="18" fill="#ffcf3f"/><circle cx="50" cy="28" r="7" fill="#fff4c4"/>`),
    stairs: art(`<path d="M10 88V22H90V88Z" fill="#26355e"/><path d="M10 88H90V74H76V60H60V46H44V32H28V22H10Z" fill="#9cadcc"/><path d="M28 32V88M44 46V88M60 60V88M76 74V88" stroke-width="2.4"/><path d="M64 30H80M72 22V38" stroke="#ffe98a" stroke-width="0"/>`),
    trap: art(`<ellipse cx="50" cy="76" rx="40" ry="12" fill="#3f4a69"/><path d="M18 76L26 36L34 77M36 80L44 32L53 80M54 80L63 36L70 78M70 76L78 44L84 74" fill="#d9e4f5"/>`),
    gate: art(`<path d="M8 112Q2 60 30 30L46 40L60 16L78 36L98 22Q136 60 130 112Z" fill="#6b7aa3"/><path d="M30 30L36 62M98 22L92 58M12 84L34 92M128 86L108 90" fill="none" stroke-width="2.4"/><path d="M40 112V74Q42 50 69 50Q96 50 98 74V112Z" fill="#1d2756"/><path d="M52 112V80Q54 64 69 64Q84 64 86 80V112Z" fill="#3fc0ec" stroke="none"/><path d="M61 112V84Q63 75 69 75Q75 75 77 84V112Z" fill="#c9f8ff" stroke="none"/><path d="M12 112L16 78L27 62L36 82L33 112Z" fill="#66dcff"/><path d="M27 62L25 110" stroke="#e2fcff" stroke-width="3"/><path d="M104 112L106 84L117 70L127 86L125 112Z" fill="#a38cf5"/><path d="M117 70L115 110" stroke="#ece5ff" stroke-width="3"/><path d="M58 16L60 -2L70 -10L78 0L78 18" fill="#8fecff"/>`, '0 -14 138 132'),
    ball: art(`<path d="M20 90Q24 72 50 72Q76 72 80 90Z" fill="#8a4fc0"/><path d="M14 90H86" stroke-width="6" stroke="#f0b83a"/><circle cx="50" cy="44" r="33" fill="#a58bff"/><path d="M28 50Q40 36 54 48T76 44" fill="none" stroke="#e2d8ff" stroke-width="5"/><path d="M52 20L56 30L66 31L58 37L61 47L52 41L43 47L46 37L38 31L48 30Z" fill="#ffe27a" stroke-width="2"/><path d="M27 36Q31 24 41 19" fill="none" stroke="#fff" stroke-width="5"/>`),
    sled: art(`<path d="M10 76Q-2 76 4 62M10 76H112Q130 76 126 56" fill="none" stroke-width="13"/><path d="M10 76Q-2 76 4 62M10 76H112Q130 76 126 56" fill="none" stroke="#f3c14a" stroke-width="6"/><path d="M28 74L34 52M92 74L88 52" stroke-width="10"/><path d="M28 74L34 52M92 74L88 52" stroke="#f3c14a" stroke-width="4"/><path d="M12 26Q8 54 30 56H94Q114 52 120 32Q104 42 88 38H46Q26 38 12 26Z" fill="#e2503f"/><path d="M26 47H98" stroke="#ffd98a" stroke-width="4"/>`, '-6 12 142 76'),
    spa: art(`<ellipse cx="70" cy="86" rx="64" ry="26" fill="#8792ad"/><ellipse cx="70" cy="80" rx="50" ry="17" fill="#5fd3dc"/><path d="M32 78Q46 70 58 78M78 86Q92 78 106 84" fill="none" stroke="#dcfbff" stroke-width="4"/><g fill="#a9b4cc"><ellipse cx="14" cy="84" rx="13" ry="10"/><ellipse cx="124" cy="88" rx="13" ry="11"/><ellipse cx="42" cy="104" rx="15" ry="9"/><ellipse cx="92" cy="106" rx="15" ry="9"/></g><g fill="#f7fbff" stroke="none"><path d="M4 80Q14 70 24 80Z"/><path d="M114 82Q124 72 134 82Z"/></g><path d="M48 56Q38 44 48 34T48 12M70 54Q60 42 70 30T70 6M92 56Q82 44 92 34T92 12" fill="none" stroke="#fffdf5" stroke-width="8"/><path d="M48 56Q38 44 48 34T48 12M70 54Q60 42 70 30T70 6M92 56Q82 44 92 34T92 12" fill="none" stroke="#ff8a6b" stroke-width="3"/>`, '-2 0 142 118'),
    pine: art(`<path d="M43 84H57V96H43Z" fill="#8a5836"/><path d="M50 4L74 36H64L84 62H70L92 86H8L30 62H16L36 36H26Z" fill="#3f8f86"/><path d="M50 4L74 36Q62 32 56 38Q48 30 42 38Q34 32 26 36ZM30 62L42 48Q50 56 58 49L70 62Q60 58 52 64Q42 57 30 62Z" fill="#f8fdff"/><path d="M12 84Q24 74 34 83Q48 74 60 83Q76 74 88 84" fill="#f8fdff" stroke="none"/>`),
    boulder: art(`<path d="M8 84Q6 46 34 32Q66 20 84 46Q98 66 92 84Z" fill="#8796b5"/><path d="M12 56Q24 30 50 28Q76 28 86 50Q74 44 66 52Q52 42 42 54Q26 46 12 56Z" fill="#f8fdff"/><path d="M34 66L44 78M68 62L62 76" fill="none"/>`),
    log: art(`<path d="M20 44H86Q94 56 86 74H20Z" fill="#a8693d"/><path d="M34 54H70M44 66H80" stroke-width="2.6"/><ellipse cx="20" cy="59" rx="11" ry="15" fill="#f0c98c"/><ellipse cx="20" cy="59" rx="5" ry="7" fill="none" stroke-width="2.4"/><path d="M22 44Q34 32 48 40Q62 30 74 40Q84 36 88 46Z" fill="#f8fdff"/>`),
    nut: art(`<path d="M24 44Q24 74 50 88Q76 74 76 44Z" fill="#ffc62e"/><path d="M18 46Q18 22 50 22Q82 22 82 46Q50 56 18 46Z" fill="#c67a18"/><path d="M50 22Q49 12 58 9" fill="none"/><path d="M33 54Q35 67 44 74" fill="none" stroke="#fff5bf" stroke-width="5"/>`),
    flag: art(`<path d="M12 96V10M88 96V10" stroke-width="7"/><path d="M12 14H88V42H12Z" fill="#e2503f"/><path d="M24 34L32 22L40 34M48 34L56 22L64 34" fill="none" stroke="#fff" stroke-width="4"/>`),
  }
  const pic = (name, cls = 'pic') => {
    const box = document.createElement('span')
    box.className = cls
    box.innerHTML = pics[name]
    return box
  }

  // ── 효과 ────────────────────────────────
  const boons = {
    nut: ['도토리 수확', 1],
    visit: ['손님 수입', 13],
    order: ['납품 수입', 3],
  }
  const live = (slot) => (D.buffs[slot]?.end > now() ? D.buffs[slot] : null)
  const boost = (kind) => ['spa', 'luck'].reduce((n, s) => n + (live(s)?.key === kind ? live(s).more : 0), 0)
  function bless(slot, key, more, name) {
    D.buffs[slot] = { key, more, name, end: now() + 1800000 }
  }
  const left = (end) => {
    const m = Math.max(1, Math.ceil((end - now()) / 60000))
    return m < 60 ? m + '분' : Math.floor(m / 60) + '시간 ' + (m % 60 ? (m % 60) + '분' : '')
  }
  const effects = () => ['spa', 'luck'].map(live).filter(Boolean).map((b) => b.name + ' · ' + boons[b.key][0] + ' +' + b.more + '% · ' + left(b.end))

  // ── 수정 동굴 던전 ──────────────────────
  // 가로 5칸, 세로 6칸. 어둠을 밝히며 열쇠를 찾아 계단으로 내려간다.
  const cols = 5,
    rows = 6,
    deepest = 10
  const near = (i) => {
    const x = i % cols,
      y = Math.floor(i / cols)
    return [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]].filter(([a, b]) => a >= 0 && a < cols && b >= 0 && b < rows).map(([a, b]) => b * cols + a)
  }
  const foes = [
    ['slime', '수정 젤리', 1, 0.8],
    ['bat', '동굴 박쥐', 0.75, 1.15],
    ['mush', '독버섯돌이', 1.1, 1],
    ['golem', '수정 골렘', 1.7, 1.2],
  ]
  const bossOn = (f) => f % 5 === 0
  const might = () => {
    const s = Raid.stats(S.raid)
    return { attack: Math.max(10, s.attack), guard: Math.round(s.defense / 2), max: s.max }
  }
  function carve(floor, dice = Math.random) {
    const total = cols * rows
    const start = total - 3
    for (;;) {
      const cells = Array.from({ length: total }, () => ({ k: '' }))
      const free = cells.map((_, i) => i).filter((i) => i !== start)
      const take = (test = () => true) => {
        const list = free.filter(test)
        const i = list[Math.floor(dice() * list.length)]
        free.splice(free.indexOf(i), 1)
        return i
      }
      cells[take((i) => i < cols)].k = 'stairs'
      for (let n = 0; n < 5; n++) cells[take((i) => !near(start).includes(i))].k = 'rock'
      // 바위 뒤에 갇힌 칸이 없는지 확인한다.
      const seen = new Set([start]),
        line = [start]
      for (const i of line) for (const j of near(i)) if (cells[j].k !== 'rock' && !seen.has(j)) seen.add(j) && line.push(j)
      if (seen.size !== total - 5) continue
      const far = (i) => !near(start).includes(i)
      const beast = (kind, boss) => ({
        k: 'foe',
        id: kind,
        boss,
        hp: Math.round((10 + 7 * floor) * (boss ? 3.2 : foes[kind][2])),
        hit: Math.round((3 + 2.4 * floor) * (boss ? 1.35 : foes[kind][3])),
      })
      if (bossOn(floor)) cells[take(far)] = beast(3, true)
      else cells[take(far)].k = 'key'
      const count = 4 + Math.floor(floor / 4)
      for (let n = 0; n < count; n++) cells[take(n ? undefined : far)] = beast(Math.floor(dice() * Math.min(4, 2 + Math.floor(floor / 2))))
      for (const k of ['chest', 'fount', 'pile', 'pile', 'pile', ...(floor > 1 ? ['trap', 'trap'] : [])]) cells[take(k === 'trap' ? far : undefined)].k = k
      for (const c of cells) if (c.hp) c.max = c.hp
      cells[start].seen = true
      return { cells, at: start }
    }
  }
  function descend() {
    const m = might()
    if (!D.run) D.run = { floor: 0, hp: m.max, gold: 0, gems: 0, shards: 0 }
    const r = D.run
    r.floor++
    r.key = false
    r.hp = Math.min(m.max, r.hp + (r.floor > 1 ? Math.round(m.max * 0.15) : 0))
    Object.assign(r, carve(r.floor))
    D.best = Math.max(D.best, r.floor)
    save()
  }
  // 살아서 나오면 모두, 쓰러지면 골드와 달수정의 절반만 가져온다.
  function leave(won) {
    const r = D.run
    if (!r) return null
    const part = won ? 1 : 0.5
    const got = { won, floor: r.floor, gold: Math.floor(r.gold * part), gems: Math.floor(r.gems * part), shards: won ? r.shards : 0 }
    S.gold += got.gold
    if (got.gems) gain('gem', got.gems)
    S.raid.shards += got.shards
    // 한 층이라도 내려갔다면 적어도 하나는 얻는다.
    window.Armory?.find('dungeon', r.floor > 1 || won ? Math.max(1, Math.floor(r.floor / 2)) : 0)
    D.run = null
    window.Lair?.drop()
    save()
    render()
    return got
  }
  const reachable = (i) => {
    const r = D.run
    return !!r && !r.cells[i].seen && near(i).some((j) => open(r.cells[j]))
  }
  // 지나갈 수 있는 칸: 밝혀졌고 바위나 살아 있는 몬스터가 아닌 곳
  const open = (c) => c.seen && c.k !== 'rock' && c.k !== 'foe'
  function route(to) {
    const r = D.run,
      from = new Map([[r.at, -1]]),
      line = [r.at]
    for (const i of line) {
      if (near(i).includes(to)) {
        const path = [i]
        while (from.get(path[0]) >= 0) path.unshift(from.get(path[0]))
        return path
      }
      for (const j of near(i)) if (!from.has(j) && open(r.cells[j])) from.set(j, i) && line.push(j)
    }
    return null
  }
  // 한 칸을 누를 때마다 결과를 바로 저장한다. 새로고침해도 같은 자리에서 이어진다.
  function step(i, dice = Math.random) {
    const r = D.run,
      c = r?.cells[i]
    if (!c || i === r.at || r.hp <= 0) return null
    const path = route(i)
    if (!path) return null
    const out = { at: i, notes: [] }
    const note = (at, text, tone = '') => out.notes.push({ at, text, tone })
    const m = might()
    r.at = path.at(-1)
    if (!c.seen) {
      c.seen = true
      if (c.k === 'foe') out.text = c.boss ? '층 주인이 깨어났어요!' : foes[c.id][1] + '이(가) 나타났어요!'
      if (c.k === 'rock') out.text = '수정 바위가 길을 막고 있어요'
      if (c.k === 'foe' || c.k === 'rock') return save(), out
    } else if (c.k === 'rock') return save(), out
    if (c.k === 'foe') {
      // 층 주인과는 턴제 전투 화면에서 싸운다.
      if (c.boss) return save(), { ...out, boss: true }
      const blow = Math.max(1, Math.round(m.attack * (0.85 + dice() * 0.3)))
      c.hp -= blow
      out.fight = true
      note(i, '-' + blow, 'hit')
      if (c.hp > 0) {
        const hurt = Math.max(1, Math.round(c.hit * (0.85 + dice() * 0.3)) - m.guard)
        r.hp = Math.max(0, r.hp - hurt)
        note(r.at, '-' + hurt, 'hurt')
        if (!r.hp) out.dead = true
      } else {
        const gold = 4 + 2 * r.floor
        r.gold += gold
        note(i, '+' + gold, 'gold')
        r.cells[i] = { k: '', seen: true }
      }
      return save(), out
    }
    r.at = i
    const spend = () => (r.cells[i] = { k: '', seen: true })
    if (c.k === 'key') {
      r.key = true
      note(i, '열쇠!', 'gold')
      spend()
    } else if (c.k === 'pile') {
      const gold = 6 + 3 * r.floor + Math.floor(dice() * 4)
      r.gold += gold
      note(i, '+' + gold, 'gold')
      spend()
    } else if (c.k === 'chest') {
      const luck = dice()
      if (luck < 0.4) {
        r.gems++
        note(i, '달수정!', 'gem')
      } else if (luck < 0.6) {
        S.raid.potions++
        note(i, '물약!', 'heal')
      } else {
        const gold = 20 + 8 * r.floor
        r.gold += gold
        note(i, '+' + gold, 'gold')
      }
      spend()
    } else if (c.k === 'fount') {
      const heal = Math.min(m.max - r.hp, Math.round(m.max * 0.35))
      if (heal) {
        r.hp += heal
        note(i, '+' + heal, 'heal')
        spend()
      } else out.text = '다치면 다시 와요. 체력을 채워 줘요'
    } else if (c.k === 'trap') {
      const hurt = Math.min(r.hp - 1, Math.round(m.max * 0.07) + r.floor)
      r.hp -= hurt
      note(i, '-' + hurt, 'hurt')
      out.text = '수정 가시에 찔렸어요!'
      spend()
    } else if (c.k === 'stairs') {
      out.stairs = true
      if (!r.key) out.text = bossOn(r.floor) ? '층 주인이 열쇠를 갖고 있어요' : '문이 잠겼어요. 열쇠를 찾아 주세요'
    }
    return save(), out
  }
  // 층 주인과의 전투. 남은 체력은 턴마다 적고, 끝나면 한 번만 정산한다.
  const lord = () => D.run?.cells.findIndex((c) => c.boss) ?? -1
  function challenge() {
    const r = D.run,
      c = r?.cells[lord()]
    if (!c) return false
    return window.Lair.cave({ tops: [1, c.max], parts: [0, c.hp], power: Math.round(c.hit * 0.65), hp: r.hp })
  }
  function bruise(hp, left) {
    const c = D.run?.cells[lord()]
    if (!c) return
    D.run.hp = hp
    c.hp = Math.max(1, left)
  }
  let told = ''
  function verdict(end) {
    const r = D.run,
      i = lord()
    if (i < 0) return
    if (end === 'win') {
      const gold = 40 + 12 * r.floor
      r.gold += gold
      r.key = true
      r.gems++
      r.shards += r.floor >= deepest ? 1 : 0
      r.cells[i] = { k: '', seen: true }
      told = '층 주인을 물리쳤어요! 열쇠, 달수정, ' + gold + '골드를 얻었어요.'
    } else if (end === 'down') result = leave(false)
    else told = '층 주인이 잠시 물러났어요. 준 피해는 남아 있어요.'
  }
  document.querySelector('#lair').addEventListener('close', () => panel.open && mode === 'dungeon' && paint())
  function drink() {
    const r = D.run,
      m = might()
    if (!r || !S.raid.potions || r.hp <= 0 || r.hp >= m.max) return false
    S.raid.potions--
    r.hp = Math.min(m.max, r.hp + Math.round(m.max * 0.55))
    save()
    return true
  }

  // ── 화면 틀 ─────────────────────────────
  const places = {
    dungeon: ['수정골', '수정 동굴 던전', 'cave'],
    market: ['달빛 마을', '달빛 야시장', 'tales'],
    fortune: ['달빛 마을', '별점 천막', 'tales'],
    sled: ['눈꽃 마을', '눈썰매 언덕', 'snow'],
    spa: ['눈꽃 마을', '노천 온천', 'snow'],
  }
  let mode = '',
    stopGame = null
  function show(next) {
    mode = next
    paint()
    if (!panel.open) panel.showModal()
    panel.scrollTop = 0
  }
  panel.addEventListener('close', () => {
    stopGame?.()
    render()
  })
  function paint() {
    stopGame?.()
    const refocus = keepFocus(panel)
    panel.replaceChildren()
    panel.dataset.mode = mode
    const [town, title, bg] = places[mode]
    const top = el(panel, 'div', 'grove-banner realm-banner')
    top.style.setProperty('--view', `url(art/roads/${bg}.webp)`)
    const heading = el(top, 'div', 'grove-heading')
    el(heading, 'small', '', town)
    el(heading, 'h2', '', title).id = 'realm-label'
    button(top, 'grove-close', '닫기', () => panel.close())
    const body = el(panel, 'div', 'sheet realm-' + mode)
    draws[mode](body)
    seen = signature()
    refocus()
  }

  // 던전 화면
  let result = null,
    quit = false
  function drawGate(body) {
    const m = might()
    const hero = el(body, 'section', 'cave-gate')
    hero.append(pic('gate', 'cave-mouth'), Actors.sprite())
    if (result) {
      const card = el(body, 'section', 'cave-result ' + (result.won ? 'won' : 'lost'))
      el(card, 'b', '', result.won ? (result.floor >= deepest ? '동굴 끝까지 다녀왔어요!' : result.floor + '층에서 무사히 돌아왔어요') : result.floor + '층에서 쓰러졌어요')
      el(card, 'span', '', '골드 +' + comma(result.gold) + (result.gems ? ' · 달수정 +' + result.gems : '') + (result.shards ? ' · 보호석 +' + result.shards : ''))
      if (!result.won) el(card, 'small', '', '모은 것의 절반만 들고 나왔어요. 무기와 방어구를 갖추면 더 깊이 갈 수 있어요.')
    }
    const facts = el(body, 'dl', 'facts')
    for (const [k, v] of [['가장 깊은 곳', D.best ? D.best + '층' : '첫 도전'], ['공격력', m.attack], ['체력', m.max]]) {
      const box = el(facts, 'div')
      el(box, 'dt', '', k)
      el(box, 'dd', '', v)
    }
    button(body, 'green tale-main', '동굴로 들어가기', () => {
      result = null
      descend()
      paint()
    })
    const guide = el(body, 'ul', 'cave-guide')
    for (const [name, text] of [['key', '열쇠를 찾아 계단을 열어요'], ['chest', '상자에서 골드, 달수정, 물약이 나와요'], ['stairs', '계단에서 돌아가면 모두 챙겨요']]) {
      const li = el(guide, 'li')
      li.append(pic(name))
      el(li, 'span', '', text)
    }
  }
  function drawCave(body) {
    const r = D.run,
      m = might()
    if (!r) return drawGate(body)
    const status = el(body, 'div', 'cave-status')
    el(status, 'b', '', r.floor + '층')
    const life = el(status, 'div', 'cave-life')
    const bar = el(life, 'i')
    bar.style.width = (r.hp / m.max) * 100 + '%'
    life.classList.toggle('low', r.hp < m.max * 0.3)
    el(life, 'span', '', r.hp + ' / ' + m.max)
    life.setAttribute('role', 'img')
    life.ariaLabel = '체력 ' + r.hp + ' / ' + m.max
    const loot = el(status, 'div', 'cave-loot')
    loot.append(Paint.item(0))
    el(loot, 'span', '', comma(r.gold))
    if (r.gems) loot.append(Art.icon('gem'), String(r.gems))
    const key = el(status, 'span', 'cave-key' + (r.key ? ' got' : ''))
    key.append(pic('key'))
    key.setAttribute('role', 'img')
    key.ariaLabel = r.key ? '열쇠 있음' : '열쇠 없음'
    const board = el(body, 'div', 'cave-board')
    board.style.setProperty('--cols', cols)
    board.style.setProperty('--rows', rows)
    r.cells.forEach((c, i) => {
      const dark = !c.seen,
        edge = dark && reachable(i)
      const b = button(board, 'cell ' + (dark ? 'dark' : 'lit') + (edge ? ' edge' : '') + (c.k && !dark ? ' is-' + c.k : ''), null, () => act(i), !dark || edge)
      b.style.setProperty('--n', i % 3)
      if (dark) {
        b.ariaLabel = edge ? '어두운 칸 살펴보기' : '아직 갈 수 없는 칸'
        return
      }
      if (c.k === 'foe') {
        if (c.boss) {
          const boss = el(b, 'span', 'monster')
          boss.style.backgroundPosition = '50% 0'
          b.classList.add('boss')
        } else b.append(pic(foes[c.id][0]))
        const hp = el(b, 'span', 'foe-hp')
        el(hp, 'i').style.width = (c.hp / c.max) * 100 + '%'
        el(b, 'small', '', c.hp)
        b.ariaLabel = (c.boss ? '빙하의 집게발' : foes[c.id][1]) + ' 공격하기, 체력 ' + c.hp
      } else {
        if (c.k) b.append(pic(c.k))
        b.ariaLabel = { rock: '수정 바위', stairs: '계단', fount: '회복 샘', '': '밝은 칸' }[c.k] || '빈 칸'
      }
      if (c.k === 'stairs' && r.key) b.classList.add('ready')
    })
    const hero = el(board, 'span', 'cave-hero')
    hero.append(Actors.sprite())
    const put = (n) => {
      hero.style.setProperty('--x', n % cols)
      hero.style.setProperty('--y', Math.floor(n / cols))
    }
    put(r.at)
    const line = el(body, 'p', 'cave-line', r.key && r.cells[r.at].k === 'stairs' ? '계단이 열렸어요. 더 깊이 갈까요?' : told || '밝게 빛나는 칸을 눌러 길을 찾아보세요.')
    line.setAttribute('role', 'status')
    const tools = el(body, 'div', 'cave-tools')
    if (r.key && r.cells[r.at].k === 'stairs') {
      button(tools, '', '모두 챙겨 돌아가기', () => {
        result = leave(true)
        paint()
      })
      button(tools, 'green', r.floor >= deepest ? '동굴 정복! +500골드' : r.floor + 1 + '층으로 내려가기', () => {
        if (r.floor >= deepest) {
          r.gold += 500
          D.clears++
          result = leave(true)
        } else descend()
        paint()
      })
    } else {
      const flask = button(tools, '', '물약 ' + S.raid.potions, () => {
        if (drink()) paint()
      }, S.raid.potions > 0 && r.hp < m.max)
      flask.prepend(Raid.badge(8))
      button(tools, quit ? 'danger' : '', quit ? '절반만 챙기고 나갈래요' : '중간에 나가기', () => {
        if (quit) result = leave(false)
        quit = !quit
        paint()
      })
    }
    function act(i) {
      const from = r.at
      const before = panel.querySelector('.cave-board').children[i].firstChild?.cloneNode(true)
      const out = step(i)
      if (!out) return
      told = ''
      if (out.boss) {
        if (!challenge()) panel.querySelector('.cave-line').textContent = '토벌 중인 전투를 먼저 마쳐 주세요'
        return
      }
      quit = false
      beep()
      const lost = out.dead && leave(false)
      if (lost) result = lost
      const calm = Paint.still.matches
      paint()
      if (lost) return
      // 새로 그린 판 위에서 움직임과 숫자를 보여 준다.
      const stage = panel.querySelector('.cave-board'),
        mover = stage.querySelector('.cave-hero')
      if (out.text) panel.querySelector('.cave-line').textContent = out.text
      if (!calm) {
        const [dx, dy] = [(from % cols) - (r.at % cols), Math.floor(from / cols) - Math.floor(r.at / cols)]
        if (dx || dy) {
          Actors.walk?.(mover.firstChild, -dx, -dy, 260)
          mover.animate([{ translate: `${dx * 100}% ${dy * 100}%` }, { translate: '0 0' }], { duration: 260, easing: 'ease-out' })
        }
        if (out.fight) {
          Actors.pose?.(mover.firstChild, 'attack', 420)
          const cell = stage.children[i],
            kill = !cell.classList.contains('is-foe')
          let foe = cell.firstChild
          if (kill && before) {
            foe = before
            cell.append(foe)
            setTimeout(() => foe.remove(), 1300)
          }
          if (foe) window.Skirmish.trade({ host: stage, hero: mover.firstChild, foe, weapon: S.raid.weapon, kill, power: kill ? 1.6 : 1 })
        } else stage.children[i].animate([{ filter: 'brightness(2.2)' }, { filter: 'none' }], 380)
      }
      for (const [n, { at, text, tone }] of out.notes.entries()) {
        const tag = el(stage, 'span', 'float ' + tone, text)
        tag.style.cssText = `--x:${at % cols};--y:${Math.floor(at / cols)};animation-delay:${n * 0.12}s`
        tag.ariaHidden = 'true'
        setTimeout(() => tag.remove(), calm ? 700 : 1100 + n * 120)
      }
    }
    panel.onkeydown = (e) => {
      const n = { ArrowUp: -cols, ArrowDown: cols, ArrowLeft: -1, ArrowRight: 1 }[e.key]
      if (!n || mode !== 'dungeon' || !D.run) return
      e.preventDefault()
      if (near(r.at).includes(r.at + n)) act(r.at + n)
    }
  }

  // ── 달빛 야시장 ─────────────────────────
  const goods = {
    potion: ['산딸기 물약', 80, () => S.raid.potions++, 2],
    shard: ['보호석', 480, () => S.raid.shards++, 1],
    gem: ['달수정', 150, () => gain('gem', 1), 3],
    gold: ['금광석', 95, () => gain('gold', 1), 3],
    ore: ['철광석 5개', 105, () => gain('ore', 5), 2],
    wood: ['참나무 5개', 95, () => gain('wood', 5), 2],
    cookie: ['쿠키 6개', 110, () => (S.cookies += 6), 2],
  }
  const limit = 6
  // 물건과 값은 날짜로 정해서 다시 열어도 바뀌지 않는다.
  function stalls() {
    const day = today()
    if (D.market?.day !== day) D.market = { day, sold: {}, bought: {} }
    const dice = seeded('달빛' + day)
    const draw = (list, n) => Array.from({ length: n }, () => list.splice(Math.floor(dice() * list.length), 1)[0])
    const wanted = draw(Object.keys(window.trailItems), 3).map((k) => ({ k, price: Math.ceil(window.trailValues[k] * (1.6 + dice() * 0.4)) }))
    return { wanted, offers: draw(Object.keys(goods), 3) }
  }
  function sellTo(k) {
    const want = stalls().wanted.find((w) => w.k === k)
    if (!want || !bag(k) || (D.market.sold[k] || 0) >= limit) return false
    gain(k, -1)
    D.market.sold[k] = (D.market.sold[k] || 0) + 1
    S.gold += want.price
    save()
    render()
    return true
  }
  function buyFrom(k) {
    const [, price, give, max] = goods[k]
    if (!stalls().offers.includes(k) || S.gold < price || (D.market.bought[k] || 0) >= max) return false
    S.gold -= price
    give()
    D.market.bought[k] = (D.market.bought[k] || 0) + 1
    save()
    render()
    return true
  }
  const goodIcon = (k) => (k === 'potion' ? Raid.badge(8) : k === 'shard' ? Raid.badge(10) : k === 'cookie' ? Paint.item(2) : Art.icon(k))
  function drawMarket(body) {
    const { wanted, offers } = stalls()
    const scene = el(body, 'section', 'night-row')
    for (const who of [{ icon: 7, wear: '412' }, { icon: 5, wear: '330' }, { icon: 3, wear: '521' }]) {
      const stall = el(scene, 'span', 'stall')
      stall.append(Actors.sprite(who))
      stall.insertAdjacentHTML('beforeend', art('<path d="M6 30L16 6H84L94 30Z" fill="#8a5bd0"/><path d="M28 6L22 30M50 6V30M72 6L78 30" stroke-width="2.4"/><path d="M6 30Q14 42 22 30Q31 42 40 30Q50 42 60 30Q69 42 78 30Q86 42 94 30" fill="#ffe9b0"/><path d="M12 74H88V96H12Z" fill="#b87543"/><path d="M8 66H92V76H8Z" fill="#e0a460"/><path d="M12 34V66M88 34V66" stroke-width="5"/>'))
    }
    el(scene, 'span', 'night-purse', comma(S.gold) + '골드')
    for (const [title, tip, list, row] of [
      ['오늘 찾는 물건', '배낭 물건을 비싸게 사 줘요', wanted, (box, { k, price }) => {
        const n = D.market.sold[k] || 0
        box.append(Art.icon(k))
        const text = el(box, 'div')
        el(text, 'b', '', window.trailItems[k])
        el(text, 'small', '', '보유 ' + bag(k) + ' · ' + n + '/' + limit)
        button(box, 'green', price + '골드에 팔기', () => {
          if (sellTo(k)) trade(k)
        }, bag(k) > 0 && n < limit).ariaLabel = window.trailItems[k] + ' ' + price + '골드에 팔기'
      }],
      ['떠돌이 상인의 좌판', '자정이 지나면 새 물건이 와요', offers, (box, k) => {
        const [name, price, , max] = goods[k],
          n = D.market.bought[k] || 0
        box.append(goodIcon(k))
        const text = el(box, 'div')
        el(text, 'b', '', name)
        el(text, 'small', '', n >= max ? '오늘은 다 팔렸어요' : '남은 수량 ' + (max - n))
        button(box, '', price + '골드', () => {
          if (buyFrom(k)) trade(k)
        }, S.gold >= price && n < max).ariaLabel = name + ' ' + price + '골드에 사기'
      }],
    ]) {
      const head = el(body, 'div', 'tale-line')
      el(head, 'b', '', title)
      el(head, 'small', '', tip)
      const ul = el(body, 'ul', 'stall-list')
      for (const one of list) {
        const li = el(ul, 'li')
        li.dataset.good = one.k || one
        row(li, one)
      }
    }
    function trade(k) {
      beep()
      paint()
      Paint.reward(panel.querySelector(`[data-good="${k}"]`))
    }
  }

  // ── 별점 천막 ───────────────────────────
  const cards = [
    ['해', '#ffd34f', '30분 동안 도토리 수확 +20%', () => bless('luck', 'nut', 20, '해 카드'), '<circle cx="50" cy="50" r="19" fill="#ffb52e"/><path d="M50 12V22M50 78V88M12 50H22M78 50H88M23 23L30 30M70 70L77 77M77 23L70 30M30 70L23 77" stroke-width="6"/>'],
    ['달', '#9d8bf0', '30분 동안 손님 수입 +20%', () => bless('luck', 'visit', 20, '달 카드'), '<path d="M62 14A38 38 0 1 0 84 70A32 32 0 1 1 62 14Z" fill="#fff0a8"/>'],
    ['별', '#6fc7f2', '골드 200', () => (S.gold += 200), '<path d="M50 12L61 38L89 40L67 58L75 86L50 70L25 86L33 58L11 40L39 38Z" fill="#ffe27a"/>'],
    ['수정', '#7fe0d8', '달수정 2개', () => gain('gem', 2), '<path d="M50 10L76 38L50 90L24 38Z" fill="#58c8f5"/><path d="M24 38H76M50 10L40 38L50 90L60 38Z" fill="none"/>'],
    ['도토리', '#a5d870', '도토리 25개', () => (S.nuts += 25), '<path d="M26 44Q26 74 50 88Q74 74 74 44Z" fill="#c98a44"/><path d="M20 46Q20 22 50 22Q80 22 80 46Q50 56 20 46Z" fill="#8a5230"/><path d="M50 22V10" fill="none"/>'],
    ['찻잔', '#ff9f8a', '30분 동안 납품 수입 +20%', () => bless('luck', 'order', 20, '찻잔 카드'), '<path d="M20 40H72V62Q70 82 46 82Q22 82 20 62Z" fill="#fff4dc"/><path d="M72 46Q90 46 86 60Q82 70 70 68" fill="none"/><path d="M36 30Q30 22 36 14M52 30Q46 22 52 14" fill="none"/>'],
  ]
  const canDraw = () => D.card !== today()
  let drawn = null
  function pick(slot) {
    if (!canDraw()) return null
    const id = Math.floor(seeded('별점' + today() + slot + S.start)() * cards.length)
    cards[id][3]()
    D.card = today()
    window.Armory?.find('fortune')
    drawn = { slot, id }
    save()
    render()
    return id
  }
  function drawFortune(body) {
    const table = el(body, 'section', 'fortune-table')
    const owl = Paint.portIcon(4, true)
    owl.classList.add('owl')
    table.append(owl, pic('ball', 'ball'))
    const says = el(table, 'p', '', drawn ? '‘' + cards[drawn.id][0] + '’ 카드예요. 좋은 하루가 되겠네요!' : canDraw() ? '마음이 가는 카드를 한 장 골라 보세요.' : '오늘 별점은 이미 봤어요. 내일 또 만나요.')
    says.setAttribute('role', 'status')
    const row = el(body, 'div', 'card-row')
    for (let slot = 0; slot < 3; slot++) {
      const mine = drawn?.slot === slot
      const b = button(row, 'star-card' + (mine ? ' open' : ''), null, () => {
        if (pick(slot) != null) paint()
      }, canDraw())
      b.ariaLabel = mine ? cards[drawn.id][0] + ', ' + cards[drawn.id][2] : slot + 1 + '번째 카드 고르기'
      const face = el(b, 'span', 'face')
      if (mine) {
        face.style.background = cards[drawn.id][1]
        face.innerHTML = art(cards[drawn.id][4])
        el(face, 'b', '', cards[drawn.id][0])
      } else face.innerHTML = art('<circle cx="50" cy="50" r="30" fill="none" stroke="#f0c65a"/><path d="M50 24L56 44L76 50L56 56L50 76L44 56L24 50L44 44Z" fill="#ffe08a" stroke="#f0c65a"/>')
    }
    if (drawn) el(body, 'p', 'fortune-gift', cards[drawn.id][2] + (cards[drawn.id][2].startsWith('30분') ? '' : ' 받았어요!'))
    el(body, 'small', 'sheet-note', '하루에 한 번 무료예요. 어떤 카드든 좋은 일이 생겨요.')
  }

  // ── 노천 온천 ───────────────────────────
  const baths = [
    ['nut', '도토리탕', '#e8b45c', '고소한 향이 나요'],
    ['visit', '꽃잎탕', '#ff9fbd', '꽃잎이 둥둥 떠다녀요'],
    ['order', '별빛탕', '#7fb6ff', '별빛이 물에 비쳐요'],
  ]
  const spaRest = 4 * 3600000
  const spaReady = () => now() - D.spa >= spaRest
  function soak(i) {
    if (!spaReady()) return false
    const [key, name] = baths[i]
    bless('spa', key, 15, name)
    D.buffs.spa.bath = i
    D.spa = now()
    window.Armory?.find('spa')
    save()
    render()
    return true
  }
  function drawSpa(body) {
    const on = live('spa'),
      bath = on ? (on.bath ?? 0) : 0
    const pool = el(body, 'section', 'hot-spring' + (on ? ' on' : ''))
    pool.style.setProperty('--water', baths[bath][2])
    const water = el(pool, 'div', 'water')
    const guests = [{ icon: 6, wear: '020' }, ...(on ? [undefined] : []), { icon: 9, wear: '130' }]
    for (const who of guests) {
      const seat = el(water, 'span', 'bather')
      seat.append(Actors.sprite(who))
      el(seat, 'i')
    }
    for (let i = 0; i < 7; i++) {
      const s = el(pool, 'i', 'steam')
      s.style.cssText = `left:${8 + i * 13}%;animation-delay:-${i * 0.7}s;animation-duration:${3 + (i % 3)}s`
    }
    for (let i = 0; i < 12; i++) {
      const s = el(pool, 'i', 'flake')
      s.style.cssText = `left:${(i * 37) % 100}%;animation-delay:-${i * 0.6}s;animation-duration:${5 + (i % 4)}s`
    }
    const say = el(body, 'p', 'spa-line', on ? baths[bath][1] + '에서 몸이 따끈해졌어요. ' + left(on.end) + ' 남았어요.' : spaReady() ? '어느 탕에 들어갈까요?' : '물을 데우는 중이에요. ' + left(D.spa + spaRest) + ' 뒤에 오세요.')
    say.setAttribute('role', 'status')
    const list = el(body, 'div', 'bath-list')
    baths.forEach(([key, name, color, note], i) => {
      const b = button(list, on && bath === i ? 'chosen' : '', null, () => {
        if (soak(i)) {
          beep()
          paint()
        }
      }, spaReady())
      b.style.setProperty('--water', color)
      el(b, 'i')
      el(b, 'b', '', name)
      el(b, 'small', '', note)
      el(b, 'span', '', boons[key][0] + ' +15%')
    })
    el(body, 'small', 'sheet-note', '효과는 30분 동안 이어지고, 온천은 4시간마다 무료로 즐길 수 있어요.')
  }

  // ── 눈썰매 ──────────────────────────────
  const images = {}
  for (const k of ['pine', 'boulder', 'log', 'nut', 'flag']) {
    const img = new Image()
    img.src = 'data:image/svg+xml,' + encodeURIComponent(pics[k].replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" '))
    images[k] = img
  }
  const runTime = 32
  const sledPay = (nuts, done) => (nuts * 3 + (done ? 30 : 0)) * (D.sled.day !== today() ? 2 : 1)
  function finishSled(nuts, done) {
    const gold = sledPay(nuts, done),
      record = done && nuts > D.sled.best
    if (record) D.sled.best = nuts
    if (gold) D.sled.day = today()
    if (done) window.Armory?.find('sled')
    S.gold += gold
    save()
    render()
    return { gold, record, nuts, done }
  }
  let slid = null
  function drawSled(body) {
    const hill = el(body, 'section', 'snow-hill')
    const canvas = el(hill, 'canvas')
    canvas.ariaHidden = 'true'
    const rider = el(hill, 'span', 'rider')
    rider.append(Actors.sprite())
    rider.insertAdjacentHTML('beforeend', pics.sled)
    const top = el(hill, 'div', 'hill-top')
    const hearts = el(top, 'span', 'hearts', '♥♥♥')
    const road = el(top, 'i', 'hill-road')
    const mark = el(road, 'b')
    const score = el(top, 'span', 'hill-nuts', '0')
    const card = el(hill, 'div', 'hill-card')
    if (slid) {
      el(card, 'b', '', slid.done ? '결승선 도착!' : '눈밭에 콕 박혔어요')
      el(card, 'span', '', '도토리 ' + slid.nuts + '개 · 골드 +' + slid.gold + (slid.record ? ' · 새 기록!' : ''))
    } else {
      el(card, 'b', '', '눈 덮인 언덕을 달려요')
      el(card, 'span', '', '바위와 나무를 피하고 도토리를 모으세요.')
    }
    button(card, 'green', slid ? '한 번 더' : '출발!', play)
    const pads = el(body, 'div', 'hill-pads')
    const left = button(pads, '', '◀ 왼쪽', () => steer(-1))
    const right = button(pads, '', '오른쪽 ▶', () => steer(1))
    el(body, 'small', 'sheet-note', '최고 기록 ' + D.sled.best + '개 · ' + (D.sled.day !== today() ? '오늘 첫 보상은 2배!' : '화면 좌우나 방향키로도 움직여요'))
    const ctx = canvas.getContext('2d')
    let W = 0,
      H = 0,
      lane = 1,
      steer = () => {},
      frame = 0
    const lanes = () => [0.24, 0.5, 0.76]
    const place = () => (rider.style.left = lanes()[lane] * 100 + '%')
    place()
    const fit = () => {
      const ratio = Math.min(2, devicePixelRatio || 1)
      W = hill.clientWidth
      H = hill.clientHeight
      canvas.width = W * ratio
      canvas.height = H * ratio
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    }
    function slope(dist, things = []) {
      const g = ctx.createLinearGradient(0, 0, 0, H)
      g.addColorStop(0, '#cfe6fb')
      g.addColorStop(0.35, '#eef8ff')
      g.addColorStop(1, '#ffffff')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, W, H)
      ctx.lineCap = 'round'
      for (let i = 0; i < 26; i++) {
        const x = ((i * 73) % 100) / 100,
          y = (((i * 47) % 100) / 100 * H + dist) % (H + 20) - 10
        ctx.strokeStyle = i % 3 ? '#c3ddf4' : '#a9cdec'
        ctx.lineWidth = 3
        ctx.beginPath()
        ctx.moveTo(x * W, y)
        ctx.lineTo(x * W + 14, y + 2)
        ctx.stroke()
      }
      // 썰매가 지나온 자국
      ctx.fillStyle = '#c3ddf4'
      for (const side of [-1, 1]) ctx.fillRect(lanes()[lane] * W + side * W * 0.075 - 2, H * 0.88, 5, H * 0.12)
      const wide = W * 0.17
      for (let i = 0; i < 9; i++) {
        const y = ((i * (H / 4) + dist * 1.02) % (H + H / 4 + wide)) - wide
        ctx.drawImage(images.pine, i % 2 ? W - wide * 0.62 : -wide * 0.42, y, wide * 1.15, wide * 1.15)
      }
      for (const t of things) {
        if (t.gone) continue
        const size = t.k === 'flag' ? W * 0.94 : W * (t.k === 'nut' ? 0.105 : 0.19)
        const x = t.k === 'flag' ? W / 2 : lanes()[t.lane] * W
        ctx.fillStyle = '#8fb4d64d'
        ctx.beginPath()
        if (t.k !== 'flag') ctx.ellipse(x, t.y + size * 0.42, size * 0.42, size * 0.13, 0, 0, 7)
        ctx.fill()
        ctx.drawImage(images[t.k], x - size / 2, t.y - size / 2, size, size)
      }
    }
    fit()
    slope(0)
    // 그림이 늦게 준비되면 첫 화면을 다시 그린다.
    for (const img of Object.values(images)) if (!img.complete) img.onload = () => !frame && canvas.isConnected && slope(0)
    function play() {
      if (frame) return
      slid = null
      card.hidden = true
      fit()
      let last = performance.now(),
        time = 0,
        dist = 0,
        gap = 0.4,
        safe = 0,
        life = 3,
        nuts = 0,
        line = false
      const things = []
      let prev = 1
      steer = (n) => {
        lane = Math.max(0, Math.min(2, lane + n))
        place()
        rider.dataset.turn = n
        if (!Paint.still.matches) rider.animate([{ rotate: n * 13 + 'deg' }, { rotate: '0deg' }], 240)
      }
      const end = (done) => {
        stopGame()
        slid = finishSled(nuts, done)
        paint()
        if (slid.gold) Paint.reward(panel.querySelector('.rider'), '+' + slid.gold)
      }
      hill.onpointerdown = (e) => {
        if (e.target.closest('button')) return
        const x = (e.clientX - hill.getBoundingClientRect().left) / W
        steer(x < 0.5 ? -1 : 1)
      }
      panel.onkeydown = (e) => {
        const n = { ArrowLeft: -1, ArrowRight: 1 }[e.key]
        if (!n) return
        e.preventDefault()
        steer(n)
      }
      const loop = (t) => {
        // 다른 화면에 다녀와도 순간 이동하지 않도록 한 번에 흐르는 시간을 제한한다.
        const dt = Math.min(0.05, (t - last) / 1000)
        last = t
        time += dt
        const speed = H * (0.62 + Math.min(0.5, time * 0.018))
        dist += speed * dt
        gap -= dt
        if (gap <= 0 && time < runTime - 1.6) {
          // 세 줄을 모두 막는 일은 없고, 비워 둔 줄에는 도토리를 놓는다.
          const way = Math.max(0, Math.min(2, prev + Math.floor(Math.random() * 3) - 1))
          for (let l = 0; l < 3; l++)
            if (l !== way && Math.random() < 0.72) things.push({ k: ['pine', 'boulder', 'log'][Math.floor(Math.random() * 3)], lane: l, y: -60 })
          things.push({ k: 'nut', lane: way, y: -60 })
          if (Math.random() < 0.4) things.push({ k: 'nut', lane: way, y: -60 - H * 0.14 })
          prev = way
          gap = Math.max(0.72, 1.12 - time * 0.012)
        }
        if (!line && time >= runTime) {
          line = true
          things.push({ k: 'flag', y: -W * 0.5 })
        }
        const y0 = H * 0.79
        for (const o of things) {
          o.y += speed * dt
          if (o.gone || o.lane !== lane || Math.abs(o.y - y0) > H * 0.055) continue
          if (o.k === 'nut') {
            o.gone = true
            nuts++
            score.textContent = nuts
          } else if (time > safe) {
            o.gone = true
            life--
            safe = time + 1.1
            hearts.textContent = '♥'.repeat(life) + '♡'.repeat(3 - life)
            hearts.ariaLabel = '남은 기회 ' + life
            hill.classList.remove('bump')
            void hill.offsetWidth
            hill.classList.add('bump')
          }
        }
        mark.style.left = Math.min(100, (time / runTime) * 100) + '%'
        slope(dist, things)
        if (life <= 0) return end(false)
        if (things.some((o) => o.k === 'flag' && o.y > y0)) return end(true)
        while (things.length && things[0].y > H + 120) things.shift()
        frame = requestAnimationFrame(loop)
      }
      stopGame = () => {
        cancelAnimationFrame(frame)
        frame = 0
        stopGame = null
        panel.onkeydown = null
      }
      left.focus({ preventScroll: true })
      hill.scrollIntoView({ block: 'nearest' })
      frame = requestAnimationFrame(loop)
    }
  }

  const draws = { dungeon: drawCave, market: drawMarket, fortune: drawFortune, sled: drawSled, spa: drawSpa }
  // 창을 연 채 골드나 날짜가 바뀌면 다시 그린다. 던전과 썰매는 스스로 그린다.
  let seen = ''
  const signature = () =>
    mode === 'market'
      ? [today(), Object.keys(goods).map((k) => S.gold >= goods[k][1]), stalls().wanted.map((w) => bag(w.k))].join()
      : mode === 'fortune'
        ? String(canDraw())
        : mode === 'spa'
          ? [spaReady(), live('spa') ? left(live('spa').end) : left(D.spa + spaRest)].join()
          : ''
  function tick() {
    if (drawn && canDraw()) drawn = null
    if (panel.open && signature() !== seen) paint()
    for (const [b, on] of [[doors.dungeon, !!D.run], [doors.fortune, canDraw()]]) b.classList.toggle(b === doors.dungeon ? 'ongoing' : 'news', on)
    const note = (key, text) => notes[key].textContent !== text && (notes[key].textContent = text)
    note('dungeon', D.run ? D.run.floor + '층 탐험 중' : D.best ? '최고 ' + D.best + '층' : '첫 탐험')
    note('fortune', canDraw() ? '오늘 무료' : '내일 또')
    note('spa', live('spa') ? '효과 ' + left(live('spa').end) : spaReady() ? '들어가기' : left(D.spa + spaRest) + ' 뒤')
    note('sled', D.sled.best ? '최고 ' + D.sled.best + '개' : '첫 도전')
  }

  // 갈림길이 옮겨 담을 입구 버튼
  const door = (id, name, run, info = true) => {
    const b = document.createElement('button')
    b.id = id
    b.title = b.ariaLabel = name
    b.onclick = run
    if (info) b.append(document.createElement('span'))
    main.append(b)
    return b
  }
  const doors = {
    dungeon: door('to-dungeon', '수정 동굴 던전', () => show('dungeon')),
    mine: door('to-mine', '반짝 광산', () => {
      $('#to-party').click()
      document.querySelector('#party .solo-dungeon')?.click()
    }, false),
    market: door('to-market', '달빛 야시장', () => show('market'), false),
    fortune: door('to-fortune', '별점 천막', () => {
      show('fortune')
    }),
    sled: door('to-sled', '눈썰매 언덕', () => {
      slid = null
      show('sled')
    }),
    spa: door('to-spa', '노천 온천', () => show('spa')),
    smith: door('to-smith', '용바위 대장간', () => {
      document.querySelector('.raid-launch').click()
      document.querySelector('#raid .raid-nav button:nth-child(3)')?.click()
    }, false),
  }
  // 입구 버튼은 갈림길로 옮겨지면서 모양이 바뀌므로 글자 칸을 따로 기억한다.
  const notes = Object.fromEntries(Object.entries(doors).map(([k, b]) => [k, b.lastChild]))
  // 예전 저장이나 고친 값이 이상하면 던전만 새로 시작한다.
  if (D.run && (D.run.cells?.length !== cols * rows || !(D.run.hp > 0))) D.run = null
  tick()
  return { bruise, verdict, challenge, tick, boost, effects, show, pics, pic, step, descend, leave, drink, carve, near, stalls, sellTo, buyFrom, pick, soak, finishSled, spaReady, canDraw, might, run: () => D.run }
})()
