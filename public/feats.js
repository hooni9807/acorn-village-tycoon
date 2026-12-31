// 업적 125개. 달성하면 작은 효과가 저절로 쌓인다. 칭호의 강한 효과는 단 하나만 더한다.
// 번호는 분야 * 5 + 등급 + 1이고 저장 파일과 운영자 화면에서 함께 쓴다. 분야 순서를 바꾸지 않는다.
window.Feats = (() => {
  const D = S.feats
  const grades = ['새싹', '구리', '은빛', '황금', '전설']
  // 모든 분야에서 등급이 높을수록 목표와 효과가 함께 커진다.
  const power = [0.2, 0.4, 0.7, 1.1, 1.6],
    charmPower = [0.5, 1, 1.5, 2, 3]
  // 이름, 부호, 단위
  const kinds = {
    nut: ['도토리 수확', '+', '%'],
    grow: ['성장 시간', '−', '%'],
    risk: ['병충해 확률', '−', '%'],
    rest: ['창고 수확', '+', '%'],
    order: ['납품 수입', '+', '%'],
    visit: ['손님 수입', '+', '%'],
    bake: ['굽는 시간', '−', '%'],
    market: ['시장 판매가', '+', '%'],
    charm: ['마을 매력', '+', ''],
    trail: ['탐험 덤 확률', '+', '%'],
    voyage: ['항해 시간', '−', '%'],
    attack: ['공격력', '+', '%'],
    hp: ['최대 체력', '+', '%'],
    guard: ['받는 피해', '−', '%'],
  }
  const tally = (key) => D.tally[key] || 0
  const st = Orchard.stats()
  const sum = (list) => list.reduce((a, b) => a + b, 0)
  const groups = ['농사', '마을', '탐험', '모험', '원정']
  // 만든 장비 수. 장신구만 셀 수도 있다.
  const made = (jewel) => Object.keys(S.raid.items).filter((i) => Raid.gear[i]?.crafted && (!jewel || Raid.accessories.includes(Raid.gear[i].slot))).length
  const families = [
    ['도토리 수확', '개', () => Paint.item(1), 'nut', () => st.harvest || 0, [50, 500, 3000, 15000, 60000],
      ['첫 바구니', '가득 찬 곳간', '도토리 산더미', '황금 들녘', '도토리 대왕']],
    ['나무 직접 심기', '그루', () => Paint.item(4), 'grow', () => st.sow || 0, [10, 60, 300, 1200, 4000],
      ['새 뿌리', '묘목 지기', '숲을 넓히는 손', '천 그루의 약속', '세계수의 정원사']],
    ['피해 없이 재배', '그루', () => Paint.item(3), 'nut', () => st.healthy || 0, [20, 150, 800, 3000, 10000],
      ['깨끗한 잎', '튼튼한 가지', '흠 없는 과수원', '무결점 농장', '숲의 축복']],
    ['영양제·예방·치료', '번', () => Art.icon('herb'), 'risk', () => sum(['feed', 'prevent', 'treat'].map((k) => st[k] || 0)), [5, 40, 200, 800, 2500],
      ['다정한 손길', '나무 간호사', '병충해 해결사', '숲 종합병원', '생명의 수호자']],
    ['창고에서 받은 도토리', '개', () => Paint.item(8), 'rest', () => S.rest?.total || 0, [100, 1500, 10000, 40000, 150000],
      ['낮잠의 선물', '꿈속의 수확', '달밤의 일꾼', '잠자는 부자', '시간의 창고지기']],
    ['마을 주문 납품', '건', () => Paint.item(5), 'order', () => S.sold, [5, 40, 200, 800, 3000],
      ['첫 거래처', '믿음직한 배달', '마을 공급망', '납품의 달인', '숲속 무역왕']],
    ['만족한 손님', '명', () => Paint.item(13), 'visit', () => V.happy, [30, 300, 2000, 8000, 30000],
      ['반가운 얼굴', '소문난 가게', '줄 서는 마을', '여행자의 성지', '모두의 고향']],
    ['이웃과 대화·선물', '번', () => Art.icon('heart'), 'charm', () => tally('talk') + tally('gift'), [10, 80, 400, 1500, 5000],
      ['인사하는 사이', '따뜻한 이웃', '마을 소식통', '마음의 등불', '모두의 가족']],
    ['쿠키 완성', '개', () => Paint.item(2), 'bake', () => tally('bake'), [10, 100, 600, 3000, 12000],
      ['고소한 냄새', '바삭한 솜씨', '쿠키 공장장', '황금 레시피', '전설의 제빵사']],
    ['도전 보상 받기', '번', () => Paint.item(10), 'market', () => S.album.claimed || 0, [5, 40, 200, 800, 2500],
      ['작은 도전', '부지런한 하루', '목표 사냥꾼', '멈추지 않는 발걸음', '도전의 화신']],
    ['물고기 낚기', '마리', () => Art.icon('fish'), 'trail', () => Math.max(S.forest.catch || 0, tally('fish')), [10, 80, 400, 1500, 5000],
      ['첫 입질', '연못 단골', '강태공', '물결을 읽는 자', '호수의 주인']],
    ['광물 채굴', '번', () => Art.icon('ore'), 'attack', () => tally('mine'), [15, 120, 600, 2500, 8000],
      ['반짝이는 돌', '곡괭이 친구', '깊은 굴 탐험가', '광맥 추적자', '대지의 심장']],
    ['숲에서 채집', '번', () => Art.icon('berry'), 'hp', () => tally('gather'), [15, 120, 600, 2500, 8000],
      ['산책의 덤', '바구니 가득', '약초 박사', '숲의 보물지기', '이끼숲의 정령']],
    ['텃밭과 목장 수확', '번', () => Art.icon('carrot'), 'market', () => tally('crop') + tally('ranch'), [10, 80, 400, 1500, 5000],
      ['텃밭 새내기', '신선한 아침', '사계절 농부', '풍요의 식탁', '대지의 어머니']],
    ['공방 요리', '접시', () => Art.icon('pie'), 'bake', () => Math.max(S.forest.cooked || 0, tally('cook')), [3, 30, 150, 600, 2000],
      ['첫 접시', '맛있는 저녁', '숲속 요리사', '별 다섯 식당', '미식의 신']],
    ['섬 항해', '번', () => Paint.portIcon(0), 'voyage', () => sum(S.harbor.trips), [3, 25, 120, 500, 1500],
      ['첫 돛', '파도 친구', '섬들의 단골', '별자리 항해사', '바다의 전설']],
    ['보스 처치', '번', () => Raid.badge(11), 'attack', () => sum(S.raid.progress.map((p) => p.wins)), [1, 8, 25, 60, 120],
      ['첫 승리', '용감한 심장', '수호단 정예', '괴물의 악몽', '불멸의 영웅']],
    ['장비 최고 강화', '단계', () => Raid.badge(9), 'hp', () => tally('level'), [3, 6, 9, 12, 15],
      ['달궈진 쇠', '이름난 대장간', '빛나는 칼날', '별을 벼린 자', '신의 망치']],
    ['토벌 출전', '번', () => Raid.badge(5), 'guard', () => sum(S.raid.progress.map((p) => p.trips)), [5, 40, 150, 500, 1500],
      ['떨리는 출정', '단단한 방패', '상처투성이 용사', '물러서지 않는 자', '강철의 의지']],
    ['친구와 승리·물 주기', '번', () => Art.icon('star'), 'visit', () => (S.teamWins || 0) + (S.teamHarvests || 0), [1, 10, 50, 200, 600],
      ['함께라서 좋은 날', '손발이 척척', '최고의 단짝', '빛나는 동맹', '영원한 우정']],
    ['장비 직접 제작', '점', () => GearArt.item(12), 'attack', () => made(), [1, 5, 15, 30, 45],
      ['첫 망치질', '재주 좋은 손', '이름난 공방', '명장의 불꽃', '전설을 빚는 자']],
    ['장신구 수집', '점', () => GearArt.part('crimson'), 'guard', () => made(true), [1, 4, 8, 12, 17],
      ['작은 반짝임', '보석함의 주인', '멋을 아는 숲지기', '빛을 두른 자', '별을 꿰는 손']],
    ['놀이 재료 모으기', '개', () => GearArt.part('heart'), 'trail', () => sum(Object.values(S.armory?.found || {})), [10, 80, 300, 1000, 3000],
      ['주머니 속 조각', '재료 욕심쟁이', '창고가 비좁아', '숲의 보급대장', '만물의 수집가']],
    ['보스 원정 승리', '번', () => GearArt.part('fang'), 'hp', () => sum(S.lair?.wins || []), [1, 5, 20, 50, 120],
      ['첫 원정의 깃발', '등을 맡긴 친구', '제단의 단골', '보스들의 악몽', '원정의 역사']],
    ['약점 찌르기', '번', () => GearArt.part('thorn'), 'attack', () => tally('weak'), [5, 50, 300, 1200, 4000],
      ['눈썰미', '빈틈의 사냥꾼', '상성 박사', '급소를 보는 눈', '꿰뚫는 별빛']],
  ].map(([label, unit, icon, kind, value, goals, names]) => ({ label, unit, icon, kind, value, goals, names }))
  const total = families.length * 5
  const family = (id) => families[Math.floor((id - 1) / 5)]
  const amount = (id) => (family(id).kind === 'charm' ? charmPower : power)[(id - 1) % 5]
  const comma = (n) => n.toLocaleString('ko-KR')
  const tidy = (n) => String(Math.round(n * 10) / 10)
  const value = (kind, n) => kinds[kind][1] + tidy(n) + kinds[kind][2]
  const effect = (kind, n) => kinds[kind][0] + ' ' + value(kind, n)
  const info = (id) => {
    const f = family(id),
      g = (id - 1) % 5
    return { id, name: f.names[g], grade: g, goal: f.goals[g], kind: f.kind, need: f.label + ' ' + comma(f.goals[g]) + f.unit, effect: effect(f.kind, amount(id)) }
  }
  const met = (id) => family(id).value() >= family(id).goals[(id - 1) % 5]
  const ids = Array.from({ length: total }, (_, i) => i + 1)
  const has = (id) => D.done.includes(id)

  let sums = {}
  function count() {
    sums = {}
    for (const id of D.done) sums[family(id).kind] = (sums[family(id).kind] || 0) + amount(id)
  }
  // 업적 합계와 착용한 칭호의 효과를 더한 값이다. 모든 게임 계산식이 이 값을 쓴다.
  const boost = (kind) => (sums[kind] || 0) + (window.Awards.effects(window.Awards.equipped())[kind] || 0)

  function check() {
    const level = Math.max(0, ...Object.values(S.raid.items).map((item) => item.level))
    if (level > tally('level')) D.tally.level = level
    const fresh = ids.filter((id) => !has(id) && met(id))
    if (!fresh.length) return []
    D.done = [...D.done, ...fresh].sort((a, b) => a - b)
    count()
    return fresh
  }
  // 운영자가 부여하거나 거둔다. 기록으로 달성한 업적은 거둬도 다음 확인 때 다시 달성된다.
  function grant(id, on) {
    if (!Number.isInteger(id) || id < 1 || id > total || has(id) === on) return
    D.done = (on ? [...D.done, id] : D.done.filter((x) => x !== id)).sort((a, b) => a - b)
    count()
  }
  const bits = () => ids.map((id) => (has(id) ? 1 : 0)).join('')
  D.done = D.done.filter((id) => id >= 1 && id <= total)
  count()
  check()

  // 등급마다 꽃잎 수와 빛깔이 달라지는 메달. 뜻은 버튼의 이름으로 읽어 준다.
  const colors = [
    ['#c9ee8d', '#7dbb4a', '#3f7a33'],
    ['#ffc793', '#d5854a', '#87461f'],
    ['#f7fbff', '#b3c6d3', '#5f7888'],
    ['#fff0a0', '#f3b730', '#9a5f10'],
    ['#ecd6ff', '#a06be8', '#54309b'],
  ]
  function medal(grade) {
    const [light, base, dark] = colors[grade]
    const n = 7 + grade * 2
    const ring = Array.from({ length: n * 2 }, (_, i) => {
      const a = (i * Math.PI) / n - Math.PI / 2,
        r = i % 2 ? 19.2 - grade * 0.4 : 23
      return (32 + Math.cos(a) * r).toFixed(1) + ' ' + (28 + Math.sin(a) * r).toFixed(1)
    }).join('L')
    const ribbon = grade > 1 ? `<path d="M21 43L15 60L23 57L28 62L32 47L36 62L41 57L49 60L43 43Z" fill="${dark}"/>` : ''
    const crown = grade === 4 ? '<path d="M21 9L19 -1L27 4L32 -4L37 4L45 -1L43 9Z" fill="#ffd44d" stroke="#8a5410" stroke-width="2"/>' : ''
    const box = document.createElement('span')
    box.className = 'medal grade-' + grade
    box.ariaHidden = 'true'
    box.innerHTML = `<svg viewBox="4 -6 56 70" stroke-linejoin="round">${ribbon}<path d="M${ring}Z" fill="${base}" stroke="${dark}" stroke-width="2.6"/>
      <circle cx="32" cy="28" r="14.5" fill="${light}" stroke="${dark}" stroke-width="1.6"/>
      <path d="M24 26Q24 38 32 41Q40 38 40 26Z" fill="${base}" stroke="${dark}" stroke-width="2"/><path d="M22 26Q22 18 32 18Q42 18 42 26Z" fill="${dark}"/><path d="M32 18V14" stroke="${dark}" stroke-width="3" stroke-linecap="round"/>
      <path d="M27.5 29Q28 34 31 36" fill="none" stroke="${light}" stroke-width="2" stroke-linecap="round"/>${crown}</svg>`
    return box
  }

  const el = (parent, tag, cls = '', text) => {
    const e = document.createElement(tag)
    e.className = cls
    if (text != null) e.textContent = text
    parent.append(e)
    return e
  }
  // 분야마다 기록을 쌓으러 가는 곳. families와 순서가 같다.
  const goals = [
    'farm', 'farm', 'farm', 'farm', 'rest',
    'orders', 'town', 'neighbors', 'oven', 'goals',
    'pond', 'pit', 'moss', 'garden', 'kitchen',
    'port', 'raid', 'smith', 'raid', 'channel',
    'vault', 'vault', 'vault', 'lair', 'raid',
  ]
  let tab = 0
  const chosen = {}
  const chips = (parent, list) => {
    const box = el(parent, 'div', 'feat-chips')
    for (const [kind, n] of list) {
      const chip = el(box, 'span', '', kinds[kind][0] + ' ')
      el(chip, 'b', '', value(kind, n))
    }
  }
  const owned = () => Object.keys(kinds).filter((k) => sums[k]).map((k) => [k, sums[k]])
  function draw(body, repaint) {
    const top = el(body, 'section', 'feat-summary')
    const ring = el(top, 'div', 'feat-ring')
    ring.style.setProperty('--part', (100 * D.done.length) / total + '%')
    el(ring, 'b', '', D.done.length)
    el(ring, 'small', '', '/ ' + total)
    const text = el(top, 'div')
    el(text, 'span', '', '달성하면 자동 적용')
    el(text, 'small', '', '업적 효과는 모두 겹쳐서 쌓여요.')
    const shelf = el(text, 'div', 'feat-grades')
    grades.forEach((name, g) => {
      const item = el(shelf, 'span')
      item.title = name + ' 등급'
      item.append(medal(g))
      el(item, 'b', '', D.done.filter((id) => (id - 1) % 5 === g).length)
      item.ariaLabel = name + ' 등급 ' + item.textContent + '개'
    })
    if (D.done.length) chips(body, owned())
    const nav = el(body, 'div', 'honor-tabs')
    groups.forEach((name, i) => {
      const b = el(nav, 'button', '', name)
      b.ariaPressed = String(tab === i)
      b.onclick = () => {
        tab = i
        repaint()
      }
    })
    families.slice(tab * 5, tab * 5 + 5).forEach((f, k) => {
      const first = (tab * 5 + k) * 5 + 1
      const all = [0, 1, 2, 3, 4].map((g) => first + g)
      const next = all.find((id) => !has(id))
      const pick = chosen[first] ?? next ?? all[4]
      const card = el(body, 'section', 'feat-card' + (next ? '' : ' complete'))
      const head = el(card, 'div', 'feat-head')
      head.append(f.icon())
      const title = el(head, 'div')
      el(title, 'span', '', f.label)
      el(title, 'small', '', kinds[f.kind][0] + ' 효과')
      el(head, 'b', '', comma(f.value()) + f.unit)
      const row = el(card, 'div', 'feat-medals')
      for (const id of all) {
        const x = info(id)
        const b = el(row, 'button', 'feat-medal' + (has(id) ? ' won' : ''))
        b.dataset.feat = id
        b.ariaPressed = String(id === pick)
        b.ariaLabel = x.name + ', ' + grades[x.grade] + ' 등급, ' + (has(id) ? '달성' : '미달성')
        b.append(medal(x.grade))
        el(b, 'small', '', value(f.kind, amount(id)))
        b.onclick = () => {
          chosen[first] = id
          repaint()
        }
      }
      const x = info(pick)
      const detail = el(card, 'div', 'feat-detail' + (has(pick) ? ' won' : ''))
      const line = el(detail, 'div')
      el(line, 'b', '', x.name)
      el(line, 'span', '', has(pick) ? '적용 중' : grades[x.grade])
      el(detail, 'small', '', x.need + ' · ' + x.effect)
      if (!has(pick)) {
        const bar = el(detail, 'progress')
        bar.max = x.goal
        bar.value = Math.min(x.goal, f.value())
        bar.ariaLabel = x.name + ' 진행도'
        const where = goals[tab * 5 + k],
          b = el(detail, 'button', 'green fd-visit', window.Finder.places[where].name + ' 가기')
        b.onclick = () => window.Finder.visit(where)
      }
    })
  }
  return {
    boost, check, grant, bits, draw, medal, info, has, effect, owned, chips, grades, groups, families, total,
    size: () => D.done.length,
    key: () => [tab, D.done.length, ...families.slice(tab * 5, tab * 5 + 5).map((f) => f.value())].join(),
  }
})()
