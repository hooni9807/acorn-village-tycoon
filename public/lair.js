// 모든 보스 전투 화면. 원정, 혼자 하는 토벌, 협동 토벌, 동굴의 층 주인이 함께 쓴다.
// 규칙은 boss.mjs가 정하고, 여기서는 고르기와 전투 장면을 맡는다.
window.Lair = (() => {
  const panel = $('#lair')
  const D = (S.lair ??= { wins: [0, 0, 0, 0, 0, 0], tries: [0, 0, 0, 0, 0, 0], run: null, paid: [] })
  D.guard ??= [0, 0, 0, 0, 0] // 협동 토벌에서 이긴 횟수
  const { elements, gear } = Raid
  const first = 6 // boss.mjs의 guardian과 같다. 이 번호부터는 토벌의 수호자다.
  const bosses = []
  let rule,
    link = null, // 채널 방과 이어져 있을 때의 정보
    joined = null, // 들어가 있는 방. 혼자 싸우는 동안에는 link에서 잠시 떼어 둔다.
    alone = false,
    guild = false, // 협동 토벌의 보스를 고르는 중
    shared = null, // 방에서 받은 전투 상태
    boss = Math.min(5, D.wins.findIndex((n) => !n) < 0 ? 5 : D.wins.findIndex((n) => !n)),
    menu = '',
    aim = 0,
    sending = false,
    warning = '',
    drawn = '', // 지금 그려 둔 화면
    played = '', // 마지막으로 장면을 보여 준 턴
    playing = false,
    rush = false,
    leaving = false,
    hushed = '', // 이미 본 전투는 닫은 뒤 친구가 움직여도 다시 열지 않는다.
    ui = {}
  const loading = import('./boss.mjs').then((m) => {
    rule = m
    bosses.push(...m.bosses)
    if (panel.open) paint()
    else if (link) receive()
  })
  const still = () => Paint.still.matches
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
  const comma = (n) => Math.round(n).toLocaleString('ko-KR')
  const clock = () => Date.now() + (link?.offset || 0)
  const state = () => (link ? shared : D.run)
  const seat = () => (link ? link.seat : '0')
  const unlocked = (i) => (i === 0 || i === first ? true : i > first ? S.raid.progress[i - first - 1].wins > 0 || D.guard[i - first - 1] > 0 : D.wins[i - 1] > 0)
  const has = (word) => ((word.charCodeAt(word.length - 1) - 0xac00) % 28 ? 1 : 0)
  const subject = (word) => word + (has(word) ? '이' : '가')
  // 전투에 들고 가는 카드. 싸우는 동안에는 이때의 능력치를 쓴다.
  function card() {
    const R = S.raid,
      g = gear[R.weapon] || gear[0], // 동굴에는 맨손으로도 들어갈 수 있다.
      s = Raid.stats(R)
    return {
      uid: link?.uid || 'me', ...Actors.profile(), level: window.Status.level(), honor: window.Awards.equipped(),
      gear: R.weapon < 0 ? 199 : R.weapon, kind: g.kind, type: g.element, sub: g.second, perk: gear[R.armor]?.perk || '', atk: Math.max(10, s.attack), def: s.defense, max: s.max,
    }
  }
  const armed = () => S.raid.weapon >= 0
  const code = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), (x) => x.toString(16).padStart(2, '0')).join('')

  // ── 동작 보내기 ──────────────────────────
  async function act(move) {
    if (sending || !rule) return
    warning = ''
    sending = true
    const spent = move.m === 'potion'
    if (spent) S.raid.potions--
    try {
      if (link) await link.send(move)
      else {
        D.run = rule.reduce(D.run, move, { seat: '0', uid: 'me', size: 1, live: ['0'], now: Date.now() })
        if (D.run.solo) record(D.run)
        settle(D.run)
      }
      menu = ''
      beep()
    } catch {
      if (spent) S.raid.potions++
      warning = link ? '친구의 행동과 겹쳤어요. 다시 골라 주세요.' : '지금은 할 수 없는 행동이에요.'
    } finally {
      sending = false
      save()
      update()
    }
  }
  const start = () => act({ do: 'open', boss, id: code(), seed: crypto.getRandomValues(new Int32Array(1))[0], card: card() })
  const choose = (m, t) => act({ do: 'pick', round: state().round, m, t })

  // 혼자 하는 토벌과 동굴 전투는 한 턴이 끝날 때마다 남은 체력을 적어 둔다.
  function record(st) {
    if (st.end === 'win' && !st.cave) return
    if (st.cave) window.Realm.bruise(st.team[0].hp, st.parts[1])
    else Raid.scar(S.raid, st.boss - first, st.parts)
  }
  const solitude = () => {
    alone = true
    link = shared = null
    packed = played = ''
  }
  // 진행 중인 혼자 하는 전투
  const mine = () => (D.run?.stage === 'fight' ? D.run : null)
  async function enter(i, solo, cave) {
    solitude()
    boss = i
    D.run = null
    await act({ do: 'open', boss, id: code(), seed: crypto.getRandomValues(new Int32Array(1))[0], card: card(), solo })
    if (!D.run) return
    if (cave) D.run.cave = true
    save()
    render()
    show()
  }
  function duel(i) {
    if (!rule || mine() || sending) return false
    const solo = Raid.depart(S, i)
    if (solo) enter(first + i, solo)
    return !!solo
  }
  function cave(solo) {
    if (!rule || sending) return false
    if (mine()) return D.run.cave ? (resume(), true) : false
    enter(first + 1, solo, true)
    return true
  }
  function resume() {
    if (!mine()) return
    if (D.run.solo) solitude()
    show()
  }
  // 동굴을 떠나면 싸우던 층 주인도 사라진다.
  function drop() {
    if (D.run?.cave) D.run = null
  }

  // 끝난 전투는 번호로 한 번만 정산한다. 정산한 뒤에 꺼져도 다시 받지 않는다.
  function settle(st) {
    const me = st?.team[seat()]
    if (st?.stage !== 'over' || !me || (link && me.uid !== link.uid) || D.paid.some((p) => p.id === st.id)) return
    const i = st.boss,
      won = st.end === 'win'
    const tally = S.feats.tally
    tally.weak = (tally.weak || 0) + (me.weak || 0)
    if (i >= first) return spoils(st, i - first, won)
    D.tries[i]++
    const gold = won ? 400 + 300 * i : Math.round(120 * (i + 1) * Math.min(1, (me.dealt || 0) / st.max))
    const got = { id: st.id, gold, part: '', n: 0, first: won && !D.wins[i] }
    S.gold += gold
    if (won) {
      D.wins[i]++
      got.part = Raid.trophies[i][0]
      got.n = got.first ? 5 : 3
      S.raid.shards += 1 + Math.floor(i / 2)
      window.Armory.trophy(got.part, got.n)
    }
    D.paid = [...D.paid, got].slice(-24)
    save()
    render()
  }

  // 수호자에게 이긴 보상
  function spoils(st, i, won) {
    const got = { id: st.id, gold: 0, part: '', n: 0, shards: 0, loot: [] }
    if (st.cave) window.Realm.verdict(st.end)
    else if (won && st.solo) {
      got.first = !S.raid.progress[i].wins
      const { amount, loot } = Raid.triumph(S, i)
      Object.assign(got, { shards: amount, loot })
    } else if (won) {
      Object.assign(got, { gold: 80 + 40 * i, shards: 1, loot: Raid.dungeonLoot(S.raid) })
      S.gold += got.gold
      S.raid.shards++
      S.teamWins = (S.teamWins || 0) + 1
      D.guard[i]++
    }
    D.paid = [...D.paid, got].slice(-24)
    save()
    render()
    if (won && !st.cave) dispatchEvent(new Event('dungeon-reward'))
  }

  // ── 채널과 잇기 ──────────────────────────
  // info: { room, seat, uid, live, offset, state, send }
  let packed = ''
  function connect(info) {
    joined = info
    if (!alone) attach(info)
  }
  function attach(info) {
    const before = link
    link = info
    if (!info) {
      if (!before) return
      shared = null
      packed = ''
      played = ''
      if (panel.open) {
        warning = '채널에서 나와 원정이 끝났어요.'
        update()
      }
      return
    }
    if (!before || before.room !== info.room) {
      shared = null
      packed = played = ''
    }
    const data = info.state?.data || ''
    if (data !== packed || !before) {
      packed = data
      receive(!before)
    } else if (panel.open) update()
  }
  function receive(late) {
    if (!rule) return
    shared = rule.unpack(link.state)
    const inside = shared?.team[link.seat]?.uid === link.uid
    if (late && shared) played = turnKey(shared) // 뒤늦게 들어온 방에서는 지난 장면을 틀지 않는다.
    settle(shared)
    // 친구가 원정을 열면 함께 볼 수 있게 화면을 연다.
    const free = !$('dialog[open]') || ($('#party').open && document.querySelectorAll('dialog[open]').length === 1)
    if (shared && !panel.open && free && hushed !== shared.id + shared.stage && ((shared.stage === 'gather' && !inside && armed()) || (shared.stage === 'fight' && inside && shared.round === 1))) show()
    else update()
  }

  // ── 화면 고르기 ──────────────────────────
  const turnKey = (st) => st.id + ':' + (st.stage === 'over' ? st.round : st.round - 1)
  function update() {
    if (!panel.open || !rule || playing) return
    paint()
  }
  function show(at, hunt) {
    if (panel.open) return
    if (at != null) boss = at
    if (!link && D.run?.solo) {
      if (D.run.stage === 'over') D.run = null
      else alone = true
    }
    guild = !!hunt
    // 다른 목록의 보스를 보고 있었다면 아직 이기지 못한 첫 보스로 옮긴다.
    if (guild !== boss >= first) {
      const list = guild ? D.guard.map((n, i) => n || S.raid.progress[i].wins) : D.wins,
        next = list.findIndex((n) => !n)
      boss = (guild ? first : 0) + (next < 0 ? list.length - 1 : next)
    }
    menu = ''
    warning = ''
    leaving = false
    drawn = ''
    const st = state()
    // 닫아 둔 사이의 장면은 건너뛴다. 막 시작한 전투는 등장 장면부터 보여 준다.
    if (st && !(st.stage === 'fight' && st.round === 1)) played = turnKey(st)
    panel.showModal()
    paint()
    panel.scrollTop = 0
  }
  function paint() {
    if (shared) hushed = shared.id + shared.stage
    if (!rule) {
      panel.replaceChildren()
      el(panel, 'p', 'la-loading', '원정 지도를 펼치고 있어요').id = 'lair-label'
      return
    }
    const st = state()
    if (st?.stage === 'fight' || (st?.stage === 'over' && drawn === 'fight:' + st.id)) return battle(st)
    if (st?.stage === 'over' && !leaving) return ending(st)
    if (st?.stage === 'gather') return gather(st)
    lobby()
  }
  const refresh = (key, make) => {
    const refocus = keepFocus(panel)
    const top = panel.querySelector('.la-page')?.scrollTop || 0,
      same = drawn === key
    drawn = key
    panel.replaceChildren()
    make()
    const page = panel.querySelector('.la-page')
    if (page && same) page.scrollTop = top
    refocus()
  }
  function header(title, note) {
    const head = el(panel, 'div', 'la-head')
    const words = el(head, 'div')
    el(words, 'h2', '', title).id = 'lair-label'
    el(words, 'small', '', note)
    button(head, 'grove-close', '닫기', () => panel.close())
  }
  const badge = (type) => {
    const e = GearArt.sign(type)
    e.title = elements[type][0]
    return e
  }
  const backdrop = (parent, i) => {
    const land = el(parent, 'div', 'la-land land-' + i)
    land.style.setProperty('--aura', BossArt.aura[i])
    if (i >= first) el(land, 'b', 'la-scenery')
    for (let k = 0; k < 12; k++) el(land, 'i').style.cssText = `left:${(k * 37) % 100}%;animation-delay:${-k * 0.8}s;animation-duration:${5 + (k % 5)}s`
    return land
  }
  const roman = ['첫 번째', '두 번째', '세 번째', '네 번째', '다섯 번째', '마지막']
  const stage = (i) => (i >= first ? i - first + 1 + '단계' : roman[i] + ' 원정')
  function lobby() {
    const b = bosses[boss],
      open = unlocked(boss),
      stats = Raid.stats(S.raid)
    refresh('lobby', () => {
      header(guild ? '협동 토벌' : '보스 원정', link ? '친구 ' + link.live.length + '명과 함께' : '둘 이상 모여야 이길 수 있어요')
      const page = el(panel, 'div', 'la-page')
      const scene = el(page, 'section', 'la-show')
      backdrop(scene, boss)
      const beast = BossArt.sprite(boss)
      if (!open) beast.classList.add('shade')
      scene.append(beast)
      const title = el(scene, 'div', 'la-title')
      el(title, 'small', '', stage(boss) + ' · ' + b.place)
      el(title, 'h3', '', b.name)
      const wins = guild ? D.guard[boss - first] : D.wins[boss]
      if (wins) el(scene, 'span', 'la-won', '승리 ' + wins)
      const list = el(page, 'div', 'la-list' + (guild ? ' five' : ''))
      bosses.forEach((x, i) => {
        if (guild !== i >= first) return
        const t = button(list, unlocked(i) ? '' : 'shade', null, () => {
          boss = i
          warning = ''
          paint()
        })
        t.style.setProperty('--aura', BossArt.aura[i])
        t.append(BossArt.sprite(i))
        el(t, 'span', '', x.short)
        t.ariaPressed = String(i === boss)
        t.ariaLabel = x.name + (unlocked(i) ? '' : ', 잠김')
      })
      const info = el(page, 'div', 'la-info')
      el(info, 'p', 'la-tip', b.tip)
      const need = el(info, 'div', 'la-need')
      // 둘이서도 넉넉히 해 볼 만한 공격력
      const goal = Math.round(b.tier * (guild ? 1.4 : 1.25))
      const ok = stats.attack >= goal
      const power = el(need, 'div', ok ? 'ok' : '')
      el(power, 'small', '', '둘이서 추천')
      el(power, 'b', '', '공격 ' + goal + ' 이상')
      el(power, 'span', '', '지금 ' + stats.attack)
      const gift = el(need, 'div', 'la-gift')
      gift.append(guild ? Raid.badge(10) : GearArt.part(Raid.trophies[boss][0]))
      const words = el(gift, 'span')
      el(words, 'small', '', guild ? '이기면 모두에게' : D.wins[boss] ? '이기면 3개' : '첫 승리 5개')
      el(words, 'b', '', guild ? won2(80 + 40 * (boss - first)) + ' · 보호석' : Raid.trophies[boss][1])
      const weak = el(info, 'div', 'la-weak')
      b.parts.forEach(([name, type]) => {
        const row = el(weak, 'span')
        row.append(badge(type))
        el(row, 'b', '', name)
        const best = Object.keys(rule.strong).filter((k) => rule.strong[k].includes(type))
        const list = el(row, 'small', '', '약점 ')
        best.forEach((k) => list.append(badge(k)))
        row.ariaLabel = name + ', ' + elements[type][0] + ' 속성, 약점은 ' + best.map((k) => elements[k][0]).join('과 ')
      })
      if (warning) el(info, 'p', 'la-warn', warning).role = 'status'
      const acts = el(info, 'div', 'la-acts')
      if (!open) el(acts, 'p', 'la-warn', '앞선 보스 ' + bosses[boss - 1].short + '에게 먼저 이겨야 길이 열려요.')
      else if (!armed())
        button(acts, 'green la-big', '무기부터 마련하기', () => {
          panel.close()
          window.Armory.show('craft')
        })
      else if (link) button(acts, 'green la-big', guild ? '함께 토벌하기' : '원정 떠나기', start, !sending)
      else {
        button(acts, 'green la-big', '친구와 원정', () => {
          panel.close()
          $('#party').open || $('#to-party').click()
          dispatchEvent(new CustomEvent('raid-party'))
        })
        const solo = button(acts, 'la-solo', '혼자 도전', start, !sending)
        el(solo, 'small', '', '연습용 · 끝까지 이길 수는 없어요')
      }
      button(acts, '', '장비 창고', () => {
        panel.close()
        window.Armory.show()
      })
    })
  }
  const who = (k, st = state()) => {
    const p = st.team[k]
    return link ? (k === seat() ? '나' : Actors.names[p.icon] + ' ' + (+k + 1)) : Actors.names[p.icon]
  }
  function gather(st) {
    const b = bosses[st.boss],
      inside = Object.keys(st.team),
      me = st.team[seat()]?.uid === link?.uid
    refresh('gather', () => {
      header(b.name, '원정대 모으는 중')
      const page = el(panel, 'div', 'la-page')
      const scene = el(page, 'section', 'la-show')
      backdrop(scene, st.boss)
      scene.append(BossArt.sprite(st.boss))
      const crew = el(page, 'div', 'la-crew')
      for (const k of new Set([...link.live, ...inside])) {
        const p = st.team[k]
        const row = el(crew, 'div', p ? 'in' : '')
        row.append(Actors.sprite(p || link.people?.[k]))
        const t = el(row, 'span')
        el(t, 'b', '', p ? who(k, st) + ' · Lv.' + p.level : '숲지기 ' + (+k + 1))
        el(t, 'small', '', p ? gear[p.gear].name + ' · 공격 ' + p.atk : '준비하고 있어요')
      }
      const info = el(page, 'div', 'la-info')
      el(info, 'p', 'la-tip', b.tip)
      if (warning) el(info, 'p', 'la-warn', warning).role = 'status'
      const acts = el(info, 'div', 'la-acts')
      if (!me)
        button(acts, 'green la-big', armed() ? '함께 싸우기' : '무기부터 마련하기', () => {
          if (armed()) return act({ do: 'enter', id: st.id, card: card() })
          panel.close()
          window.Armory.show('craft')
        }, !sending)
      else {
        const ready = inside.length > 1 && clock() - st.since > 6400
        button(acts, 'green la-big', inside.length < 2 ? '친구를 기다리고 있어요' : '모인 친구와 시작', () => act({ do: 'begin' }), ready && !sending)
      }
      if (clock() - st.since > rule.wait + 400) button(acts, '', '다시 열기', start, !sending && armed())
    })
  }
  function ending(st) {
    const b = bosses[st.boss],
      won = st.end === 'win',
      got = D.paid.find((p) => p.id === st.id)
    refresh('over:' + st.id, () => {
      header(won ? (st.boss >= first ? '토벌 성공!' : '원정 성공!') : '다음을 기약해요', b.name + ' · ' + st.round + '턴')
      const page = el(panel, 'div', 'la-page')
      const scene = el(page, 'section', 'la-show ' + (won ? 'win' : 'lose') + (st.solo ? ' solo' : ''))
      backdrop(scene, st.boss)
      if (won) {
        const row = el(scene, 'div', 'la-podium')
        Object.values(st.team).forEach((p) => {
          const a = Actors.sprite(p)
          row.append(a)
          if (!still()) setTimeout(() => a.isConnected && Actors.pose(a, 'wave', 1500), 300)
        })
        el(scene, 'h3', 'la-cheer', b.short + ' 격파!')
      } else {
        scene.append(BossArt.sprite(st.boss))
        el(scene, 'span', 'la-won', '남은 체력 ' + Math.max(1, Math.round(rule.ratio(st) * 100)) + '%')
      }
      const info = el(page, 'div', 'la-info')
      if (!won)
        el(info, 'p', 'la-tip', st.cave
          ? st.end === 'time' ? '층 주인이 숨을 고르러 물러났어요. 준 피해는 그대로 남아요.' : '친구들이 동굴 밖으로 데려다줬어요.'
          : st.solo
          ? '준 피해는 그대로 남아요. 다음 출전에서 이어서 싸워요.'
          : !link || Object.keys(st.team).length < 2
          ? '혼자서는 끝까지 이길 수 없어요. 친구 한 명만 더 있으면 힘이 두 배예요!'
          : st.end === 'time' ? '시간이 다 됐어요. 약점 속성으로 때리고, 응원을 아껴 두세요.' : '모두 쓰러졌어요. 큰 기술이 예고된 턴에는 버티세요.')
      if (got) {
        const loot = el(info, 'div', 'la-loot')
        const lord = 40 + 12 * (S.realm.run?.floor || 0)
        const add = (art, text) => {
          const s = el(loot, 'span')
          s.append(art)
          el(s, 'b', '', text)
        }
        if (got.n) add(GearArt.part(got.part), Raid.parts[got.part].name + ' +' + got.n)
        if (got.gold) add(Paint.item(0), '+' + won2(got.gold))
        const shards = st.boss >= first ? got.shards : won ? 1 + Math.floor(st.boss / 2) : 0
        if (shards) add(Raid.badge(10), '보호석 +' + shards)
        for (const name of got.loot || []) add(Raid.badge(11), name)
        if (st.solo && got.first) add(Raid.badge(11), '첫 트로피 · 마을 매력 +3')
        if (st.cave && won) {
          add(window.Realm.pic('key'), '열쇠 · 달수정')
          add(Paint.item(0), '+' + won2(lord))
        }
        if (st.solo) {
          const me = st.team[0]
          el(info, 'p', 'la-tip', '준 피해 ' + comma(me.dealt || 0) + (me.weak ? ' · 약점 ' + me.weak + '번' : '') + ' · 남은 체력 ' + me.hp)
        }
        if (!loot.childElementCount) loot.remove()
      }
      // 누가 얼마나 싸웠는지
      const rank = el(st.solo ? document.createElement('i') : info, 'ol', 'la-rank')
      const total = Math.max(1, ...Object.values(st.team).map((p) => p.dealt || 0))
      for (const [k, p] of Object.entries(st.team).sort((x, y) => (y[1].dealt || 0) - (x[1].dealt || 0))) {
        const li = el(rank, 'li')
        li.append(Actors.sprite(p))
        const t = el(li, 'span')
        el(t, 'b', '', who(k, st))
        const bar = el(t, 'progress')
        bar.max = total
        bar.value = p.dealt || 0
        bar.ariaLabel = who(k, st) + '의 피해'
        el(li, 'em', '', comma(p.dealt || 0))
        if (p.weak) el(li, 'small', '', '약점 ' + p.weak + '번')
      }
      const acts = el(info, 'div', 'la-acts')
      if (st.solo) {
        const i = st.boss - first
        if (st.cave) return void button(acts, 'green la-big', st.end === 'down' ? '마을로 돌아가기' : '동굴로 돌아가기', () => panel.close())
        const { fee } = Raid.status(S.raid, i)
        if (!won) button(acts, 'green la-big', '이어서 도전 · ' + (fee ? won2(fee) : '무료'), () => { panel.close(); duel(i) || home(i) }, S.gold >= fee)
        button(acts, won ? 'green la-big' : '', won && i < 4 ? '다음 보스 보기' : '토벌대로 돌아가기', () => { panel.close(); home(won && i < 4 ? i + 1 : i) })
        if (won) button(acts, '', '장비 강화하기', () => { panel.close(); home(i, 2) })
        return
      }
      if (link) button(acts, 'green la-big', '다시 도전', () => { boss = st.boss; start() }, armed() && !sending)
      else button(acts, 'green la-big', '다시 도전', () => { boss = st.boss; start() }, armed())
      button(acts, '', '보스 고르기', () => {
        leaving = true
        if (!link) D.run = null
        guild = st.boss >= first
        boss = won && ![5, bosses.length - 1].includes(st.boss) ? st.boss + 1 : st.boss
        save()
        paint()
      })
      if (won) button(acts, '', '장비 만들기', () => {
        panel.close()
        window.Armory.show('craft')
      })
    })
  }
  const won2 = (n) => won(n)
  // 수호단 본부로 돌아간다.
  const home = (i, room = 0) => Raid.camp(i, room)

  // ── 전투 화면 ────────────────────────────
  const ails = { venom: ['독', '#9a5fd0'], burn: ['화상', '#ff7a3d'], para: ['저림', '#e0b400'], sleep: ['잠듦', '#7d8bd8'], conf: ['혼란', '#c264d6'], bomb: ['꿈 폭탄', '#f0588f'] }
  function battle(st) {
    if (drawn !== 'fight:' + st.id) build(st)
    const key = turnKey(st)
    if (key !== played) {
      const intro = st.stage === 'fight' && st.round === 1
      played = key
      return perform(st, intro)
    }
    if (st.stage === 'over') {
      drawn = ''
      return ending(st)
    }
    sync(st)
    command(st)
  }
  function build(st) {
    drawn = 'fight:' + st.id
    leaving = false
    menu = ''
    const b = bosses[st.boss]
    aim = b.rest ? 0 : b.parts.length - 1
    panel.replaceChildren()
    ui = { heroes: {}, id: st.id }
    const field = (ui.field = el(panel, 'div', 'la-field'))
    ui.cam = el(field, 'div', 'la-cam')
    backdrop(ui.cam, st.boss)
    ui.pad = el(ui.cam, 'i', 'la-pad')
    const foe = (ui.foe = el(ui.cam, 'div', 'la-foe'))
    ui.veil = el(foe, 'i', 'la-veil')
    ui.beast = BossArt.sprite(st.boss)
    foe.append(ui.beast)
    ui.marks = b.parts.map(([name], i) => {
      const [x, y] = BossArt.spots[st.boss][i]
      const m = button(foe, 'la-mark', null, () => {
        aim = i
        if (!playing && menu !== 'fight' && state()?.stage === 'fight') menu = 'fight'
        update()
      })
      m.style.left = x + '%'
      m.style.top = y + '%'
      m.ariaLabel = name + ' 노리기'
      return m
    })
    const team = (ui.team = el(ui.cam, 'div', 'la-team size-' + Object.keys(st.team).length))
    for (const [k, p] of Object.entries(st.team)) {
      const h = el(team, 'div', 'la-hero' + (k === seat() ? ' me' : ''))
      const body = el(h, 'div', 'la-body')
      const actor = Actors.sprite(p)
      actor.dataset.dir = 'right'
      body.append(actor)
      const arm = el(body, 'span', 'la-arm arm-' + p.kind)
      if (gear[p.gear]) arm.append(Raid.gearArt(p.gear))
      const shield = el(body, 'span', 'la-shield')
      const tags = el(h, 'span', 'la-ails')
      Actors.tag(h, p)
      ui.heroes[k] = { h, body, actor, arm, shield, tags, kind: p.kind }
    }
    ui.canvas = el(ui.cam, 'canvas')
    ui.canvas.ariaHidden = 'true'
    // 보스 정보
    const box = (ui.box = el(field, 'div', 'la-foebox'))
    const top = el(box, 'div')
    el(top, 'b', '', b.name).id = 'lair-label'
    ui.round = el(top, 'small')
    const bar = el(box, 'div', 'la-bar foe')
    ui.late = el(bar, 'i', 'late')
    ui.life = el(bar, 'i')
    ui.parts = el(box, 'div', 'la-parts')
    ui.pips = b.parts.map(([name, type]) => {
      const p = el(ui.parts, 'span')
      p.append(badge(type))
      p.ariaLabel = name
      el(el(p, 'span'), 'i')
      return p
    })
    ui.foeState = el(box, 'div', 'la-ails')
    const tools = el(field, 'div', 'la-tools')
    ui.quit = button(tools, '', link ? '접기' : '물러나기', () => {
      if (link) return panel.close()
      if (!ui.quit.dataset.sure) {
        ui.quit.dataset.sure = 1
        ui.quit.textContent = '정말요?'
        return
      }
      if (!playing) {
        const { solo, cave, boss: i } = D.run
        D.run = null
        if (solo) {
          save()
          panel.close()
          if (!cave) home(i - first)
          return
        }
        leaving = true
        save()
        paint()
      }
    })
    ui.skip = button(tools, 'la-skip', '건너뛰기', () => (rush = true))
    ui.skip.hidden = true
    // 팀 상태와 명령
    const deck = (ui.deck = el(panel, 'div', 'la-deck'))
    const lives = el(deck, 'div', 'la-lives size-' + Object.keys(st.team).length)
    for (const [k, p] of Object.entries(st.team)) {
      const row = el(lives, 'button', 'la-life' + (k === seat() ? ' me' : ''))
      row.type = 'button'
      row.onclick = () => menu === 'cheer' && !playing && choose('cheer', k)
      const t = el(row, 'span')
      el(t, 'b', '', who(k, st))
      t.append(badge(p.type))
      const num = el(t, 'small')
      const bar2 = el(row, 'span', 'la-bar')
      const late = el(bar2, 'i', 'late'),
        fill = el(bar2, 'i')
      Object.assign(ui.heroes[k], { row, num, late, fill, max: p.max })
    }
    ui.words = el(deck, 'div', 'la-words')
    ui.words.role = 'status'
    ui.command = el(deck, 'div', 'la-command')
  }
  // 체력과 상태를 지금 값으로 맞춘다.
  function setFoe(parts, st) {
    const max = st.max,
      now = parts.reduce((a, b) => a + b, 0)
    ui.shown = [...parts]
    ui.life.style.width = ui.late.style.width = (100 * now) / max + '%'
    ui.life.parentNode.dataset.low = now / max < 0.34
    st.tops.forEach((top, i) => {
      const pip = ui.pips[i]
      pip.querySelector(':scope > span > i').style.width = Math.min(100, (100 * parts[i]) / top) + '%'
      pip.classList.toggle('gone', parts[i] <= 0)
      ui.beast.querySelectorAll(`[data-part="${i}"]`).forEach((g) => g.classList.toggle('gone', parts[i] <= 0 && i !== bosses[st.boss].parts.length - 1))
    })
  }
  function setHero(k, hp) {
    const u = ui.heroes[k]
    u.hp = hp
    u.num.textContent = hp + ' / ' + u.max
    u.fill.style.width = u.late.style.width = (100 * hp) / u.max + '%'
    u.fill.parentNode.dataset.low = hp / u.max < 0.3
    u.h.classList.toggle('down', hp <= 0)
    u.row.classList.toggle('down', hp <= 0)
  }
  function chips(box, list) {
    const key = JSON.stringify(list)
    if (box.dataset.key === key) return
    box.dataset.key = key
    box.replaceChildren(...list.map(([text, color]) => {
      const e = document.createElement('span')
      e.textContent = text
      e.style.setProperty('--tone', color)
      return e
    }))
  }
  function sync(st) {
    const b = bosses[st.boss]
    ui.round.textContent = st.round + ' / ' + rule.turnsOf(st.boss) + '턴'
    setFoe(st.parts, st)
    for (const [k, p] of Object.entries(st.team)) {
      setHero(k, p.hp)
      const list = Object.keys(ails).filter((x) => p[x] > 0).map((x) => ails[x])
      if (p.up) list.push(['힘 +' + p.up, '#e2572f'])
      if (p.hp <= 0) list.push([(p.rest || 0) + 1 + '턴 뒤 일어나요', '#7a6a72'])
      chips(ui.heroes[k].tags, list)
      ui.heroes[k].row.classList.toggle('done', !!st.picks[k] && p.hp > 0)
    }
    const list = []
    if (st.veil) list.push([{ phys: '힘 막기', magic: '마력 막기', reflect: '가시 반사', shell: '서리 갑각' }[st.veil], '#3b8fd0'])
    if (st.ban) list.push(['물약 봉인', '#7b4aa0'])
    if (st.burn) list.push(['화상', '#ff7a3d'])
    if (st.slow) list.push(['느려짐', '#5a8ac0'])
    if (st.soft) list.push(['갑옷 깨짐', '#a3672e'])
    if (st.mark) list.push(['급소 노출', '#d23f58'])
    if (st.shield) list.push(['우리 팀 장막', '#2f9a77'])
    chips(ui.foeState, list)
    ui.veil.className = 'la-veil ' + (st.veil || '')
    ui.marks.forEach((m, i) => {
      m.hidden = !rule.reachable(st, i) || menu !== 'fight'
      m.classList.toggle('on', i === aim)
    })
    if (!rule.reachable(st, aim)) aim = b.parts.findIndex((_, i) => rule.reachable(st, i))
    ui.skip.hidden = true
  }
  // 보스가 이번 턴에 할 일
  function forecast(st) {
    const list = st.plan.map((step) => {
      const a = rule.plot(st, step)
      const to = step.to === 'all' ? '모두에게' : who(step.to, st) + '에게'
      return { a, text: to + ' ' + a.name, big: a.pow >= 76 || step.i === 'doom' }
    })
    if (st.doom) list[0].text = '종말의 별 · 이번 턴에 ' + comma(st.doom) + ' 피해를 모아 깨세요!'
    return list
  }
  let ticking = ''
  function command(st) {
    const k = seat(),
      p = st.team[k],
      mine = p && (!link || p.uid === link.uid)
    const left = Math.ceil((rule.wait - (clock() - st.since)) / 1000)
    const wait = !mine || p.hp <= 0 || !!st.picks[k]
    const key = JSON.stringify([st.id, st.round, st.picks, menu, aim, sending, warning, p?.hp > 0, S.raid.potions, wait && link ? Math.max(0, left) : 0, link?.live])
    if (key === ticking && ui.command.childElementCount) return
    ticking = key
    const refocus = keepFocus(ui.command)
    ui.command.replaceChildren()
    ui.words.replaceChildren()
    const plan = el(ui.words, 'p', 'la-plan')
    el(plan, 'small', '', '보스의 다음 행동')
    for (const { a, text, big } of forecast(st)) {
      const row = el(plan, 'span', big ? 'big' : '')
      row.append(badge(a.type))
      row.append(text)
    }
    if (!st.plan.length) el(plan, 'span', '', '숨을 고르고 있어요')
    if (warning) el(ui.words, 'p', 'la-warn', warning)
    if (wait) {
      const late = link ? rule.waiting(st, link.live) : []
      const box = el(ui.command, 'div', 'la-wait')
      el(box, 'b', '', !mine ? '친구의 전투를 구경하고 있어요' : p.hp <= 0 ? '숨을 고르며 친구를 응원해요' : '골랐어요!')
      if (link) {
        el(box, 'small', '', late.length ? late.map((x) => who(x, st)).join(', ') + ' 고르는 중' + (left > 0 ? ' · ' + left + '초' : '') : '곧 시작해요')
        // 친구가 자리를 비워도 전투가 멈추지 않게 이어 간다.
        if (mine && (left < -1 - Number(k) || !late.length) && !sending) act({ do: 'hurry', round: st.round })
      } else if (p.hp <= 0) el(box, 'small', '', '')
      return
    }
    const back = (where = ui.command) => button(where, 'la-back', '‹ 뒤로', () => {
      menu = ''
      update()
    })
    if (menu === 'fight') {
      const target = bosses[st.boss].parts[aim]
      const line = el(ui.command, 'div', 'la-aim')
      bosses[st.boss].parts.forEach(([name, type], i) => {
        if (!rule.reachable(st, i)) return
        const b = button(line, '', null, () => {
          aim = i
          update()
        })
        b.append(badge(type), name)
        b.ariaPressed = String(i === aim)
      })
      back(line)
      const grid = el(ui.command, 'div', 'la-moves')
      rule.moves(p).forEach((mv, m) => {
        const b = button(grid, '', null, () => choose(m, aim), p.pp[m] > 0 && !sending)
        b.style.setProperty('--type', elements[mv.type][1])
        b.append(badge(mv.type))
        const t = el(b, 'span')
        el(t, 'b', '', mv.name)
        const fit = mv.pow ? rule.match(mv.type, target[1]) : 1
        const shut = mv.pow && st.veil === mv.kind
        el(t, 'small', shut ? 'bad' : fit > 1 ? 'good' : fit < 1 ? 'bad' : '', shut ? '지금은 막혀요!' : mv.pow ? (fit > 1 ? '약점! ' : st.veil === 'shell' ? '갑각에 절반 · ' : fit < 1 ? '덜 통해요 · ' : '') + (mv.kind === 'phys' ? '힘 ' : '마력 ') + mv.pow + (mv.acc < 100 ? ' · 명중 ' + mv.acc : '') : mv.tip)
        el(b, 'em', '', p.pp[m] + '/' + mv.pp)
        if (mv.tip) b.title = mv.tip
      })
    } else if (menu === 'bag') {
      const uses = Math.min(2 - (p.used || 0), S.raid.potions)
      const b = button(ui.command, 'la-item', null, () => choose('potion'), uses > 0 && !st.ban && !sending)
      b.append(Raid.badge(8))
      const t = el(b, 'span')
      el(t, 'b', '', '산딸기 물약')
      el(t, 'small', '', st.ban ? '이번 턴에는 덩굴이 물약을 묶었어요' : '체력 절반을 채워요 · 이번 전투에서 ' + Math.max(0, uses) + '개 더')
      back()
    } else if (menu === 'cheer') {
      el(ui.command, 'p', 'la-ask', '누구를 응원할까요? 힘이 솟고 나쁜 상태가 사라져요. 쓰러진 친구는 일어나요!')
      const grid = el(ui.command, 'div', 'la-aim')
      for (const x of Object.keys(st.team)) {
        const b = button(grid, '', who(x, st) + (st.team[x].hp <= 0 ? ' · 일으키기' : st.team[x].bomb ? ' · 폭탄 풀기' : ''), () => choose('cheer', x), !sending)
        b.prepend(badge(st.team[x].type))
      }
      back()
    } else {
      const grid = el(ui.command, 'div', 'la-menu')
      const make = (cls, text, note, run) => {
        const b = button(grid, cls, null, run, !sending)
        el(b, 'b', '', text)
        el(b, 'small', '', note)
      }
      const go = (m) => () => {
        menu = m
        update()
      }
      make('m-fight', '싸우기', gear[p.gear]?.name || '맨손', go('fight'))
      make('m-guard', '버티기', p.held ? '연달아 하면 절반만 막아요' : '받는 피해 75% 감소', () => choose('guard'))
      make('m-bag', '가방', '물약 ' + S.raid.potions + '개', go('bag'))
      make('m-cheer', '응원', link ? '친구에게 힘을 줘요' : '스스로 기운을 북돋아요', link ? go('cheer') : () => choose('cheer', k))
    }
    refocus()
  }

  // ── 전투 장면 ────────────────────────────
  const TAU = Math.PI * 2
  const rand = (a, b) => a + Math.random() * (b - a)
  let bits = [],
    frame = 0,
    before = 0,
    pace = 1
  const rest = (ms) => (rush ? Promise.resolve() : new Promise((done) => {
    const end = performance.now() + ms / pace
    const step = () => (rush || !panel.open || performance.now() >= end ? done() : setTimeout(step, Math.min(30, Math.max(4, end - performance.now()))))
    step()
  }))
  const move = (node, frames, ms, easing = 'ease-out', more = {}) => {
    if (rush || !node.isConnected) return null
    return node.animate(frames, { duration: ms / pace, easing, ...more })
  }
  function noise(ms, freq, vol, type = 'lowpass') {
    if (!sound || rush) return
    try {
      ac ??= new AudioContext()
      const t = ac.currentTime,
        n = Math.floor((ac.sampleRate * ms) / 1000),
        buf = ac.createBuffer(1, n, ac.sampleRate),
        data = buf.getChannelData(0)
      for (let i = 0; i < n; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2
      const src = ac.createBufferSource(),
        cut = ac.createBiquadFilter(),
        vol2 = ac.createGain()
      src.buffer = buf
      cut.type = type
      cut.frequency.setValueAtTime(freq, t)
      cut.frequency.exponentialRampToValueAtTime(Math.max(60, freq / 5), t + ms / 1000)
      vol2.gain.value = vol
      src.connect(cut).connect(vol2).connect(ac.destination)
      src.start()
    } catch {}
  }
  const swish = () => noise(140, 2600, 0.1, 'bandpass'),
    thud = (n = 1) => noise(150 + 130 * n, 700, 0.14 + 0.1 * n),
    clang = () => noise(180, 5200, 0.13, 'highpass')
  // 화면 속 위치. 카메라가 움직이는 중에도 캔버스와 같은 기준을 쓴다.
  const spot = (node, ax = 0.5, ay = 0.5) => {
    let x = node.offsetWidth * ax,
      y = node.offsetHeight * ay
    for (let e = node; e && e !== ui.cam; e = e.offsetParent) {
      x += e.offsetLeft
      y += e.offsetTop
    }
    return { x, y }
  }
  const foeAt = (part) => {
    const [x, y] = BossArt.spots[ui.boss][part] || [50, 50]
    return spot(ui.foe, x / 100, y / 100)
  }
  const heroAt = (k) => spot(ui.heroes[k].h, 0.5, 0.48)
  const unit = () => Math.min(1.5, Math.max(0.72, ui.field.clientHeight / 430))
  const add = (k, x, y, more) => bits.length < 700 && bits.push({ k, x, y, vx: 0, vy: 0, g: 0, t: 0, life: 500, size: 6, col: '#fff', a: 0, spin: 0, ...more })
  const tint = { leaf: ['#c9f56a', '#5fae3a'], fire: ['#ffe27a', '#ff6a2b'], water: ['#dff7ff', '#36a9ea'], rock: ['#e8c79a', '#8a5f3a'], light: ['#fffbd0', '#ffd23f'], dark: ['#d9a8ff', '#5a2a94'] }
  const shape = { leaf: 'leaf', fire: 'glow', water: 'drop', rock: 'rock', light: 'star', dark: 'puff' }
  const sparks = (x, y, n, col, speed = 1) => {
    const u = unit()
    for (let i = 0; i < n; i++) {
      const a = rand(0, TAU),
        v = rand(0.1, 0.62) * speed * u
      add('spark', x, y, { vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 0.0011 * u, life: rand(220, 540), size: rand(1.5, 3.6) * u, col: i % 3 ? col : '#fff' })
    }
  }
  const ring = (x, y, size, col, flat = 1, life = 420) => add('ring', x, y, { size: size * unit(), col, flat, life })
  const slash = (x, y, size, a, col, dir = 1, life = 260) => add('slash', x, y, { size: size * unit(), a, col, dir, life })
  function burst(type, x, y, n, power = 1) {
    const u = unit()
    for (let i = 0; i < n; i++) {
      const a = rand(0, TAU),
        v = rand(0.05, 0.42) * power * u
      add(shape[type], x, y, { vx: Math.cos(a) * v, vy: Math.sin(a) * v - (type === 'rock' || type === 'water' ? 0.24 * u : 0.04), g: { rock: 0.0017, water: 0.0014, fire: -0.0004, leaf: 0.0003 }[type] * u || 0, life: rand(380, 820), size: rand(5, 13) * u * (0.7 + power * 0.3), col: tint[type][i % 2], a: rand(0, TAU), spin: rand(-0.012, 0.012) })
    }
  }
  const quake = (n) => {
    if (rush) return
    const d = n * unit()
    move(ui.cam, [0, 1, 2, 3, 4, 5].map((i) => ({ translate: i === 5 ? '0 0' : `${rand(-d, d)}px ${rand(-d, d) * 0.7}px` })), 260 + n * 9, 'linear')
  }
  const flash = (col = '#fff', o = 0.7) => add('flash', 0, 0, { col, size: o, life: 260 })
  const label = (at, text, col, size = 30) => add('text', at.x + rand(-9, 9), at.y - 26 * unit(), { text, col, size: size * unit(), life: 1050, vy: -0.045 * unit() })
  const speak = (text, cls = '') => {
    ui.words.replaceChildren()
    const line = el(ui.words, 'p', 'la-say ' + cls, text)
    if (!rush && !still()) line.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], 150)
  }
  // 이름과 얼굴이 지나가는 큰 기술 예고
  async function banner(text, sub, face, cls, type) {
    if (rush) return
    const band = el(ui.field, 'div', 'la-band ' + cls)
    band.style.setProperty('--type', tint[type][1])
    band.append(face)
    const w = el(band, 'div')
    el(w, 'small', '', sub)
    el(w, 'b', '', text)
    noise(340, 1500, 0.12, 'bandpass')
    ui.field.classList.add('la-dark')
    await rest(720)
    band.classList.add('out')
    ui.field.classList.remove('la-dark')
    await rest(150)
    band.remove()
  }
  function draw(at) {
    const c = ui.canvas?.getContext('2d')
    if (!c || !panel.open || (!playing && !bits.length)) {
      frame = 0
      return
    }
    frame = requestAnimationFrame(draw)
    const w = ui.canvas.clientWidth,
      h = ui.canvas.clientHeight,
      dpr = Math.min(1.6, devicePixelRatio || 1)
    if (ui.canvas.width !== Math.round(w * dpr) || ui.canvas.height !== Math.round(h * dpr)) {
      ui.canvas.width = Math.round(w * dpr)
      ui.canvas.height = Math.round(h * dpr)
    }
    const dt = Math.min(48, at - before) * pace
    before = at
    c.setTransform(dpr, 0, 0, dpr, 0, 0)
    c.clearRect(0, 0, w, h)
    bits = bits.filter((b) => (b.t += dt) < b.life)
    for (const b of bits) {
      if (b.t < 0) continue
      const p = b.t / b.life,
        left = 1 - p
      if (b.to) {
        // 날아가는 것은 두 점 사이를 휘어 지나간다.
        const e = b.fast ? p * p : p
        b.x = b.from.x + (b.to.x - b.from.x) * e
        b.y = b.from.y + (b.to.y - b.from.y) * e - Math.sin(p * Math.PI) * (b.arc || 0)
        if (b.trail && Math.random() < 0.8) add(shape[b.trail], b.x, b.y, { vx: rand(-0.03, 0.03), vy: rand(-0.03, 0.03), life: 320, size: b.size * rand(0.2, 0.5), col: tint[b.trail][Math.random() < 0.5 ? 0 : 1], a: rand(0, TAU) })
      } else {
        b.x += b.vx * dt
        b.y += b.vy * dt
        b.vy += b.g * dt
      }
      b.a += b.spin * dt
      c.save()
      c.fillStyle = c.strokeStyle = b.col
      const size = b.size
      const poly = (...n) => {
        c.beginPath()
        for (let i = 0; i < n.length; i += 2) c.lineTo(n[i], n[i + 1])
        c.closePath()
      }
      if (b.k === 'flash') {
        c.globalAlpha = size * left
        c.fillRect(0, 0, w, h)
      } else if (b.k === 'beam') {
        // 하늘에서 내려오거나 땅에서 솟는 기둥
        const wide = size * Math.min(1, p * 7) * left ** 0.5
        c.globalCompositeOperation = 'lighter'
        const g = c.createLinearGradient(b.x - wide, 0, b.x + wide, 0)
        g.addColorStop(0, '#0000')
        g.addColorStop(0.5, b.col)
        g.addColorStop(1, '#0000')
        c.fillStyle = g
        const top = b.up ? b.y - size * 5 * Math.min(1, p * 4) : 0
        c.fillRect(b.x - wide, top, wide * 2, b.y - top + size * 0.3)
        c.fillStyle = '#fff'
        c.globalAlpha = 0.75 * left
        c.fillRect(b.x - wide * 0.22, top, wide * 0.44, b.y - top)
      } else if (b.k === 'line') {
        c.globalAlpha = left
        c.lineCap = 'round'
        c.lineJoin = 'round'
        for (const [width, col] of [[size, b.col], [size * 0.4, '#fff']]) {
          c.lineWidth = width
          c.strokeStyle = col
          c.beginPath()
          for (const [x, y] of b.path) c.lineTo(x, y)
          c.stroke()
        }
      } else {
        c.translate(b.x, b.y)
        if (b.k === 'text') {
          const s = p < 0.16 ? 0.5 + p * 5 : 1.3 - Math.min(0.3, (p - 0.16) * 2)
          c.scale(s, s)
          c.globalAlpha = Math.min(1, left * 3)
          c.font = `${size}px ${getComputedStyle(document.body).fontFamily}`
          c.textAlign = 'center'
          c.lineWidth = size * 0.22
          c.lineJoin = 'round'
          c.strokeStyle = '#3a1520'
          c.strokeText(b.text, 0, 0)
          c.fillText(b.text, 0, 0)
        } else if (b.k === 'ring') {
          c.globalAlpha = left
          c.scale(1, b.flat)
          c.lineWidth = Math.max(1, size * 0.13 * left)
          c.beginPath()
          c.arc(0, 0, size * (0.2 + 0.8 * (1 - left ** 3)), 0, TAU)
          c.stroke()
        } else if (b.k === 'slash') {
          c.rotate(b.a)
          c.scale(1, b.dir)
          c.globalAlpha = Math.min(1, left * 1.6)
          const reach = Math.min(1, p * 2.6)
          for (const [col, k] of [[b.col, 1], ['#fff', 0.5]]) {
            c.fillStyle = col
            c.beginPath()
            c.arc(0, 0, size * 0.62, -1.35, -1.35 + 2.7 * reach)
            c.arc(-size * 0.17 * k, 0, size * (0.62 - 0.1 * k), -1.2 + 2.4 * reach, -1.2, true)
            c.fill()
          }
        } else if (b.k === 'spark') {
          c.rotate(Math.atan2(b.vy, b.vx))
          c.globalAlpha = left
          c.fillRect(-size * 3 * left, -size / 2, size * 5 * left, size)
        } else if (b.k === 'glow' || b.k === 'orb') {
          c.globalCompositeOperation = 'lighter'
          c.globalAlpha = b.k === 'orb' ? 1 : left
          const r = size * (b.k === 'orb' ? 1 + Math.sin(b.t / 40) * 0.12 : left + 0.3) * 1.5
          const g = c.createRadialGradient(0, 0, 0, 0, 0, r)
          g.addColorStop(0, '#fff')
          g.addColorStop(0.35, b.col)
          g.addColorStop(1, '#0000')
          c.fillStyle = g
          c.beginPath()
          c.arc(0, 0, r, 0, TAU)
          c.fill()
        } else if (b.k === 'puff') {
          c.globalAlpha = left * 0.75
          c.beginPath()
          c.arc(0, 0, size * (0.6 + p), 0, TAU)
          c.fill()
        } else if (b.k === 'rock') {
          c.rotate(b.a)
          c.globalAlpha = Math.min(1, left * 3)
          poly(-size, -size * 0.3, -size * 0.2, -size, size, -size * 0.4, size * 0.7, size * 0.7, -size * 0.6, size * 0.8)
          c.fill()
          c.lineWidth = 2
          c.strokeStyle = '#3a2418'
          c.stroke()
        } else if (b.k === 'leaf') {
          c.rotate(b.a)
          c.globalAlpha = Math.min(1, left * 2.4)
          c.beginPath()
          c.moveTo(-size, 0)
          c.quadraticCurveTo(0, -size * 0.9, size, 0)
          c.quadraticCurveTo(0, size * 0.9, -size, 0)
          c.fill()
        } else if (b.k === 'drop') {
          c.rotate(Math.atan2(b.vy, b.vx) + Math.PI / 2)
          c.globalAlpha = Math.min(1, left * 2)
          c.beginPath()
          c.moveTo(0, -size)
          c.quadraticCurveTo(size * 0.9, size * 0.5, 0, size * 0.7)
          c.quadraticCurveTo(-size * 0.9, size * 0.5, 0, -size)
          c.fill()
        } else if (b.k === 'star') {
          c.rotate(b.a)
          c.globalCompositeOperation = 'lighter'
          c.globalAlpha = Math.min(1, left * 2)
          const q = size * 0.24
          poly(0, -size, q, -q, size, 0, q, q, 0, size, -q, q, -size, 0, -q, -q)
          c.fill()
        } else if (b.k === 'spike') {
          const y = size * Math.min(1, p * 9) * Math.min(1, left * 4)
          c.globalAlpha = Math.min(1, left * 4)
          poly(-size * 0.3, 0, -size * 0.08, -y, size * 0.1, -y * 0.86, size * 0.32, 0)
          c.fill()
          c.lineWidth = 3
          c.strokeStyle = '#3a2418'
          c.stroke()
        } else if (b.k === 'arrow') {
          c.rotate(Math.atan2(b.to.y - b.from.y, b.to.x - b.from.x))
          c.lineWidth = size * 0.28
          c.strokeStyle = b.col
          c.beginPath()
          c.moveTo(-size * 4, 0)
          c.lineTo(0, 0)
          c.stroke()
          c.fillStyle = '#fff'
          poly(size, 0, -size * 0.5, -size * 0.55, -size * 0.5, size * 0.55)
          c.fill()
        } else if (b.k === 'dome') {
          c.globalAlpha = Math.min(1, left * 1.8)
          const g = c.createRadialGradient(0, 0, size * 0.4, 0, 0, size)
          g.addColorStop(0, '#bff3ff00')
          g.addColorStop(0.8, '#9be9ff66')
          g.addColorStop(1, '#eaffffee')
          c.fillStyle = g
          c.beginPath()
          c.arc(0, 0, size, 0, TAU)
          c.fill()
        } else if (b.k === 'gather') {
          c.globalAlpha = p
          c.rotate(b.a)
          c.beginPath()
          c.arc(size * left, 0, Math.max(1, size * 0.07), 0, TAU)
          c.fill()
        }
      }
      c.restore()
    }
  }
  // 속성마다 다른 큰 효과. 땅에서 솟거나 하늘에서 떨어진다.
  async function cast(type, at, big = 1) {
    const u = unit(),
      [a, b] = tint[type]
    const ground = at.y + 34 * u
    if (type === 'fire') {
      for (let i = 0; i < 3 + big * 2; i++) {
        const x = at.x + rand(-34, 34) * u * big
        add('orb', 0, 0, { from: { x: x + 130 * u, y: at.y - 230 * u }, to: { x, y: at.y + rand(-14, 24) * u }, trail: 'fire', fast: 1, life: 260, t: -i * 55, size: rand(9, 14) * u * big, col: b })
      }
      await rest(290)
      for (let i = 0; i < 24 * big; i++) add('glow', at.x + rand(-32, 32) * u, ground - rand(0, 20) * u, { vy: rand(-0.34, -0.1) * u, vx: rand(-0.05, 0.05), life: rand(380, 800), size: rand(8, 20) * u, col: tint.fire[i % 2] })
      ring(at.x, ground, 90 * big, b, 0.35)
    } else if (type === 'water') {
      for (let i = 0; i < 3; i++) add('beam', at.x + (i - 1) * 26 * u * big, ground, { up: 1, size: (i === 1 ? 32 : 20) * u * big, life: 560, col: b, t: -i * 50 })
      await rest(130)
      burst('water', at.x, at.y - 20 * u, 26 * big, 1.5)
      ring(at.x, ground, 110 * big, a, 0.3)
    } else if (type === 'rock') {
      for (let i = 0; i < 5; i++) add('spike', at.x + (i - 2) * 24 * u * big, ground + 6 * u, { size: (54 + 26 * (2 - Math.abs(i - 2))) * u * big, col: i % 2 ? '#a7774b' : '#8a5f3a', life: 760, t: -i * 42 })
      await rest(170)
      burst('rock', at.x, ground, 16 * big, 1.2)
      quake(5 * big)
    } else if (type === 'leaf') {
      for (let i = 0; i < 34 * big; i++) {
        const t = rand(0, TAU)
        add('leaf', at.x + Math.cos(t) * 70 * u, at.y + Math.sin(t) * 40 * u, { vx: -Math.cos(t + 0.9) * 0.24 * u, vy: -Math.sin(t + 0.9) * 0.2 * u, life: rand(420, 860), size: rand(6, 14) * u, col: tint.leaf[i % 2], a: t, spin: 0.012, t: -rand(0, 260) })
      }
      await rest(200)
      for (let i = 0; i < 3; i++) slash(at.x, at.y, 105 * big, rand(-1, 1), a, i % 2 ? 1 : -1, 320)
    } else if (type === 'light') {
      for (let i = 0; i < 2 + big; i++) {
        const x = at.x + rand(-26, 26) * u * big
        const path = [[x + rand(-40, 40) * u, 0]]
        for (let k = 1; k < 7; k++) path.push([x + rand(-22, 22) * u, (at.y * k) / 7])
        path.push([x, at.y])
        add('line', 0, 0, { path, size: 9 * u, col: b, life: 260, t: -i * 80 })
      }
      flash('#fff8c0', 0.32)
      await rest(140)
      burst('light', at.x, at.y, 18 * big, 1.1)
      ring(at.x, at.y, 100 * big, a)
    } else {
      for (let i = 0; i < 26 * big; i++) add('gather', at.x, at.y, { a: rand(0, TAU), size: rand(50, 120) * u * big, life: rand(240, 400), col: tint.dark[i % 2] })
      add('puff', at.x, at.y, { size: 36 * u * big, life: 620, col: '#2b1048' })
      await rest(330)
      burst('dark', at.x, at.y, 24 * big, 1.4)
      ring(at.x, at.y, 120 * big, b)
    }
  }
  const lunge = (k, to, ms, up = 0) => {
    const u = ui.heroes[k],
      at = heroAt(k)
    u.at = { x: to.x - at.x, y: to.y - at.y }
    const a = move(u.h, [{ translate: '0 0' }, { translate: `${u.at.x * 0.5}px ${u.at.y * 0.5 - up}px`, offset: 0.5 }, { translate: `${u.at.x}px ${u.at.y}px` }], ms, 'cubic-bezier(.5,0,.9,.6)', { fill: 'forwards' })
    u.run = a
    u.actor.dataset.pose = 'walk'
    swish()
    const here = heroAt(k)
    for (let i = 0; i < 6; i++) add('puff', here.x, here.y + 34 * unit(), { vx: rand(-0.1, 0.02), vy: rand(-0.06, 0), life: 420, size: rand(5, 11) * unit(), col: '#e8d7bf' })
    return rest(ms)
  }
  const retreat = (k) => {
    const u = ui.heroes[k]
    u.run?.cancel()
    if (u.at) move(u.h, [{ translate: `${u.at.x}px ${u.at.y}px` }, { translate: `${u.at.x * 0.5}px ${u.at.y * 0.5 - 60 * unit()}px`, offset: 0.5 }, { translate: '0 0' }], 300, 'linear')
    u.at = null
    u.actor.dataset.pose = ''
    u.actor.dataset.dir = 'right'
    return rest(260)
  }
  const swing = (k, from, to, ms = 130) => {
    swish()
    move(ui.heroes[k].arm, [{ rotate: from + 'deg' }, { rotate: to + 'deg' }, { rotate: '0deg' }], ms * 2.4, 'cubic-bezier(.6,0,.4,1)')
    move(ui.heroes[k].body, [{ transform: 'none' }, { transform: 'rotate(14deg) scale(1.06,.95)' }, { transform: 'none' }], ms * 2, 'ease-out')
  }
  const foeHurt = (part, power) => {
    const heavy = 5 + 8 * power
    move(ui.beast, [{ transform: 'none', filter: 'brightness(1)' }, { transform: `translateX(${heavy}px) rotate(${2 + power}deg)`, filter: 'brightness(2.3) saturate(.5)', offset: 0.2 }, { transform: `translateX(${-heavy / 2}px)`, filter: 'brightness(1)', offset: 0.55 }, { transform: 'none' }], 330)
    ui.beast.querySelectorAll(`[data-part="${part}"]`).forEach((g) => move(g, [{ transform: 'none' }, { transform: `translate(${heavy}px,-${heavy / 2}px)` }, { transform: 'none' }], 260))
  }
  function foeBar(part, left, st) {
    const parts = [...ui.shown],
      from = ui.late.style.width
    parts[part] = left
    setFoe(parts, st)
    if (!rush) ui.late.animate([{ width: from }, { width: from, offset: 0.4 }, { width: ui.late.style.width }], 650)
  }
  function heroBar(k, hp) {
    const u = ui.heroes[k],
      from = u.late.style.width
    setHero(k, hp)
    if (!rush) {
      u.late.animate([{ width: from }, { width: from, offset: 0.4 }, { width: u.late.style.width }], 600)
      move(u.row, [{ translate: '-5px' }, { translate: '5px' }, { translate: '0' }], 180)
    }
  }
  // 한 번의 공격을 여러 타로 나눠 때려도 합은 규칙이 정한 값과 같다.
  async function connect2(e, st, hits, at) {
    const power = Math.min(2, 0.55 + (e.dmg / st.cap) * 1.1) * (e.eff > 1 ? 1.15 : 1)
    const start = ui.shown[e.part]
    let sum = 0
    for (let i = 0; i < hits; i++) {
      const last = i === hits - 1,
        n = last ? e.dmg - sum : Math.floor(e.dmg / (hits + 1)),
        hard = last ? power : power * 0.5
      sum += n
      foeHurt(e.part, hard)
      sparks(at.x, at.y, 10 + 12 * hard, tint[e.type][0], 0.8 + hard * 0.4)
      add('star', at.x, at.y, { size: (22 + 14 * hard) * unit(), life: 170, a: rand(0, 3) })
      quake(3 + 6 * hard)
      thud(hard)
      if (n) label(at, '-' + comma(n), e.crit ? '#ff8f5a' : e.eff > 1 ? '#ffe04f' : '#fff', 24 + 11 * hard)
      foeBar(e.part, last ? e.left : Math.max(0, start - sum), st)
      await rest(last ? 90 : 120)
    }
    if (e.crit) flash('#ffb27a', 0.35)
  }
  const melee = { blade: 1, great: 1, axe: 1, hammer: 1, spear: 1, scythe: 1, pan: 1 }
  async function heroMove(e, st) {
    const k = e.who,
      u = ui.heroes[k],
      p = st.team[k],
      name = who(k, st)
    const c = unit()
    const face = () => {
      const s = Actors.sprite(p)
      s.dataset.dir = 'right'
      return s
    }
    // 두 번째와 네 번째 기술은 이름이 크게 지나간다.
    if (e.m === 1 || e.m === 3) await banner(e.name, name + '의 기술', face(), 'mine', e.type)
    speak(name + '의 ' + e.name + '!')
    if (e.part == null) return buff(e, st)
    const at = foeAt(e.part),
      kind = p.kind,
      big = e.m === 1 ? 1.45 : 1
    const miss = async () => {
      move(ui.beast, [{ translate: '0' }, { translate: '26px -6px' }, { translate: '0' }], 360)
      label(at, '빗나감', '#dfe7f0', 26)
      await rest(200)
    }
    const land = async (hits) => {
      if (e.miss) return miss()
      if (e.veil) {
        add('dome', at.x, at.y, { size: 100 * c, life: 620 })
        ring(at.x, at.y, 110, '#bfeaff')
        clang()
        label(at, '막혔어요!', '#bfeaff', 28)
        return rest(240)
      }
      await connect2(e, st, hits, at)
    }
    if (melee[kind] && e.m !== 2) {
      const near = { x: at.x - 58 * c, y: at.y + 34 * c }
      move(u.body, [{ transform: 'none' }, { transform: 'scale(1.12,.84)' }, { transform: 'none' }], 200)
      await rest(130)
      await lunge(k, near, 230, kind === 'hammer' || kind === 'axe' ? 90 * c : 24 * c)
      const col = tint[e.type][0]
      if (kind === 'spear') {
        for (let i = 0; i < 3; i++) {
          move(u.arm, [{ translate: '0 0' }, { translate: '30px -18px' }, { translate: '0 0' }], 130)
          add('line', 0, 0, { path: [[near.x, near.y - 16 * c], [at.x + rand(-6, 26) * c, at.y + rand(-22, 22) * c]], size: 10 * c, col, life: 220 })
          swish()
          await rest(75)
        }
      } else if (kind === 'hammer' || kind === 'axe') {
        swing(k, -150, 90, 150)
        await rest(170)
        ring(at.x, at.y + 40 * c, 130 * big, '#fff', 0.3)
        burst('rock', at.x, at.y + 30 * c, 10 * big, 1.1)
        slash(at.x, at.y, 120 * big, 1.1, col, 1, 320)
      } else {
        const turns = e.m === 1 ? 4 : 2
        for (let i = 0; i < turns; i++) {
          swing(k, i % 2 ? 90 : -120, i % 2 ? -90 : 80, 80)
          await rest(70)
          slash(at.x + rand(-10, 10) * c, at.y + rand(-12, 12) * c, (kind === 'great' || kind === 'scythe' ? 135 : 100) * big, i % 2 ? -0.6 : 0.45, col, i % 2 ? -1 : 1)
        }
      }
      if (e.m === 1 && !e.miss) await cast(e.type, at, 1.1)
      await land(e.m === 1 ? 3 : kind === 'blade' || kind === 'pan' ? 2 : 1)
      await rest(90)
      await retreat(k)
    } else {
      const from = heroAt(k)
      from.x += 26 * c
      from.y -= 20 * c
      u.actor.dataset.pose = 'attack'
      move(u.h, [{ translate: '0 0' }, { translate: `0 ${-46 * c}px`, offset: 0.4 }, { translate: `0 ${-40 * c}px`, offset: 0.7 }, { translate: '0 0' }], 620, 'ease-out')
      for (let i = 0; i < 16; i++) add('gather', from.x, from.y - 30 * c, { a: rand(0, TAU), size: rand(26, 70) * c, life: rand(180, 320), col: tint[e.type][i % 2] })
      await rest(270)
      swing(k, -70, 30, 90)
      const shots = e.m === 1 ? 6 : kind === 'cannon' ? 1 : 3
      for (let i = 0; i < shots; i++) {
        const goal = { x: at.x + rand(-22, 22) * c, y: at.y + rand(-22, 22) * c }
        add(kind === 'bow' ? 'arrow' : 'orb', 0, 0, { from: { ...from, y: from.y - 34 * c }, to: goal, fast: 1, trail: e.type, life: 230, arc: rand(-40, 60) * c, size: (kind === 'cannon' ? 26 : kind === 'bow' ? 8 : 13) * c * big, col: tint[e.type][kind === 'bow' ? 0 : 1] })
        noise(110, 1900, 0.08, 'bandpass')
        if (kind === 'cannon') {
          thud(1.4)
          sparks(from.x + 12 * c, from.y - 30 * c, 16, '#ffd23f', 1)
        }
        await rest(75)
      }
      await rest(150)
      if ((e.m === 1 || e.m === 2) && !e.miss) await cast(e.type, at, e.m === 1 ? 1.3 : 0.9)
      await land(e.m === 1 ? 4 : 2)
      u.actor.dataset.pose = ''
    }
    // 결과를 한 줄로 알려 준다.
    if (e.hurt) await wounded(e, st, '가시에 찔렸어요!')
    if (e.heal) await healed(e)
    const line = e.broke ? bosses[st.boss].parts[e.part][0] + ' 파괴!' : e.miss ? '빗나갔어요…' : e.shell ? '서리 갑각에 막혀 절반만 통했어요!' : e.veil ? '보스가 막아 냈어요. 다른 힘이 필요해요!' : e.eff > 1 ? '약점을 찔렀어요!' : e.eff < 1 ? '별로 통하지 않았어요…' : e.crit ? '급소에 맞았어요!' : e.fx ? { soften: '보스의 갑옷이 깨졌어요!', slow: '보스가 어지러워해요!', burn: '보스가 불에 데었어요!', drain: '생기를 되찾았어요!' }[e.fx] : ''
    if (e.broke) {
      flash('#fff', 0.55)
      burst(bosses[st.boss].parts[e.part][1], at.x, at.y, 40, 2)
      ring(at.x, at.y, 190, '#fff')
      quake(16)
      thud(2)
      label(at, '부위 파괴!', '#ffe04f', 36)
    }
    if (line) {
      speak(line, e.broke || e.eff > 1 ? 'good' : '')
      await rest(e.broke ? 760 : 430)
    }
  }
  async function healed(e) {
    for (const [k, n, hp] of e.heal || []) {
      const at = heroAt(k)
      heroBar(k, hp)
      label(at, '+' + n, '#a8ffb0', 28)
      ring(at.x, at.y + 30 * unit(), 70, '#a8ffb0', 0.35, 560)
      for (let i = 0; i < 12; i++) add('star', at.x + rand(-28, 28) * unit(), at.y + rand(-10, 36) * unit(), { vy: rand(-0.1, -0.03) * unit(), life: rand(420, 860), size: rand(5, 11) * unit(), col: '#9dffae' })
    }
    if (sound && !rush) beep()
    await rest(420)
  }
  async function buff(e, st) {
    const u = ui.heroes[e.who]
    u.actor.dataset.pose = 'wave'
    const all = ['cheer', 'heal', 'shield'].includes(e.fx) ? Object.keys(st.team).filter((k) => ui.heroes[k].hp > 0) : [e.who]
    if (e.fx === 'mark') {
      const at = foeAt(bosses[st.boss].parts.length - 1)
      ring(at.x, at.y, 120, '#ff5a6e')
      ring(at.x, at.y, 60, '#ff5a6e', 1, 640)
      label(at, '급소 발견!', '#ff9aa8', 28)
    } else
      for (const k of all) {
        const at = heroAt(k)
        ring(at.x, at.y + 28 * unit(), 76, tint[e.type][0], 0.35, 620)
        if (e.fx === 'shield') add('dome', at.x, at.y, { size: 62 * unit(), life: 900 })
        else for (let i = 0; i < 14; i++) add(shape[e.type], at.x + rand(-24, 24), at.y + 30, { vy: rand(-0.2, -0.06), life: rand(400, 800), size: rand(5, 11) * unit(), col: tint[e.type][i % 2], a: rand(0, 6) })
      }
    await rest(420)
    if (e.heal) await healed(e)
    speak({ up: '온몸에 힘이 솟아요!', mark: '모두의 다음 공격이 급소를 노려요!', shield: '장막이 우리 팀을 감쌌어요!', cheer: '모두의 힘이 솟아요!', heal: '따뜻한 빛이 모두를 감쌌어요!' }[e.fx], 'good')
    await rest(480)
    u.actor.dataset.pose = ''
  }
  // 막고 있으면 방패가 버티고, 아니면 뒤로 밀려난다.
  async function wounded(e, st, text) {
    for (const [k, n, hp] of e.hurt || []) {
      const u = ui.heroes[k],
        at = heroAt(k),
        c = unit(),
        held = u.guard
      if (held) {
        add('dome', at.x, at.y, { size: 58 * c, life: 460 })
        sparks(at.x + 24 * c, at.y - 8 * c, 18, '#bdf6ff', 1.1)
        clang()
        move(u.shield, [{ transform: 'scale(1)' }, { transform: 'scale(1.35) rotate(-9deg)' }, { transform: 'scale(1)' }], 260)
        move(u.body, [{ transform: 'none' }, { transform: 'translateX(-9px)' }, { transform: 'translateX(-4px)' }, { transform: 'none' }], 300)
        label(at, n ? '막음 -' + n : '완전 방어!', '#bdf6ff', 24)
      } else {
        move(u.body, [{ transform: 'none', filter: 'brightness(1)' }, { transform: 'translate(-20px,-8px) rotate(-20deg)', filter: 'brightness(2.6)', offset: 0.25 }, { transform: 'translate(-12px,0) rotate(-6deg)', filter: 'brightness(1)', offset: 0.6 }, { transform: 'none' }], 460)
        sparks(at.x, at.y, 14, '#ff8d72', 1)
        add('star', at.x, at.y, { size: 42 * c, life: 160 })
        label(at, '-' + n, '#ff9478', 29)
        thud(1)
      }
      heroBar(k, hp)
    }
    if ((e.hurt || []).some(([k]) => !ui.heroes[k].guard)) quake(8)
    if (text) speak(text, 'bad')
    await rest(430)
    const down = (e.hurt || []).filter(([, , hp]) => hp <= 0)
    if (down.length) {
      speak(down.map(([k]) => who(k, st)).join(', ') + '의 체력이 바닥났어요!', 'bad')
      await rest(620)
    }
  }
  async function foeMove(e, st) {
    const b = bosses[st.boss],
      big = e.name === b.rage.name || e.name === b.sign?.name || e.name === '운석 비' || e.name === '종말의 별'
    const targets = (e.hurt || []).map(([k]) => k)
    if (big) {
      await banner(e.name, b.short + '의 큰 기술', BossArt.sprite(st.boss), 'foe', e.type)
      flash(tint[e.type][1], 0.45)
    }
    speak(subject(b.short) + ' ' + e.name + (has(e.name) ? '을' : '를') + ' 썼어요!', 'bad')
    if (e.t === 'saved') {
      const at = foeAt(b.parts.length - 1)
      ring(at.x, at.y - 60 * unit(), 160, '#fff')
      burst('light', at.x, at.y - 60 * unit(), 50, 2)
      speak('힘을 모아 종말의 별을 깨뜨렸어요!', 'good')
      return rest(900)
    }
    const act = [...b.acts, b.sign].find((a) => a?.name === e.name) || b.rage
    const node = act.part != null ? ui.beast.querySelector(`[data-part="${act.part}"]`) : null
    // 웅크렸다가 덮친다. 물리 공격은 직접 달려들고, 마법은 기운을 모은다.
    const goal = targets.length === 1 ? heroAt(targets[0]) : spot(ui.team, 0.6, 0.45)
    const at = foeAt(act.part ?? b.parts.length - 1)
    move(ui.foe, [{ transform: 'none' }, { transform: 'scale(1.07,.93) translateX(10px)' }, { transform: 'none' }], 380)
    if (act.kind === 'phys') {
      await rest(240)
      const dx = (goal.x - at.x) * 0.62,
        dy = (goal.y - at.y) * 0.62
      noise(260, 900, 0.14, 'bandpass')
      move(ui.foe, [{ translate: '0 0' }, { translate: `${-dx * 0.12}px ${-dy * 0.12}px`, offset: 0.2 }, { translate: `${dx}px ${dy}px`, offset: 0.5 }, { translate: `${dx * 0.9}px ${dy * 0.9}px`, offset: 0.66 }, { translate: '0 0' }], 720, 'cubic-bezier(.5,0,.5,1)')
      if (node) move(node, [{ transform: 'none' }, { transform: 'rotate(-16deg) scale(1.15)' }, { transform: 'rotate(12deg) scale(1.2)' }, { transform: 'none' }], 640)
      await rest(330)
      for (const k of targets) {
        const h = heroAt(k)
        for (let i = 0; i < 3; i++) slash(h.x + (i * 13 - 13) * unit(), h.y + (i * 9 - 9) * unit(), 78, 2.5, tint[e.type][0], -1, 260)
      }
      if (big) await Promise.all(targets.map((k) => cast(e.type, heroAt(k), 1.1)))
    } else {
      for (let i = 0; i < 30; i++) add('gather', at.x, at.y, { a: rand(0, TAU), size: rand(40, 120) * unit(), life: rand(220, 420), col: tint[e.type][i % 2] })
      ring(at.x, at.y, 90, tint[e.type][0])
      await rest(330)
      for (const k of targets) add('orb', 0, 0, { from: at, to: heroAt(k), fast: 1, trail: e.type, life: 260, size: 16 * unit(), col: tint[e.type][1] })
      await rest(250)
      await Promise.all(targets.map((k) => cast(e.type, heroAt(k), big ? 1.4 : 0.95)))
    }
    await wounded(e, st)
    if (e.suck) {
      const to = foeAt(e.part)
      for (const k of targets) for (let i = 0; i < 9; i++) add('orb', 0, 0, { from: heroAt(k), to, arc: rand(-60, 60), life: rand(320, 620), size: rand(4, 8) * unit(), col: '#ff4a6a' })
      await rest(480)
      foeBar(e.part, e.left, st)
      label(to, '+' + comma(e.suck), '#ff9aae', 26)
      speak('빼앗은 생기로 체력을 되찾았어요!', 'bad')
      await rest(420)
    }
    if (e.ail?.length) {
      for (const k of e.ail) label(heroAt(k), ails[e.fx][0] + '!', '#ffd0ff', 24)
      speak(e.ail.map((k) => who(k, st)).join(', ') + ': ' + { burn: '화상을 입었어요!', para: '몸이 저려요!', sleep: '잠이 들었어요…', conf: '머리가 빙글빙글 돌아요!', bomb: '꿈 폭탄이 붙었어요! 친구의 응원이 필요해요!', venom: '독이 퍼지고 있어요!' }[e.fx], 'bad')
      await rest(620)
    }
  }
  async function scene(e, st) {
    const b = bosses[st.boss]
    if (e.who === 'b') {
      if (e.t === 'burn') {
        const at = foeAt(e.part)
        burst('fire', at.x, at.y, 18)
        label(at, '-' + comma(e.dmg), '#ffb27a', 25)
        foeHurt(e.part, 0.4)
        foeBar(e.part, e.left, st)
        speak(subject(b.short) + ' 화상으로 아파해요!', 'good')
        return rest(560)
      }
      if (e.t === 'slow') {
        move(ui.beast, [{ rotate: '0deg' }, { rotate: '5deg' }, { rotate: '-5deg' }, { rotate: '0deg' }], 700)
        speak(subject(b.short) + ' 어지러워서 움직이지 못했어요!', 'good')
        return rest(760)
      }
      return foeMove(e, st)
    }
    const u = ui.heroes[e.who],
      name = who(e.who, st),
      at = heroAt(e.who)
    if (e.t === 'move') return heroMove(e, st)
    if (e.t === 'guard') {
      u.guard = true
      u.h.classList.add('guarding')
      add('dome', at.x, at.y, { size: 56 * unit(), life: 620 })
      clang()
      speak(subject(name) + ' 방패를 들고 버텨요!')
      return rest(420)
    }
    if (e.t === 'potion') {
      const flask = Raid.badge(8)
      flask.classList.add('la-flask')
      u.body.append(flask)
      move(u.body, [{ transform: 'none' }, { transform: 'rotate(-14deg)' }, { transform: 'none' }], 620)
      speak(subject(name) + ' 산딸기 물약을 마셨어요!')
      await rest(430)
      flask.remove()
      return healed(e)
    }
    if (e.t === 'cheer') {
      const to = heroAt(e.to)
      u.actor.dataset.pose = 'wave'
      for (let i = 0; i < 12; i++) add('star', 0, 0, { from: at, to: { x: to.x + rand(-18, 18), y: to.y + rand(-18, 18) }, arc: rand(20, 80), life: rand(320, 560), size: rand(7, 12) * unit(), col: i % 2 ? '#ffb3cf' : '#ffe27a' })
      speak(e.back ? who(e.to, st) + ', 다시 일어나요!' : e.to === e.who ? subject(name) + ' 스스로 기운을 북돋았어요!' : subject(name) + ' ' + who(e.to, st) + '에게 힘을 보냈어요!', 'good')
      await rest(480)
      if (e.bomb) {
        burst('light', to.x, to.y, 26, 1.4)
        speak('응원 덕분에 꿈 폭탄이 사라졌어요!', 'good')
      }
      await healed(e)
      u.actor.dataset.pose = ''
      return
    }
    const lines = { sleep: subject(name) + (e.wake ? ' 이제 막 눈을 떴어요' : ' 쿨쿨 자고 있어요'), banned: '덩굴이 물약을 묶어 버렸어요!', para: subject(name) + ' 몸이 저려서 움직이지 못했어요!', conf: subject(name) + ' 어지러워서 스스로 부딪혔어요!', burn: subject(name) + ' 화상으로 아파해요!', venom: subject(name) + ' 독 때문에 괴로워해요!', bomb: '꿈 폭탄이 터졌어요!', rise: subject(name) + ' 다시 일어났어요!' }
    speak(lines[e.t], e.t === 'rise' ? 'good' : 'bad')
    if (e.t === 'sleep') label(at, 'Zzz', '#b9c6ff', 26)
    if (e.t === 'burn') burst('fire', at.x, at.y, 14)
    if (e.t === 'venom') burst('dark', at.x, at.y, 14)
    if (e.t === 'bomb') {
      flash('#ffb3e2', 0.6)
      ring(at.x, at.y, 200, '#ff9fd8')
      burst('light', at.x, at.y, 44, 2)
      quake(16)
      thud(2)
    }
    await rest(360)
    if (e.hurt) await wounded(e, st)
    else if (e.heal) await healed(e)
    else await rest(300)
  }
  // 등장: 보스가 솟아오르고 원정대가 뛰어든다.
  async function entrance(st) {
    const b = bosses[st.boss]
    ui.command.replaceChildren()
    move(ui.team, [{ translate: '-110% 0' }, { translate: '0 0' }], 620, 'cubic-bezier(.2,.9,.3,1)')
    move(ui.foe, [{ translate: '0 60%', opacity: 0, filter: 'brightness(0)' }, { translate: '0 0', opacity: 1, filter: 'brightness(0)', offset: 0.6 }, { translate: '0 0', filter: 'brightness(1)' }], 1100, 'cubic-bezier(.2,1.1,.4,1)')
    speak('땅이 울리고 있어요…')
    await rest(720)
    const at = foeAt(b.parts.length - 1)
    flash(BossArt.aura[st.boss], 0.7)
    quake(15)
    noise(650, 520, 0.26)
    ring(at.x, at.y, 220, '#fff')
    burst(b.type, at.x, at.y + 40, 40, 2)
    const card = el(ui.field, 'div', 'la-vs')
    el(card, 'small', '', b.place)
    el(card, 'b', '', b.name)
    speak(b.name + ' 등장!', 'bad')
    await rest(1300)
    card.remove()
  }
  async function perform(st, intro) {
    playing = true
    rush = still()
    ui.boss = st.boss
    menu = ''
    ticking = ''
    ui.marks.forEach((m) => (m.hidden = true))
    // 사람이 많을수록 한 장면을 조금 빠르게 넘긴다.
    pace = Math.min(1.8, 1 + Math.max(0, st.log.length - 4) * 0.09)
    const mine = ui
    if (intro || !ui.shown) {
      sync(intro ? st : { ...st, parts: ui.shown || st.parts })
    }
    ui.command.replaceChildren()
    ui.deck.classList.toggle('acting', !rush)
    ui.skip.hidden = rush
    before = performance.now()
    if (!rush && !frame) frame = requestAnimationFrame(draw)
    try {
      if (intro) {
        if (!rush) await entrance(st)
      } else if (!rush)
        for (const e of st.log) {
          if (rush || !panel.open) break
          await scene(e, st)
          await rest(110)
        }
      if (!rush && st.stage === 'over' && panel.open) {
        if (st.end === 'win') {
          const at = foeAt(bosses[st.boss].parts.length - 1)
          speak(bosses[st.boss].name + '에게 이겼어요!', 'good')
          for (let i = 0; i < 7; i++) {
            burst(['fire', 'light', 'rock'][i % 3], at.x + rand(-70, 70) * unit(), at.y + rand(-70, 60) * unit(), 22, 1.6)
            quake(9)
            thud(1.4)
            await rest(170)
          }
          flash('#fff', 1)
          ui.foe.classList.add('la-fall')
          await rest(1000)
        } else {
          speak(st.end === 'time' ? '시간이 다 됐어요. 보스가 물러갔어요…' : st.solo ? '기운이 다 빠졌어요…' : '원정대가 모두 쓰러졌어요…', 'bad')
          await rest(1200)
        }
      }
    } catch (err) {
      // 장면 도중 창을 닫았다 열면 앞 장면은 조용히 끝낸다.
      if (ui === mine) throw err
    } finally {
      playing = false
      if (ui === mine) {
        for (const u of Object.values(ui.heroes)) {
          u.guard = false
          u.h.classList.remove('guarding')
          u.actor.dataset.pose = ''
          u.run?.cancel()
        }
        ui.skip.hidden = true
        ui.deck.classList.remove('acting')
      }
      const fell = still() && !intro && st.log.length ? recap(st) : ''
      update()
      if (fell && drawn.startsWith('fight:')) el(ui.words, 'small', 'la-recap', fell)
    }
  }
  // 움직임을 줄인 화면에서는 지난 턴을 글로 요약한다.
  function recap(st) {
    const hit = st.log.filter((e) => e.dmg).reduce((n, e) => n + e.dmg, 0),
      hurt = st.log.filter((e) => e.who === 'b').flatMap((e) => e.hurt || []).reduce((n, [, v]) => n + v, 0)
    return '지난 턴 · 준 피해 ' + comma(hit) + ' · 받은 피해 ' + comma(hurt)
  }

  panel.addEventListener('close', () => {
    if (playing) rush = true
    if (panel.open) return
    drawn = ''
    bits = []
    panel.replaceChildren()
    if (!alone) return
    if (D.run?.solo && D.run.stage === 'over') D.run = null
    alone = false
    attach(joined)
  })
  const launch = document.createElement('button')
  launch.id = 'to-lair'
  launch.onclick = () => show()
  main.append(launch)
  let next = 0
  function tick() {
    // 기다리는 시간과 친구의 선택을 1초마다 새로 보여 준다.
    if (!panel.open || playing || now() < next) return
    next = now() + 900
    if (link && ['gather', 'fight'].includes(shared?.stage)) update()
  }
  return { bosses, show, connect, duel, cave, resume, drop, mine, tick, wins: () => D.wins.reduce((a, b) => a + b, 0), kinds: () => D.wins.filter(Boolean).length, unlocked, state, ready: loading, busy: () => playing, skip: () => (rush = true) }
})()
