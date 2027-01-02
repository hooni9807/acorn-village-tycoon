// 놀이마다 얻는 재료와 그 재료로 만드는 장비. 장비 번호는 저장 파일과 운영자 화면에서 함께 쓰므로 순서를 바꾸지 않는다.
// 새 장비는 맨 뒤에 더한다.
;((Raid) => {
  const { gear, parts } = Raid
  const slots = {
    weapon: '무기',
    armor: '갑옷',
    helm: '모자',
    neck: '목걸이',
    ear: '귀고리',
    ring: '반지',
    belt: '벨트',
    badge: '뱃지',
  }
  const accessories = ['neck', 'ear', 'ring', 'belt', 'badge']
  const elements = {
    leaf: ['숲', '#6cc24a'],
    fire: ['불', '#ff7a3d'],
    water: ['물', '#3aa8ea'],
    rock: ['바위', '#b98a55'],
    light: ['빛', '#f6c62e'],
    dark: ['어둠', '#8d62d8'],
  }
  // 무기 갈래: [이름, 특기, 특기의 효과]. 위력과 빠르기는 boss.mjs의 styles에 있고 검사가 둘을 맞춰 본다.
  const arms = {
    blade: ['검', '선제 찌르기', '급소를 잘 찌르고, 혼자면 먼저 움직여요'],
    great: ['대검', '기합 넣기', '내 공격력이 두 단계 올라요'],
    axe: ['도끼', '갑옷 부수기', '두 턴 동안 보스가 25% 더 아파해요'],
    hammer: ['망치', '머리 울리기', '두 턴 동안 보스가 느려지고 가끔 쉬어요'],
    spear: ['창', '약점 찌르기', '두 턴 동안 보스가 25% 더 아파해요'],
    scythe: ['낫', '생기 거두기', '준 피해로 체력을 채워요'],
    pan: ['팬', '지글지글 볶기', '세 턴 동안 보스에게 화상을 입혀요'],
    bow: ['활', '과녁 표시', '다음 턴까지 모두의 공격이 급소를 찔러요'],
    cannon: ['대포', '색종이 응원', '모두의 공격력이 한 단계 올라요'],
    staff: ['지팡이', '치유의 빛', '모두의 체력을 22% 채워요'],
    orb: ['수정구', '별의 장막', '두 턴 동안 모두가 받는 피해를 35% 줄여요'],
    fan: ['부채', '뜨거운 김', '두 턴 동안 모두가 받는 피해를 35% 줄여요'],
  }
  // 예전 장비의 갈래와 속성
  ;[
    ['blade', 'light', 'rock'],
    ['axe', 'fire', 'rock'],
    ['bow', 'leaf', 'light'],
    ['staff', 'dark', 'water'],
    null,
    null,
    null,
    ['blade', 'fire', 'light'],
  ].forEach((x, i) => x && Object.assign(gear[i], { kind: x[0], element: x[1], second: x[2], skill: arms[x[0]][1], tip: arms[x[0]][2] }))

  // 놀이: 이름, 재료 [열쇠, 이름, 확률], 얻는 방법, 바로 갈 곳, 색 둘, 등급, 세트 효과 [2개, 3개], 장비 셋
  // 장비: [부위, 그림 갈래, 이름, 설명, 재료, 장신구 효과 또는 무기의 두 속성]
  const w = 'weapon'
  const contents = [
    {
      key: 'farm', name: '도토리 농장', set: '세계수', part: ['leaf', '황금 잎', 0.12], how: '도토리 나무를 수확하면', go: 'farm', colors: ['#8fd14f', '#f2c33d'], rank: 1,
      bonus: [{ grow: 4 }, { nut: 10 }],
      items: [
        [w, 'staff', '세계수 가지 지팡이', '봄마다 새순이 돋는 나뭇가지', { leaf: 5, wood: 6, herb: 4 }, ['leaf', 'light']],
        ['armor', 'cloak', '나뭇잎 망토', '바람을 타고 사각거려요', { leaf: 4, wood: 3, herb: 6 }],
        ['ear', 'acorn', '도토리 귀고리', '걸을 때마다 톡톡 울려요', { leaf: 3, herb: 3 }, { nut: 5 }],
      ],
    },
    {
      key: 'pond', name: '물안개 연못', set: '물안개', part: ['pearl', '물안개 진주', 0.4], how: '낚시에 성공하면', go: 'trail', page: 1, colors: ['#58c4e8', '#e9fbff'], rank: 1,
      bonus: [{ trail: 5 }, { hp: 8, trail: 5 }],
      items: [
        [w, 'spear', '물안개 작살', '잉어 뼈를 갈아 만든 세 갈래 작살', { pearl: 4, trout: 2, wood: 4 }, ['water', 'leaf']],
        ['armor', 'scale', '노을 비늘 조끼', '송어 비늘을 한 장씩 꿰맸어요', { pearl: 3, trout: 3, fish: 3 }],
        ['neck', 'pearl', '진주 목걸이', '연못 바닥에서 건진 빛', { pearl: 4, moon: 1 }, { trail: 8 }],
      ],
    },
    {
      key: 'forest', name: '이끼숲', set: '숲 정령', part: ['sap', '정령 수액', 0.3], how: '숲에서 채집하면', go: 'trail', page: 3, colors: ['#4fae6a', '#c6f08a'], rank: 1,
      bonus: [{ hp: 6 }, { attack: 6, guard: 3 }],
      items: [
        [w, 'bow', '정령 덩굴활', '당기면 덩굴이 스스로 감겨요', { sap: 4, wood: 8 }, ['leaf', 'rock']],
        ['helm', 'hood', '이끼 두건', '숲 냄새가 폭신하게 배어 있어요', { sap: 3, herb: 8 }],
        ['ear', 'berry', '산딸기 귀고리', '정령이 가장 좋아하는 열매', { sap: 3, berry: 8 }, { hp: 6 }],
      ],
    },
    {
      key: 'mine', name: '수정 동굴 채굴', set: '지심', part: ['core', '지심석', 0.35], how: '바위를 캐면', go: 'trail', page: 2, colors: ['#c98a4b', '#7de0f2'], rank: 2,
      bonus: [{ attack: 6 }, { attack: 6, guard: 5 }],
      items: [
        [w, 'hammer', '지심석 망치', '직접 캔 돌을 통째로 박았어요', { core: 6, ore: 14, gold: 2 }, ['rock', 'fire']],
        ['helm', 'miner', '광부 안전모', '이마의 수정이 길을 비춰요', { core: 4, ore: 10, gem: 1 }],
        ['belt', 'belt', '광맥 벨트', '광석 조각을 줄줄이 달았어요', { core: 4, ore: 6, gold: 2 }, { attack: 6 }],
      ],
    },
    {
      key: 'garden', name: '텃밭과 목장', set: '풍요', part: ['wheat', '황금 이삭', 0.5], how: '작물이나 달걀, 우유를 거두면', go: 'trail', page: 4, colors: ['#f5bf3a', '#f28a3c'], rank: 2,
      bonus: [{ market: 8 }, { order: 10 }],
      items: [
        [w, 'scythe', '황금 이삭 낫', '한 번 휘두르면 밭 한 줄', { wheat: 6, corn: 4, ore: 6 }, ['light', 'leaf']],
        ['helm', 'straw', '농부의 밀짚모자', '한여름 볕도 거뜬해요', { wheat: 5, carrot: 4 }],
        ['badge', 'sun', '햇살 뱃지', '달걀노른자처럼 동그란 해', { wheat: 4, egg: 3, milk: 2 }, { market: 8 }],
      ],
    },
    {
      key: 'cafe', name: '도토리 주방', set: '볶음 장인', part: ['syrup', '도토리 시럽', 0.4], how: '요리를 만들면', go: 'cafe', colors: ['#a35f37', '#ffd79a'], rank: 2,
      bonus: [{ bake: 6 }, { visit: 12 }],
      items: [
        [w, 'pan', '무쇠 볶음 팬', '도토리도 보스도 노릇하게', { syrup: 6, ore: 10, milk: 2 }, ['fire', 'rock']],
        ['armor', 'apron', '요리사 앞치마', '시럽이 튀어도 걱정 없어요', { syrup: 5, milk: 3, berry: 4 }],
        ['badge', 'cup', '단골 뱃지', '찻잔에서 김이 모락모락', { syrup: 4, berry: 4, egg: 2 }, { visit: 8 }],
      ],
    },
    {
      key: 'port', name: '별빛 항구', set: '산호 바다', part: ['coral', '별빛 산호', 1], how: '배의 화물을 받으면', go: 'port', colors: ['#ff7f8e', '#3bb8c9'], rank: 3,
      bonus: [{ voyage: 8 }, { attack: 8, visit: 5 }],
      items: [
        [w, 'blade', '산호 해적도', '파도처럼 휘어진 칼날', { coral: 5, gold: 4, wood: 6 }, ['water', 'dark']],
        ['helm', 'captain', '선장 모자', '별을 보고 길을 찾아요', { coral: 4, gold: 2, herb: 6 }],
        ['neck', 'anchor', '닻 목걸이', '거센 바람에도 흔들리지 않아요', { coral: 4, ore: 8 }, { voyage: 8, guard: 2 }],
      ],
    },
    {
      key: 'fair', name: '숲속 축제', set: '축제의 밤', part: ['ribbon', '축제 리본', 2], how: '친구와 축제 종목에서 이기면', go: 'channel', colors: ['#ff6fa5', '#ffd23f'], rank: 3,
      bonus: [{ visit: 8 }, { charm: 12, attack: 6 }],
      items: [
        [w, 'cannon', '축포 대포', '쏘면 하늘에서 색종이가 내려요', { ribbon: 6, ore: 10, gem: 1 }, ['fire', 'light']],
        ['armor', 'party', '축제 예복', '단추마다 불꽃이 새겨져 있어요', { ribbon: 5, corn: 3, berry: 6 }],
        ['ring', 'ribbon', '리본 반지', '함께 이긴 친구와 나눠 껴요', { ribbon: 4, gem: 1 }, { order: 8 }],
      ],
    },
    {
      key: 'dungeon', name: '수정 동굴 던전', set: '고대 룬', part: ['rune', '고대 룬', 1], how: '던전에서 내려간 두 층마다', go: 'dungeon', colors: ['#6a5bd0', '#67f0df'], rank: 3,
      bonus: [{ attack: 8 }, { attack: 8, hp: 10 }],
      items: [
        [w, 'great', '룬 대검', '글자가 켜질수록 무거워져요', { rune: 6, gem: 3, ore: 12 }, ['dark', 'rock']],
        ['armor', 'plate', '룬 판금갑', '맞을 때마다 문양이 빛나요', { rune: 6, gem: 2, ore: 14 }],
        ['ring', 'rune', '룬 반지', '고대어로 “한 걸음 더”', { rune: 4, gem: 2 }, { attack: 8 }],
      ],
    },
    {
      key: 'fortune', name: '별점 천막', set: '별점', part: ['star', '별점 조각', 1], how: '하루 한 번 카드를 뽑으면', go: 'fortune', colors: ['#5a4bb5', '#ffe27a'], rank: 4,
      bonus: [{ guard: 6 }, { risk: 15, trail: 8 }],
      items: [
        [w, 'orb', '별점 수정구', '속에서 작은 은하가 돌아요', { star: 3, gem: 3, moon: 1 }, ['light', 'dark']],
        ['helm', 'wizard', '점성술사 고깔', '끝에 달린 별이 답을 알아요', { star: 2, gem: 2, herb: 6 }],
        ['ear', 'moon', '초승달 귀고리', '밤이 되면 은은하게 빛나요', { star: 2, moon: 1 }, { guard: 5 }],
      ],
    },
    {
      key: 'sled', name: '눈썰매 언덕', set: '서리', part: ['frost', '서리 결정', 1], how: '눈썰매를 끝까지 타면', go: 'sled', colors: ['#8fd8ff', '#ffffff'], rank: 4,
      bonus: [{ rest: 10 }, { hp: 12, attack: 6 }],
      items: [
        [w, 'spear', '고드름 창', '한겨울에도 녹지 않아요', { frost: 6, wood: 8, gem: 2 }, ['water', 'light'], 'icicle'],
        ['armor', 'fur', '털 방한복', '목도리까지 한 벌이에요', { frost: 5, milk: 4, herb: 8 }],
        ['badge', 'snow', '눈꽃 뱃지', '여섯 갈래가 모두 달라요', { frost: 4, gem: 1 }, { rest: 10 }],
      ],
    },
    {
      key: 'spa', name: '노천 온천', set: '온천', part: ['steam', '온천석', 3], how: '온천에 들어가면', go: 'spa', colors: ['#ff9d73', '#8fe0d8'], rank: 4,
      bonus: [{ hp: 10 }, { guard: 6, hp: 10 }],
      items: [
        [w, 'fan', '온천 김 부채', '부치면 뜨거운 김이 밀려와요', { steam: 6, wood: 6, herb: 8 }, ['fire', 'water']],
        ['helm', 'towel', '수건 두건', '양 머리로 접는 게 비법', { steam: 5, herb: 6, egg: 3 }],
        ['belt', 'stone', '온천석 벨트', '허리가 하루 종일 따끈해요', { steam: 5, ore: 8 }, { hp: 9 }],
      ],
    },
    // 보스 원정: 재료마다 보스가 다르고, 전부 한 세트다.
    {
      key: 'boss', name: '보스 원정', set: '별무리 원정대', how: '보스 원정에서 이기면', go: 'lair', colors: ['#b0384a', '#ffcf5a'], rank: 5, steps: [3, 5, 8],
      bonus: [{ attack: 10, hp: 10 }, { guard: 8 }, { attack: 15, hp: 15 }],
      items: [
        ['helm', 'altar', '제단의 투구', '바르곤의 이마에서 떨어진 왕관', { heart: 3, gold: 6 }],
        [w, 'axe', '네 팔의 도끼', '한 번 휘둘러 네 번 울려요', { heart: 5, ore: 20 }, ['fire', 'rock']],
        ['neck', 'dragon', '물룡의 목걸이', '세 머리의 비늘을 엮었어요', { fang: 3, gem: 4 }, { attack: 8, hp: 6 }],
        [w, 'spear', '세 갈래 물룡창', '던지면 물길이 따라와요', { fang: 5, moon: 2, ore: 16 }, ['water', 'dark']],
        ['ring', 'blood', '붉은 달 반지', '보름이면 두근거려요', { crimson: 3, gem: 4 }, { attack: 10 }],
        [w, 'staff', '붉은 달 지팡이', '빼앗은 만큼 돌려받아요', { crimson: 5, gem: 5, wood: 16 }, ['dark', 'fire']],
        ['belt', 'thorn', '가시 여왕의 벨트', '함부로 만지면 따끔해요', { thorn: 3, gold: 6 }, { guard: 7, hp: 5 }],
        [w, 'bow', '장미 가시활', '화살 자리마다 꽃이 펴요', { thorn: 5, wood: 20, gem: 3 }, ['leaf', 'light']],
        ['armor', 'meteor', '운석 판금갑', '아직도 속이 붉게 달아 있어요', { meteor: 5, ore: 30, gold: 8 }],
        [w, 'great', '별똥 대검', '하늘에서 떨어진 그대로', { meteor: 6, ore: 24, gem: 5 }, ['rock', 'fire']],
        ['ear', 'butterfly', '꿈나비 귀고리', '귓가에서 자장가가 들려요', { dream: 3, gem: 5 }, { attack: 8, guard: 4 }],
        [w, 'orb', '꿈결 수정구', '들여다보면 어릴 적 꿈이 보여요', { dream: 6, moon: 3, gem: 6 }, ['light', 'dark']],
        ['badge', 'crown', '별무리 원정 뱃지', '여섯 보스를 모두 넘은 증표', { heart: 1, fang: 1, crimson: 1, thorn: 1, meteor: 1, dream: 1 }, { attack: 12, hp: 12, guard: 5 }],
      ],
    },
  ]
  const trophies = [
    ['heart', '용암 심장석', ['#ff6a3a', '#5e3a34']],
    ['fang', '물룡의 비늘', ['#2f9fc6', '#b9f5e4']],
    ['crimson', '붉은 달 조각', ['#e23b5a', '#4c1f3f']],
    ['thorn', '여왕의 가시', ['#e4568f', '#4f9b4a']],
    ['meteor', '별똥 운석핵', ['#ff9a3c', '#4b4668']],
    ['dream', '꿈나비 가루', ['#c59bff', '#ffe9a8']],
  ]
  for (const c of contents) if (c.part) parts[c.part[0]] = { name: c.part[1], from: c.key, chance: c.part[2], how: c.how, colors: c.colors }
  trophies.forEach(([key, name, colors], i) => (parts[key] = { name, from: 'boss', boss: i, how: '', colors }))

  const attack = [0, 21, 25, 30, 35],
    defense = [0, 6, 8, 10, 12]
  const strong = { axe: 40, spear: 44, staff: 46, bow: 48, great: 56, orb: 58 }
  contents.forEach((c, group) => {
    c.ids = c.items.map(([slot, kind, name, story, recipe, extra, look], k) => {
      const own = c.key === 'boss' ? Object.keys(recipe).find((key) => parts[key]) : c.part[0]
      const colors = c.key === 'boss' && kind !== 'crown' ? parts[own].colors : c.colors
      const g = { name, story, recipe, slot, kind, group, look: look || kind, colors, rank: c.rank, special: true, crafted: true, weapon: slot === w, fee: [0, 180, 320, 520, 760, 1200][c.rank] }
      if (slot === w) {
        const [, skill, tip] = arms[kind]
        const [element, second] = extra
        Object.assign(g, { base: c.key === 'boss' ? strong[kind] : attack[c.rank], element, second, skill, tip })
      } else if (slot === 'armor') Object.assign(g, { base: c.key === 'boss' ? 20 : defense[c.rank], skill: '갑옷', tip: c.set + ' 세트' })
      else if (slot === 'helm') Object.assign(g, { base: c.key === 'boss' ? 9 : 2 + c.rank, skill: '모자', tip: c.set + ' 세트' })
      else Object.assign(g, { base: 0, power: extra, skill: slots[slot], tip: c.set + ' 세트' })
      gear.push(g)
      return gear.length - 1
    })
    c.steps ??= [2, 3]
  })

  // 생활 모드의 기본 소재와 별개로 매 보상마다 한 등급을 추첨한다.
  // 기존 저장 파일의 레전드(2), 초월(3) 번호는 고정한다.
  const grades = ['일반','희귀','레전드','초월','전설']
  const gradeOrder = [0,1,4,2,3]
  const rates = [48,26,11,3,12]
  const refining = [[0,1,4],[1,4,2],[4,2,2],[2,3,4]]
  const operator = () => !!globalThis.Admin?.on?.()
  const seals = ['새싹의 심장','월하의 구슬','숲의 숨결','심층의 나침반','풍요의 문장','황금 로스터','파도의 등불','축제의 훈장','심연의 열쇠','성운의 시계','빙정의 날개','화산의 향로']
  const yields = [2,3,2,3,4,4,6,8,5,12,4,10]
  const modes = contents.filter(c=>c.part)
  modes.forEach((c,j)=>{
    c.seal=seals[j]
    c.amount=yields[j]
    c.keys=grades.map((_,n)=>n ? c.part[0]+'_'+n : c.part[0])
    c.part[2]=c.amount
    parts[c.part[0]].chance=1
    c.ids.forEach((i,col)=>gear[i].ascArt='asc-'+col+'-'+j)
  })
  const source = i => modes[gear[i]?.group]
  const stars = item => item?.grade===3 ? Math.max(1,Raid.limitLevel(item)) : 0
  const title = item => item?.grade ? (item.myth?"신화":grades[item.grade])+(item.grade===3?' ★'+stars(item):'') : ''
  function harvest(S,key,times=1,random=Math.random) {
    const c=modes.find(x=>x.key===key)
    if(!c || !Number.isSafeInteger(times) || times<=0) return []
    const R=S.raid, stock=R.materials ??= {}
    const qty=c.amount*(R.seals?.[key]?2:1)
    const counts=grades.map((_,j)=>j?0:qty*times)
    for(let j=0;j<times;j++){
      let roll=random()*100
      for(const n of gradeOrder){
        if(roll<rates[n]) { counts[n]+=qty; break }
        roll-=rates[n]
      }
    }
    return counts.flatMap((n,j)=>{
      if(!n)return []
      const k=c.keys[j]
      stock[k]=(stock[k]||0)+n
      return [[k,n]]
    })
  }
  function drop(S,key,times,random) {
    return harvest(S,key,times,random)[0]?.[1] || 0
  }
  function spend(S,needs,fee=0) {
    const bag=S.raid.materials
    if(!bag || S.gold<fee || needs.some(([key,n])=>!(bag[key]>=n))) return false
    for(const [key,n] of needs) bag[key]-=n
    S.gold-=fee
    S.raid.spent+=fee
    return true
  }
  function sealRecipe(c){return [[c.keys[1],6],[c.keys[2],2]]}
  function seal(S,c,free=false) {
    if(!modes.includes(c)||S.raid.seals?.[c.key]||(!(free && operator()) && !spend(S,sealRecipe(c))))return false
    ;(S.raid.seals ??= {})[c.key]=true
    return true
  }
  function refine(S,c,tier,n=1) {
    const step=refining.find(([from])=>from===tier)
    if(!modes.includes(c)||!step||!Number.isSafeInteger(n)||n<1)return false
    if(!spend(S,[[c.keys[tier],step[2]*n]]))return false
    const k=c.keys[step[1]], bag=S.raid.materials
    bag[k]=(bag[k]||0)+n
    return true
  }
  function plan(S,i,tier) {
    const c=source(i), item=S.raid.items[i]
    if(!c || !gradeOrder.slice(1).includes(tier))return null
    const grade=item?.grade||0
    // 이미 이 등급 이상이면 같은 장비를 한 점 더 만든다.
    const more=!!item && gradeOrder.indexOf(grade)>=gradeOrder.indexOf(tier)
    const room=Number(!more || Raid.roomy(S.raid,i))
    const key=c.keys[tier], amount=[0,4,2,1,3][tier],fee=[0,1500,6000,20000,3200][tier]
    const max=Math.max(0,Math.min(room,Math.floor(S.gold/fee),Math.floor((S.raid.materials?.[key]||0)/amount)))
    return {key,amount,fee,max,room,more}
  }
  function shape(S,i,tier,n=1,free=false) {
    const p=plan(S,i,tier)
    if(!p||!Number.isSafeInteger(n)||n<1||n>p.room)return false
    if(!(free && operator()) && (n>p.max||!spend(S,[[p.key,n*p.amount]],p.fee*n)))return false
    if(p.more){
      for(let j=0;j<n;j++)Raid.put(S.raid,i,Raid.forgeNew(undefined,{grade:tier}))
      return true
    }
    if(!S.raid.items[i])Raid.put(S.raid,i,Raid.forgeNew())
    const item=S.raid.items[i]
    Raid.absorb(item)
    item.grade=tier
    // 초월이 되면 그동안의 한계돌파 단계가 그대로 별이 된다.
    if(tier===3)Raid.setStage(item,Math.max(1,Raid.limitLevel(item)))
    return true
  }
  // 두 세트씩 연결한다. 성급과 세트 기술은 초월 장비의 기록을 이어 쓴다.
  const mythDrops=[
    ['사령왕 모르간','불멸의 혼등',[2,8],'#69f9b4','M26 19Q32 1 46 9L40 27 32 41 24 27 18 9Q25 10 26 19'],
    ['혈마 진무극','혈월의 심장',[5,7],'#ff6b89','M32 44Q11 36 32 10Q53 36 32 44'],
    ['뇌검장군 카이','창뢰의 검핵',[1,10],'#70dcff','M38 8L19 31H29L25 48 46 23H35Z'],
    ['소림 금강대사','금강 사리',[3,11],'#ffb04c','M32 10L44 27 32 44 20 27Z'],
    ['태양의 발키리','태양의 깃털',[0,4],'#fff193','M20 45L26 18 46 10 42 26 32 30 38 32Z'],
    ['공허제 녹티스','공허의 왕인',[6,9],'#d69cff','M18 17L27 25 32 10 37 25 46 17 41 38 23 38Z']
  ].map(([boss,name,groups,color,path],id)=>({boss,name,groups,color,path,id,key:'myth'+id,sets:groups.map(g=>modes[g])}))
  const relicFor=i=>mythDrops.find(r=>r.groups.includes(gear[i]?.group))
  function relicArt(r){
    const icon=document.createElement('span')
    icon.className='myth-gem'
    icon.style.color=r.color
    icon.innerHTML=`<svg viewBox="0 0 64 64" aria-hidden="true"><path fill="#211733" stroke="#e8ba78" stroke-width="2" d="M32 2L57 16V45L32 62 7 45V16Z"/><path stroke="currentColor" fill="none" d="M32 7L52 20V42L32 55 12 42V20Z"/><path fill="currentColor" stroke="white" stroke-width="1.4" d="${r.path}Z"/><path fill="#fff" d="M47 5l2 7 6 2-6 2-2 7-2-7-6-2 6-2Z"/></svg>`
    return icon
  }
  function mythPlan(S,i){
    const r=relicFor(i),item=S.raid.items[i]
    if(!r)return null
    const needs=[[r.key,2],[source(i).keys[3],8]],fee=100000
    const ready=!item?.myth && stars(item)>=3 && S.gold>=fee && needs.every(([k,n])=>Raid.stock(S,k)>=n)
    return {r,needs,fee,ready}
  }
  function myth(S,i,free=false){
    const p=mythPlan(S,i), item=S.raid.items[i]
    if(!p || item?.myth || stars(item)<(free && operator()?1:3))return false
    if(!(free && operator()) && (!p.ready || !spend(S,p.needs,p.fee)))return false
    Raid.absorb(item)
    item.myth=true
    return true
  }
  Object.assign(Raid,{mythDrops,relicFor,relicArt,mythPlan,myth})
  Object.assign(Raid,{grades,gradeOrder,refining,rates,modes,source,stars,title,harvest,sealRecipe,seal,refine,plan,shape})
  // 입은 장비의 세트별 개수와 효과 합계
  const wearing = (R) => Object.keys(slots).map((s) => Raid.worn(R, s)).filter((i) => i >= 0)
  const pieces = (R, group) => wearing(R).filter((i) => gear[i].group === group).length
  function effects(R) {
    const sum = {}
    const add = (list) => Object.entries(list).forEach(([k, n]) => (sum[k] = (sum[k] || 0) + n))
    for (const i of wearing(R)) add(Raid.powers(i, R.items[i]?.level, R.items[i]))
    contents.forEach((c, group) => {
      const n = pieces(R, group)
      c.steps.forEach((step, k) => n >= step && add(c.bonus[k]))
    })
    return sum
  }
  Object.assign(Raid, { slots, accessories, elements, arms, contents, trophies, drop, wearing, pieces, effects })
  if (typeof module !== 'undefined') module.exports = Raid
})(typeof module !== 'undefined' ? require('./raid-core.js') : Raid)
