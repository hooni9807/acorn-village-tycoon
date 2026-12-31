// 전투와 거래는 한 번의 동작으로 계산한다. 화면 효과 중에 닫아도 같은 턴을 다시 정산하지 않는다.
const Raid = (() => {
  const bosses = [
    ['뿌리왕 그루', '이끼 사원', 72, 132, 14, '덩굴 강타', '강타를 막지 않으면 기력 1을 잃어요.'],
    [
      '빙하의 집게발',
      '푸른 빙굴',
      150,
      246,
      23,
      '서리 갑각',
      '갑각은 일반 공격 피해를 절반으로 줄여요.',
    ],
    [
      '여왕벌 밀리아',
      '황금 수림',
      254,
      394,
      32,
      '독침 세례',
      '독침을 막지 않으면 최대 체력의 10%를 더 잃어요.',
    ],
    [
      '그림자 늑대 루온',
      '보랏빛 협곡',
      390,
      610,
      46,
      '달빛 사냥',
      '달빛 사냥을 막지 않으면 받는 피해가 두 배예요.',
    ],
    [
      '불꽃 용왕 라칸',
      '잿빛 왕성',
      610,
      990,
      65,
      '용의 숨결',
      '숨결을 막지 않으면 기력을 모두 잃고 불길에 휩싸여요.',
    ],
  ].map(([name, place, seal, hp, power, skill, tip]) => ({
    name,
    place,
    seal,
    hp,
    power,
    skill,
    tip,
  }))
  const gear = [
    ['새벽검', 120, { wood: 2, ore: 2 }, 17, '방패 베기', '공격력 220% · 받은 피해 절반'],
    ['홍련 도끼', 790, { ore: 6, gold: 2 }, 23, '대지 가르기', '공격력 320% · 반격 피해 30% 증가'],
    ['솔바람 활', 960, { wood: 8, herb: 5, gem: 1 }, 18, '바람 사격', '공격력 190% · 이번 턴 회피'],
    [
      '달수정 지팡이',
      1450,
      { gem: 4, gold: 2, wood: 6 },
      20,
      '별빛 흡수',
      '공격력 240% · 체력 25% 회복',
    ],
    ['잎새 가죽옷', 320, { wood: 4, herb: 3 }, 4, '선제 준비', '전투 시작 기력 +1'],
    ['성채 판금갑', 1200, { ore: 10, gold: 3 }, 9, '철벽', '방어 시 피해 0'],
    ['별무리 망토', 1850, { gem: 4, berry: 6 }, 5, '별의 축복', '필살기 피해 30% 증가'],
  ].map(([name, price, recipe, base, skill, tip], i) => ({
    name,
    price,
    recipe,
    base,
    skill,
    tip,
    weapon: i < 4,
    slot: i < 4 ? 'weapon' : 'armor',
    // 필살기 위력, 필살기 턴에 받는 피해 비율, 회복 비율
    hit: [2.2, 3.2, 1.9, 2.4][i],
    soak: [0.5, 1.3, 0, 1][i],
    mend: i === 3 ? 0.25 : 0,
  }))
  // 기존 장비의 저장 번호(0~6)를 유지한다. 제작 전용 장비는 구매나 일반 드롭에서 제외한다.
  const sunBlade = 7,
    moonMail = 8
  const relics = [sunBlade, moonMail]
  const materials = {
    ember: { name: '태양불씨', chance: 30 },
    scale: { name: '달빛 비늘', chance: 30 },
  }
  const equipmentChance = 3
  gear.push(
    {
      name: '해오름 검',
      weapon: true,
      slot: 'weapon',
      hit: 2.8,
      soak: 0.65,
      special: true,
      base: 26,
      fee: 360,
      recipe: { ember: 3, gem: 2 },
      skill: '일출 베기',
      tip: '공격력 280% · 받은 피해 35% 감소',
      art: 'sun-blade',
    },
    {
      name: '월광 비늘갑',
      weapon: false,
      slot: 'armor',
      special: true,
      base: 11,
      fee: 360,
      recipe: { scale: 3, gem: 2 },
      skill: '달의 장막',
      tip: '받는 피해 20% 감소',
      art: 'moon-mail',
    },
  )
  const fresh = () => ({
    items: {},
    materials: {},
    weapon: -1,
    armor: -1,
    shards: 0,
    potions: 1,
    spent: 0,
    run: null,
    progress: bosses.map(() => ({ phase: 0, lost: 0, wins: 0, trips: 0 })),
    last: null,
  })
  const status = (R, i) => {
    const b = bosses[i],
      p = R.progress[i],
      max = Math.ceil((p.phase ? b.hp : b.seal) * (1 + 0.5 * p.wins))
    return {
      max,
      hp: max - p.lost,
      unlocked: i === 0 || R.progress[i - 1].wins > 0,
      fee: [0, 65, 160, 320, 600][i] + p.wins * (i + 1) * 60,
    }
  }
  const attr = (i, level) => gear[i].base + level * ({ weapon: 4, armor: 2, helm: 1 }[gear[i].slot] || 0)
  // 장신구는 강화하지 않는다.
  const forgeable = (i) => ['weapon', 'armor', 'helm'].includes(gear[i]?.slot)
  function stats(R) {
    const a = R.armor,
      w = R.weapon,
      h = R.wear?.helm ?? -1
    return {
      max: Math.round(
        (100 + (a === -1 ? 0 : 20 + R.items[a].level * 8) + (h === -1 ? 0 : 10 + R.items[h].level * 4)) *
          (1 + api.boost('hp') / 100),
      ),
      attack: w === -1 ? 0 : Math.round(attr(w, R.items[w].level) * (1 + api.boost('attack') / 100)),
      defense: (a === -1 ? 0 : attr(a, R.items[a].level)) + (h === -1 ? 0 : attr(h, R.items[h].level)),
    }
  }
  function cost(S, n) {
    if (!Number.isSafeInteger(n) || n < 0 || S.gold < n) return false
    S.gold -= n
    S.raid.spent += n
    return true
  }
  const enough = (bag, recipe) => Object.entries(recipe).every(([key, n]) => bag[key] >= n)
  const craftCost = (i) => gear[i].fee ?? Math.ceil(gear[i].price * 0.35)
  function stock(S, key) {
    return (materials[key] || api.parts[key] ? S.raid.materials?.[key] : S.forest.items[key]) || 0
  }
  const canCraft = (S, i) => Object.entries(gear[i].recipe).every(([k, n]) => stock(S, k) >= n)
  function acquire(S, i, method) {
    const R = S.raid,
      g = gear[i],
      bag = S.forest.items
    if (!g || R.run || R.items[i]) return false
    if (method === 'craft') {
      if (!canCraft(S, i) || !cost(S, craftCost(i))) return false
      for (const [key, n] of Object.entries(g.recipe)) {
        if (materials[key] || api.parts[key]) R.materials[key] -= n
        else bag[key] -= n
      }
    } else if (method !== 'buy' || g.special || !cost(S, g.price)) return false
    R.items[i] = { level: 0, miss: 0 }
    // 놀이 재료로 만든 장비는 창고에 넣고, 빈자리일 때만 바로 입는다.
    return g.crafted && worn(R, g.slot) !== -1 ? true : equip(R, i)
  }
  // 운영자가 바로 만들어 창고에 넣거나 거둔다.
  function give(R, i, on = true) {
    if (!gear[i] || !!R.items[i] === on) return false
    if (on) R.items[i] = { level: 0, miss: 0 }
    else {
      if (worn(R, gear[i].slot) === i) {
        // 쓰던 장비가 사라지면 진행 중인 토벌은 그 자리에서 돌아온다.
        if (R.run) finish(R, 'leave')
        unequip(R, gear[i].slot)
      }
      delete R.items[i]
    }
    return true
  }
  // 각 계정에서 무기, 방어구, 두 소재를 독립 추첨한다. 기존 강화 수치와 착용 장비를 보존한다.
  function dungeonLoot(R, random = Math.random) {
    const loot = []
    R.materials ??= {}
    for (const weapon of [true, false]) {
      if (random() * 100 >= equipmentChance) continue
      const pool = gear.flatMap((g, i) =>
        g.weapon === weapon && !g.special && !R.items[i] ? [i] : [],
      )
      if (!pool.length) {
        R.shards++
        loot.push((weapon ? '무기' : '방어구') + ' 전종 보유 · 보호석 1개')
      } else {
        const id = pool[Math.floor(random() * pool.length)]
        R.items[id] = { level: 0, miss: 0 }
        loot.push(gear[id].name)
      }
    }
    for (const [key, material] of Object.entries(materials)) {
      if (random() * 100 >= material.chance) continue
      R.materials[key] = (R.materials[key] || 0) + 1
      loot.push(material.name + ' 1개')
    }
    return loot
  }
  function equip(R, i) {
    if (R.run || !R.items[i]) return false
    const { slot } = gear[i]
    if (slot === 'weapon' || slot === 'armor') R[slot] = i
    else (R.wear ??= {})[slot] = i
    return true
  }
  const worn = (R, slot) => (slot === 'weapon' || slot === 'armor' ? R[slot] : (R.wear?.[slot] ?? -1))
  function unequip(R, slot) {
    if (R.run) return false
    if (slot === 'weapon' || slot === 'armor') R[slot] = -1
    else delete R.wear?.[slot]
    return true
  }
  // 연속 네 번 실패하면 다음 시도는 반드시 성공한다. 장비별로 따로 기록한다.
  function odds(item) {
    const { level: n, miss } = item
    const success = miss >= 4 ? 100 : Math.min(100, Math.max(24, 100 - 10 * n) + miss * 8)
    const drop = n < 3 ? 0 : Math.min(100 - success, Math.min(34, 8 + 2 * n))
    return { cost: 85 + 50 * n + 14 * n * n, success, drop, stay: 100 - success - drop }
  }
  function enhance(S, i, protect = false, random = Math.random) {
    const R = S.raid,
      item = R.items[i]
    if (R.run || !item || !forgeable(i)) return null
    let o = odds(item)
    if (protect && (!o.drop || !R.shards)) return null
    if (!cost(S, o.cost)) return null
    if (protect) R.shards--
    const roll = random() * 100
    const change = roll < o.success ? 1 : roll < o.success + o.stay || protect ? 0 : -1
    item.level += change
    item.miss = change === 1 ? 0 : item.miss + 1
    return change
  }
  function supply(S, k) {
    const R = S.raid
    if (R.run) return false
    if (k === 'brew') {
      let bag = S.forest.items
      if (!enough(bag, { berry: 2, herb: 1 }) || !cost(S, 20)) return false
      bag.berry -= 2
      bag.herb--
      R.potions++
    } else if (k === 'potion' && cost(S, 95)) R.potions++
    else if (k === 'shard' && cost(S, 550)) R.shards++
    else return false
    return true
  }
  function start(S, i) {
    const R = S.raid
    if (!bosses[i] || R.run || R.weapon < 0) return false
    const info = status(R, i)
    if (!info.unlocked || !cost(S, info.fee)) return false
    R.progress[i].trips++
    R.last = null
    R.run = {
      i,
      hp: stats(R).max,
      turn: 1,
      focus: R.armor === 4 ? 1 : 0,
      used: 0,
      log: ['보스의 다음 행동을 보고 수를 고르세요.'],
    }
    return true
  }
  const turns = 8
  function intent(R) {
    const { turn, i } = R.run,
      b = bosses[i],
      p = R.progress[i]
    const special = turn % 3 === 2
    const smash = turn % 3 === 0
    const power = Math.round(
      b.power * (p.phase ? 1 : 0.8) * (1 + p.wins * 0.2) * (smash ? 1.85 : special ? 0.95 : 1),
    )
    return { special, smash, power, name: smash ? '강타' : special ? b.skill : '일격' }
  }
  function damage(R, action) {
    const { i, focus, hp, used } = R.run,
      w = R.weapon,
      a = R.armor,
      s = stats(R),
      boss = intent(R)
    const skill = action === 'skill',
      block = action === 'guard',
      med = action === 'heal'
    const ok = (!skill || focus >= 2) && (!med || (R.potions > 0 && used < 2 && hp < s.max))
    let hit = med ? 0 : block ? 0.28 : skill ? gear[w].hit : 1
    let taken = Math.max(2, boss.power - s.defense)
    let charge = block ? 2 : skill ? -2 : med ? 0 : 1
    if (skill) {
      if (a === 6) hit *= 1.3
      taken *= gear[w].soak
    }
    if (block) taken *= a === 5 ? 0 : 0.2
    if (boss.special) {
      if (i === 1 && !skill) hit *= 0.5
      if (!block && taken > 0) {
        if (i === 0) charge--
        if (i === 2) taken += s.max * 0.1
        if (i === 3) taken *= 2
        if (i === 4) {
          charge = -5
          taken += s.max * 0.2
        }
      }
    }
    if (a === moonMail) taken *= 0.8
    taken *= 1 - api.boost('guard') / 100
    const heal = Math.min(
      s.max - hp,
      Math.round(s.max * (med ? 0.55 : skill ? gear[w].mend || 0 : 0)),
    )
    const st = status(R, i)
    const dealt = Math.min(st.hp, Math.ceil(st.max / 3), Math.round(hit * s.attack))
    return { ok, dealt, heal, taken: dealt === st.hp ? 0 : Math.ceil(taken), charge }
  }
  function finish(R, result, amount = 0) {
    const f = R.run
    R.last = { i: f.i, result, amount, log: f.log }
    R.run = null
  }
  function act(S, action, random = Math.random) {
    const R = S.raid,
      f = R.run
    if (!f) return false
    if (action === 'leave') {
      finish(R, 'leave')
      return true
    }
    if (!['attack', 'skill', 'guard', 'heal'].includes(action)) return false
    const d = damage(R, action)
    if (!d.ok) return false
    const st = status(R, f.i),
      p = R.progress[f.i],
      b = intent(R)
    if (action === 'heal') {
      f.used++
      R.potions--
    }
    f.focus = Math.min(4, Math.max(0, f.focus + d.charge))
    f.hp = Math.max(0, f.hp + d.heal - d.taken)
    p.lost += d.dealt
    const name = { attack: '공격', guard: '방어', skill: gear[R.weapon].skill, heal: '물약' }[
      action
    ]
    f.log.unshift(
      f.turn +
        '턴 · ' +
        name +
        ' ' +
        d.dealt +
        (d.heal ? ' · 회복 +' + d.heal : '') +
        (p.lost === st.max ? ' · 결정타' : '  /  ' + b.name + ' −' + d.taken),
    )
    if (p.lost === st.max) {
      p.lost = 0
      if (!p.phase) {
        p.phase = 1
        finish(R, 'seal')
      } else {
        p.wins++
        p.phase = 0
        let amount = f.i + 1
        R.shards += amount
        finish(R, 'win', amount)
        R.last.loot = dungeonLoot(R, random)
      }
    } else if (!f.hp) finish(R, 'down')
    else if (f.turn >= turns) finish(R, 'timeout')
    else f.turn++
    return d
  }
  const api = {
    // 업적과 칭호의 전투 보너스(%). 게임 화면에서 연결한다.
    boost: () => 0,
    gear,
    // 놀이마다 얻는 재료. gear.js에서 채운다.
    parts: {},
    forgeable,
    worn,
    unequip,
    give,
    relics,
    materials,
    equipmentChance,
    lootGuide:
      '추가 보상 · 무기와 방어구 각 ' +
      equipmentChance +
      '% · ' +
      Object.values(materials)
        .map((m) => m.name + ' ' + m.chance + '%')
        .join(' · '),
    dungeonLoot,
    stock,
    canCraft,
    bosses,
    fresh,
    status,
    stats,
    attr,
    odds,
    acquire,
    equip,
    enhance,
    start,
    damage,
    intent,
    act,
    supply,
    craftCost,
    enough,
    turns,
  }
  return api
})()
if (typeof module !== 'undefined') module.exports = Raid
