// 모든 보스 전투 화면. 원정, 혼자 하는 토벌, 협동 토벌, 동굴의 층 주인이 함께 쓴다.
// 규칙은 boss.mjs가 정하고, 여기서는 고르기와 전투 장면을 맡는다.
window.Lair = (() => {
  const panel = $('#lair')
  const D = (S.lair ??= { wins: [0, 0, 0, 0, 0, 0], tries: [0, 0, 0, 0, 0, 0], run: null, paid: [] })
  D.guard ??= [0, 0, 0, 0, 0] // 협동 토벌에서 이긴 횟수
  const { elements, gear } = Raid
  // 월드 보스는 일반 원정 진도와 별개로 기록한다.
  const worldStart = 11
  D.world ??= Array(6).fill(0)
  const league=window.BossLeague(D,worldStart)
  let worldPick = worldStart + Math.max(0, D.world.findIndex(n => !n))
  if (D.world.every(Boolean)) worldPick = worldStart + 5
  function prize(i) {
    const rank = i - worldStart + 1
    const firstWin = !D.world[rank-1]
    return { gold: rank*25000*(firstWin ? 2 : 1), shards: rank+3, stones: rank*3, first:firstWin }
  }
  const misses=D.mythMiss ??= {}
  const mythChance=r=>(misses[r.key]||0)>=4?100:30
  function worldLoot(st, won) {
    const got = { id:st.id }
    if (won) {
      Object.assign(got, prize(st.boss))
      D.world[st.boss-worldStart]++
      S.gold += got.gold
      S.raid.shards += got.shards
      const stock = (S.raid.materials ??= {})
      stock.stone = (stock.stone || 0) + got.stones
      const r=Raid.mythDrops[st.boss-worldStart]
      const special=Math.random()*100<mythChance(r)
      misses[r.key]=special?0:(misses[r.key]||0)+1
      got.mythLoot=r.sets.map(c=>[c.keys[3],1])
      if(special)got.mythLoot.push([r.key,1])
      for(const [k,n] of got.mythLoot)stock[k]=(stock[k]||0)+n
    }
    finishRewards(st,got)
  }
  function openWorld(index) {
    if(Number.isInteger(index)&&Raid.mythDrops[index])worldPick=worldStart+index
    if (panel.open) return
    if (!link && D.run?.stage === 'over') D.run = null
    show(worldPick, 'world')
  }
  function mythReward(root,index){
    const r=Raid.mythDrops[index]
    const card=el(root,'section','myth-forge')
    card.style.setProperty('--jewel',r.color)
    const head=el(card,'div','myth-heading')
    head.append(Raid.relicArt(r))
    const lines=el(head,'div')
    el(lines,'small','','신화 전용 소재 · 보유 '+Raid.stock(S,r.key)+'개')
    el(lines,'strong','',r.name+' · '+mythChance(r)+'%')
    el(card,'p','','기본 30% · 4회 연속 미획득 시 다음 승리 확정 ('+(misses[r.key]||0)+'/4)')
    el(card,'p','','승리 시 100% · '+r.sets.map(c=>Armory.itemName(c.keys[3])+' 1개').join(' + '))
    const actions=el(card,'div','myth-links')
    for(const c of r.sets)button(actions,'',c.set+' 신화 제작',()=>{
      panel.close()
      Armory.ascend(c.ids[0])
      requestAnimationFrame(()=>document.querySelector('#vault .myth-forge')?.scrollIntoView({block:'center'}))
    })
  }
  function worldLobby() {
    const index = boss-worldStart, page = Math.floor(index/2), b = bosses[boss]
    const gift = prize(boss), wins = D.world[index]
    worldPick = boss
    const select = i => { boss = i; warning = ''; paint() }
    refresh('world', () => {
      header('월드 보스', (link ? '원정대 ' + link.live.length + '명' : '솔로 · 협동 원정') + '  /  최고 난이도','world')
      const root = el(panel,'div','la-page wb-page')
      root.style.setProperty('--aura',BossArt.aura[boss])
      const pages = el(root,'nav','wb-pages')
      pages.ariaLabel = '월드 보스 페이지'
      for (let p=0;p<3;p++) {
        const tab = button(pages,'',(p+1)+'페이지',()=>select(worldStart+p*2))
        tab.ariaPressed = String(page===p)
      }
      const scene = el(root,'section','wb-scene')
      backdrop(scene,boss)
      scene.append(BossArt.sprite(boss))
      el(scene,'small','wb-record',wins ? '격파 '+wins+'회' : '첫 승리 골드 2배')
      const title = el(scene,'div','wb-name')
      el(title,'small','','0'+(index+1)+'  ·  '+b.place)
      el(title,'h3','',b.name)
      el(title,'b','wb-health','HP  '+comma(rule.worldHp(boss,Math.max(1,link?.live.length || 1))))
      const pair = el(root,'div','wb-pair')
      for (let i=worldStart+page*2;i<worldStart+page*2+2;i++) {
        const pick = button(pair,'',null,()=>select(i))
        pick.ariaPressed = String(boss===i)
        pick.append(BossArt.sprite(i))
        el(pick,'span','',bosses[i].short)
        pick.append(badge(bosses[i].type))
      }
      const info = el(root,'section','wb-info')
      const stats = el(info,'div','wb-stats')
      el(stats,'b','','권장 공격 '+comma(b.tier))
      el(stats,'span','','내 공격 '+comma(Raid.stats(S.raid).attack))
      const weak = el(stats,'span','','약점 ')
      weakness(b.type).forEach(k=>weak.append(badge(k)))
      el(info,'strong','',b.sign.name+'  ·  '+b.rage.name)
      el(info,'p','',b.tip)
      el(info,'small','','체력 절반 아래에서 광역기 추가 · 24턴부터 폭주')
      motionButton(info)
      const loot = el(root,'div','wb-prize')
      for (const [k,name,n] of [['coin','골드',gift.gold],['stone','강화석',gift.stones],['shard','보호석',gift.shards]]) {
        const item = el(loot,'span')
        item.append(GearArt.good(k),name+' '+comma(n))
      }
      if (warning) el(root,'p','la-warn',warning).role='status'
      rewardGuide(root,boss)
      mythReward(root,index)
      const acts = el(root,'div','wb-actions')
      if (armed()) button(acts,'wb-start',link?'함께 도전':'혼자 도전',start,!sending)
      if (!link) button(acts,'','원정대 모집',()=>{
        panel.close()
        if (!$('#party').open) $('#to-party').click()
        dispatchEvent(new CustomEvent('raid-party'))
      })
      button(acts,'',armed()?'장비 창고':'무기 마련',()=>{panel.close();window.Armory.show()})
    })
  }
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
    sending = false,
    sent = '', // 고른 행동이 전투에 실리기 전까지 다시 고르지 않게 한다.
    warning = '',
    drawn = '', // 지금 그려 둔 화면
    played = '', // 마지막으로 장면을 보여 준 턴
    playing = false,
    gathered = '', // 원정대 모으기 화면에 그려 둔 내용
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
  let motion
  try { motion=localStorage.getItem('acorn.world.motion') } catch {}
  const still = () => ((state()?.boss ?? boss)>=worldStart && motion!=null)
    ? motion==='off' : Paint.still.matches
  function motionButton(root){
    const b=button(root,'la-motion','',()=>{
      motion=still()?'on':'off'
      try { localStorage.setItem('acorn.world.motion',motion) } catch {}
      ui.field?.classList.toggle('hr-still',still())
      if(playing && still())rush=true
      if(!still() && state()?.stage==='fight')window.WorldFX?.prepare(state().boss-worldStart)
      label()
    })
    function label(){
      b.textContent=still()?'▶ 연출 켜기':'연출 켜짐'
      b.ariaPressed=String(!still())
    }
    label()
  }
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
  const unlocked = (i) => (i === 0 || i === first || i >= worldStart ? true : i > first ? S.raid.progress[i - first - 1].wins > 0 || D.guard[i - first - 1] > 0 : D.wins[i - 1] > 0)
  // 받침이 있는지. 숫자는 읽는 소리로 가린다.
  const has = (word) => (/\d$/.test(word) ? +'013678'.includes(word.at(-1)) : (word.charCodeAt(word.length - 1) - 0xac00) % 28 ? 1 : 0)
  const subject = (word) => word + (has(word) ? '이' : '가')
  // 전투에 들고 가는 카드. 싸우는 동안에는 이때의 능력치를 쓴다.
  // 작은 차례 표시는 얼굴만 사용하고, 실제 전투는 오른쪽을 향하는 장착 모습만 만든다.
  const portrait=p=>Actors.sprite({icon:p?.icon,wear:p?.wear},'front')
  function battleSprite(p,facing) {
    // 이전 버전에서 시작한 원정의 내 캐릭터도 현재 장비를 보여 준다.
    if (p && !p.outfit && p.uid === (link?.uid || 'me')) {
      return Actors.sprite({ ...p, outfit: Outfit.snapshot(S.raid), glints: GearLight.snapshot(S.raid) },facing)
    }
    return Actors.sprite(p,facing)
  }
  function card() {
    const R = S.raid,
      g = gear[R.weapon] || gear[0], // 동굴에는 맨손으로도 들어갈 수 있다.
      s = Raid.stats(R)
    return {
      uid: link?.uid || 'me', ...Actors.profile(), outfit: Outfit.snapshot(R), glints: GearLight.snapshot(R), level: window.Status.level(), honor: window.Awards.publicHonor(),
      limit:Raid.limitLevel(R.items[R.weapon]),
      critMeal:Kitchen.boost('crit'),critPower:Kitchen.boost('critPower'),
      specialWard:Kitchen.boost('special'),evade:Kitchen.boost('evade'),
      ascended: R.items[R.weapon]?.grade===3, gear: R.weapon < 0 ? 199 : R.weapon, kind: g.kind, type: g.element, sub: g.second, perk: gear[R.armor]?.perk || '', atk: Math.max(10, s.attack), def: s.defense, max: s.max, ward: s.ward,
    }
  }
  const armed = () => S.raid.weapon >= 0
  const code = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), (x) => x.toString(16).padStart(2, '0')).join('')

  // 전투 가방: 이름, 가진 수, 덜거나 되돌리기, 그림, 설명
  const bottle = (k, tip) => ({ name: Raid.goods[k].name, have: () => S.raid.materials?.[k] || 0, take: (n) => (S.raid.materials[k] += n), art: () => GearArt.good(k), tip })
  const pouch = {
    potion: { name: '산딸기 물약', have: () => S.raid.potions, take: (n) => (S.raid.potions += n), art: () => GearArt.good('potion'), tip: '나 또는 동료 체력 50% 회복' },
    tonic: bottle('tonic', '힘을 세 단계까지 끌어올려요'),
    dew: bottle('dew', '체력 30%와 나쁜 상태를 씻어요'),
  }
  const vials = () => Object.values(pouch).reduce((n, v) => n + v.have(), 0)

  // ── 동작 보내기 ──────────────────────────
  async function act(move) {
    if (sending || !rule) return
    warning = ''
    sending = true
    const spent = pouch[move.m],
      from = link && state() ? turnKey(state()) : ''
    spent?.take(-1)
    try {
      if (link) {
        await link.send(move)
        if (move.do === 'pick') sent = from
      }
      else {
        D.run = rule.reduce(D.run, move, { seat: '0', uid: 'me', size: 1, live: ['0'], now: Date.now() })
        if (D.run.cave) window.Realm.bruise(D.run.team[0].hp)
        settle(D.run)
      }
      menu = ''
      beep()
    } catch {
      spent?.take(1)
      if (move.do !== 'hurry') warning = link ? '친구의 행동과 겹쳤어요. 다시 골라 주세요.' : '지금은 할 수 없는 행동이에요.'
    } finally {
      sending = false
      save()
      update()
    }
  }
  const start = () => act({ do: 'open', boss, id: code(), seed: crypto.getRandomValues(new Int32Array(1))[0], card: card() })
  const choose = (m, t) => act({ do: 'pick', round: state().round, m, t })

  const solitude = () => {
    alone = true
    link = shared = null
    packed = played = ''
  }
  // 규칙이 바뀌기 전에 멈춘 전투는 이어 갈 수 없다.
  if (D.run && !(D.run.hp >= 0)) D.run = null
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

  // 원정대의 직접 피해량으로 공동 순위를 정한다. 1위가 두 명이면 다음은 3위다.
  function damageRank(team,k,read=p=>p.dealt||0){
    const damage=read(team[k])
    return damage>0 ? 1+Object.values(team).filter(p=>read(p)>damage).length : 0
  }
  function rankPrize(boss,place,solo){
    if(!place)return null
    const world=boss>=worldStart
    const base=world ? 25000*(boss-worldStart+1) : boss>=first ? 80+40*(boss-first) : 400+300*boss
    const percent=solo ? 10 : [0,50,35,25,18,12,8][place]||8
    const stones=solo ? 1 : Math.max(1,7-place)*(world?2:1)
    const shards=solo ? 0 : place<=3 ? (4-place)*(world?2:1) : 0
    return {place,solo,gold:Math.round(base*percent/100),stones,shards}
  }
  // 같은 정산 내역에 기본 보상과 순위 보상을 함께 기록한다.
  function finishRewards(st,got){
    if(st.end==='win' && !st.cave){
      const bonus=rankPrize(st.boss,damageRank(st.team,seat()),!several(st))
      if(bonus){
        got.bonus=bonus
        S.gold+=bonus.gold
        S.raid.shards+=bonus.shards
        const bag=(S.raid.materials??={})
        bag.stone=(bag.stone||0)+bonus.stones
      }
    }
    if(!st.cave)league.record(st,seat(),damageRank(st.team,seat())===1)
    D.paid = [...D.paid, got].slice(-24)
    save()
    render()
  }

  // 끝난 전투는 번호로 한 번만 정산한다. 정산한 뒤에 꺼져도 다시 받지 않는다.
  function settle(st) {
    const me = st?.team[seat()]
    if (st?.stage !== 'over' || !me || (link && me.uid !== link.uid) || D.paid.some((p) => p.id === st.id)) return
    const i = st.boss,
      won = st.end === 'win'
    const tally = S.feats.tally
    tally.weak = (tally.weak || 0) + (me.weak || 0)
    if (i >= worldStart) return worldLoot(st, won)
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
    finishRewards(st,got)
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
    finishRewards(st,got)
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
    } else if (panel.open && (!before || before.seat!==info.seat ||
      before.live.join()!==info.live.join() || shared?.stage==='gather' &&
      info.live.some(k=>before.people?.[k]?.icon!==info.people?.[k]?.icon || before.people?.[k]?.wear!==info.people?.[k]?.wear))) update()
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
  // 장면은 일어난 순서대로 번호가 붙는다. 어디까지 보았는지 그 번호로 기억한다.
  const turnKey = (st) => st.id + ':' + (st.beat || 0)
  const several = (st) => Object.keys(st.team).length > 1
  // 지금 움직일 자리. 혼자 싸울 때는 차례가 따로 없다.
  const turnOf = (st) => (st?.stage === 'fight' && several(st) ? st.turn : '')
  const myTurn = (st) => !!turnOf(st) && st.turn === seat() && st.team[st.turn].uid === link?.uid
  function update() {
    call(state())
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
    guild = hunt === true
    // 다른 목록의 보스를 보고 있었다면 아직 이기지 못한 첫 보스로 옮긴다.
    if (hunt !== 'world' && (boss >= worldStart || guild !== (boss >= first))) {
      const list = guild ? D.guard.map((n, i) => n || S.raid.progress[i].wins) : D.wins,
        next = list.findIndex((n) => !n)
      boss = (guild ? first : 0) + (next < 0 ? list.length - 1 : next)
    }
    menu = ''
    warning = ''
    leaving = hunt === 'world' && state()?.stage === 'over'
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
    if (boss >= worldStart) return worldLobby()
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
  function header(title, note, mode) {
    const head = el(panel, 'div', 'la-head')
    const words = el(head, 'div')
    el(words, 'h2', '', title).id = 'lair-label'
    el(words, 'small', '', note)
    if(mode)league.launch(head,mode)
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
    if (i >= worldStart) {
      land.classList.add('wb-land')
      land.style.backgroundImage = 'url(art/expedition/arena-' + [0,4,1,2,3,5][i-worldStart] + '.webp)'
    } else if (i >= first) el(land, 'b', 'la-scenery')
    for (let k = 0; k < 12; k++) el(land, 'i').style.cssText = `left:${(k * 37) % 100}%;animation-delay:${-k * 0.8}s;animation-duration:${5 + (k % 5)}s`
    return land
  }
  const roman = ['첫 번째', '두 번째', '세 번째', '네 번째', '다섯 번째', '마지막']
  const weakness = (type) => Object.keys(rule.strong).filter((k) => rule.strong[k].includes(type))
  const stage = (i) => (i >= first ? i - first + 1 + '단계' : roman[i] + ' 원정')
  function lobby() {
    const b = bosses[boss],
      open = unlocked(boss),
      stats = Raid.stats(S.raid)
    refresh('lobby', () => {
      header(guild ? '협동 토벌' : '보스 원정', link ? '친구 ' + link.live.length + '명과 함께' : '혼자서도, 친구와도 도전해요','raid')
      const page = el(panel, 'div', 'la-page')
      const scene = el(page, 'section', 'la-show')
      page.classList.add('la-gallery')
      page.style.setProperty('--aura', BossArt.aura[boss])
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
        if (i >= worldStart || guild !== (i >= first)) return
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
      rewardGuide(info,boss)
      if (!guild) {
        const [key] = Raid.trophies[boss]
        const rack = el(info, 'div', 'la-forge')
        gear.forEach((g, i) => {
          if (!g.recipe?.[key]) return
          const card = button(rack, '', null, () => {
            panel.close()
            window.Armory.show('craft', g.group)
            const target = document.querySelector('#vault .ar-card[data-made="' + i + '"]')
            target?.scrollIntoView({ block: 'center' })
          })
          card.append(GearArt.item(i))
          const label = el(card, 'span')
          el(label, 'small', '', S.raid.items[i] ? '보유 중' : '제작법 보기')
          el(label, 'b', '', g.name)
        })
      }
      const weak = el(info, 'div', 'la-weak')
      const row = el(weak, 'span')
      row.append(badge(b.type))
      el(row, 'b', '', elements[b.type][0] + ' 속성')
      const list2 = el(row, 'small', '', '약점 ')
      weakness(b.type).forEach((k) => list2.append(badge(k)))
      row.ariaLabel = elements[b.type][0] + ' 속성, 약점은 ' + weakness(b.type).map((k) => elements[k][0]).join('과 ')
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
        el(solo, 'small', '', '체력이 많아 오래 걸려요 · 폭주 없음')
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
    // 바뀐 것이 있을 때만 다시 그린다. 누르는 도중에 단추가 새것으로 바뀌면 눌리지 않는다.
    const waited = clock() - st.since
    const sig = JSON.stringify([st.id, inside, link.live, link.live.map((k) => [link.people?.[k]?.icon, link.people?.[k]?.wear]), me, armed(), sending, warning, waited > 6400, waited > rule.wait + 400])
    if (drawn === 'gather' && sig === gathered) return
    gathered = sig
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
        row.append(battleSprite(p || link.people?.[k]))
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
        const ready = inside.length > 1 && waited > 6400
        button(acts, 'green la-big', inside.length < 2 ? '친구를 기다리고 있어요' : '모인 친구와 시작', () => act({ do: 'begin' }), ready && !sending)
      }
      if (waited > rule.wait + 400) button(acts, '', '다시 열기', start, !sending && armed())
    })
  }
  function rewardText(r){
    return ['골드 +'+comma(r.gold),'강화석 +'+r.stones,r.shards?'보호석 +'+r.shards:''].filter(Boolean).join(' · ')
  }
  function rewardGuide(parent,boss){
    const box=el(parent,'details','la-prize-guide')
    el(box,'summary','','MVP · 순위별 추가 보상')
    for(let n=1;n<=7;n++){
      const row=el(box,'div')
      el(row,'b','',n===7?'솔로':n===1?'1위 MVP':n+'위')
      el(row,'span','',rewardText(rankPrize(boss,n===7?1:n,n===7)))
    }
    el(box,'small','','승리 시 직접 피해가 있는 대원에게 자동 지급해요. 동점자는 같은 순위로 계산하며 혼자 도전하면 솔로 보상을 받아요.')
  }

  // 왕관, 월계수와 보석을 한 장의 작은 훈장으로 그린다.
  const crownArt=`<svg viewBox="0 0 100 96" aria-hidden="true">
    <defs>
      <linearGradient id="la-medal-gold" x2=".3" y2="1"><stop stop-color="#fffac5"/><stop offset=".46" stop-color="#ffcd55"/><stop offset=".75" stop-color="#c9761e"/><stop offset="1" stop-color="#fff698"/></linearGradient>
      <g id="la-laurel" fill="url(#la-medal-gold)">
        <path d="M45 85Q9 81 9 42Q14 76 45 85"/>
        <path d="M11 58Q2 52 6 38Q14 46 11 58M16 68Q5 66 2 54Q13 57 16 68M25 78Q12 79 7 69Q19 69 25 78M39 84Q27 90 17 82Q29 78 39 84M24 75Q14 68 22 57Q27 64 24 75M36 81Q25 77 29 67Q36 72 36 81"/>
      </g>
    </defs>
    <circle cx="50" cy="43" r="36" fill="#4a2343" stroke="url(#la-medal-gold)" stroke-width="3"/>
    <circle cx="50" cy="43" r="31" fill="#713549" stroke="#e0a963" stroke-dasharray="2 4"/>
    <use href="#la-laurel"/><use href="#la-laurel" transform="translate(100) scale(-1 1)"/>
    <g stroke="#692d21" stroke-linejoin="round" stroke-width="2">
      <path d="M28 58L21 28 38 39 50 17 62 39 79 28 72 58Z" fill="url(#la-medal-gold)"/>
      <path d="M28 55H72V62H28Z" fill="#ffcf55"/>
      <path d="M50 31L58 43 50 53 42 43Z" fill="#f44257"/>
    </g>
    <path d="M50 33L50 43 44 43Z" fill="#ffd9b3"/>
    <g fill="#fff3a3"><circle cx="21" cy="28" r="4"/><circle cx="79" cy="28" r="4"/><circle cx="50" cy="17" r="4"/><path d="M50 77L54 84 50 91 46 84Z"/></g>
  </svg>`
  function awardScene(parent,st,got){
    const winners=Object.keys(st.team).filter(k=>damageRank(st.team,k)===1)
    if(!winners.length)return
    const solo=!several(st)
    const total=Object.values(st.team).reduce((n,p)=>n+(p.dealt||0),0)
    const best=st.team[winners[0]].dealt
    const card=el(parent,'section','la-honors'+(st.boss>=worldStart?' world':''))
    card.ariaLabel='전투 MVP'
    if(still())card.classList.add('la-quiet')
    const top=el(card,'div','la-laureate')
    el(top,'div','la-medal').innerHTML=crownArt
    const text=el(top,'div','la-citation')
    el(text,'span','',winners.length>1?'공동 MVP':solo?'솔로 MVP':'원정대 MVP')
    const names=winners.map(k=>{
      const p=st.team[k]
      const me=p.uid===(link?.uid||'me')
      return (Actors.names[p.icon]||'용사')+(solo?'':' '+(+k+1))+(me?' (나)':'')
    })
    el(text,'strong','',names.join(' · '))
    el(text,'small','',(winners.length>1?'각 ':'')+'피해 '+comma(best)+' · 기여도 '+(100*best/total).toFixed(1)+'%')
    const reward=got?.bonus
    if(reward){
      const strip=el(card,'div','la-dividend')
      const head=el(strip,'div')
      el(head,'b','',reward.solo?'솔로 승리 보너스':'내 순위 '+reward.place+'위 · 추가 보상')
      el(head,'span','','✓ 지급 완료')
      const items=el(strip,'div','la-dividend-items')
      for(const [key,name,n] of [['coin','골드',reward.gold],['stone','강화석',reward.stones],['shard','보호석',reward.shards]]){
        if(!n)continue
        const chip=el(items,'span')
        chip.append(GearArt.good(key))
        el(chip,'b','',name+' +'+comma(n))
      }
    }else if(st.end!=='win' || got && !st.team[seat()]?.dealt){
      el(card,'small','la-no-prize',st.end!=='win'?'승리하면 순위 보상을 받아요.':'직접 피해를 준 대원만 순위 보상을 받아요.')
    }
  }
  function ending(st) {
    const b = bosses[st.boss],
      won = st.end === 'win',
      got = D.paid.find((p) => p.id === st.id)
    refresh('over:' + st.id, () => {
      header(won ? (st.boss >= worldStart ? '월드 보스 격파!' : st.boss >= first ? '토벌 성공!' : '원정 성공!') : '다음을 기약해요', b.name + ' · ' + st.round + '턴',st.cave?null:st.boss>=worldStart?'world':'raid')
      const page = el(panel, 'div', 'la-page')
      const scene = el(page, 'section', 'la-show ' + (won ? 'win' : 'lose') + (st.solo ? ' solo' : ''))
      backdrop(scene, st.boss)
      if (won) {
        const row = el(scene, 'div', 'la-podium')
        Object.values(st.team).forEach((p) => {
          const a = battleSprite(p)
          row.append(a)
          if (!still()) setTimeout(() => a.isConnected && Actors.pose(a, 'wave', 1500), 300)
        })
        el(scene, 'h3', 'la-cheer', b.short + ' 격파!')
      } else {
        scene.append(BossArt.sprite(st.boss))
        el(scene, 'span', 'la-won', '남은 체력 ' + Math.max(1, Math.round(rule.ratio(st) * 100)) + '%')
      }
      const info = el(page, 'div', 'la-info')
      if(!st.cave)awardScene(info,st,got)
      const last=st.log?.filter(e=>e.dmg!=null && e.who===seat()).at(-1)
      if(last)el(info,'p','la-final-hit','내 마지막 '+(last.crit?'치명타':'공격')+' '+comma(last.dmg)+' · 누적 '+comma(st.team[seat()]?.dealt||0))
      if (!won)
        el(info, 'p', 'la-tip', st.cave
          ? '친구들이 동굴 밖으로 데려다줬어요.'
          : st.solo
          ? '큰 기술이 예고된 턴에는 버티고, 약점 속성으로 때려 보세요. 장비를 강화하면 한결 쉬워요.'
          : !link || Object.keys(st.team).length < 2
          ? '혼자서도 이길 수 있어요. 상점에서 물약을 채우고, 장비를 강화해 보세요. 친구와 가면 훨씬 빨라요.'
          : '모두 쓰러졌어요. 큰 기술이 예고된 턴에는 버티세요.')
      if (got) {
        const loot = el(info, 'div', 'la-loot')
        const lord = 40 + 12 * (S.realm.run?.floor || 0)
        const add = (art, text) => {
          const s = el(loot, 'span')
          s.append(art)
          el(s, 'b', '', text)
        }
        for(const [key,n] of got.mythLoot || [])add(Armory.itemArt(key),Armory.itemName(key)+' +'+n)
        if (got.stones) add(GearArt.good('stone'), '강화석 +' + got.stones)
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
      damageMeter(info,st)
      if(won && st.boss>=worldStart)mythReward(info,st.boss-worldStart)
      const acts = el(info, 'div', 'la-acts')
      if (st.solo) {
        const i = st.boss - first
        if (st.cave) return void button(acts, 'green la-big', won ? '동굴로 돌아가기' : '마을로 돌아가기', () => panel.close())
        const { fee } = Raid.status(S.raid, i)
        if (!won) button(acts, 'green la-big', '다시 도전 · ' + (fee ? won2(fee) : '무료'), () => { panel.close(); duel(i) || home(i) }, S.gold >= fee)
        button(acts, won ? 'green la-big' : '', won && i < 4 ? '다음 보스 보기' : '토벌대로 돌아가기', () => { panel.close(); home(won && i < 4 ? i + 1 : i) })
        if (won) button(acts, '', '장비 강화하기', () => { panel.close(); home(i, 2) })
        return
      }
      if (link) button(acts, 'green la-big', '다시 도전', () => { boss = st.boss; start() }, armed() && !sending)
      else button(acts, 'green la-big', '다시 도전', () => { boss = st.boss; start() }, armed())
      button(acts, '', '보스 고르기', () => {
        leaving = true
        if (!link) D.run = null
        guild = st.boss >= first && st.boss < worldStart
        boss = won && ![5, worldStart - 1, bosses.length - 1].includes(st.boss) ? st.boss + 1 : st.boss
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

  // ── 쉬기 ─────────────────────────────────
  // 혼자 하는 전투는 나가도 그대로 남는다. 포기를 고를 때만 사라진다.
  const lonely = () => !link && D.run?.stage === 'fight'
  const resumeFight = (veil) => {
    veil.remove()
    for (const e of panel.children) e.inert = false
  }
  function breather() {
    const old = panel.querySelector('.la-pause')
    if (old) return resumeFight(old)
    const veil = el(panel, 'div', 'la-pause')
    // 뒤에 있는 전투 단추는 쉬는 동안 눌리지 않는다.
    for (const e of panel.children) if (e !== veil) e.inert = true
    const card = el(veil, 'div')
    card.append(BossArt.sprite(D.run.boss))
    el(card, 'h3', '', '잠깐 쉴까요?')
    el(card, 'p', '', '나가도 지금 턴이 그대로 저장돼요. 언제든 이어서 싸울 수 있어요.')
    button(card, 'green', '계속 싸우기', () => resumeFight(veil)).focus()
    button(card, '', '저장하고 나가기', () => panel.close())
    button(card, 'la-giveup', '전투 포기하기', async (e) => {
      const b = e.currentTarget
      if (!b.dataset.sure) {
        b.dataset.sure = 1
        b.textContent = '정말 포기할까요? 처음부터 다시 싸워요'
        return
      }
      rush = true
      while (playing) await new Promise((done) => setTimeout(done, 30))
      if (!lonely()) return
      const { solo, cave, boss: i } = D.run
      D.run = null
      leaving = true
      save()
      if (!solo) return paint()
      panel.close()
      if (!cave) home(i - first)
    })
  }
  // 뒤로 가기나 Esc로 싸우던 전투가 닫히지 않게 한다.
  panel.addEventListener('cancel', (e) => {
    if (e.target !== panel || !lonely()) return
    e.preventDefault()
    breather()
  })

  // ── 전투 화면 ────────────────────────────
  const ails = { venom: ['독', '#9a5fd0'], burn: ['화상', '#ff7a3d'], para: ['저림', '#e0b400'], sleep: ['잠듦', '#7d8bd8'], conf: ['혼란', '#c264d6'], bomb: ['꿈 폭탄', '#f0588f'] }
  // 전투 결과와 실시간 순위가 같은 수치와 정렬 규칙을 사용한다.
  function damageMeter(parent,st,tools){
    const live=!!tools
    const root=el(parent,'section','dm-panel '+(live?'dm-live':'dm-final'))
    root.ariaLabel='딜미터기'
    const head=el(root,'header','dm-head')
    const heading=el(head,'div')
    el(heading,'b','',live?'딜미터기':'최종 피해 순위')
    el(heading,'span','dm-status',live?'실시간':'결과')
    const totalText=el(head,'strong')
    const columns=el(root,'div','dm-columns')
    el(columns,'span','','순위 · 대원')
    el(columns,'span','','누적 피해')
    el(columns,'span','','기여도')
    const list=el(root,'ol','dm-list')
    const mine=Object.keys(st.team).find(k=>st.team[k].uid===(link?.uid||'me')) ?? (!link?'0':null)
    const rows=Object.entries(st.team).map(([k,p])=>{
      const self=k===mine
      const li=el(list,'li','dm-row'+(self?' dm-me':''))
      const top=el(li,'div','dm-top')
      const rank=el(top,'span','dm-place')
      const title=el(top,'b','dm-name',(self?'나 · ':'')+(Actors.names[p.icon]||'용사')+(link?' '+(+k+1):''))
      title.title=title.textContent
      if(HonorArt.read(p.honor))HonorArt.mark(el(li,'span','hr-meter-title',Awards.title(p.honor)),p.honor)
      const damage=el(top,'strong','dm-value')
      const share=el(top,'span','dm-share')
      const rail=el(li,'div','dm-track')
      const fill=el(rail,'i')
      const extra=el(li,'div','dm-extra')
      const peak=el(extra,'span')
      const crit=el(extra,'span','dm-crit')
      const weak=el(extra,'span')
      if(!live && !st.cave && p.dealt>0){
        const place=damageRank(st.team,k)
        li.dataset.place=place
        if(place===1)el(top,'span','dm-mvp','MVP')
        if(st.end==='win')el(li,'div','dm-prize',rewardText(rankPrize(st.boss,place,!several(st))))
      }
      return {k,li,rank,damage,share,fill,peak,crit,weak}
    })
    const note=el(root,'footer','dm-note','기여도는 파티 직접 피해 기준 · 반격 포함 · 화상 제외')
    let trigger,brief
    if(live){
      root.id='la-damage-meter'
      root.hidden=true
      trigger=button(tools,'dm-toggle','',()=>{
        root.hidden=!root.hidden
        trigger.ariaExpanded=String(!root.hidden)
        if(!root.hidden)ui.report.open=false
      })
      trigger.setAttribute('aria-controls',root.id)
      trigger.ariaExpanded='false'
      const tag=el(trigger,'span')
      el(tag,'i','dm-icon').ariaHidden='true'
      el(tag,'b','','딜미터')
      brief=el(trigger,'small')
      ui.report.addEventListener('toggle',e=>{
        if(e.target.open){root.hidden=true;trigger.ariaExpanded='false'}
      })
    }
    const write=(node,value)=>{if(node.textContent!==value)node.textContent=value}
    const scores={}
    function render(){
      const total=rows.reduce((n,r)=>n+scores[r.k].sum,0)
      write(totalText,'합계 '+comma(total))
      rows.sort((a,b)=>scores[b.k].sum-scores[a.k].sum||Number(a.k)-Number(b.k))
      rows.forEach((row,i)=>{
        const d=scores[row.k]
        const place=damageRank(scores,row.k,p=>p.sum)
        const pct=total?100*d.sum/total:0
        const ratio=pct.toFixed(1)+'%'
        const pos=d.sum?place+'위':'—'
        if(list.children[i]!==row.li)list.insertBefore(row.li,list.children[i])
        row.li.classList.toggle('dm-first',place===1&&d.sum>0)
        write(row.rank,d.sum?String(place):'–')
        write(row.damage,comma(d.sum))
        write(row.share,ratio)
        write(row.peak,'최대 피해 '+comma(d.max))
        write(row.crit,'치명타 '+d.crit+'회')
        write(row.weak,'약점 '+d.weak+'회')
        row.fill.style.transform='scaleX('+pct/100+')'
        if(live && (mine===row.k || mine==null && !i)){
          write(brief,(mine==null?'선두':pos)+' · '+ratio)
          trigger.ariaLabel='딜미터기 · '+brief.textContent
        }
      })
    }
    function adjust(e,dir){
      const d=scores[e.who]
      if(!d || !(e.dmg>0))return
      d.sum=Math.max(0,d.sum+dir*e.dmg)
      if(e.crit)d.crit=Math.max(0,d.crit+dir)
      if(e.eff>1)d.weak=Math.max(0,d.weak+dir)
      if(dir>0)d.max=Math.max(d.max,e.dmg)
      else if(e.oldPeak!=null)d.max=e.oldPeak
    }
    function reset(state,pending=[]){
      for(const {k} of rows){
        const p=state.team[k]
        scores[k]={sum:p.dealt||0,max:p.peak||0,crit:p.criticalHits||0,weak:p.weak||0}
      }
      // 공유 상태는 장면의 끝값이다. 재생 전에는 아직 보여주지 않은 타격만 되감는다.
      for(let i=pending.length-1;i>=0;i--)adjust(pending[i],-1)
      render()
    }
    if(Object.values(st.team).some(p=>p.peak==null))note.textContent+=' · 이전 버전 전투는 최대 피해와 치명타가 일부 누락될 수 있어요.'
    reset(st)
    return {reset,hit(e){if(e.dmg>0 && scores[e.who]){adjust(e,1);render()}}}
  }
  function battle(st) {
    const key = turnKey(st)
    if (drawn !== 'fight:' + st.id) {
      build(st)
      // 접어 둔 동안 추가된 장면은 perform에서 재생한다. 이전 기록만 먼저 복원한다.
      const seen=played.startsWith(st.id+':') ? +played.split(':').at(-1) : 0
      const pending=Math.max(0,(st.beat||0)-seen)
      const past=st.log.slice(0,Math.max(0,st.log.length-pending))
      ui.mine=Math.max(0,(st.team[seat()]?.dealt||0)-st.log.reduce((n,e)=>n+(e.who===seat()?(e.dmg||0):0),0))
      for(const e of past)recordHit(e,st)
      ui.total.textContent='누적 '+comma(ui.mine)
    }
    if (key !== played) {
      const seen = played.startsWith(st.id + ':') ? +played.split(':').at(-1) : 0
      const intro = !played.startsWith(st.id + ':') && st.stage === 'fight' && st.round === 1
      played = key
      const count = Math.min(st.log.length, (st.beat || 0) - seen)
      return perform(st, intro, count ? st.log.slice(-count) : [])
    }
    if (st.stage === 'over') {
      drawn = ''
      return ending(st)
    }
    sync(st)
    command(st)
    if (!turnOf(st)) return
    keepGoing(st)
    // 장면이 끝나고 고를 때가 되면 누구 차례인지 알린다.
    const now = turnKey(st) + st.turn
    if (ui.told === now) return
    ui.told = now
    announce(st.turn, st)
  }
  // 차례를 놓쳤거나 나간 친구를 넘긴다. 여러 기기가 한꺼번에 보내지 않게 조금씩 어긋나게 한다.
  let retry = 0
  function keepGoing(st) {
    const k = seat(),
      p = st.team[k]
    if (sending || p?.uid !== link?.uid || now() < retry) return
    const over = clock() - st.due
    const send = (move) => {
      retry = now() + 1500 // 겹쳐서 거절당해도 곧바로 다시 보내지 않는다.
      act({ ...move, round: st.round })
    }
    if (st.turn === k && p.sleep) send({ do: 'pick', m: 'guard' })
    else if (over > (st.turn === k ? 5000 : 500 + 700 * k) || !link.live.includes(st.turn)) send({ do: 'hurry', turn: st.turn })
  }
  function build(st) {
    drawn = 'fight:' + st.id
    // 배경음악이 상대에 맞는 곡을 고른다.
    panel.dataset.rank = st.boss >= worldStart ? 'world' : st.boss >= first && !st.cave ? 'hunt' : 'battle'
    leaving = false
    menu = ''
    const b = bosses[st.boss]
    panel.replaceChildren()
    ui = { heroes: {}, id: st.id, crowded: Object.keys(st.team).length>=3 }
    const field = (ui.field = el(panel, 'div', 'la-field'))
    field.classList.toggle('hr-still',still())
    ui.cam = el(field, 'div', 'la-cam')
    backdrop(ui.cam, st.boss)
    ui.pad = el(ui.cam, 'i', 'la-pad')
    const foe = (ui.foe = el(ui.cam, 'div', 'la-foe'))
    el(foe, 'i', 'la-wrath')
    if (!still()) {
      if (st.boss >= worldStart) window.WorldFX?.prepare(st.boss-worldStart)
      else ExpeditionFX.prepare(st.boss)
    }
    ui.beast = BossArt.sprite(st.boss)
    foe.append(ui.beast)
    const team = (ui.team = el(ui.cam, 'div', 'la-team size-' + Object.keys(st.team).length))
    for (const [k, p] of Object.entries(st.team)) {
      const h = el(team, 'div', 'la-hero' + (k === seat() ? ' me' : ''))
      const crest = HonorArt.read(p.honor) ? el(h,'div','hr-motion') : null
      const body = el(crest || h, 'div', 'la-body')
      const actor = battleSprite(p,'side')
      actor.dataset.dir = 'right'
      body.append(actor)
      const arm = el(body, 'span', 'la-arm arm-' + p.kind)
      if (!still()) WeaponFX.prepare(p.gear)
      if (gear[p.gear]) {
        const light = GearLight.read(p.glints)
        arm.append(Raid.gearArt(p.gear,light.weapon,p.ascended?3:0,light.stars.weapon,light.myth.weapon))
      }
      const shield = el(body, 'span', 'la-shield')
      const tags = el(h, 'span', 'la-ails')
      Actors.tag(h, p)
      const mark = several(st) && el(h, 'span', 'la-flag')
      if (mark) mark.ariaHidden = 'true'
      ui.heroes[k] = { h, body, crest, actor, arm, shield, tags, mark, kind: p.kind, ward: WardFX.profile(p) }
    }
    ui.canvas = el(ui.cam, 'canvas')
    ui.canvas.ariaHidden = 'true'
    ui.ctx=ui.canvas.getContext('2d')
    ui.cam.classList.toggle('la-crowded',ui.crowded)
    // 보스 정보
    const box = (ui.box = el(field, 'div', 'la-foebox'))
    const top = el(box, 'div')
    el(top, 'b', '', b.name).id = 'lair-label'
    ui.round = el(top, 'small')
    const bar = el(box, 'div', 'la-bar foe')
    box.classList.add('wb-box')
    ui.health = el(bar,'span','wb-numbers')
    ui.late = el(bar, 'i', 'late')
    ui.life = el(bar, 'i')
    const trait = el(box, 'div', 'la-trait')
    trait.append(badge(b.type))
    ui.percent = el(trait, 'b')
    const weak = el(trait, 'small', '', '약점')
    weakness(b.type).forEach((k) => weak.append(badge(k)))
    weak.ariaLabel = '약점은 ' + weakness(b.type).map((k) => elements[k][0]).join('과 ')
    ui.foeState = el(box, 'div', 'la-ails')
    ui.report=el(box,'details','la-report')
    const summary=el(ui.report,'summary')
    ui.lastHit=el(summary,'span','','내 피해 —')
    ui.total=el(summary,'strong','','누적 0')
    ui.history=el(ui.report,'div','la-history')
    ui.history.ariaLabel='최근 보스 피해 기록'
    el(ui.history,'span','la-nohit','공격하면 여기에 피해 기록이 쌓여요.')
    summary.title='누르면 최근 피해 기록을 펼쳐요'
    ui.report.addEventListener('toggle',e=>{if(e.target.open)e.target.lastChild.scrollTop=0})
    const tools = el(field, 'div', 'la-tools')
    ui.quit = button(tools, 'la-exit', link ? '접기' : '쉬기', () => (link ? panel.close() : breather()))
    if(st.boss>=worldStart)motionButton(tools)
    ui.skip = button(tools, 'la-skip', '건너뛰기', () => (rush = true))
    ui.skip.hidden = true
    ui.meter=damageMeter(field,st,tools)
    // 팀 상태와 명령
    const deck = (ui.deck = el(panel, 'div', 'la-deck'))
    if (several(st)) line(deck, st)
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
  // ── 차례 ────────────────────────────────
  // 무대와 명령 사이에 얼굴을 늘어놓는다. 왼쪽부터 움직이고 맨 끝이 보스다.
  function line(deck, st) {
    ui.turns = el(deck, 'ol', 'la-turns size-' + Object.keys(st.team).length)
    ui.turns.ariaLabel = '움직이는 순서'
    ui.tokens = {}
    const put = (id, art, name) => {
      const li = el(ui.turns, 'li', id === 'b' ? 'foe' : id === seat() ? 'me' : '')
      const face = el(li, 'span', 'la-face')
      face.append(art)
      const text = el(li, 'b', '', name)
      const left = el(li, 'em')
      ui.tokens[id] = { li, left, text }
    }
    for (const [k, p] of Object.entries(st.team)) put(k, portrait(p), (k === seat() ? '내' : who(k, st)) + ' 차례')
    put('b', BossArt.sprite(st.boss), '보스 차례')
  }
  // 차례가 누구에게 있는지 얼굴 줄, 캐릭터, 명령 칸에 함께 나타낸다.
  function turnTo(id, choosing) {
    if (!ui.turns) return
    ui.now = id
    const order = Object.keys(ui.tokens),
      at = order.indexOf(id)
    order.forEach((k, i) => {
      const { li } = ui.tokens[k],
        u = ui.heroes[k]
      li.className = [k === 'b' ? 'foe' : k === seat() ? 'me' : '', i === at ? 'now' : i < at ? 'done' : '', u && u.hp <= 0 ? 'down' : ''].join(' ')
      if (i === at) li.ariaCurrent = 'step'
      else li.removeAttribute('aria-current')
      if (!u) return
      u.h.classList.toggle('now', i === at)
      u.row.classList.toggle('now', i === at)
      u.mark.textContent = !choosing || i !== at ? '' : k === seat() ? '내 차례!' : '고르는 중'
    })
    ui.foe.classList.toggle('now', id === 'b')
    panel.dataset.turn = id === 'b' ? 'foe' : id === seat() ? 'me' : 'pal'
  }
  // 남은 시간을 얼굴 줄에 적는다.
  function countdown(st) {
    for (const [k, t] of Object.entries(ui.tokens || {})) {
      const left = k === turnOf(st) && !playing ? Math.max(0, Math.ceil((st.due - clock()) / 1000)) : null
      const text = left == null || left > 20 ? '' : left + '초'
      if (t.left.textContent !== text) t.left.textContent = text
      t.li.classList.toggle('hurry', left != null && left <= 5)
    }
  }
  // 차례가 바뀌는 순간 띠가 지나간다. 내 차례는 더 크게, 소리와 진동까지 더한다.
  function announce(id, st) {
    if (!ui.turns) return
    ui.field.querySelector('.la-cue')?.remove()
    const me = id === seat() && myTurn(st),
      foe = id === 'b'
    const cue = el(ui.field, 'div', 'la-cue ' + (foe ? 'foe' : me ? 'me' : 'pal'))
    cue.ariaHidden = 'true'
    const face = el(cue, 'span', 'la-face')
    face.append(foe ? BossArt.sprite(st.boss) : portrait(st.team[id]))
    const words = el(cue, 'span')
    el(words, 'b', '', me ? '내 차례!' : foe ? '보스 차례' : (id === seat() ? '내' : who(id, st)) + ' 차례')
    if (me || foe) el(words, 'small', '', me ? '어떻게 움직일까요?' : '우리를 노리고 있어요')
    setTimeout(() => cue.remove(), me ? 1500 : 950)
    if (me) {
      chime()
      if (sound) navigator.vibrate?.([50, 50, 90])
    } else if (foe) noise(420, 260, 0.2)
  }
  function chime() {
    if (!sound) return
    try {
      ac ??= new AudioContext()
      ;[659, 880, 1175].forEach((hz, i) => {
        const o = ac.createOscillator(),
          g = ac.createGain(),
          t = ac.currentTime + i * 0.1
        o.type = 'triangle'
        o.frequency.value = hz
        g.gain.setValueAtTime(0.0001, t)
        g.gain.exponentialRampToValueAtTime(0.11, t + 0.015)
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3)
        o.connect(g).connect(ac.destination)
        o.start(t)
        o.stop(t + 0.32)
      })
    } catch {}
  }
  // 창을 접어 두었거나 다른 탭에 있을 때도 내 차례를 알린다.
  const plainTitle = document.title
  let called = ''
  // 혼자 싸우던 전투가 남아 있으면 마을 화면에서 돌아가는 단추를 보여 준다.
  function remind(st) {
    const left = st?.stage === 'fight' && !panel.open && !main.inert && !document.querySelector('dialog[open], .journey')
    const chip = $('#turn-call')
    if (!left) return chip?.remove()
    if (chip) return
    const b = button(document.body, 'waiting', null, () => {
      b.remove()
      if (D.run?.solo) resume()
      else show()
    })
    b.id = 'turn-call'
    b.append(BossArt.sprite(st.boss))
    const t = el(b, 'span')
    el(t, 'b', '', (bosses[st.boss]?.short || '보스') + ' 전투 이어 하기')
    el(t, 'small', '', st.round + '턴 · 보스 체력 ' + Math.max(1, Math.round((100 * st.hp) / st.max)) + '%')
  }
  function call(st) {
    if (!link) return remind(st)
    const mine = myTurn(st)
    document.title = mine && document.hidden ? '내 차례! · 보스전' : plainTitle
    const chip = $('#turn-call')
    if (!mine || panel.open) return chip?.remove()
    const key = turnKey(st)
    if (called === key || $('#party').open) return
    called = key
    chip?.remove()
    const b = button([...document.querySelectorAll('dialog[open]')].at(-1) || document.body, '', null, () => {
      b.remove()
      document.querySelectorAll('dialog[open]').forEach((d) => d.close())
      show()
    })
    b.id = 'turn-call'
    b.append(portrait(st.team[seat()]))
    const t = el(b, 'span')
    el(t, 'b', '', '보스전, 내 차례예요!')
    el(t, 'small', '', '눌러서 전투로 돌아가기')
    chime()
  }
  document.addEventListener('visibilitychange', () => call(state()))

  // 체력과 상태를 지금 값으로 맞춘다.
  function setFoe(hp, st) {
    if(ui.shown===hp && ui.shownMax===st.max)return
    ui.shownMax=st.max
    const part = hp / st.max
    if (ui.health) ui.health.textContent = comma(hp) + ' / ' + comma(st.max)
    ui.shown = hp
    ui.life.style.width = ui.late.style.width = 100 * part + '%'
    ui.life.parentNode.dataset.low = part < 0.34
    ui.percent.textContent = hp > 0 ? Math.max(1, Math.round(100 * part)) + '%' : '0%'
    ui.foe.classList.toggle('angry', hp > 0 && part < 0.34)
  }
  function setHero(k, hp) {
    const u = ui.heroes[k]
    if(u.hp===hp)return
    u.hp = hp
    u.num.textContent = hp
    el(u.num, 'span', '', ' / ' + u.max)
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
  function transformHero(u,form) {
    const key=form ? [form.ultimate,form.stars,form.complete].join(':') : ''
    u.activeForm=form || null
    if (key===(u.formKey || '')) return
    u.costume?.clear()
    u.costume=form ? SetCinema.dress(u.actor,form) : null
    u.formKey=key
    u.h.classList.toggle('la-awake',!!form)
    if(form) u.h.style.setProperty('--form-light',StarArt.palette(form.stars)[0])
    else u.h.style.removeProperty('--form-light')
  }
  function sync(st) {
    if(ui.round.textContent!==st.round+'턴째')ui.round.textContent = st.round + '턴째'
    setFoe(st.hp, st)
    for (const [k, p] of Object.entries(st.team)) {
      setHero(k, p.hp)
      transformHero(ui.heroes[k],p.form)
      const list = Object.keys(ails).filter((x) => p[x] > 0).map((x) => ails[x])
      if (p.form) list.unshift([p.form.turns?'변신 '+p.form.turns+'턴':'변신 방어','#7342a4'])
      if (p.up) list.push(['힘 +' + p.up, '#e2572f'])
      if (p.hp <= 0) list.push([(p.rest || 0) + 1 + '턴 뒤 일어나요', '#7a6a72'])
      chips(ui.heroes[k].tags, list)
      ui.heroes[k].row.classList.toggle('done', !!st.picks[k] && p.hp > 0)
      // 여럿이 싸울 때는 버티는 자세가 보스 차례까지 이어진다.
      if (!several(st)) continue
      ui.heroes[k].guard = p.guard > 0
      ui.heroes[k].h.classList.toggle('guarding', p.guard > 0)
    }
    if (turnOf(st)) turnTo(st.turn, !playing)
    countdown(st)
    const list = []
    const calm = rule.alone(st) && st.boss < worldStart ? 99 : rule.fury(st.boss) - st.round
    if (calm <= 0) list.push(['폭주', '#c4203c'])
    else if (calm <= 3) list.push(['폭주까지 ' + calm + '턴', '#a8432e'])
    if (rule.ratio(st) < 0.34 && st.hp > 0) list.push(['분노', '#d23f3f'])
    if (st.ban) list.push(['물약 봉인', '#7b4aa0'])
    if (st.burn) list.push(['화상', '#ff7a3d'])
    if (st.slow) list.push(['느려짐', '#5a8ac0'])
    if (st.soft) list.push(['갑옷 깨짐', '#a3672e'])
    if (st.mark) list.push(['급소 노출', '#d23f58'])
    if (st.shield) list.push(['팀 장막 '+(35+(st.shieldStars || 0)*1.5)+'%', '#2f9a77'])
    chips(ui.foeState, list)
    ui.skip.hidden = true
  }
  // 보스가 이번 턴에 할 일
  function forecast(st) {
    const list = st.plan.map((step) => {
      const a = rule.plot(st, step)
      const to = step.to === 'all' ? '모두에게' : who(step.to, st) + '에게'
      return { a, text: to + ' ' + a.name, big: a.pow >= 76 || step.i === 'doom' }
    })
    const rest = Math.max(0, st.doom - ((st.from ?? st.hp) - st.hp))
    if (st.doom && !rest) list[0].text = '종말의 별 · 깨뜨릴 힘을 다 모았어요!'
    else if (st.doom) list[0].text = '종말의 별 · 이번 턴에 ' + comma(rest) + ' 피해를 모아 깨세요!'
    return list
  }
  let ticking = ''
  function command(st) {
    const k = seat(),
      p = st.team[k],
      mine = p && (!link || p.uid === link.uid)
    const left = Math.ceil((rule.wait - (clock() - st.since)) / 1000)
    const turn = turnOf(st)
    const wait = !mine || p.hp <= 0 || !!st.picks[k] || (turn && (turn !== k || sent === turnKey(st)))
    const key = JSON.stringify([turnKey(st), sent, turn, st.round, st.picks, menu, sending, warning, p?.hp > 0, vials(), wait && link && !turn ? Math.max(0, left) : 0, link?.live])
    if (key === ticking && ui.command.childElementCount) return
    ticking = key
    const refocus = keepFocus(ui.command)
    ui.command.replaceChildren()
    ui.words.replaceChildren()
    const plan = el(ui.words, 'p', 'la-plan')
    el(plan, 'small', '', turn ? '보스 차례가 오면' : '보스의 다음 행동')
    for (const { a, text, big } of forecast(st)) {
      const row = el(plan, 'span', big ? 'big' : '')
      row.append(badge(a.type))
      row.append(text)
    }
    if (!st.plan.length) el(plan, 'span', '', '숨을 고르고 있어요')
    if (warning) el(ui.words, 'p', 'la-warn', warning)
    if (wait && turn) {
      const box = el(ui.command, 'div', 'la-queue')
      const face = el(box, 'span', 'la-face')
      face.append(portrait(st.team[turn]))
      const t = el(box, 'span')
      el(t, 'b', '', turn === k ? '골랐어요!' : who(turn, st) + ' 차례예요')
      const ahead = Object.keys(st.team).filter((x) => st.team[x].hp > 0 && +x >= +turn && +x < +k).length
      el(t, 'small', '', !mine ? '친구들의 전투를 구경하고 있어요' : turn === k ? '곧 움직여요' : p.hp <= 0 ? '숨을 고르며 친구를 응원해요' : +turn > +k ? '모두 마치면 보스가 움직여요' : ahead > 1 ? ahead + '명 뒤에 내 차례가 와요' : '바로 다음이 내 차례예요')
      return
    }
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
      const grid = el(ui.command, 'div', 'la-moves')
      if(p.form) {
        const f=p.form
        const state=el(grid,'div','la-awake-status')
        const crest=el(state,'img')
        crest.src=StarArt.src(f.stars)
        crest.alt=''
        el(state,'span','',Raid.modes[f.ultimate].set+' '+f.stars+'성 · 변신 '+f.turns+'턴')
        el(state,'strong','','위력 ×'+rule.formPower(f).toFixed(2))
        const ward=rule.formDefense(f)
        el(state,'small','','방어력 +'+ward.defense+'%  ·  보스 공격 피해 −'+ward.resist+'%')
        el(state,'small','','버티기 성공 시 '+rule.counterName(f)+' 자동 발동')
      }
      const choices = rule.moves(p).map((mv,m)=>({mv,m}))
      choices.sort((a,b)=>Number(!!b.mv.stars)-Number(!!a.mv.stars))
      choices.forEach(({mv,m}) => {
        if (mv.stars) {
          const b=button(grid,'la-ultimate',null,()=>choose(m),!sending)
          b.style.setProperty('--gem',StarArt.palette(mv.stars)[0])
          const crest=el(b,'img')
          crest.alt=''
          crest.src=StarArt.src(mv.stars)
          const info=el(b,'span')
          const set=Raid.modes[mv.group].set
          el(info,'small','',set+' · '+mv.stars+'성 궁극기'+(mv.count===3?' ✦':''))
          el(info,'b','',mv.name)
          const power=el(b,'span','la-ult-power')
          power.append(badge(mv.type))
          el(power,'small','',({drain:'흡혈',first:'선제',soften:'약화',slow:'둔화',burn:'화상'})[mv.fx]+' '+mv.pow)
          b.title='다음 내 차례부터 3턴 변신 · '+mv.tip+' · 위력 '+mv.pow+' · 피해 상한 '+Math.round(mv.ceiling*100)+'%'
          b.ariaLabel=set+' '+mv.stars+'성 궁극기 '+mv.name+' '+b.title
          return
        }
        const b = button(grid, '', null, () => choose(m), !sending)
        b.style.setProperty('--type', elements[mv.type][1])
        b.append(badge(mv.type))
        const t = el(b, 'span')
        el(t, 'b', '', mv.name)
        const fit = mv.pow ? rule.match(mv.type, bosses[st.boss].type) : 1
el(t, 'small', fit > 1 ? 'good' : fit < 1 ? 'bad' : '', mv.pow ? (fit > 1 ? '약점! ' : fit < 1 ? '덜 통해요 · ' : '') + (mv.kind === 'phys' ? '힘 ' : '마력 ') + mv.pow + (mv.acc < 100 ? ' · 명중 ' + mv.acc : '') : mv.tip)
        if (mv.tip) b.title = mv.tip
        if (p.form) {
          b.classList.add('la-form-move')
          if (mv.fx==='heal') t.lastElementChild.textContent='팀 회복 '+(22+p.form.stars*1.5)+'%'
          if (mv.fx==='shield') t.lastElementChild.textContent='피해 감소 '+(35+p.form.stars*1.5)+'%'
        }
      })
      back()
    } else if (menu === 'bag') {
      const uses = Math.max(0, rule.flasks(st) - (p.used || 0))
      el(ui.command, 'p', 'la-ask', p.sleep ? '잠든 동안에는 물약을 쓸 수 없어요' : st.ban ? '이번 턴에는 덩굴이 물약을 묶었어요' : uses ? '이번 전투에서 ' + uses + '병 더 쓸 수 있어요' : '이번 전투에서 쓸 물약을 다 썼어요')
      const shelf = el(ui.command, 'div', 'la-pouch')
      for (const [m, v] of Object.entries(pouch)) {
        const targetable = m === 'potion' && several(st)
        const b = button(shelf, 'la-item', null, () => {
          if (!targetable) return choose(m)
          menu = 'restore'
          update()
        }, uses > 0 && v.have() > 0 && !st.ban && !sending && !p.sleep)
        b.append(v.art())
        const t = el(b, 'span')
        el(t, 'b', '', v.name + ' × ' + v.have())
        el(t, 'small', '', v.tip)
      }
      back()
    } else if (menu === 'restore') {
      el(ui.command,'p','la-ask','산딸기 물약 · 회복할 동료를 선택하세요')
      const grid = el(ui.command,'div','la-aim heal-grid')
      for (const [x,q] of Object.entries(st.team)) {
        const gain = Math.min(q.max-q.hp,Math.round(q.max/2))
        const b = button(grid,'',null,()=>choose('potion',x), !sending && q.hp>0 && gain>0 && pouch.potion.have()>0)
        const title = el(b,'b','',x===k?'나':who(x,st))
        el(title,'span','',!q.hp?'기절':gain?'+'+comma(gain):'가득 참')
        el(b,'small','',comma(q.hp)+' / '+comma(q.max))
        el(b,'i').style.width = 100*q.hp/q.max+'%'
      }
      button(ui.command,'la-back','‹ 가방',()=>{menu='bag'; update()})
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
      const riposte=rule.honorCounter(p.honor)
      const guard=p.form||riposte ? '방어 · 반격' : '버티기'
      make('m-guard',guard,p.held?'연속 방어 50%':p.perk==='wall'?'완전 방어':'받는 피해 75% 감소',()=>choose('guard'))
      if(p.form){
        const b=grid.querySelector('.m-guard')
        b.classList.add('form-guard')
        b.style.setProperty('--sigil',StarArt.palette(p.form.stars)[0])
        const def=rule.formDefense(p.form)
        b.title=Raid.modes[p.form.ultimate].set+' · 방어 성공 시 자동 반격 · 방어력 +'+def.defense+'% · 보스 공격 피해 −'+def.resist+'%'
      }
      if(riposte){
        const b=grid.querySelector('.m-guard')
        b.classList.add('form-guard')
        b.style.setProperty('--sigil',HonorCounter.tone(p.honor))
        el(b,'small','hr-retaliate',riposte.name+' · '+riposte.percent+'%')
        b.title+=(p.form?' / ':'')+'방어 성공 시 라운드당 1회 · '+riposte.name+' · 기본 공격력의 '+riposte.percent+'% (피해 상한 적용)'
      }
      make('m-bag', '가방', '물약 ' + vials() + '병', go('bag'))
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
  // 팔다리 번호를 주면 그 자리, 없으면 몸 한가운데
  const foeAt = (limb) => {
    const all = BossArt.spots[ui.boss],
      [x, y] = all[limb] || all.at(-1)
    return spot(ui.foe, x / 100, y / 100)
  }
  const heroAt = (k) => spot(ui.heroes[k].h, 0.5, 0.48)
  const unit = () => Math.min(1.5, Math.max(0.72, ui.field.clientHeight / 430))
  function add(k,x,y,more) {
    // 공격 본체와 피해 숫자는 남기고, 화면이 붐빌 때 장식 입자만 제한한다.
    if (rush || !panel.open) return
    if(bits.length >= (ui.crowded?200:360) && !['honor','world','weapon','ward','ultimate','expedition','text','ring'].includes(k))return
    if (!frame) {
      before = performance.now()
      frame = requestAnimationFrame(draw)
    }
    return bits.push({ k, x, y, vx: 0, vy: 0, g: 0, t: 0, life: 500, size: 6, col: '#fff', a: 0, spin: 0, ...more })
  }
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
    const c = ui.ctx
    frame = 0
    if (!c || !panel.open || !bits.length) return
    const w = ui.canvas.clientWidth,
      h = ui.canvas.clientHeight,
      dpr = Math.min(ui.crowded?1.25:1.6, devicePixelRatio || 1,
        Math.sqrt((ui.crowded?520000:850000)/Math.max(1,w*h)))
    if (ui.canvas.width !== Math.round(w * dpr) || ui.canvas.height !== Math.round(h * dpr)) {
      ui.canvas.width = Math.round(w * dpr)
      ui.canvas.height = Math.round(h * dpr)
    }
    const dt = Math.min(48, at - before) * pace
    before = at
    c.setTransform(dpr, 0, 0, dpr, 0, 0)
    c.clearRect(0, 0, w, h)
    let live = 0
    for (const b of bits) {
      if (b.k === 'honor' || b.k === 'world' || b.k === 'expedition' || b.k === 'weapon' || b.k === 'ward' || b.k === 'ultimate') {
        b.t = Math.max(0,at-b.clock)*pace - (b.lag || 0)
      } else b.t += dt
      if (!rush && b.t < b.life) bits[live++] = b
    }
    bits.length = live
    if (live) frame = requestAnimationFrame(draw)
    for (const b of bits) {
      if (b.t < 0) continue
      if(b.k==='honor'){
        if(b.riposte)HonorCounter.draw(c,b)
        else if(b.defense)HonorWard.draw(c,b)
        else HonorStrike.draw(c,b)
        continue
      }
      if (b.k === 'ultimate') {
        UltimateFX.draw(c,b)
        continue
      }
      if (b.k === 'ward') {
        WardFX.draw(c,b)
        continue
      }
      if (b.k === 'weapon') {
        WeaponFX.draw(c,b)
        continue
      }
      if (b.k === 'world') {
        try { WorldFX.draw(c,b) } catch(err) {
          b.life=0
          console.warn('월드 보스 효과',err)
          for(const target of b.targets) ring(target.x,target.y,74,BossArt.aura[ui.boss])
        }
        continue
      }
      if (b.k === 'expedition') {
        ExpeditionFX.draw(c,b)
        continue
      }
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
  const foeHurt = (power) => {
    const heavy = 5 + 8 * power
    move(ui.beast, [{ transform: 'none', filter: 'brightness(1)' }, { transform: `translateX(${heavy}px) rotate(${2 + power}deg)`, filter: 'brightness(2.3) saturate(.5)', offset: 0.2 }, { transform: `translateX(${-heavy / 2}px)`, filter: 'brightness(1)', offset: 0.55 }, { transform: 'none' }], 330)
  }
  function foeBar(left, st) {
    const from = ui.late.style.width
    setFoe(left, st)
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
  // 전투 규칙에서 상한과 남은 체력을 적용한 수치만 한 번 기록한다.
  function recordHit(e,st,at,hits=1){
    if(e.dmg==null || !ui.report || ui.id!==st.id || ui.seenHits?.has(e))return
    ui.seenHits?.add(e)
    if(playing && !rush && e.who!=='b')ui.meter.hit(e)
    const self=e.who===seat()
    const amount=comma(e.dmg)
    const actor=e.who==='b'?'화상':self?'나':st.team[e.who]?who(e.who,st):'동료'
    const kind=e.crit?'치명타':e.t==='counter'?'반격':e.eff>1?'약점':'피해'
    if(self || !st.team[seat()]){
      ui.lastHit.textContent=(self?'내 ':actor+' ')+kind+' '+amount
      ui.lastHit.classList.toggle('critical',!!e.crit)
    }
    if(self){
      ui.mine+=e.dmg
      ui.total.textContent='누적 '+comma(ui.mine)
    }
    ui.history.querySelector('.la-nohit')?.remove()
    const row=el(ui.history,'div',e.crit?'critical':'')
    el(row,'span','',actor+(e.name?' · '+e.name:''))
    el(row,'strong','',kind+' '+amount)
    ui.history.prepend(row)
    if(ui.history.childElementCount>12)ui.history.lastChild.remove()
    if(!at || rush || !panel.open)return
    const pop=el(ui.field,'div','la-impact'+(e.crit?' critical':''))
    pop.ariaHidden='true'
    pop.style.left='clamp(29%, '+at.x+'px, 75%)'
    pop.style.top='clamp(34%, '+at.y+'px, 72%)'
    el(pop,'span','',(link?actor+' · ':'')+kind+(hits>1?'  ×'+hits+' 합계':''))
    el(pop,'strong','',amount)
    const pulse=move(pop,[
      {transform:'translate(-50%,-55%) scale(.56)',opacity:0},
      {transform:'translate(-50%,-88%) scale(1.14)',opacity:1,offset:.12},
      {transform:'translate(-50%,-100%) scale(1)',opacity:1,offset:.28},
      {transform:'translate(-50%,-114%) scale(1)',opacity:1,offset:.78},
      {transform:'translate(-50%,-148%) scale(.94)',opacity:0}
    ],e.crit?1550:1250)
    if(pulse)pulse.onfinish=()=>pop.remove()
    else pop.remove()
    if(!e.crit)return
    const burst=el(ui.cam,'div','la-crack')
    burst.style.left=at.x+'px'
    burst.style.top=at.y+'px'
    for(const angle of [-32,56,12,104]){
      const ray=el(burst,'i')
      ray.style.rotate=angle+'deg'
    }
    const strike=move(burst,[{scale:'.22',opacity:0},{scale:'1',opacity:1,offset:.24},{scale:'1.23',opacity:0}],460)
    if(strike)strike.onfinish=()=>burst.remove()
    else burst.remove()
    move(ui.foe,[{translate:'0 0',rotate:'0deg'},{translate:'19px -9px',rotate:'7deg',offset:.23},{translate:'-5px 2px',rotate:'-2deg',offset:.7},{translate:'0 0',rotate:'0deg'}],440)
    ring(at.x,at.y,105,'#ffe78e',.8,440)
  }
  // 한 번의 공격을 여러 타로 나눠 때려도 합은 규칙이 정한 값과 같다.
  async function connect2(e, st, hits, at) {
    const power = Math.min(2, 0.55 + (e.dmg / st.cap) * 1.1) * (e.eff > 1 ? 1.15 : 1)
    const start = ui.shown
    let sum = 0
    for (let i = 0; i < hits; i++) {
      const last = i === hits - 1,
        n = last ? e.dmg - sum : Math.floor(e.dmg / (hits + 1)),
        hard = last ? power : power * 0.5
      sum += n
      foeHurt(hard)
      sparks(at.x, at.y, 10 + 12 * hard, tint[e.type][0], 0.8 + hard * 0.4)
      add('star', at.x, at.y, { size: (22 + 14 * hard) * unit(), life: 170, a: rand(0, 3) })
      quake(3 + 6 * hard)
      thud(hard)
      if(last){
        if(!rush&&!e.honor)HonorStrike.finish(st.team[e.who],e,at,unit(),add)
        recordHit(e,st,at,hits)
      }
      if (n && hits>1) label({x:at.x-26*unit(),y:at.y+54*unit()}, '-' + comma(n), e.crit ? '#ff8f5a' : e.eff > 1 ? '#ffe04f' : '#fff', 24 + 11 * hard)
      foeBar(last ? e.left : Math.max(0, start - sum), st)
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
      const s = battleSprite(p)
      s.dataset.dir = 'right'
      return s
    }
    // 두 번째와 네 번째 기술은 이름이 크게 지나간다.
    if (e.stars) await SetCinema.show({
      field:ui.field,e,p,name,move,rest,swish,skip:()=>rush || !panel.open || !u.h.isConnected,
    })
    else if (e.m === 1 || e.m === 3) await banner(e.name, name + '의 기술', face(), 'mine', e.type)
    speak(name + '의 ' + e.name + '!')
    if(e.crit && !rush){
      const from=heroAt(k)
      ring(from.x,from.y,52,'#ffda65',.85,290)
      move(u.body,[{scale:'1',rotate:'0deg'},{scale:'.86 1.08',rotate:'-13deg',offset:.55},{scale:'1.13 .96',rotate:'6deg',offset:.82},{scale:'1',rotate:'0deg'}],300)
      await rest(165)
      if(!panel.open || !u.h.isConnected)return
    }
    const custom = (e.form || WeaponFX.has(p.gear)) && !rush
    const support = e.dmg == null && !e.miss
    if (!custom && support) {
      if(!rush)HonorStrike.launch(p,e,u,heroAt(k),foeAt(),c,170,260,move,add)
      return buff(e, st)
    }
    const at = foeAt(),
      kind = p.kind,
      big = e.m === 1 ? 1.45 : 1
    const miss = async () => {
      move(ui.beast, [{ translate: '0' }, { translate: '26px -6px' }, { translate: '0' }], 360)
      label(at, '빗나감', '#dfe7f0', 26)
      await rest(200)
    }
    const land = async (hits) => {
      if (e.miss) return miss()
      await connect2(e, st, hits, at)
    }
    if (e.stars) {
      if (!rush && panel.open) {
        transformHero(u,e)
        await UltimateFX.play({
          e,p,u,unit:c,from:heroAt(k),to:at,move,rest,land,add,swish,thud,
          skip:()=>rush || !panel.open || !u.h.isConnected,
        })
      } else await land(1)
    } else if (e.form && !rush) {
      await UltimateFX.awaken({
        e,p,u,unit:c,from:heroAt(k),to:at,move,rest,land,add,swish,thud,
        buff:()=>buff(e,st),skip:()=>rush || !panel.open || !u.h.isConnected,
      })
      if(support || rush || !panel.open)return
    } else if (custom) {
      await WeaponFX.play({
        p, e, u, unit: c, heroAt, foeAt, move, rest, lunge, retreat, add, land,
        buff: () => buff(e, st), swish, noise, thud, accent: tint[e.type][0],
        skip: () => rush || !panel.open || !u.h.isConnected,
      })
      if (support || rush || !panel.open) return
    } else if (melee[kind] && e.m !== 2) {
      const near = { x: at.x - 58 * c, y: at.y + 34 * c }
      if(!rush)HonorStrike.launch(p,e,u,heroAt(k),at,c,130,230,move,add)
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
      if(!rush)HonorStrike.launch(p,e,u,{...from},at,c,270,230,move,add)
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
    if (e.heal) await healed(e)
    const line = e.miss ? '빗나갔어요…' : e.crit ? (e.eff>1?'약점 치명타! ':'치명타! ')+comma(e.dmg)+' 피해' : e.eff > 1 ? '약점을 찔렀어요!' : e.eff < 1 ? '별로 통하지 않았어요…' : e.fx ? { soften: '보스의 갑옷이 깨졌어요!', slow: '보스가 어지러워해요!', burn: '보스가 불에 데었어요!', drain: '생기를 되찾았어요!' }[e.fx] : ''
    if (line) {
      speak(line, e.eff > 1 ? 'good' : '')
      await rest(430)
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
      const at = foeAt()
      ring(at.x, at.y, 120, '#ff5a6e')
      ring(at.x, at.y, 60, '#ff5a6e', 1, 640)
      label(at, '급소 발견!', '#ff9aa8', 28)
    } else
      for (const k of all) {
        const at = heroAt(k)
        ring(at.x, at.y + 28 * unit(), 76, tint[e.type][0], 0.35, 620)
        if (e.fx === 'shield') {
          if(!rush)HonorWard.play(st.team[k].honor,ui.heroes[k],at,'team',unit(),move,add)
          if (!WardFX.play(ui.heroes[k],at,'team',unit(),move,add,u.activeForm || ui.heroes[k].activeForm))
            add('dome', at.x, at.y, { size: 62 * unit(), life: 900 })
        }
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
      if(e.evaded?.includes(k)){
        move(u.body,[{transform:'none'},{transform:'translate(-25px,-11px) rotate(-12deg)'},{transform:'none'}],310)
        label(at,'회피!','#caffec',25)
        continue
      }
      if(!rush)HonorWard.play(st.team[k].honor,u,at,held?'block':'hit',c,move,add)
      const ward = WardFX.play(u,at,held?'block':'hit',c,move,add)
      if (held) {
        if (!ward) add('dome', at.x, at.y, { size: 58 * c, life: 460 })
        sparks(at.x + 24 * c, at.y - 8 * c, 18, '#bdf6ff', 1.1)
        clang()
        if (!ward) move(u.shield, [{ transform: 'scale(1)' }, { transform: 'scale(1.35) rotate(-9deg)' }, { transform: 'scale(1)' }], 260)
        if (!ward) move(u.body, [{ transform: 'none' }, { transform: 'translateX(-9px)' }, { transform: 'translateX(-4px)' }, { transform: 'none' }], 300)
        label(at, n ? '막음 -' + n : '완전 방어!', '#bdf6ff', 24)
      } else {
        if (!ward) move(u.body, [{ transform: 'none', filter: 'brightness(1)' }, { transform: 'translate(-20px,-8px) rotate(-20deg)', filter: 'brightness(2.6)', offset: 0.25 }, { transform: 'translate(-12px,0) rotate(-6deg)', filter: 'brightness(1)', offset: 0.6 }, { transform: 'none' }], 460)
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
      const at = foeAt()
      ring(at.x, at.y - 60 * unit(), 160, '#fff')
      burst('light', at.x, at.y - 60 * unit(), 50, 2)
      speak('힘을 모아 종말의 별을 깨뜨렸어요!', 'good')
      return rest(900)
    }
    const act = [...b.acts, b.sign].find((a) => a?.name === e.name) || b.rage
    if ((st.boss < first || (st.boss >= worldStart && window.WorldFX)) && targets.length && !rush) {
      const world = st.boss >= worldStart
      const id = world ? st.boss-worldStart : st.boss
      const skill = world && e.name === '별의 쇄도' ? 2 : [...b.acts,b.sign,b.rage].indexOf(act)
      const hit = (world ? WorldFX : ExpeditionFX).start({
        id, skill, name: e.name, big, from: foeAt(act.limb),
        targets: targets.map(heroAt), body: ui.beast, move, unit: unit(), add,
      })
      const tones = world ? [580,950,2350,210,1830,120] : [320,1250,640,960,250,1700]
      noise(hit*.68, tones[id], .11, 'bandpass')
      await rest(hit)
      if (big) {
        thud(1.4)
        quake(12)
      }
    } else {
      const node = act.limb != null ? ui.beast.querySelector(`[data-part="${act.limb}"]`) : null
      // 웅크렸다가 덮친다. 물리 공격은 직접 달려들고, 마법은 기운을 모은다.
      const goal = targets.length === 1 ? heroAt(targets[0]) : spot(ui.team, 0.6, 0.45)
      const at = foeAt(act.limb)
      move(ui.foe, [{ transform: 'none' }, { transform: 'scale(1.07,.93) translateX(10px)' }, { transform: 'none' }], 380)
      if (act.kind === 'phys') {
        if (!node && act.limb != null) ring(at.x, at.y, 54, BossArt.aura[st.boss])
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
    }
    await wounded(e, st)
    if (e.suck) {
      const to = foeAt()
      for (const k of targets) for (let i = 0; i < 9; i++) add('orb', 0, 0, { from: heroAt(k), to, arc: rand(-60, 60), life: rand(320, 620), size: rand(4, 8) * unit(), col: '#ff4a6a' })
      await rest(480)
      foeBar(e.left, st)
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
  // 체력이 3분의 1 아래로 내려가면 울부짖으며 분노한다.
  async function wrath(st) {
    if (rush) return
    const at = foeAt(),
      c = unit()
    speak(subject(bosses[st.boss].short) + ' 분노했어요! 큰 기술을 조심하세요!', 'bad')
    flash(BossArt.aura[st.boss], 0.5)
    noise(520, 300, 0.24)
    move(ui.beast, [{ transform: 'none' }, { transform: 'scale(1.16,1.1)', offset: 0.3 }, { transform: 'scale(1.12) rotate(-3deg)', offset: 0.5 }, { transform: 'scale(1.12) rotate(3deg)', offset: 0.7 }, { transform: 'none' }], 800)
    for (let i = 0; i < 3; i++) {
      ring(at.x, at.y, (150 + i * 70) * c, i % 2 ? '#fff' : BossArt.aura[st.boss])
      quake(8 + i * 3)
      await rest(150)
    }
    burst(bosses[st.boss].type, at.x, at.y, 34, 1.8)
    await rest(520)
  }
  async function scene(e, st) {
    const b = bosses[st.boss]
    if (e.who === 'b') {
      if (e.t === 'burn') {
        const at = foeAt()
        burst('fire', at.x, at.y, 18)
        recordHit(e,st,at)
        foeHurt(0.4)
        foeBar(e.left, st)
        speak(subject(b.short) + ' 화상으로 아파해요!', 'good')
        return rest(560)
      }
      if (e.t === 'fury') {
        const at = foeAt()
        await banner('폭주', '너무 오래 끌었어요', BossArt.sprite(st.boss), 'foe', b.type)
        flash('#ff3a3a', 0.6)
        ring(at.x, at.y, 320, '#ff5a4a')
        burst(b.type, at.x, at.y, 50, 2.2)
        quake(18)
        thud(2)
        for (const u of Object.values(ui.heroes)) u.guard = false
        return wounded(e, st, '폭주한 힘은 막을 수 없어요!')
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
    if(e.t==='counter'&&e.honor){
      const skip=()=>rush||!panel.open||!u.h.isConnected
      try{
        await HonorCinema.show({field:ui.field,e,p:st.team[e.who],name,move,rest,clang,skip})
      }catch(err){console.warn('칭호 반격 컷신 생략',err)}
      if(skip())return
      const to=foeAt(),art=HonorArt.read(e.honor)
      speak(name+' · '+art.rank+' 반격! '+e.name,'good')
      label(at,e.name,HonorCounter.tone(e.honor),23)
      const delay=HonorCounter.launch(e.honor,u,at,to,unit(),move,add)
      swish()
      await rest(delay)
      if(rush||!panel.open||!u.h.isConnected)return
      await connect2(e,st,Math.min(e.dmg,1+Math.floor(art.power/3)),to)
      return rest(150)
    }
    if(e.t==='counter'){
      const [ultimate,stars,complete]=e.form
      transformHero(u,{ultimate,stars,complete:!!complete})
      const skip=()=>rush||!panel.open||!u.h.isConnected
      await SetCinema.counter({field:ui.field,e,p:st.team[e.who],name,move,rest,clang,skip})
      if(skip())return
      const to=foeAt()
      speak(name+' · '+stars+'성 반격! '+e.name,'good')
      label(at,e.name,StarArt.palette(stars)[1],22)
      return UltimateFX.counter({e,p:st.team[e.who],u,unit:unit(),from:at,to,move,rest,add,swish,
        land:hits=>connect2(e,st,hits,to),skip:()=>rush||!panel.open||!u.h.isConnected})
    }
    if (e.t === 'move') return heroMove(e, st)
    if (e.t === 'guard') {
      u.guard = true
      u.h.classList.add('guarding')
      if(!rush)HonorWard.play(st.team[e.who].honor,u,at,'guard',unit(),move,add)
      if (!WardFX.play(u,at,'guard',unit(),move,add))
        add('dome', at.x, at.y, { size: 56 * unit(), life: 620 })
      clang()
      speak(subject(name) + (e.away ? ' 자리를 비워 버티고 있어요' : ' 방패를 들고 버텨요!'))
      return rest(420)
    }
    if (e.t === 'potion') {
      const vial = pouch[e.brew || 'potion'],
        flask = vial.art()
      flask.classList.add('la-flask')
      u.body.append(flask)
      move(u.body, [{ transform: 'none' }, { transform: 'rotate(-14deg)' }, { transform: 'none' }], 620)
      const recipient = e.heal[0][0]
      if (recipient !== e.who) {
        const goal = heroAt(recipient)
        speak(subject(name)+' '+who(recipient,st)+'에게 물약을 건넸어요!', 'good')
        for (let i=0;i<8;i++) add('star',0,0,{from:at,to:goal,arc:(26+i*4)*unit(),life:350+i*12,size:7*unit(),col:i%2?'#a9ffcb':'#fff5ba'})
      } else speak(subject(name) + ' ' + vial.name + (has(vial.name) ? '을' : '를') + ' 마셨어요!')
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
    const at = foeAt()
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
  const acts = ['move', 'guard', 'potion', 'cheer', 'sleep', 'para', 'conf', 'banned', 'slow', 'saved']
  async function perform(st, intro, log) {
    playing = true
    rush = still()
    ui.boss = st.boss
    menu = ''
    ticking = ''
    // 사람이 많을수록 한 장면을 조금 빠르게 넘긴다.
    pace = Math.min(1.8, 1 + Math.max(0, log.length - 4) * 0.09)
    const mine = ui
    ui.seenHits=new WeakSet()
    ui.meter.reset(st,log)
    ui.mine=Math.max(0,(st.team[seat()]?.dealt||0)-log.reduce((n,e)=>n+(e.who===seat()?(e.dmg||0):0),0))
    ui.total.textContent='누적 '+comma(ui.mine)
    try {
      if (intro || ui.shown == null) {
        sync(intro ? st : { ...st, hp: ui.shown ?? st.hp })
        // 등장 장면을 보는 사이 친구가 먼저 때렸다면 처음 체력부터 보여 준다.
        if (intro && log.length) {
          setFoe(st.max, st)
          for (const k in st.team) setHero(k, st.team[k].max)
        }
      }
      ui.command.replaceChildren()
      ui.deck.classList.toggle('acting', !rush)
      ui.skip.hidden = rush
      if (intro && !rush) {
        try { await entrance(st) } catch(err) { console.warn("보스 등장 연출",err) }
      }
      if (!rush)
        for (const e of log) {
          if (rush || !panel.open) break
          try {
            // 누가 움직일 차례인지 먼저 보여 준다. 방금 고른 사람은 이미 알고 있다.
            if (ui.turns && acts.includes(e.t)) {
              if (ui.now !== e.who) {
                turnTo(e.who)
                announce(e.who, { ...st, stage: 'over' })
                await rest(e.who === 'b' ? 760 : 460)
              }
              if (e.who !== 'b') {
                ui.heroes[e.who].guard = false
                ui.heroes[e.who].h.classList.remove('guarding')
              }
            }
            const calm = ui.shown / st.max >= 0.34
            const player=e.who!=='b' && acts.includes(e.t) && ui.heroes[e.who]
            if(player) {
              const [ultimate,stars,complete]=e.form || []
              transformHero(player,stars ? {ultimate,stars,complete:!!complete} : null)
            }
            // 공격 직후 쓰러지거나 변신이 끝났을 때도 피격 순간의 세트로 재생한다.
            if(e.who==='b' && e.t==='move'){
              for(const [k,,,snapshot] of e.hurt || []){
                if(!snapshot)continue
                const [ultimate,stars,complete,guard]=snapshot
                const target=ui.heroes[k]
                transformHero(target,{ultimate,stars,complete:!!complete})
                target.guard=!!guard
                target.h.classList.toggle('guarding',!!guard)
              }
            }
            await scene(e, st)
            for(const [k,,hp] of e.hurt || [])if(hp<=0)transformHero(ui.heroes[k],null)
            if (calm && ui.shown > 0 && ui.shown / st.max < 0.34) await wrath(st)
          } catch(err) {
            if(ui!==mine || !panel.open)break
            console.warn('전투 장면 대체 재생',st.boss,e.t,err)
            if(!rush){
              const enemy=e.who==='b'
              const node=enemy ? ui.beast : ui.heroes[e.who]?.h
              node?.animate?.([{transform:'none'},{transform:'translateX('+(enemy?-28:28)+'px) scale(1.1)'},{transform:'none'}],460)
              ui.words.textContent=e.name || (enemy?'보스 공격':'전투 중')
              await rest(480)
            }
          }
          if(ui===mine)recordHit(e,st)
          await rest(110)
        }
      if (!rush && st.stage === 'over' && panel.open) {
        if (st.end === 'win') {
          const at = foeAt()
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
          speak(st.solo ? '기운이 다 빠졌어요…' : '원정대가 모두 쓰러졌어요…', 'bad')
          await rest(1200)
        }
      }
    } catch (err) {
      // 장면 도중 창을 닫았다 열면 앞 장면은 조용히 끝낸다.
      if (ui === mine) throw err
    } finally {
      playing = false
      if (ui === mine) {
        for(const e of log)recordHit(e,st)
        ui.meter.reset(st)
        ui.mine=st.team[seat()]?.dealt||0
        ui.total.textContent='누적 '+comma(ui.mine)
        for (const u of Object.values(ui.heroes)) {
          u.guard = false
          u.h.classList.remove('guarding')
          u.actor.dataset.pose = ''
          u.crestMotion?.cancel()
          u.run?.cancel()
        }
        ui.skip.hidden = true
        ui.deck.classList.remove('acting')
      }
      const fell = still() && !intro && log.length ? recap(st, log) : ''
      update()
      if (fell && drawn.startsWith('fight:')) el(ui.words, 'small', 'la-recap', fell)
    }
  }
  // 움직임을 줄인 화면에서는 지난 턴을 글로 요약한다.
  function recap(st, log) {
    const hit = log.filter((e) => e.dmg).reduce((n, e) => n + e.dmg, 0),
      hurt = log.filter((e) => e.who === 'b').flatMap((e) => e.hurt || []).reduce((n, [, v]) => n + v, 0)
    return (several(st) ? '방금' : '지난 턴') + ' · 준 피해 ' + comma(hit) + ' · 받은 피해 ' + comma(hurt)
  }

  panel.addEventListener('close', () => {
    if (playing) rush = true
    if (panel.open) return
    drawn = ''
    bits = []
    cancelAnimationFrame(frame)
    frame=0
    panel.replaceChildren()
    if (!alone) return
    if (D.run?.solo && D.run.stage === 'over') D.run = null
    alone = false
    attach(joined)
  })
  // 전투 중의 채팅은 말한 영웅의 머리 위에 띄운다.
  addEventListener('chat-say', (e) => {
    const k = Object.keys(link?.people || {}).find((k) => link.people[k].uid === e.detail.uid)
    const u = panel.open && shared?.stage === 'fight' && ui?.heroes?.[k]
    if (!u || !u.h.isConnected) return
    window.Chat.bubble(u.h, e.detail)
    e.preventDefault()
  })
  const launch = document.createElement('button')
  launch.id = 'to-lair'
  launch.onclick = () => show()
  main.append(launch)
  const gate = button($('.quests'), 'world-gate', '월드 보스', openWorld)
  gate.id = 'to-world-boss'
  gate.setAttribute('aria-controls','lair')
  gate.setAttribute('aria-haspopup','dialog')
  gate.prepend(BossArt.sprite(worldStart+5))
  let next = 0
  function tick() {
    // 기다리는 시간과 친구의 선택을 1초마다 새로 보여 준다.
    if (now() < next) return
    next = now() + 900
    call(state())
    if (!panel.open || playing) return
    if (link && ['gather', 'fight'].includes(shared?.stage)) update()
  }
  return { bosses, show, openWorld, connect, duel, cave, resume, drop, mine, tick, wins: () => D.wins.reduce((a, b) => a + b, 0), kinds: () => D.wins.filter(Boolean).length, unlocked, state, ready: loading, busy: () => playing, skip: () => (rush = true) }
})()
