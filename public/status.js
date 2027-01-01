// 내 정보. 게임 계산식과 같은 함수를 써서 화면의 수치와 실제 결과가 어긋나지 않게 한다.
window.Status = (() => {
  const panel = $('#status')
  const wins = () => S.raid.progress.reduce((n, p) => n + p.wins, 0)
  const trips = () => S.harbor.trips.reduce((a, b) => a + b, 0)
  // 레벨은 활동 기록을 합산한 표시용 수치다. 능력치를 바꾸지 않는다.
  const points = () =>
    (Orchard.stats().harvest || 0) + S.sold * 10 + V.happy * 2 + wins() * 40 + trips() * 15
  const level = () => Math.min(999, 1 + Math.floor(Math.sqrt(points() / 12)))
  const per = (n) => (n < 10 ? n.toFixed(2) : n.toFixed(1))
  const income = () => ((sale().money * 1000) / visitGap()) * (1 + boost('visit') / 100)
  const el = (parent, tag, cls = '', text) => {
    const e = document.createElement(tag)
    e.className = cls
    if (text != null) e.textContent = text
    parent.append(e)
    return e
  }
  const launch = document.createElement('button')
  launch.id = 'to-status'
  launch.innerHTML = '<span class="chip-face" aria-hidden="true"></span><span class="chip-text">내 정보<small></small></span>'
  launch.onclick = () => {
    paint()
    panel.showModal()
    panel.scrollTop = 0
  }
  $('.quests').append(launch)
  function face() {
    launch.querySelector('.chip-face').replaceChildren(Actors.sprite())
  }
  face()
  addEventListener('outfit', face)

  function section(parent, icon, title, note) {
    const box = el(parent, 'section', 'stat-group')
    const head = el(box, 'h3')
    head.append(Paint.item(icon), title)
    if (note) el(head, 'small', '', note)
    return box
  }
  function gauge(parent, name, value, max, cls, detail) {
    const line = el(parent, 'div', 'gauge ' + cls)
    const top = el(line, 'div')
    el(top, 'span', '', name)
    el(top, 'small', '', detail)
    el(top, 'b', '', String(value))
    const bar = el(line, 'progress')
    bar.max = max
    bar.value = value
    bar.ariaLabel = name
  }
  function gear(id, empty) {
    const item = S.raid.items[id]
    return item ? (Raid.title(item) ? Raid.title(item)+' ' : '') + Raid.gear[id].name + (item.level ? ' +' + item.level : '') : empty
  }
  function effects() {
    const honor = window.Awards.equipped()
    const list = [
      honor && '칭호 ' + window.Awards.title(honor) + ' · ' + window.Awards.effectText(honor),
      S.up[0] && '비옥한 흙 · 수확 +' + S.up[0],
      hasDecor(0) && '꽃길 화단 · 수확 +1',
      S.auto && '자동 급수기 · 성장 −8초',
      S.up[1] && '화덕 · 굽기 −' + S.up[1] * 3 + '초',
      S.up[2] && '반죽기 · 쿠키 +' + S.up[2],
      hasDecor(1) && '장터 이정표 · 납품 +10골드',
      hasDecor(2) && '별빛 가로등 · 매력 +8',
      V.staff[0] && '모리 · 자동 수확',
      V.staff[1] && '보리 · 자동 제빵',
      V.staff[2] && '솔 · 매력 +10',
      Orchard.active() && '방역권 · ' + Orchard.timeLeft(),
      S.forest.tools.some(Boolean) &&
        '탐험 도구 · 낚싯대 ' + S.forest.tools.map((n) => n + 1).join(' / 곡괭이 ').replace(/ \/ 곡괭이 (\d+)$/, ' / 바구니 $1'),
      ...window.Tales.effects(),
      ...window.Realm.effects(),
      ...window.Skill.effects(),
      ...window.Armory.effects(),
    ].filter(Boolean)
    const perk = window.Port.perk()
    if (perk) list.push(perk[0] + ' · ' + perk[1])
    return list
  }
  const values = () => {
    const flow = window.Rest.flow()
    return {
      flow,
      level: level(),
      points: points(),
      gold: income(),
      fight: Raid.stats(S.raid),
      honor: window.Awards.equipped(),
      feats: window.Feats.owned(),
      look: Actors.profile(),
      effects: effects(),
      charm: charm(),
      rate: rate(),
      sold: S.sold,
      mori: V.staff[0],
      reap: window.Skill.on('reap'),
      rest: window.Rest.second(),
      gear: [gear(S.raid.weapon, '맨손'), gear(S.raid.armor, '평상복')],
    }
  }
  let seen = ''
  function paint() {
    const v = values()
    seen = JSON.stringify(v)
    const refocus = keepFocus(panel)
    const scroll = panel.scrollTop
    panel.replaceChildren()
    const hero = el(panel, 'div', 'stat-hero')
    const stage = el(hero, 'div', 'stat-stage')
    const actor = Actors.sprite()
    actor.dataset.pose = 'wave'
    actor.end = setTimeout(() => (actor.dataset.pose = ''), 1300)
    stage.append(actor)
    const change = el(stage, 'button', 'stat-change', '✎ 바꾸기')
    change.ariaLabel = '캐릭터 바꾸기'
    change.onclick = () => {
      panel.close()
      Actors.dress()
    }
    const intro = el(hero, 'div', 'stat-intro')
    el(intro, 'small', '', window.Awards.title(v.honor) || '칭호 없음')
    const title = el(intro, 'h2', '', Actors.names[v.look.icon])
    title.id = 'status-label'
    el(title, 'span', '', Actors.species(v.look.icon))
    const base = 12 * (v.level - 1) ** 2,
      next = 12 * v.level ** 2
    const rank = el(intro, 'div', 'stat-level')
    el(rank, 'b', '', 'Lv.' + v.level)
    const bar = el(rank, 'progress')
    bar.max = next - base
    bar.value = v.points - base
    bar.ariaLabel = '다음 레벨까지'
    el(intro, 'small', '', '다음 레벨까지 ' + (next - v.points).toLocaleString('ko-KR') + '점')
    const close = el(hero, 'button', 'grove-close', '닫기')
    close.onclick = () => panel.close()

    const body = el(panel, 'div', 'sheet')
    const tiles = el(body, 'dl', 'stat-tiles')
    for (const [icon, name, value, unit, note] of [
      [1, '초당 도토리', per(v.flow.second), '개', v.reap ? '모든 밭 자동 수확 중' : v.mori ? '모리가 자동 수확 중' : '직접 수확할 때 평균'],
      [0, '초당 수입', per(v.gold), '골드', '손님 ' + (visitGap() / 1000).toFixed(1) + '초마다'],
    ]) {
      const tile = el(tiles, 'div')
      tile.append(Paint.item(icon))
      const words = el(tile, 'div')
      el(words, 'dt', '', name)
      const dd = el(words, 'dd', '', value)
      el(dd, 'span', '', unit)
      el(tile, 'small', '', note)
    }

    const farm = section(body, 4, '수확 능력', '산도토리 기준')
    const sums = el(farm, 'ul', 'stat-lines')
    const line = (name, value, detail) => {
      const li = el(sums, 'li')
      el(li, 'span', '', name)
      if (detail) el(li, 'small', '', detail)
      el(li, 'b', '', value)
    }
    line('한 그루 수확량', Orchard.potential(Orchard.seeds[0], 3) + '개', ['기본 2', S.up[0] && '흙 ' + S.up[0], hasDecor(0) && '화단 1'].filter(Boolean).join(' + '))
    line('농장 레벨', 'Lv.' + window.Way.level(), '거둔 도토리로 올라요')
    line('성장 시간', Orchard.duration(Orchard.seeds[0]) + '초', ['기본 42초', S.auto && '급수기 −8', rain() && '비 −8'].filter(Boolean).join(' · '))
    line('일하는 밭', v.flow.fields + '/6', '병충해 확률 ' + (Orchard.active() ? 0 : Orchard.risk(Orchard.seeds[0])) + '%')
    line('시간당 도토리', '약 ' + Math.round(v.flow.second * 3600).toLocaleString('ko-KR') + '개')
    line('쉬는 동안', '시간당 ' + Math.round(v.rest * 3600).toLocaleString('ko-KR') + '개', '창고 효율 ' + window.Rest.lamp() + '%')

    const fight = section(body, 15, '전투 능력')
    fight.querySelector('canvas').replaceWith($('.raid-launch .equipment').cloneNode(true))
    gauge(fight, '공격', v.fight.attack, Math.max(60, v.fight.attack), 'attack', v.gear[0])
    gauge(fight, '방어', v.fight.defense, Math.max(30, v.fight.defense), 'defense', v.gear[1])
    gauge(fight, '체력', v.fight.max, Math.max(250, v.fight.max), 'health', '')

    const town = el(body, 'dl', 'facts')
    for (const [k, value] of [
      ['마을 매력', v.charm],
      ['손님 만족', v.rate + '%'],
      ['누적 납품', v.sold + '건'],
    ]) {
      const box = el(town, 'div')
      el(box, 'dt', '', k)
      el(box, 'dd', '', value)
    }
    const perks = section(body, 14, '적용 중인 효과')
    const chips = el(perks, 'div', 'pairs')
    if (v.effects.length) v.effects.forEach((text) => el(chips, 'span', '', text))
    else el(perks, 'small', '', '시설을 강화하거나 직원을 고용하면 여기에 모여요.')
    const merit = section(body, 10, '업적 효과', window.Feats.size() + '/' + window.Feats.total)
    if (v.feats.length) window.Feats.chips(merit, v.feats)
    else el(merit, 'small', '', '업적을 달성하면 작은 효과가 자동으로 쌓여요.')
    const foot = el(body, 'div', 'sheet-actions')
    for (const [text, go] of [
      ['캐릭터 바꾸기', () => Actors.dress()],
      ['장비 창고', () => window.Armory.show()],
      ['업적과 칭호', () => $('#titles').click()],
      ['스킬트리', () => window.Skill.show()],
      ['모험의 길', () => window.Way.show()],
      ['마을 이야기', () => window.Story.show()],
    ]) {
      const b = el(foot, 'button', '', text)
      b.onclick = () => {
        panel.close()
        go()
      }
    }
    el(body, 'small', 'sheet-note', '레벨은 수확, 납품, 손님, 토벌, 항해 기록으로 올라요. 능력치에는 영향을 주지 않아요.')
    refocus()
    panel.scrollTop = scroll
  }
  let next = 0
  function tick() {
    if (now() < next) return
    next = now() + 1000
    const text = per(window.Rest.flow().second) + '/초'
    const small = launch.querySelector('small')
    if (small.textContent !== text) {
      small.textContent = text
      launch.ariaLabel = launch.title = '내 정보 · 초당 도토리 ' + text.slice(0, -2) + '개'
    }
    if (panel.open && JSON.stringify(values()) !== seen) paint()
  }
  tick()
  return { tick, level, income, second: () => window.Rest.flow().second }
})()
