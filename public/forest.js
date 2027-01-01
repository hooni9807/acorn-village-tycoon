// 새 콘텐츠는 기존 브라우저 저장 데이터에 덧붙인다.
;(() => {
  const panel = $('#forest')
  const F = (S.forest ??= {
    intro: false,
    learned: false,
    items: {},
    found: {},
    beds: [null, null, null],
    animals: [0, 0],
    tools: [0, 0, 0],
    bond: [0, 0, 0],
    talk: [0, 0, 0],
    gifts: [0, 0, 0],
    depth: 1,
    rocks: [],
    energy: 6,
    rest: now(),
    festival: 0,
    rebuilt: 0,
    catch: 0,
    cooked: 0,
    gate: 0,
  })
  const seasons = ['봄', '여름', '가을', '겨울']
  const season = () => Math.floor((day() - 1) / 4) % 4
  const names = (window.trailItems = {
    fish: '버들붕어',
    trout: '노을송어',
    moon: '별빛잉어',
    ore: '철광석',
    gem: '달수정',
    gold: '금광석',
    herb: '솔잎',
    berry: '산딸기',
    wood: '참나무',
    carrot: '당근',
    corn: '옥수수',
    pumpkin: '단호박',
    egg: '달걀',
    milk: '우유',
    pie: '숲 파이',
    soup: '강가 스튜',
  })
  const values = [18, 36, 95, 9, 65, 42, 6, 10, 8, 14, 21, 33, 22, 35, 145, 130]
  const items = Object.keys(names)
  window.trailValues = Object.fromEntries(items.map((k, i) => [k, values[i]]))
  const get = (k) => F.items[k] || 0
  function gain(k, n = 1) {
    F.items[k] = get(k) + n
    if (n > 0) F.found[k] = true
  }
  // 업적과 칭호의 덤 확률. 탐험에서 재료를 얻을 때마다 하나를 더 얻을 수 있다.
  function lucky(k) {
    if (!boost('trail') || Math.random() * 100 >= boost('trail')) return ''
    gain(k)
    return ' · 덤 +1'
  }
  const can = (recipe) => Object.entries(recipe).every(([k, n]) => get(k) >= n)
  const payItems = (recipe) => Object.entries(recipe).forEach(([k, n]) => gain(k, -n))
  // 모자란 재료를 누르면 얻는 곳으로 데려간다.
  const ingredients = (recipe, title, verb, note = '') => {
    const box = node('span', 'recipe-line', note)
    window.Finder.chips(box, { title, verb, want: recipe, back: ['trail', screen] })
    return box
  }
  const pick = (list) => list[Math.floor(Math.random() * list.length)]
  const areas = [
    '숲길 지도',
    '물안개 연못',
    '수정 동굴',
    '이끼숲',
    '계절 텃밭',
    '햇살 목장',
    '숲 공방',
    '이웃 마당',
    '마을 회관',
    '배낭과 도감',
    '마을 우체통',
  ]
  let screen = 0,
    feedback = '',
    lesson = -1,
    cast = null,
    raf = 0,
    scenery = '',
    lastSeason = -1
  const explore = button($('footer'), 0, '탐험', () => open(0))
  explore.id = 'to-forest'
  Paint.item(9, explore.firstChild)
  const node = (tag, cls, txt) => {
    let el = document.createElement(tag)
    el.className = cls || ''
    if (txt !== undefined) el.textContent = txt
    return el
  }
  function action(parent, text, fn, cls = 'green', ok = true) {
    const btn = node('button', cls, text)
    btn.disabled = !ok
    btn.onclick = fn
    parent.append(btn)
    return btn
  }
  function text(parent, str, tag = 'p', cls = '') {
    let el = node(tag, cls, str)
    parent.append(el)
    return el
  }
  function cover(kind) {
    if (kind === 'guide') {
      const photo = node('img', 'cover portrait')
      photo.src = 'art/compact/welcome.webp'
      photo.alt = '숲지기 토리가 손을 흔들며 반겨요'
      panel.append(photo)
      return
    }
    let cv = node('canvas', 'cover')
    const trail = node('div', 'trail-scene')
    trail.append(cv)
    Actors.scene(trail, kind)
    panel.append(trail)
    scenery = kind
    lastSeason = season()
    Art.paint(cv, kind, lastSeason)
  }
  function dispose() {
    cancelAnimationFrame(raf)
    cast = null
    window.lessonActive = false
    lesson = -1
    scenery = ''
    feedback = ''
  }
  // 재료 안내에서 지도로 복귀하면 closePanel을 거치지 않고 닫힐 수도 있다.
  panel.addEventListener('close', () => {
    if (!panel.open && lesson < 0 && !window.lessonActive) dispose()
  })
  panel.addEventListener('cancel', (e) => {
    e.preventDefault()
    closePanel()
  })
  function closePanel() {
    if (lesson >= 0) F.intro = true
    if (lesson >= 0) arrival = now() + 7000
    dispose()
    panel.close()
    save()
    render()
  }
  function open(id) {
    dispose()
    screen = id
    if (!panel.open) panel.showModal()
    draw()
    panel.scrollTop = 0
  }
  function guide(n) {
    lesson = n
    scenery = ''
    window.lessonActive = true
    if (!panel.open) panel.showModal()
    panel.replaceChildren()
    if (n === 0 || n === 5) cover('guide')
    const paper = node('div', 'paper')
    panel.append(paper)
    if (n === 0) {
      text(paper, '숲지기 토리의 초대', 'div', 'ribbon')
      text(paper, '도토리 마을에 어서 와!', 'h2')
      text(paper, '').innerHTML =
        '난 숲지기 토리야. 도토리 한 알로<br>우리 마을의 첫 주문을 채워 볼까?'
      const flex = text(paper, '', 'div', 'flex')
      action(flex, '같이 배우기  ›', () => guide(1), 'cta')
      action(flex, '바로 시작', closePanel, '')
      text(paper, '탐험 → 다시 배우기에서 언제든 만날 수 있어.', 'small').style.marginTop = '14px'
    } else if (n === 5) {
      text(paper, '첫 주문 완료', 'div', 'ribbon')
      text(paper, '이제 마을은 네 손에!', 'h2')
      text(paper, feedback + ' 농장에서 직접 키우거나 탐험에서 새 친구를 만나 봐.')
      let flex = text(paper, '', 'div', 'flex')
      action(
        flex,
        '농장으로',
        () => {
          closePanel()
          moveTo(false)
        },
        'cta',
      )
      action(flex, '탐험하기', () => open(0), '')
    } else {
      text(paper, '연습 밭　' + n + ' / 4', 'small')
      const meter = text(paper, '', 'div', 'meter')
      text(meter, '', 'div').style.width = n * 25 + '%'
      text(paper, ['', '도토리 심기', '새싹에 물 주기', '도토리 수확', '첫 주문 보내기'][n], 'h2')
      text(
        paper,
        [
          '',
          '빈 밭에서 종자를 골라 봐. 산도토리는 무료야!',
          '한 그루에 한 번, 물을 주면 5초 빨리 자라. 농장에선 병충해도 살펴봐!',
          '도토리가 열렸어! 수확한 뒤에는 다시 심을 수 있어.',
          '다람쥐 상점에서 도토리 4개를 찾고 있어. 경영에서 주문서를 열어 납품해 봐.',
        ][n],
      )
      if (n < 4) {
        let b = action(
          paper,
          '',
          () => {
            beep()
            guide(n + 1)
          },
          'practice',
        )
        let cv = node('canvas')
        tile(cv, [0, 0, 2, 4][n])
        b.append(cv, node('span', '', ['', '＋ 심기', '물 주기', '수확 +4'][n]))
      } else {
        const row = text(paper, '', 'div', 'line')
        row.append(Art.icon(0))
        text(row, '다람쥐 상점', 'div').append(node('small', '', '도토리 4 / 4'))
        action(row, '납품하기', () => {
          feedback = F.learned ? '연습을 마쳤어!' : '첫 납품 보상 68골드를 받았어!'
          if (!F.learned) S.gold += 68
          F.intro = F.learned = true
          save()
          beep()
          guide(5)
        })
      }
      action(text(paper, '', 'div', 'flex'), '연습 그만하기', closePanel, 'quiet')
    }
    panel.scrollTop = 0
  }
  function result(msg) {
    feedback = msg
    beep()
    save()
    render()
    draw()
  }
  function strip(parent, keys) {
    let s = text(parent, '', 'div', 'strip')
    keys.forEach((k) => {
      let v = text(s, '', 'span')
      v.append(Art.icon(k), names[k] + ' ' + get(k))
    })
  }
  function row(parent, id, label, sub, verb, fn, ok = true) {
    let line = text(parent, '', 'div', 'line')
    line.append(Art.icon(id))
    text(line, label, 'div').append(sub instanceof Node ? sub : node('small', '', sub))
    return action(line, verb, fn, 'green', ok)
  }
  function draw() {
    let scroll = panel.scrollTop
    const refocus = keepFocus(panel)
    panel.dataset.screen = screen
    panel.replaceChildren()
    scenery = ''
    let bar = text(panel, '', 'div', 'bar')
    action(bar, screen ? '‹ 지도' : '닫기', () => (screen ? open(0) : closePanel()), screen ? '' : 'at-end')
    text(bar, areas[screen], 'div')
    text(bar, won(S.gold), 'span', 'cash')
    if ([1, 2, 3, 4, 5].includes(screen))
      cover(
        screen === 1
          ? 'pond'
          : screen === 2
            ? 'mine'
            : screen === 3
              ? 'forest'
              : screen === 4
                ? 'garden'
                : 'animals',
      )
    const p = text(panel, '', 'div', 'paper')
    if (feedback) text(p, feedback, 'section', 'feedback').role = 'status'
    ;[hub, pond, mine, forest, garden, ranch, workshop, neighbors, hall, bag, mail][screen](p)
    if (screen)
      action(
        text(p, '', 'div', 'flex'),
        '마을로 돌아가기',
        () => {
          closePanel()
          moveTo(true)
        },
        'quiet',
      )
    refocus()
    panel.scrollTop = scroll
    tick()
  }
  function hub(p) {
    text(p, '', 'p', 'calendar')
    let cards = text(p, '', 'div', 'cards')
    const icons = ['rod', 'pick', 'herb', 'carrot', 4, 'soup', 1, 'star', 'compass']
    const labels = ['낚시', '채굴', '채집', '텃밭', '목장', '공방', '이웃', '회관', '배낭']
    const info = [
      F.catch + '마리',
      F.depth + '층',
      '나무와 열매',
      F.beds.some((x) => x && x.end <= now()) ? '수확 가능' : '작물 3종',
      F.animals.some((x) => x > 0 && x <= now()) ? '수령 가능' : '닭과 젖소',
      '요리와 제작',
      '친구 3명',
      '복원 ' + F.rebuilt + '/3',
      Object.keys(F.found).length + '/' + items.length + '종',
    ]
    labels.forEach((label, i) => {
      let b = action(cards, '', () => open(i + 1), '')
      b.append(Art.icon(icons[i]), label, node('small', '', info[i]))
    })
    const flex = text(p, '', 'div', 'flex')
    action(flex, '다시 배우기', () => guide(0), 'quiet')
    action(flex, '오늘의 부탁과 배지', () => open(10), '')
  }
  function pond(p) {
    strip(p, ['fish', 'trout', 'moon'])
    text(p, '찌를 던지고 빨간 바늘이 초록 칸에 오면 낚아채세요.')
    const track = text(p, '', 'div', 'track')
    const target = text(track, '', 'div')
    target.id = 'target'
    const pointer = text(track, '', 'div')
    pointer.id = 'cursor'
    let area = cast || { left: 36, width: 28 + F.tools[0] * 6 + (travelsWith(0) ? 8 : 0) }
    target.style.left = area.left + '%'
    target.style.width = area.width + '%'
    const flex = text(p, '', 'div', 'flex')
    const play = action(
      flex,
      cast ? '낚아채기' : '찌 던지기',
      () => {
        Actors.act('fish')
        if (!cast) {
          cast = {
            width: area.width,
            left: 10 + Math.random() * (80 - area.width),
            time: performance.now(),
            x: 0,
          }
          feedback = ''
          draw()
          return
        }
        let success = cast.x >= cast.left && cast.x <= cast.left + cast.width
        cast = null
        cancelAnimationFrame(raf)
        if (!success) return result('물고기가 달아났어요. 다시 도전해 보세요!')
        const chance = Math.random()
        let k =
          chance < 0.06 + F.tools[0] * 0.05 + (rain() ? 0.1 : 0)
            ? 'moon'
            : chance < 0.5
              ? 'trout'
              : 'fish'
        gain(k,2)
        F.catch += 2
        recordTask('fish')
        result(names[k] + ' 두 마리를 낚았어요!' + lucky(k))
      },
      'cta',
    )
    play.dataset.get = 'fish trout moon pearl'
    if (cast) {
      function tick(t) {
        if (!cast) return
        cast.x = 50 - 50 * Math.cos((t - cast.time) / 540)
        pointer.style.left = cast.x + '%'
        raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
      play.focus({ preventScroll: true })
    }
    text(
      p,
      '낚싯대 ' + (F.tools[0] + 1) + '단계 · 비가 오면 별빛잉어 확률이 올라가요.',
      'small',
    ).style.marginTop = '12px'
  }
  function recharge() {
    const n = Math.floor((now() - F.rest) / 6000)
    if (n > 0) {
      F.rest += n * 6000
      F.energy = Math.min(6, F.energy + n)
    }
  }
  function mine(p) {
    recharge()
    if (!F.rocks.length) {
      F.rocks = [
        'step',
        'gem',
        'gold',
        'ore',
        'ore',
        'ore',
        'ore',
        'ore',
        'gold',
        'bug',
        'bug',
        'ore',
      ].map((k) => ({ k, seen: false }))
      for (let i = 11; i > 0; i--) {
        let j = Math.floor(Math.random() * (i + 1))
        ;[F.rocks[i], F.rocks[j]] = [F.rocks[j], F.rocks[i]]
      }
      save()
    }
    text(p, '', 'p', 'energy')
    const box = text(p, '', 'div', 'stones')
    F.rocks.forEach((rock, i) => {
      let b = action(
        box,
        '',
        () => {
          recharge()
          if (!F.energy) return result('힘을 모으는 중이에요. 6초마다 기력이 1씩 차요.')
          if (F.energy === 6) F.rest = now()
          F.energy--
          Actors.act('mine')
          rock.seen = true
          if (rock.k === 'step') return result('사다리 발견! 더 캐거나 아래층으로 내려가세요.')
          if (rock.k === 'bug') {
            F.energy = Math.max(0, F.energy - 1)
            return result('돌벌레를 피해 달렸어요. 기력 1 추가 소모!')
          }
          const n = 3 + Number(travelsWith(1)) + F.tools[1] + Math.floor(F.depth / 5)
          gain(rock.k, n)
          recordTask('mine')
          result(names[rock.k] + ' +' + n + lucky(rock.k))
        },
        '',
        !rock.seen,
      )
      b.ariaLabel = i + 1 + '번 바위'
      if (!rock.seen) b.append(Art.icon('ore'))
      else if (names[rock.k]) b.append(Art.icon(rock.k))
      else b.textContent = rock.k === 'step' ? '사다리' : '돌벌레'
    })
    const flex = text(p, '', 'div', 'flex')
    action(
      flex,
      '아래층으로',
      () => {
        F.depth++
        F.rocks = []
        result('지하 ' + F.depth + '층에 도착했어요')
      },
      'green',
      F.rocks.some((r) => r.seen && r.k === 'step'),
    )
    action(
      flex,
      '산딸기 먹기 (' + get('berry') + ')',
      () => {
        gain('berry', -1)
        F.energy = Math.min(6, F.energy + 3)
        result('기력 3 회복!')
      },
      '',
      get('berry') > 0 && F.energy < 6,
    )
    text(p, '바위 속 사다리를 찾아요. 5층마다 광물 수확량이 늘어요.', 'small').style.marginTop =
      '10px'
  }
  function forest(p) {
    strip(p, ['wood', 'berry', 'herb'])
    text(p, '채집할 곳을 골라요. 길에서 다른 재료를 발견할 때도 있어요.')
    const cards = text(p, '', 'div', 'cards')
    ;['wood', 'berry', 'herb'].forEach((k, i) => {
      let b = action(
        cards,
        '',
        () => {
          if (now() < F.gate) return
          const n = 4 + Number(travelsWith(2)) + F.tools[2] + (season() === i ? 1 : 0)
          F.gate = now() + 3500
          Actors.act('gather')
          recordTask('gather')
          gain(k, n)
          let msg = names[k] + ' +' + n + lucky(k)
          if (Math.random() < 0.3) {
            const extra = pick(['berry', 'wood', 'herb'])
            gain(extra)
            msg += ' · ' + names[extra] + '도 발견!'
          }
          result(msg)
        },
        'gather',
      )
      b.dataset.get = k + ' sap'
      b.append(Art.icon(k), ['통나무길', '열매 덤불', '소나무숲'][i], node('small', '', names[k]))
    })
    text(p, '', 'p', 'trail').style.marginTop = '14px'
  }
  const crops = ['carrot', 'corn', 'pumpkin']
  function garden(p) {
    strip(p, crops)
    text(p, '기본 4개, 제철 작물은 6개를 수확해요. 겨울에는 모두 6개예요.')
    F.beds.forEach((bed, i) => {
      if (bed) {
        let b = row(
          p,
          bed.k,
          i + 1 + '번 밭 · ' + names[bed.k],
          bed.qty + '개 자라는 중',
          '수확',
          () => {
            if (now() < bed.end) return
            gain(bed.k, bed.qty)
            Actors.act('gather')
            recordTask('crop')
            F.beds[i] = null
            result(names[bed.k] + ' +' + bed.qty + lucky(bed.k))
          },
        )
        b.dataset.get = bed.k + ' wheat'
        b.dataset.ready = bed.end
        b.dataset.verb = '수확'
        b.dataset.grown = bed.qty
      } else {
        let wrap = text(p, '', 'div', 'line')
        text(wrap, i + 1 + '번', 'div')
        crops.forEach((k, j) => {
          let b = action(
            wrap,
            names[k],
            () => {
              Actors.act('plant')
              F.beds[i] = {
                k,
                end:
                  now() +
                  ([15000, 24000, 36000][j] / (F.rebuilt >= 2 ? 2 : 1)) *
                    (travelsWith(3) ? 0.7 : 1),
                qty: season() === j || season() === 3 ? 6 : 4,
              }
              result(names[k] + ' 씨앗을 심었어요.')
            },
            season() === j || season() === 3 ? 'green' : '',
          )
          b.dataset.get = k
          b.style.paddingInline = '6px'
        })
      }
    })
    text(p, '씨앗 무료 · 배낭에서 판매하거나 공방에서 요리하세요.', 'small')
  }
  function ranch(p) {
    strip(p, ['egg', 'milk', 'herb'])
    ;['egg', 'milk'].forEach((k, i) => {
      const t = F.animals[i],
        cost = [90, 180][i],
        name = ['병아리 콩', '젖소 두부'][i]
      let btn = row(
        p,
        i + 4,
        name,
        t === 0 ? '입양하고 먹이를 주세요' : t === -1 ? ingredients({ herb: 1 }, name + '의 먹이', '먹이 주러') : names[k] + ' 준비 중',
        !t ? cost + '골드' : t === -1 ? '먹이 주기' : '받기',
        () => {
          if (t === 0) {
            if (S.gold < cost) return result('골드가 부족해요.')
            S.gold -= cost
            F.animals[i] = -1
            return result(name + '와 가족이 됐어요!')
          }
          if (t === -1) {
            Actors.act('gather')
            gain('herb', -1)
            F.animals[i] = now() + [18000, 30000][i] * (travelsWith(4) ? 0.5 : 1)
            return result('배부르게 먹고 쉬고 있어요.')
          }
          if (now() >= t) {
            gain(k, 4)
            F.animals[i] = -1
            Actors.act('gather')
            recordTask('ranch')
            result(names[k] + ' +4' + lucky(k))
          }
        },
        !t ? S.gold >= cost : t === -1 ? get('herb') > 0 : true,
      )
      btn.dataset.get = k + ' wheat'
      if (t === 0) btn.dataset.cost = cost
      if (t > 0) {
        btn.dataset.ready = t
        btn.dataset.verb = '받기'
      }
    })
    text(p, '먹이는 이끼숲에서 채집해요. 한 번 먹이면 네 개씩 얻어요.')
  }
  const recipes = [
    ['pie', { egg: 1, milk: 1, berry: 2, pumpkin: 1 }],
    ['soup', { fish: 1, carrot: 1, corn: 1, herb: 1 }],
  ]
  function workshop(p) {
    text(p, '요리는 선물하거나 배낭에서 판매할 수 있어요.')
    recipes.forEach(([k, r]) =>
      row(
        p,
        k,
        names[k],
        ingredients(r, names[k], '요리하러'),
        '요리',
        () => {
          payItems(r)
          gain(k)
          F.cooked++
          recordTask('cook')
          result(names[k] + ' 완성!')
        },
        can(r),
      ),
    )
    ;['rod', 'pick', 'herb'].forEach((id, i) => {
      let n = F.tools[i],
        r = { wood: 3 + n * 2, ore: 2 + n * 2 }
      if (n) r.gold = 2
      let title = ['낚싯대', '곡괭이', '채집 바구니'][i]
      row(
        p,
        id,
        title + ' ' + (n + 1) + '단계',
        n === 2 ? '강화 완료' : ingredients(r, title, '강화하러'),
        n === 2 ? '최고 단계' : '강화',
        () => {
          payItems(r)
          F.tools[i]++
          result(
            [
              '낚시 성공 구간이 넓어졌어요!',
              '한 번에 광석을 하나 더 캐요!',
              '재료를 하나 더 얻어요!',
            ][i],
          )
        },
        n < 2 && can(r),
      )
    })
  }
  const friends = [
    [
      '우체부 루루',
      'berry',
      '숲에 편지를 전하다가 달콤한 향을 맡았어.',
      '산딸기 덤불 아래 네 편지를 숨겨 뒀어!',
    ],
    [
      '등대지기 마루',
      'gem',
      '달수정을 깎아 등대를 다시 밝히고 싶어.',
      '빛이 멀리 닿는 건 네 덕분이야.',
    ],
    [
      '요리사 밤이',
      'pie',
      '할머니가 해 주시던 숲 파이가 생각나.',
      '오늘 저녁은 네 자리를 비워 둘게.',
    ],
  ]
  function neighbors(p) {
    text(p, '이야기와 선물은 하루에 한 번씩 할 수 있어요.')
    friends.forEach(([name, k, a, b], i) => {
      let line = text(p, '', 'div', 'line')
      line.append(Art.icon(i + 1))
      const info = text(line, name, 'div')
      info.append(node('small', '', '♥ ' + F.bond[i] + (get(k) ? ' · ' + names[k] + ' ' + get(k) + '개' : '')))
      if (!get(k) && F.gifts[i] !== day()) info.append(ingredients({ [k]: 1 }, name + '의 선물', '선물하러'))
      action(
        line,
        '대화',
        () => {
          F.talk[i] = day()
          recordTask('talk')
          F.bond[i]++
          result(name + ' 『' + (F.bond[i] >= 4 ? b : a) + '』')
        },
        '',
        F.talk[i] !== day(),
      )
      action(
        line,
        '선물',
        () => {
          gain(k, -1)
          F.gifts[i] = day()
          recordTask('gift')
          F.bond[i] += travelsWith(5) ? 5 : 3
          S.gold += 30
          result('호감도 +' + (travelsWith(5) ? 5 : 3) + ' · 답례 30골드!')
        },
        'green',
        F.gifts[i] !== day() && get(k) > 0,
      )
    })
    text(p, '호감도 합계 12를 달성하면 등대를 복원할 수 있어요.', 'small')
  }
  const restoration = [
    ['나루터 수리', { wood: 6, ore: 2 }, '손님마다 입장 수입 +3'],
    ['온실 유리 교체', { gem: 2, gold: 3, corn: 2 }, '텃밭 성장 시간 절반'],
    ['달빛 등대 점등', { moon: 1, pie: 1, soup: 1 }, '호감도 합계 12 필요 · 마을 매력 +15'],
  ]
  function hall(p) {
    text(p, '마을 복원 ' + F.rebuilt + ' / 3　·　호감도 ' + F.bond.reduce((a, b) => a + b, 0))
    const meter = text(p, '', 'div', 'meter')
    text(meter, '', 'div').style.width = (100 * F.rebuilt) / 3 + '%'
    restoration.forEach(([name, r, benefit], i) => {
      let done = F.rebuilt > i
      row(
        p,
        ['wood', 'gem', 'star'][i],
        name,
        done ? benefit : ingredients(r, name, '복원하러', benefit),
        done ? '완료' : '복원',
        () => {
          payItems(r)
          F.rebuilt++
          S.gold += 100 * (i + 1)
          rebuild()
          result(name + ' 완료! +' + 100 * (i + 1) + '골드')
        },
        F.rebuilt === i && can(r) && (i < 2 || F.bond.reduce((a, b) => a + b, 0) >= 12),
      )
    })
    let period = Math.floor((day() - 1) / 4) + 1
    let r = [
      { carrot: 2, berry: 2 },
      { corn: 2, trout: 1 },
      { pumpkin: 2, egg: 1 },
      { milk: 1, herb: 2 },
    ][season()]
    row(
      p,
      'star',
      ['새싹 소풍', '여울 장터', '보름달 잔치', '눈꽃 축제'][season()],
      F.festival === period ? '다음 계절에 또 만나요' : ingredients(r, '계절 축제', '출품하러'),
      F.festival === period ? '참여 완료' : '출품',
      () => {
        if (period !== Math.floor((day() - 1) / 4) + 1) return draw()
        F.festival = period
        payItems(r)
        S.gold += 180
        result('계절 축제 출품 보상 +180골드!')
      },
      F.festival !== period && can(r),
    )
    text(p, '계절마다 한 번 출품하면 180골드를 받아요.', 'small')
  }
  // 매일 바뀌는 마을 소식과 영구 기록. 같은 날에는 한 번만 정산한다.
  const jobs = [
    ['여울 소풍 도시락', { fish: 1, berry: 1 }],
    ['광부들의 저녁', { carrot: 2, egg: 1 }],
    ['풍차 지붕 수리', { wood: 4, ore: 2 }],
    ['달빛 우체국 간식', { milk: 1, corn: 1 }],
    ['숲속 결혼식 연회', { pie: 1, trout: 1 }],
    ['아기 새의 첫 둥지', { wood: 2, herb: 3 }],
    ['마을 종탑 수리', { gold: 2, gem: 1 }],
    ['눈꽃 등산대 식량', { soup: 1, pumpkin: 1 }],
  ]
  function mail(p) {
    const today = day()
    const [name, needs] = jobs[(today - 1) % jobs.length]
    const reward =
      40 + Object.entries(needs).reduce((v, [k, n]) => v + n * values[items.indexOf(k)], 0)
    text(p, '오늘의 부탁 · 내일까지 남은 시간', 'p')
    text(p, '', 'div', 'deadline')
    row(
      p,
      0,
      name,
      F.delivery === today ? '고마워요! 내일 새 부탁이 와요' : ingredients(needs, name, '전하러'),
      F.delivery === today ? '완료' : reward + '골드',
      () => {
        if (today !== day()) return draw()
        payItems(needs)
        S.gold += reward
        F.delivery = today
        F.deliveries = (F.deliveries || 0) + 1
        result('마을 부탁 완료! +' + reward + '골드')
      },
      F.delivery !== today && can(needs),
    )
    text(p, '숲지기 배지', 'h2')
    const achievements = [
      ['rod', '강의 달인', F.catch, 10, '물고기 잡기'],
      ['pick', '바위 너머', F.depth, 5, '동굴 층수'],
      ['soup', '주방장', F.cooked, 3, '요리 완성'],
      ['heart', '마을 단짝', Math.max(...F.bond), 8, '한 이웃과 쌓은 호감도'],
      ['compass', '숲의 기록가', Object.keys(F.found).length, 16, '도감 채우기'],
      ['wood', '심부름꾼', F.deliveries || 0, 4, '마을 부탁 완료'],
      ['star', '빛을 이은 사람', F.rebuilt, 3, '시설 복원'],
    ]
    F.badges ??= []
    achievements.forEach(([icon, title, current, goal, sub], i) => {
      const done = F.badges.includes(i)
      row(
        p,
        done ? 'star' : icon,
        title,
        sub + ' ' + current + ' / ' + goal,
        done ? '획득' : '100골드',
        () => {
          if (F.badges.includes(i)) return
          S.gold += 100
          F.badges.push(i)
          result(title + ' 배지 획득! +100골드')
        },
        !done && current >= goal,
      )
    })
  }

  function bag(p) {
    text(
      p,
      '발견한 물건 ' +
        Object.keys(F.found).length +
        ' / ' +
        items.length +
        '종 · 요리 ' +
        F.cooked +
        '회',
    )
    ;[...items]
      .sort((a, b) => Number(!!get(b)) - Number(!!get(a)))
      .forEach((k) => {
        const v = values[items.indexOf(k)]
        row(
          p,
          k,
          names[k] + ' × ' + get(k),
          F.found[k] ? '개당 ' + v + '골드' : '아직 발견하지 못했어요',
          '1개 판매',
          () => {
            S.gold += v
            gain(k, -1)
            result(names[k] + ' 판매 +' + v + '골드')
          },
          get(k) > 0,
        )
      })
  }
  const remaining = (t) => Math.max(0, Math.ceil((t - now()) / 1000))
  let lastDay = day()
  function tick() {
    const time = remaining(S.start + day() * 90000)
    $('#day span').textContent =
      seasons[season()] + ' ' + (((day() - 1) % 4) + 1) + '일 · ' + (rain() ? '비' : '맑음')
    if (lastDay !== day()) {
      if (Math.floor((lastDay - 1) / 4) % 4 !== season()) {
        scene()
        rebuild()
      }
      lastDay = day()
      if (panel.open && lesson < 0 && [6, 7, 8, 10].includes(screen)) draw()
    }
    const ready =
      F.beds.filter((x) => x && x.end <= now()).length +
      F.animals.filter((t) => t > 0 && t <= now()).length
    let mark = explore.querySelector('.dot')
    if (!ready) mark?.remove()
    else if (!mark) explore.append(node('span', 'dot', ready))
    else mark.textContent = ready
    if (!panel.open) return
    if (lesson >= 0) return
    const set = (q, str) => {
      let el = panel.querySelector(q)
      if (el && el.textContent !== str) el.textContent = str
    }
    set('.cash', won(S.gold))
    panel.querySelectorAll('[data-cost]').forEach((b) => (b.disabled = S.gold < b.dataset.cost))
    if (screen === 10) set('.deadline', time + '초')
    if (screen === 0) {
      const state = panel.querySelectorAll('.cards small')
      if (F.beds.some((x) => x && x.end <= now())) state[3].textContent = '수확 가능'
      if (F.animals.some((x) => x > 0 && x <= now())) state[4].textContent = '수령 가능'
    }
    if (screen === 0)
      set(
        '.calendar',
        seasons[season()] +
          ' ' +
          (((day() - 1) % 4) + 1) +
          '일 · ' +
          (rain() ? '비' : '맑음') +
          ' · 내일까지 ' +
          time +
          '초',
      )
    if (screen === 2) {
      recharge()
      if (F.energy === 6 && get('berry') > 0)
        panel.querySelector('.flex button:last-child').disabled = true
      set('.energy', '지하 ' + F.depth + '층 · 기력 ' + F.energy + '/6 · 6초마다 회복')
    }
    if (screen === 3) {
      let secs = remaining(F.gate)
      panel.querySelectorAll('.gather').forEach((b) => (b.disabled = secs > 0))
      set('.trail', secs ? '다음 채집까지 ' + secs + '초' : '바구니 ' + (F.tools[2] + 1) + '단계')
    }
    panel.querySelectorAll('[data-ready]').forEach((b) => {
      let s = remaining(+b.dataset.ready)
      b.disabled = !!s
      b.textContent = s ? s + '초' : b.dataset.verb
      if (b.dataset.grown) b.closest('.line').querySelector('small').textContent = b.dataset.grown + (s ? '개 자라는 중' : '개 다 자랐어요')
    })
    if (scenery && lastSeason !== season()) {
      lastSeason = season()
      Art.paint(panel.querySelector('.cover'), scenery, lastSeason)
    }
  }
  window.openTrail = open
  window.forestTick = tick
  save()
  render()
})()
