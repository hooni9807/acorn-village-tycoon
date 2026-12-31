// 마을 이야기: 처음 시작할 때의 프롤로그, 콘텐츠마다 한 장씩 있는 초보자 퀘스트, 공주를 구한 뒤의 결말.
// 새 마을은 앞 장을 마쳐야 다음 길이 열린다(way.js의 tale). 예전부터 하던 마을은 잠그지 않고 이야기만 고를 수 있다.
window.Story = (() => {
  const panel = $('#story'),
    movie = $('#movie')
  const T = (S.story ??= { vet: !!window.villageAccount.initial, seen: false, done: [], met: '', peak: [], earned: 0, end: false })
  // 첫 안내는 1장이 대신하고, 연습 밭은 탐험의 '다시 배우기'에 남겨 둔다.
  S.forest.intro = true
  const el = (parent, tag, cls = '', text) => {
    const e = document.createElement(tag)
    e.className = cls
    if (text != null) e.textContent = text
    parent?.append(e)
    return e
  }
  const button = (parent, cls, text, run) => {
    const b = el(parent, 'button', cls, text)
    b.type = 'button'
    b.onclick = run
    return b
  }
  const comma = (n) => Math.floor(n).toLocaleString('ko-KR')
  const sum = (list) => list.reduce((a, b) => a + (b || 0), 0)
  const tally = (k) => S.feats.tally[k] || 0
  const st = () => Orchard.stats()
  const tick = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13L10 18L20 6" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`

  // ── 등장인물 ─────────────────────────────
  const animal = (icon, wear) => () => Actors.sprite({ icon, wear })
  const people = {
    me: ['나', () => Actors.sprite()],
    owl: ['부엉이 장로 소담', () => Paint.portIcon(4, true)],
    farm: ['농부 모리', animal(2, '020')],
    bake: ['제빵사 보리', animal(8, '130')],
    dog: ['심부름꾼 두부', animal(5, '330')],
    frog: ['목수 콩이', animal(4, '220')],
    rabbit: ['길잡이 루루', animal(1, '231')],
    cat: ['항구지기 밤이', animal(3, '430')],
    raccoon: ['광부 모카', animal(7, '421')],
    smith: ['대장장이 마루', animal(2, '103')],
    fox: ['점술가 단풍', animal(6, '432')],
    panda: ['온천지기 설기', animal(9, '130')],
    raon: ['라온 공주', () => StoryArt.princess()],
  }

  // ── 열두 장의 퀘스트 ───────────────────────
  // goals: [할 일, 지금까지, 목표, 단위, 바로 가기]. 수치는 여기만 고치면 된다.
  const click = (selector) => () => (shutAll(), $(selector).click())
  const spot = (key) => () => (shutAll(), window.Finder.visit(key))
  const chapters = [
    {
      key: 'farm', place: 'farm', bg: 'friends', who: 'farm', name: '첫 번째 도토리', gold: 60, nuts: 4,
      intro: ['숲지기님, 무사해서 다행이에요! 밤새 그믐의 까마귀들이 곳간을 다 털어 갔어요.', '공주님을 구하러 가려면 여비부터 있어야죠. 우리 농장에서 다시 시작해요.', '나무를 심고, 거두고, 시장에 팔아 100골드를 벌어 봐요!'],
      outro: ['해냈어요! 텅 비었던 곳간에 다시 도토리 냄새가 나요.', '어? 뿌리 밑에서 뭔가 반짝여요. 이건… 깨진 별빛 도토리의 조각이에요!', '귀를 대 보세요. 공주님이 부르던 축제 노래가 들려요. 다른 조각도 마을 어딘가에 있을 거예요.'],
      goals: [
        ['도토리나무 심기', () => st().sow, 2, '그루', spot('farm')],
        ['도토리 거두기', () => st().harvest, 10, '개', spot('farm')],
        ['시장에 도토리 팔기', () => tally('sell'), 5, '개', spot('stall')],
        ['골드 벌기', () => (T.vet ? 1e6 : T.earned), 100, '골드', spot('orders')],
      ],
    },
    {
      key: 'bake', place: 'farm', bg: 'staff', who: 'bake', name: '까마귀도 반한 쿠키', gold: 70, cookies: 2,
      intro: ['킁킁, 도토리네요! 화덕이 식은 뒤로 마을이 너무 조용했어요.', '갓 구운 쿠키 냄새가 나면 숨어 있던 이웃들도 문을 열 거예요.', '쿠키를 굽고, 이웃들의 주문을 두 번 채워 주세요!'],
      outro: ['보세요, 이웃들이 하나둘 나와서 웃고 있어요!', '그런데 창밖에 까마귀 한 마리가 있었어요. 쿠키를 물더니 이걸 떨어뜨리고 갔답니다.', '별빛 조각이에요. 그믐의 부하들도 배가 고팠나 봐요.'],
      goals: [
        ['도토리 쿠키 굽기', () => tally('bake'), 2, '개', spot('oven')],
        ['주문 납품하기', () => S.sold, 2, '건', spot('orders')],
      ],
    },
    {
      key: 'staff', place: 'staff', bg: 'staff', who: 'dog', name: '든든한 일손', gold: 120,
      intro: ['멍! 저도 공주님을 찾고 싶어요. 그런데 숲지기님이 떠나면 농장은 누가 돌봐요?', '직원을 한 명 뽑아 두면 마음 놓고 길을 나설 수 있어요.', '황금 스킬트리에 물을 주면 농장이 더 튼튼해져요. 첫 단계만 키워 봐요!'],
      outro: ['이제 농장은 걱정 없어요! 저는 밤새 발자국을 쫓아가 봤어요.', '까마귀 발자국 옆에 작은 구두 자국이 있었어요. 공주님은 일부러 흔적을 남기신 거예요!', '발자국 끝에서 이 조각을 주웠어요. 받아 주세요.'],
      goals: [
        ['직원 고용하기', () => S.village.staff.filter(Boolean).length + Number(!!S.orchard?.hired), 1, '명', click('#to-staff')],
        ['황금 스킬트리 키우기', () => sum(Object.values(S.skill?.lv || {})), 1, '단계', () => (shutAll(), window.Skill.show())],
      ],
    },
    {
      key: 'album', place: 'album', bg: 'friends', who: 'frog', name: '다시 켜는 마을 불빛', gold: 80, nuts: 6,
      intro: ['개굴, 그믐이 꺼 버린 건 별빛만이 아니야. 마을 화단도 이정표도 엉망이 됐어.', '공주님이 돌아올 때 길을 잃으면 안 되잖아?', '장식 공방에 재료를 하나만 보태 줘. 나머지는 천천히 채우자!'],
      outro: ['좋아, 첫 못을 박았어! 이제 다시 우리 마을 같네.', '부서진 이정표를 들어 올렸더니 별빛 조각이 끼어 있더라.', '이정표가 가리키던 곳은 숲길이야. 거기부터 찾아봐!'],
      goals: [['장식 재료 기부하기', () => sum(S.album.deposits.flatMap((d) => Object.values(d))) + S.album.decor.filter(Boolean).length, 1, '개', click('#to-album')]],
    },
    {
      key: 'trail', place: 'farm', bg: 'trail', who: 'rabbit', name: '숲길에 남은 리본', gold: 120,
      intro: ['쉿, 숲이 뭔가 알고 있어요. 공주님은 숲길을 아주 좋아하셨거든요.', '이끼숲과 연못, 동굴을 차례로 살펴봐요. 여행에 쓸 재료도 모을 수 있어요.', '채집 한 번, 낚시 한 번, 채굴 세 번이면 충분해요!'],
      outro: ['찾았어요! 연못가 갈대에 공주님의 분홍 리본이 묶여 있어요.', '리본 안에는 별빛 조각이 들어 있었어요. 그믐 몰래 숨기신 거예요.', '숲속 세계수라면 공주님이 어디 계신지 보여 줄지도 몰라요.'],
      goals: [
        ['이끼숲에서 채집하기', () => tally('gather'), 1, '번', spot('moss')],
        ['연못에서 낚시하기', () => Math.max(tally('fish'), S.forest.catch || 0), 1, '마리', spot('pond')],
        ['수정 동굴에서 채굴하기', () => tally('mine'), 3, '번', spot('pit')],
      ],
    },
    {
      key: 'tales', place: 'tales', bg: 'tales', who: 'owl', name: '세계수의 꿈', gold: 100, nuts: 10,
      intro: ['호오, 벌써 다섯 조각이나 모았구나. 세계수가 너를 기다리고 있었단다.', '이 나무는 숲에서 일어난 일을 모두 기억하지.', '나무에 출석 도장을 찍으렴. 네 이름을 알려 주면 꿈을 보여 줄 게다.'],
      outro: ['보이느냐? 달이 뜨지 않는 검은 성, 그 꼭대기 새장에 공주가 있구나.', '공주는 울지 않고 노래를 부르고 있어. 네가 오고 있다는 걸 아는 게지.', '세계수가 품고 있던 조각을 주마. 성으로 가는 길은 바다 건너에 있단다.'],
      goals: [['출석 도장 찍기', () => S.tales.stamps, 1, '번', click('#to-tales')]],
    },
    {
      key: 'cafe', place: 'cafe', bg: 'friends', who: 'bake', name: '찻잔 속의 소문', gold: 150,
      intro: ['바다 건너 소식은 여행자들이 가장 잘 알아요. 여행자가 모이는 곳은 역시 카페죠!', '따뜻한 도토리 음료를 두 잔만 대접해 봐요.', '손님의 기분이 좋아지면 이야기보따리도 풀릴 거예요.'],
      outro: ['들었어요? 며칠 전 새장을 실은 검은 배가 항구를 떠났대요!', '손님 한 분이 찻값 대신 이 조각을 두고 가셨어요. 바닷가에서 주웠다네요.', '어서 별빛 항구로 가 보세요!'],
      goals: [['카페 음료 대접하기', () => S.cafe.served, 2, '잔', spot('cafe')]],
    },
    {
      key: 'port', place: 'port', bg: 'port', who: 'cat', name: '병에 담긴 편지', gold: 200,
      intro: ['검은 배라면 나도 봤다옹. 산호 여울 쪽으로 사라졌지.', '배를 한 척 빌려줄 테니 섬까지 다녀와 보라옹.', '화물을 싣고 돌아오면 뱃길도 저절로 익히게 된다옹!'],
      outro: ['돌아왔구나! 그물에 유리병이 하나 걸려 있었다옹.', '“나는 괜찮아요. 수정 동굴의 빛을 따라와 주세요. - 라온” 공주님 글씨다옹!', '병 바닥에는 별빛 조각도 있었지. 수정골로 가는 마차를 불러 두겠다옹.'],
      goals: [['항해하고 화물 받기', () => sum(S.harbor.trips), 1, '번', spot('port')]],
    },
    {
      key: 'crystal', place: 'crystal', bg: 'cave', who: 'raccoon', name: '수정 동굴의 벽화', gold: 300,
      intro: ['잘 왔어. 이 던전 깊은 곳에 아주 오래된 벽화가 있대.', '그믐이 나타난 뒤로 동굴 식구들이 사나워졌으니 조심해.', '지하 3층까지 내려가서 벽화를 찾아보자!'],
      outro: ['이 그림 좀 봐. 세계수 아래에 작은 까마귀가 혼자 앉아 있어.', '축제에 온 동물들은 다 웃고 있는데, 이 까마귀만 불빛 바깥에 있네. 설마… 그믐일까?', '벽화 틈에서 조각이 나왔어. 용바위 마을에 가면 더 알 수 있을 거야.'],
      goals: [['던전 지하 3층 도착하기', () => S.realm.best, 3, '층', spot('cave')]],
    },
    {
      key: 'ember', place: 'ember', bg: 'raid', who: 'smith', name: '뿌리왕의 눈물', gold: 400,
      intro: ['여기까지 오다니 배짱이 대단하군! 하지만 맨손으로는 어림없지.', '숲을 지키던 뿌리왕 그루가 그믐의 그림자에 씌어 날뛰고 있어.', '장비를 하나 갖추고, 그루를 깨워 주게!'],
      outro: ['그루의 눈에서 그림자가 빠져나갔어! 이제 원래의 순한 왕으로 돌아왔군.', '그루가 말했네. “그믐은 별빛을 훔치려던 게 아니야. 곁에 두고 싶었던 거지.”', '그루가 품고 있던 조각일세. 달빛 마을의 점술가를 찾아가 보게.'],
      goals: [
        ['장비 마련하기', () => Object.keys(S.raid.items).length, 1, '개', click('.raid-launch')],
        ['뿌리왕 그루 이기기', () => S.raid.progress[0].wins, 1, '번', spot('raid')],
      ],
    },
    {
      key: 'moon', place: 'moon', bg: 'tales', who: 'fox', name: '달 없는 밤의 점괘', gold: 400, cookies: 6,
      intro: ['어머, 별빛 냄새가 나네. 조각을 열 개나 모은 손님은 처음이야.', '그믐의 성은 달이 없는 밤에만 보여. 길을 알고 싶으면 점을 쳐야지.', '야시장에서 물건도 하나 거래해 봐. 상인들은 소문이 빠르거든!'],
      outro: ['점괘가 나왔어. 외로운 새는 빛을 미워한 게 아니라 부러워했네.', '그믐은 아무도 불러 주지 않은 축제를 혼자 지켜보던 아이였어.', '야시장 상인이 조각을 찾아 줬어. 마지막 하나는 눈꽃 마을에 있대!'],
      goals: [
        ['야시장에서 사거나 팔기', () => sum([...Object.values(S.realm.market?.sold || {}), ...Object.values(S.realm.market?.bought || {})]), 1, '번', spot('bazaar')],
        ['별점 보기', () => Number(!!S.realm.card), 1, '번', spot('fortune')],
      ],
    },
    {
      key: 'snow', place: 'snow', bg: 'snow', who: 'panda', name: '마지막 별빛', gold: 500,
      intro: ['으으, 춥죠? 마지막 조각은 눈썰매 언덕 어딘가에 떨어졌어요.', '썰매를 타고 내려오면서 반짝이는 도토리를 주워 봐요.', '큰 싸움을 앞뒀으니 온천에서 몸도 푹 녹이고 가세요!'],
      outro: ['열두 번째 조각이에요! 별빛 도토리가 다시 빛나요!', '저기 보세요. 구름이 걷히면서 달 없는 성이 드러났어요.', '던전의 끝과 다섯 수호자를 모두 깨우면 성문이 열려요. 공주님을 부탁해요!'],
      goals: [
        ['눈썰매로 도토리 줍기', () => S.realm.sled.best, 1, '개', spot('sled')],
        ['노천 온천에 들어가기', () => Number(S.realm.spa > 0), 1, '번', spot('spa')],
      ],
    },
  ]
  const find = (key) => chapters.find((c) => c.key === key)
  const has = (key) => T.done.includes(key)
  const current = () => chapters.find((c) => !has(c.key))
  const reach = (c) => !window.Way || window.Way.opened(c.place)
  // 한 번 채운 목표는 날짜가 바뀌어 기록이 비워져도 유지한다.
  function counts(c) {
    const live = c.goals.map(([, have, goal]) => Math.min(goal, Math.floor(Number(have()) || 0)))
    if (has(c.key)) return c.goals.map((g) => g[2])
    if (c !== current()) return live
    if (T.peak[0] !== c.key) T.peak = [c.key]
    live.forEach((n, i) => (T.peak[i + 1] = Math.max(T.peak[i + 1] || 0, n)))
    return T.peak.slice(1)
  }
  const ready = (c) => counts(c).every((n, i) => n >= c.goals[i][2])
  const saved = () => !!window.Way?.opened('legend') && T.done.length === chapters.length

  function shutAll() {
    document.querySelectorAll('dialog[open]').forEach((d) => d.close())
  }

  // ── 소리: 오르골 가락을 만들어 들려준다. 효과음을 끄면 조용하다 ──
  const tunes = {
    calm: [0, 4, 7, 12, 11, 7, 4, 7, 2, 5, 9, 14, 12, 9, 7, 4],
    joy: [12, 7, 9, 12, 14, 12, 9, 7, 16, 14, 12, 9, 7, 9, 12, 7],
    dark: [0, 1, 0, 6, 5, 1, 0, -5, 0, 1, 7, 6, 3, 1, 0, -6],
    hope: [0, 7, 12, 7, 5, 9, 14, 12, 7, 11, 16, 14, 12, 16, 19, 24],
  }
  let song, mood, beat
  function note(freq, at, long, volume, kind) {
    const o = ac.createOscillator(),
      v = ac.createGain()
    o.type = kind
    o.frequency.value = freq
    o.connect(v).connect(ac.destination)
    v.gain.setValueAtTime(0.0001, at)
    v.gain.exponentialRampToValueAtTime(volume, at + 0.02)
    v.gain.exponentialRampToValueAtTime(0.0001, at + long)
    o.start(at)
    o.stop(at + long + 0.05)
  }
  function music(name) {
    if (mood === name) return
    mood = name
    beat = 0
    clearInterval(song)
    if (!name) return
    song = setInterval(() => {
      if (!sound || document.hidden) return
      try {
        ac ??= new AudioContext()
        if (ac.state === 'suspended') return void ac.resume()
        const tune = tunes[mood],
          root = mood === 'dark' ? 196 : 392,
          k = beat++ % 16
        note(root * 2 ** (tune[k] / 12), ac.currentTime + 0.02, 0.9, 0.045, mood === 'dark' ? 'triangle' : 'sine')
        if (k % 4 === 0) note((root / 2) * 2 ** (tune[k] / 12), ac.currentTime + 0.02, 1.6, 0.04, 'triangle')
      } catch {}
    }, name === 'dark' ? 330 : 290)
  }
  function rumble() {
    if (!sound) return
    try {
      ac ??= new AudioContext()
      for (const f of [62, 48, 39]) note(f, ac.currentTime + 0.02, 1.4, 0.16, 'sawtooth')
    } catch {}
  }

  // ── 애니메이션 장면 ────────────────────────
  // cast: [모습, 그림, 가로 %, 바닥에서 %, 너비]. 너비는 화면에 맞춰 줄어드는 단위(--u)다.
  const hero = (pose = '') => {
    const a = Actors.sprite()
    a.dataset.pose = pose
    if (pose === 'walk') a.dataset.dir = 'right'
    return a
  }
  const crowd = (pose, list) => list.map(([id, x, y, w], i) => {
    const a = people[id][1]()
    a.dataset.pose = pose
    return ['folk f' + (i % 3), a, x, y, w]
  })
  const flock = (n) => Array.from({ length: n }, (_, i) => ['flier c' + (i % 4), StoryArt.crow(), 6 + ((i * 29) % 88), 58 + ((i * 17) % 34), 7 + (i % 3) * 3])
  const lights = () => Array.from({ length: 6 }, (_, i) => ['lamp l' + (i % 3), StoryArt.lantern(['#ff9a5a', '#ffd34f', '#ff8fb0'][i % 3]), 8 + i * 17, 82 - Math.sin((i / 5) * Math.PI) * 7, 7])
  const prologue = [
    {
      bg: 'tales', at: '46%', tune: 'calm', fx: 'star', text: '깊은 숲속, 별빛 도토리가 온 마을의 길을 환하게 비추고 있었어요.',
      cast: () => [['glow', el(null, 'i'), 50, 60, 70], ['relic', StoryArt.acorn(), 50, 46, 30]],
    },
    {
      bg: 'friends', at: '40%', tune: 'joy', fx: 'paper', text: '가을이 되면 라온 공주는 별빛을 켜고 모두를 축제에 초대했죠.',
      cast: () => [...lights(), ...crowd('wave', [['farm', 14, 22, 19], ['rabbit', 32, 17, 18], ['bake', 70, 17, 17], ['frog', 88, 22, 18]]), ['star-lady', StoryArt.princess(), 50, 27, 34]],
    },
    {
      bg: 'friends', at: '40%', tune: 'dark', fx: 'feather', dark: 1, shake: true, text: '그런데 그날 밤, 까마귀 마왕 그믐이 하늘을 뒤덮었어요.', say: ['그믐', '별빛도, 공주도 이제 내 것이다!'],
      cast: () => [...flock(9), ['bolt b1', StoryArt.bolt(), 22, 48, 14], ['bolt b2', StoryArt.bolt(), 80, 50, 12], ['boss', StoryArt.villain(), 50, 32, 62], ['scared', StoryArt.princess('scared'), 50, 19, 20]],
    },
    {
      bg: 'tales', at: '30%', tune: 'dark', fx: 'feather', dark: 1, text: '그믐은 공주를 새장에 가두고, 별빛 도토리를 산산조각 냈어요.', aside: true, say: ['라온 공주', '별빛 조각을 모아 줘요! 꼭 기다릴게요!'],
      cast: () => [
        ['burst', el(null, 'i'), 30, 44, 60], ...Array.from({ length: 12 }, (_, i) => ['piece', StoryArt.shard(i), 30, 52, 6 + (i % 3) * 1.6, `--dx:${Math.round(Math.cos((i / 12) * 6.283) * (34 + (i % 3) * 12))};--dy:${Math.round(Math.sin((i / 12) * 6.283) * (30 + (i % 4) * 9))};--turn:${(i % 2 ? 1 : -1) * (200 + i * 30)}deg`]),
        ['kidnap', (() => { const box = el(null, 'span', 'st-art duo'); box.append(StoryArt.villain(), StoryArt.cage(StoryArt.princess('scared'))); return box })(), 66, 46, 62],
        ['chaser', hero('walk'), 24, 18, 22], ...flock(4),
      ],
    },
    {
      bg: 'friends', at: '46%', tune: 'calm', fx: 'star', dark: 2, text: '불빛이 꺼진 마을에는 공주의 작은 왕관만 남았어요.',
      cast: () => [['fog g1', el(null, 'i'), 20, 26, 120], ['fog g2', el(null, 'i'), 84, 20, 120], ['crown-glow', el(null, 'i'), 60, 14, 34], ['fallen', StoryArt.crown(), 60, 20, 18], ['sad', hero(), 33, 20, 27]],
    },
    {
      bg: 'trail', at: '50%', tune: 'hope', fx: 'star', text: '부엉이 장로가 말했어요. 흩어진 열두 조각이 공주에게 가는 길을 열어 줄 거라고요.', say: ['부엉이 장로 소담', '숲지기야, 우리의 길을 되찾아 다오.'],
      cast: () => [['ring', (() => { const box = el(null, 'span', 'orbit'); for (let i = 0; i < 12; i++) { const s = StoryArt.shard(i); s.style.setProperty('--a', i * 30 + 'deg'); box.append(s) } return box })(), 50, 50, 54], ['relic dim', StoryArt.acorn([]), 50, 48, 24], ['elder', Paint.portIcon(4, true), 78, 20, 28], ['brave', hero(), 24, 20, 25]],
    },
    {
      bg: 'friends', at: '58%', tune: 'hope', fx: 'leaf', title: ['별빛을 찾아서', '도토리 한 알에서 시작하는 공주 구출 이야기'], text: '이제 모험을 떠날 시간이에요!',
      cast: () => [...crowd('wave', [['bake', 10, 25, 14], ['farm', 24, 21, 17], ['rabbit', 76, 21, 16], ['dog', 90, 25, 15]]), ['leader', hero('wave'), 50, 19, 28]],
    },
  ]
  const ending = [
    {
      bg: 'raid', at: '62%', tune: 'dark', fx: 'feather', text: '모든 수호자가 깨어난 밤, 숲지기는 달 없는 성의 꼭대기에 올랐어요.', say: ['그믐', '별빛을 돌려주면… 난 또 혼자가 되잖아.'],
      cast: () => [...flock(5), ['boss', StoryArt.villain(), 70, 34, 56], ['brave', hero(), 20, 20, 25]],
    },
    {
      bg: 'raid', at: '62%', tune: 'hope', fx: 'star', text: '숲지기는 칼 대신 별빛 도토리를 내밀었어요. 따뜻한 빛에 그림자가 녹아내렸죠.', say: ['라온 공주', '그믐, 다음 축제에는 꼭 같이 가요.'],
      cast: () => [['glow big', el(null, 'i'), 50, 46, 110], ['relic', StoryArt.acorn(), 50, 50, 26], ['brave', hero(), 18, 20, 23], ['tamed', StoryArt.villain(true), 80, 20, 34], ['star-lady', StoryArt.princess(), 50, 18, 24]],
    },
    {
      bg: 'friends', at: '40%', tune: 'joy', fx: 'paper', title: ['고마워요, 숲지기님!', '별빛을 찾아서 · 끝'], text: '별빛이 돌아온 마을에서 가장 크게 웃은 손님은, 처음 초대받은 까마귀였답니다.',
      cast: () => [...lights(), ...crowd('wave', [['farm', 8, 33, 14], ['rabbit', 24, 36, 13], ['bake', 92, 18, 13]]), ['tamed', StoryArt.villain(true), 74, 32, 34], ['leader', hero('wave'), 22, 17, 24], ['star-lady', StoryArt.princess(), 50, 18, 27]],
    },
  ]
  const bits = {
    star: ['M12 0L14 9L24 12L14 14L12 24L10 14L0 12L10 9Z', ['#ffe27a', '#fff6cf', '#d6c8ff']],
    leaf: ['M3 21Q0 6 20 3Q22 20 3 21Z', ['#ffc94d', '#8fd65c', '#f58a3c']],
    paper: ['M4 6L18 3L20 18L6 21Z', ['#ff7b5c', '#ffd34f', '#58b8e8', '#8fd65c']],
    feather: ['M4 22Q4 8 20 2Q20 16 8 18Z', ['#4b3e8c', '#6a58b8', '#241c48']],
  }
  let film = null
  // 장면을 차례로 보여 준다. 누르면 글을 마저 띄우고, 한 번 더 누르면 다음 장면으로 간다.
  function play(scenes, last, over) {
    if (film) return
    window.lessonActive = true
    const calm = Paint.still.matches
    let at = -1,
      typing,
      wait
    movie.replaceChildren()
    movie.classList.toggle('calm', calm)
    const stage = el(movie, 'div', 'mv-stage')
    const top = el(movie, 'div', 'mv-top')
    const dots = el(top, 'div', 'mv-dots')
    dots.setAttribute('aria-hidden', 'true')
    scenes.forEach(() => el(dots, 'i'))
    const skip = button(top, 'mv-skip', '건너뛰기', () => close())
    const box = el(movie, 'div', 'mv-words')
    const line = el(box, 'p', 'mv-line')
    line.setAttribute('role', 'status')
    line.id = 'movie-label'
    const next = button(box, 'mv-next', '다음', (e) => {
      e.stopPropagation()
      step()
    })
    function write(text) {
      line.replaceChildren()
      // 줄이 도중에 바뀌지 않도록 글자를 모두 놓고 하나씩 드러낸다. 낱말은 묶어서 끊기지 않게 한다.
      const letters = []
      text.split(' ').forEach((word, i) => {
        if (i) line.append(' ')
        const w = el(line, 'span', 'mv-word')
        for (const c of word) letters.push(el(w, 'span', calm ? 'on' : '', c))
      })
      clearInterval(typing)
      typing = 0
      if (calm) return
      let i = 0
      typing = setInterval(() => {
        letters[i++]?.classList.add('on')
        if (i >= letters.length) finish()
      }, 46)
    }
    function finish() {
      clearInterval(typing)
      typing = 0
      line.querySelectorAll('.mv-word span').forEach((s) => s.classList.add('on'))
      box.classList.add('ready')
      clearTimeout(wait)
      if (!calm && at < scenes.length - 1) wait = setTimeout(go, 2600)
    }
    function step() {
      if (typing) return finish()
      at === scenes.length - 1 ? close() : go()
    }
    function go() {
      clearTimeout(wait)
      const s = scenes[++at]
      const old = stage.lastElementChild
      const shot = el(stage, 'div', 'mv-shot' + (s.dark ? ' dark' + s.dark : '') + (s.shake ? ' shake' : ''))
      shot.dataset.shot = at
      const sky = el(shot, 'div', 'mv-sky')
      sky.style.backgroundImage = `url(art/roads/${s.bg}.webp)`
      sky.style.setProperty('--at', s.at)
      if (s.dark) el(shot, 'div', 'mv-night')
      const world = el(shot, 'div', 'mv-world')
      for (const [cls, art, x, y, w, more = ''] of s.cast()) {
        const e = el(world, 'span', 'mv-thing ' + cls)
        e.style.cssText = `--x:${x};--y:${y};--w:${w};${more}`
        el(e, 'span', 'mv-move').append(art)
      }
      const air = el(shot, 'div', 'mv-air')
      const [d, colors] = bits[s.fx]
      for (let i = 0; i < 16; i++) {
        const b = el(air, 'i', s.fx === 'star' ? 'rise' : '')
        b.innerHTML = `<svg viewBox="0 0 24 24"><path d="${d}" fill="${colors[i % colors.length]}"/></svg>`
        b.style.cssText = `left:${(i * 41 + 7) % 100}%;width:${9 + ((i * 7) % 13)}px;animation-delay:-${((i * 53) % 100) / 14}s;animation-duration:${5 + (i % 4)}s`
      }
      if (s.title) {
        const t = el(shot, 'div', 'mv-title')
        el(t, 'h2', '', s.title[0])
        el(t, 'p', '', s.title[1])
      }
      if (s.say) {
        const bubble = el(shot, 'div', 'mv-say' + (s.aside ? ' aside' : ''))
        el(bubble, 'b', '', s.say[0])
        el(bubble, 'span', '', s.say[1])
      }
      if (old) setTimeout(() => old.remove(), calm ? 0 : 700)
      ;[...dots.children].forEach((x, i) => x.classList.toggle('on', i <= at))
      music(s.tune)
      if (s.shake) rumble()
      const end = at === scenes.length - 1
      box.classList.toggle('ready', calm)
      next.textContent = end ? last : '다음'
      next.classList.toggle('green', end)
      skip.hidden = end
      write(s.text)
      next.focus({ preventScroll: true })
    }
    function close() {
      film = null
      clearInterval(typing)
      clearTimeout(wait)
      music('')
      window.lessonActive = false
      // 자리를 비웠던 시간만큼 손님이 몰리지 않게 한다.
      if (typeof arrival !== 'undefined') arrival = Math.max(arrival, now() + 6000)
      movie.close()
      movie.replaceChildren()
      over()
    }
    film = { close }
    movie.onclick = (e) => !e.target.closest('button') && step()
    movie.oncancel = (e) => {
      e.preventDefault()
      close()
    }
    // Esc를 거듭 눌러 창만 닫혀도 장면을 끝낸 것으로 본다.
    movie.onclose = () => film && !movie.open && close()
    if (!movie.open) movie.showModal()
    go()
  }
  // 배경을 미리 받아 첫 장면이 비어 보이지 않게 한다.
  const warm = (scenes) => [...new Set(scenes.map((s) => s.bg))].map((bg) => Object.assign(new Image(), { src: `art/roads/${bg}.webp` }))
  function opening() {
    warm(prologue)
    play(prologue, '모험 시작하기', () => {
      T.seen = true
      save()
      T.vet || has('farm') ? show() : talk(current(), 'intro')
    })
  }
  function finale() {
    warm(ending)
    play(ending, '마을로 돌아가기', () => {
      const first = !T.end
      T.end = true
      if (first) S.gold += 3000
      save()
      if (first) say('공주님을 구했어요! 축제 선물 +3,000골드')
    })
  }

  // ── 대화 ────────────────────────────────
  let mode = '',
    talkTyping
  function frame(cls) {
    clearInterval(talkTyping)
    mode = cls
    panel.className = cls
    panel.replaceChildren()
  }
  function talk(c, part) {
    frame('talk')
    const lines = c[part]
    const stage = el(panel, 'div', 'tk-stage')
    stage.style.backgroundImage = `linear-gradient(#1b173300 55%, #1b173399), url(art/roads/${c.bg}.webp)`
    el(stage, 'span', 'tk-tag', chapters.indexOf(c) + 1 + '장 · ' + c.name)
    const [name, art] = people[c.who]
    const them = el(stage, 'span', 'tk-them')
    them.append(art())
    const me = el(stage, 'span', 'tk-me')
    me.append(Actors.sprite())
    me.firstChild.dataset.dir = 'left'
    const box = el(panel, 'div', 'tk-box')
    const who = el(box, 'h2', '', name)
    who.id = 'story-label'
    const text = el(box, 'p', 'tk-line')
    text.setAttribute('role', 'status')
    const row = el(box, 'div', 'tk-row')
    const skip = button(row, 'quiet', '건너뛰기', () => end())
    const next = button(row, 'green', '다음', () => step())
    let at = -1,
      left = 0
    const fill = () => {
      clearInterval(talkTyping)
      talkTyping = 0
      text.querySelectorAll('span').forEach((s) => s.classList.add('on'))
    }
    function step() {
      if (talkTyping) return fill()
      if (++at >= lines.length) return end()
      text.replaceChildren(...[...lines[at]].map((ch) => Object.assign(document.createElement('span'), { textContent: ch })))
      // 마지막 말에서는 조각이나 할 일이 나온다는 것을 버튼으로 알려 준다.
      next.textContent = at < lines.length - 1 ? '다음' : part === 'intro' ? '좋아요!' : '조각 받기'
      skip.hidden = at === lines.length - 1
      if (Paint.still.matches) return fill()
      them.firstChild.dataset.pose = 'wave'
      setTimeout(() => them.firstChild && (them.firstChild.dataset.pose = ''), 800)
      const letters = text.children
      left = 0
      talkTyping = setInterval(() => (left < letters.length ? letters[left++].classList.add('on') : fill()), 32)
    }
    function end() {
      clearInterval(talkTyping)
      talkTyping = 0
      if (part === 'outro' && !has(c.key)) return prize(c)
      if (part === 'intro' && !has(c.key)) {
        T.met = c.key
        save()
      }
      show()
    }
    stage.onclick = box.onclick = (e) => !e.target.closest('button') && step()
    if (!panel.open) panel.showModal()
    step()
    next.focus({ preventScroll: true })
  }
  function gifts(c) {
    return [['gold', 0, '골드'], ['nuts', 1, '도토리'], ['cookies', 2, '쿠키']].filter(([k]) => c[k]).map(([k, icon, label]) => ({ k, n: c[k], icon, label }))
  }
  function prize(c) {
    // 받는 순간 저장해 화면을 닫아도 보상을 잃거나 두 번 받지 않는다.
    T.done.push(c.key)
    T.met = ''
    for (const { k, n } of gifts(c)) S[k] += n
    purse = S.gold
    save()
    render()
    frame('prize')
    const i = chapters.indexOf(c)
    const stage = el(panel, 'div', 'pz-stage')
    el(stage, 'i', 'pz-rays')
    const nut = StoryArt.acorn(T.done.map((k) => chapters.findIndex((x) => x.key === k)))
    nut.classList.add('pz-nut')
    stage.append(nut)
    const piece = StoryArt.shard(i)
    piece.classList.add('pz-piece')
    stage.append(piece)
    const body = el(panel, 'div', 'pz-body')
    el(body, 'small', '', i + 1 + '장 완료')
    el(body, 'h2', '', '별빛 조각을 찾았어요!').id = 'story-label'
    el(body, 'p', '', T.done.length < chapters.length ? '조각 ' + T.done.length + ' / ' + chapters.length : '별빛 도토리를 모두 되찾았어요')
    const row = el(body, 'div', 'pz-gifts')
    for (const { n, icon, label } of gifts(c)) {
      const g = el(row, 'span')
      g.append(Paint.item(icon))
      el(g, 'b', '', '+' + comma(n))
      el(g, 'small', '', label)
    }
    const after = current()
    button(body, 'green', after && reach(after) ? '다음 이야기' : '모험의 길 보기', () => {
      if (after && reach(after)) return talk(after, 'intro')
      panel.close()
      if (!saved()) window.Way.show()
    }).focus({ preventScroll: true })
    beep()
  }

  // ── 이야기책 ─────────────────────────────
  function show() {
    draw()
    if (!panel.open) panel.showModal()
    const li = panel.querySelector('.now')
    panel.scrollTop = li ? li.offsetTop - 150 : 0
    ;(li?.querySelector('.green') || panel.querySelector('.way-close')).focus({ preventScroll: true })
  }
  let seen = ''
  const mark = () => {
    const c = current()
    return [T.done.length, T.met, T.end, c && counts(c), c && reach(c), saved()].join()
  }
  function draw() {
    const refocus = keepFocus(panel),
      scroll = panel.scrollTop
    frame('book')
    seen = mark()
    const top = el(panel, 'div', 'bk-head')
    top.append(StoryArt.acorn(T.done.map((k) => chapters.findIndex((c) => c.key === k))))
    const words = el(top, 'div')
    el(words, 'h2', '', '별빛을 찾아서').id = 'story-label'
    el(words, 'small', '', '되찾은 별빛 조각 ' + T.done.length + ' / ' + chapters.length)
    const bar = el(words, 'progress')
    bar.max = chapters.length
    bar.value = T.done.length
    bar.ariaLabel = '되찾은 별빛 조각'
    button(top, 'way-close', '닫기', () => panel.close())
    const list = el(panel, 'ol', 'bk-list')
    const line = (cls, art, small, name) => {
      const li = el(list, 'li', cls)
      const pic = el(li, 'span', 'bk-pic')
      pic.append(art)
      const text = el(li, 'div', 'bk-text')
      el(text, 'small', '', small)
      el(text, 'b', '', name)
      return [li, text, pic]
    }
    const [first] = line('done', StoryArt.crown(), '프롤로그', '사라진 라온 공주')
    button(first, '', '보기', opening).ariaLabel = '프롤로그 다시 보기'
    const cur = current()
    chapters.forEach((c, i) => {
      const done = has(c.key),
        now = c === cur,
        open = now && reach(c)
      const [li, text, pic] = line(done ? 'done' : now ? 'now' : 'far', people[c.who][1](), i + 1 + '장', done || now ? c.name : '아직 모르는 이야기')
      if (done) {
        el(pic, 'i', 'bk-tick').innerHTML = tick
        button(li, '', '보기', () => talk(c, 'outro')).ariaLabel = c.name + ' 다시 보기'
      }
      if (!now) return
      li.ariaCurrent = 'step'
      if (!open) {
        const place = window.Way.steps.find((s) => s.key === c.place)
        el(text, 'p', '', place.name + ' 길이 열리면 이어져요.')
        button(text, 'green', '여는 방법 보기', () => (panel.close(), window.Way.show()))
        return
      }
      const have = counts(c)
      const box = el(li, 'ul', 'bk-goals')
      c.goals.forEach(([label, , goal, unit, go], k) => {
        const ok = have[k] >= goal
        const g = el(box, 'li', ok ? 'done' : '')
        el(g, 'i').innerHTML = ok ? tick : ''
        const t = el(g, 'div')
        el(t, 'b', '', label)
        el(t, 'small', '', comma(have[k]) + ' / ' + comma(goal) + unit)
        const m = el(t, 'progress')
        m.max = goal
        m.value = have[k]
        m.ariaLabel = label
        if (!ok) button(g, '', '가기', go).ariaLabel = label + ' 하러 가기'
      })
      const row = el(li, 'div', 'bk-acts')
      const fresh = T.met !== c.key
      if (ready(c)) button(row, 'green', fresh ? '이야기 듣기' : '완료! 이야기 듣기', () => talk(c, fresh ? 'intro' : 'outro'))
      else button(row, fresh ? 'green' : '', fresh ? '이야기 듣기' : '다시 듣기', () => talk(c, 'intro'))
      const gift = el(row, 'span', 'bk-gift')
      gift.ariaLabel = '보상 ' + gifts(c).map((x) => x.label + ' ' + x.n).join(', ')
      for (const { n, icon } of gifts(c)) {
        gift.append(Paint.item(icon))
        el(gift, 'b', '', comma(n))
      }
    })
    const over = saved()
    const [last] = line(over ? 'done' : 'far', over ? StoryArt.princess() : StoryArt.cage(StoryArt.princess('scared')), '결말', over ? '모두의 축제' : '달 없는 성')
    if (over) button(last, 'green', '보기', finale)
    else el(last.querySelector('.bk-text'), 'p', '', '열두 조각을 모으고 전설의 숲지기가 되면 공주를 구할 수 있어요.')
    refocus()
    panel.scrollTop = scroll
  }
  panel.addEventListener('close', () => {
    clearInterval(talkTyping)
    talkTyping = 0
  })
  panel.addEventListener('click', (e) => {
    if (e.target !== panel) return
    const { left, top, right, bottom } = panel.getBoundingClientRect()
    if (e.clientX < left || e.clientX > right || e.clientY < top || e.clientY > bottom) panel.close()
  })

  // ── 화면에 보이는 현재 할 일. way.js의 표시줄을 함께 쓴다 ──
  function track() {
    const c = current()
    if (T.vet || !T.seen || !c || !reach(c)) return null
    const have = counts(c),
      done = ready(c)
    const k = have.findIndex((n, i) => n < c.goals[i][2])
    const [label, , goal, unit] = c.goals[k < 0 ? 0 : k]
    return {
      key: [c.key, have, T.met].join(),
      art: people[c.who][1],
      bg: c.bg,
      chapter: chapters.indexOf(c) + 1 + '장',
      name: done ? '이야기 듣기' : label,
      line: done ? '모두 해냈어요!' : comma(have[k]) + ' / ' + comma(goal) + unit,
      ratio: sum(have.map((n, i) => n / c.goals[i][2])) / have.length,
    }
  }

  // 첫 화면의 이야기 버튼. 모은 조각 수를 적고, 들을 이야기가 있으면 느낌표를 띄운다.
  const launch = document.createElement('button')
  launch.id = 'to-story'
  launch.type = 'button'
  launch.onclick = () => show()
  $('#to-goals').before(launch)
  let dressed = ''
  function dress() {
    const c = current()
    const call = !!c && reach(c) && (T.met !== c.key || ready(c))
    const now = T.done.join() + call
    if (now === dressed) return
    dressed = now
    launch.replaceChildren(StoryArt.acorn())
    const words = el(launch, 'span', 'ts-words', '이야기')
    el(words, 'small', '', T.done.length + '/' + chapters.length)
    if (call) el(launch, 'i', 'ar-new', '!')
    launch.ariaLabel = '마을 이야기, 별빛 조각 ' + T.done.length + ' / ' + chapters.length + (call ? ', 새 이야기가 있어요' : '')
  }

  let purse = S.gold
  function update() {
    dress()
    // 번 골드만 센다. 쓴 골드는 빼지 않는다.
    if (S.gold > purse && !has('farm')) T.earned += S.gold - purse
    purse = S.gold
    if (panel.open && mode === 'book' && seen !== mark()) draw()
    if (main.inert || window.villageAccount.paused || document.querySelector('dialog[open], .journey') || document.querySelector('#roads .going')) return
    if (!T.seen) return opening()
    if (saved() && !T.end) return finale()
    // 새 마을에는 이야기가 저절로 이어지고, 예전 마을은 이야기책에서 고른다.
    const c = current()
    if (T.vet || !c || !reach(c)) return
    if (T.met !== c.key) talk(c, 'intro')
    else if (ready(c)) talk(c, 'outro')
  }

  // 새 마을은 마을 화면이 보이기 전에 프롤로그부터 시작한다.
  if (!T.vet && !T.seen) opening()

  return {
    tick: update,
    track,
    show,
    play: opening,
    finale,
    chapters,
    needs: (key) => (T.vet ? null : ['이야기 ', () => T.done.indexOf(key) >= 0 ? 1 : 0, 1, () => `이야기 ${chapters.indexOf(find(key)) + 1}장 ‘${find(key).name}’까지 마쳐요`, 'story', '장']),
    // 검사와 운영에 쓴다. 이야기 조건 없이 마을을 연다.
    free() {
      T.vet = T.seen = true
      film?.close()
      shutAll()
      window.Way.release()
      save()
    },
  }
})()
