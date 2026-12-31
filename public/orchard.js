// 시간과 비용은 게임용 수치다. 성장 시각은 구버전 저장과 호환되도록 S.trees에 둔다.
const Orchard = (() => {
  const seeds = [
    { name: '산도토리', tag: '기본종', cost: 0, count: 2, time: 42, risk: 35 },
    { name: '푸른참', tag: '내병종', cost: 12, count: 3, time: 39, risk: 10 },
    { name: '금빛왕', tag: '다수확종', cost: 26, count: 5, time: 54, risk: 55 },
  ]
  const threats = [
    { name: '진딧물', clue: '새잎이 말리고 끈적여요', prevent: '천적 풀기', treat: '해충 씻기' },
    { name: '흰가루병', clue: '잎에 흰 가루가 번졌어요', prevent: '가지 솎기', treat: '병든 잎 따기' },
  ]
  const costs = { water: 0, feed: 9, prevent: 4, treat: 9 }
  const data = () => (S.orchard ??= { beds: S.trees.map(() => ({ soil: 3 })), log: [], manual: false })
  const bed = (i) => data().beds[i]
  const soil = (i) => {
    const b = bed(i)
    return !b.rest || S.trees[i]
      ? b.soil
      : Math.min(3, b.soil + Math.floor(Math.max(0, now() - b.rest) / 90000))
  }
  // 놀러 온 친구가 물을 준 자국. 같은 나무에 한 사람이 한 번, 다섯 명까지 열매가 하나씩 늘어난다.
  const treeId = (i) => (S.trees[i] > 0 ? bed(i).crop?.start || 1 : 0)
  const sparkle = (i) => {
    const g = bed(i).guests
    return g && g.id === treeId(i) ? Math.min(5, g.by.length) : 0
  }
  function bless(i, id, guest) {
    if (!id || id !== treeId(i)) return false
    const b = bed(i)
    if (b.guests?.id !== id) b.guests = { id, by: [] }
    if (b.guests.by.includes(guest)) return false
    b.guests.by.push(guest)
    return true
  }
  const penalty = (level) => Number(level < 2)
  const duration = (seed) => faster(seed.time - (rain() ? 8 : 0) - (S.auto ? 8 : 0), 'grow')
  const risk = (seed) => Math.round((seed.risk + (rain() ? 10 : 0)) * (100 - boost('risk')) / 10) / 10
  const potential = (seed, level) => seed.count + S.up[0] + Number(hasDecor(0)) - penalty(level)
  const stats = () => (data().stats ??= {})
  function countEvent(key, n = 1) {
    stats()[key] = (stats()[key] || 0) + n
  }
  const passes = [
    [1, 680],
    [3, 1650],
    [6, 2790],
  ]
  const active = () => data().expires > now()
  function timeLeft() {
    const m = Math.ceil((data().expires - now()) / 60000)
    return active()
      ? (m >= 60 ? Math.floor(m / 60) + '시간 ' : '') + (m % 60 ? (m % 60) + '분 ' : '') + '남음'
      : '방역권 없음'
  }
  function purchase(id) {
    const pass = passes[id]
    if (!pass || active() || S.gold < pass[1]) return false
    const d = data()
    S.gold -= pass[1]
    d.passId = id
    d.expires = now() + pass[0] * 3600000
    d.fees = (d.fees || 0) + pass[1]
    d.beds.forEach(({ crop }, i) => {
      if (crop && !crop.protect && S.trees[i] > now()) crop.protect = 'pass'
    })
    return true
  }
  function toggleWorker() {
    const d = data()
    if (!d.hired) {
      if (S.gold < 60) return false
      S.gold -= 60
      d.fees = (d.fees || 0) + 60
      d.hired = true
    }
    d.working = !d.working
    return true
  }
  function patrol() {
    if (!data().working || active() || S.gold < 7) return 0
    let jobs = 0
    for (let i = 0; i < S.trees.length && S.gold >= 7; i++) {
      if (S.trees[i] <= now()) continue
      const { sick, c } = inspect(i)
      if (!sick) continue
      c.protect = 'worker'
      c.spent += 7
      S.gold -= 7
      countEvent('jobs')
      jobs++
    }
    return jobs
  }
  // 스킬트리의 자동 돌봄은 골드를 받지 않는다.
  function tend() {
    let jobs = 0
    S.trees.forEach((t, i) => {
      if (t <= now()) return
      const { sick, c } = inspect(i)
      if (!sick) return
      c.protect = 'worker'
      jobs++
    })
    return jobs
  }
  function plant(i, id, source = 'owner') {
    const seed = seeds[id]
    if (!seed || S.trees[i] !== 0 || S.gold < seed.cost || (source !== 'owner' && source !== 'skill' && id !== 0)) return false
    const b = bed(i),
      start = now()
    b.soil = soil(i)
    delete b.rest
    b.crop = {
      id,
      start,
      spent: seed.cost,
      wet: rain(),
      protect: active() ? 'pass' : '',
      risk: risk(seed),
      hit: Math.random() * 100 < risk(seed),
    }
    S.trees[i] = start + duration(seed) * 1000
    S.gold -= seed.cost
    if (source === 'owner') {
      recordTask('plant')
      countEvent('sow')
      stats().varieties = (stats().varieties || 0) | (1 << id)
    }
    return true
  }
  function inspect(i) {
    const c = bed(i).crop,
      end = S.trees[i],
      t = now(),
      level = soil(i)
    const ready = end > 0 && t >= end
    const progress = ready ? 1 : c ? Math.max(0, (t - c.start) / Math.max(1, end - c.start)) : 0
    const checked = progress >= 0.45
    const sick = !!(checked && c?.hit && !c.protect)
    const count = (c ? Math.max(1, potential(seeds[c.id], level) - (sick ? 2 : 0)) : harvestCount()) + sparkle(i)
    return {
      c,
      ready,
      progress,
      checked,
      sick,
      count,
      level,
      threat: threats[Number(!!c?.wet)],
      watered: !!(c?.water || bed(i).legacyWater),
    }
  }
  function allowed(i, key) {
    if (!Object.hasOwn(costs, key) || S.gold < costs[key] || S.trees[i] <= now()) return false
    const { c, checked, sick, level, watered } = inspect(i)
    if (key === 'water') return !watered
    if (!c) return false
    if (key === 'feed') return !c.feed && level < 3
    return key === 'prevent' ? !checked && !c.protect : key === 'treat' && sick
  }
  function care(i, key, source = 'owner') {
    if (!allowed(i, key) || (source !== 'owner' && key !== 'water')) return false
    const b = bed(i),
      c = b.crop
    if (key === 'water') {
      if (c) c.water = true
      else b.legacyWater = true
      S.trees[i] -= 5000
      if (source === 'owner') recordTask('water')
    } else if (key === 'feed') {
      b.soil = Math.min(3, b.soil + 2)
      c.feed = true
    } else c.protect = key
    if (source === 'owner') countEvent(key)
    S.gold -= costs[key]
    if (c) c.spent += costs[key]
    return true
  }
  function collect(i) {
    const { c, ready, count: fruit, sick, threat } = inspect(i)
    if (!ready) return 0
    const count = boosted(fruit, 'nut')
    const b = bed(i)
    if (c) b.soil = Math.max(0, b.soil - 1)
    b.rest = now()
    delete b.crop
    delete b.legacyWater
    delete b.guests
    S.trees[i] = 0
    S.nuts += count
    recordTask('harvest', count)
    countEvent('harvest', count)
    if (c && !sick) countEvent('healthy')
    if (c?.protect === 'pass' && c.hit) countEvent('saved')
    const status = sick
      ? threat.name
      : { treat: '치료', prevent: '예방', worker: '알바', pass: '방역권' }[c?.protect] || '건강'
    data().log.unshift({
      i,
      name: c ? seeds[c.id].name : '기존 나무',
      count,
      spent: c?.spent || 0,
      price: price(),
      status,
    })
    data().log.length = Math.min(8, data().log.length)
    return count
  }
  return {
    passes,
    active,
    timeLeft,
    purchase,
    toggleWorker,
    patrol,
    tend,
    stats,
    seeds,
    costs,
    threats,
    data,
    soil,
    duration,
    risk,
    potential,
    plant,
    inspect,
    allowed,
    care,
    collect,
    treeId,
    sparkle,
    bless,
  }
})()
