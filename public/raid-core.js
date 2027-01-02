// 장비 거래와 강화, 토벌의 비용과 보상을 계산한다. 전투의 규칙은 boss.mjs에 있다.
const Raid = (() => {
  const bosses = [
    ['뿌리왕 그루', '이끼 사원', 145, 8, '덩굴 강타', '강타에 맞으면 몸이 저릴 수 있어요. 예고가 보이면 버티세요.'],
    [
      '빙하의 집게발',
      '푸른 빙굴',
      300,
      14,
      '서리 갑각',
      '서리 집게에 물리면 몸이 저려요. 예고가 보이면 버티세요.',
    ],
    [
      '여왕벌 밀리아',
      '황금 수림',
      440,
      18,
      '독침 세례',
      '독침에 쏘이면 세 턴 동안 체력이 줄어요. 버티면 안전해요.',
    ],
    [
      '그림자 늑대 루온',
      '보랏빛 협곡',
      590,
      22,
      '달빛 사냥',
      '달빛 사냥은 피해가 두 배예요. 예고가 보이면 꼭 버티세요.',
    ],
    [
      '불꽃 용왕 라칸',
      '잿빛 왕성',
      920,
      33,
      '용의 숨결',
      '숨결에 맞으면 불이 붙어요. 물약을 아껴 두세요.',
    ],
  ].map(([name, place, hp, power, skill, tip]) => ({
    name,
    place,
    hp,
    power,
    skill,
    tip,
  }))
  const gear = [
    ['새벽검', 120, { wood: 2, ore: 2 }, 17, '', ''],
    ['홍련 도끼', 790, { ore: 6, gold: 2 }, 23, '', ''],
    ['솔바람 활', 960, { wood: 8, herb: 5, gem: 1 }, 18, '', ''],
    [
      '달수정 지팡이',
      1450,
      { gem: 4, gold: 2, wood: 6 },
      20,
      '',
      '',
    ],
    ['잎새 가죽옷', 320, { wood: 4, herb: 3 }, 4, '선제 준비', '힘이 한 단계 오른 채 시작'],
    ['성채 판금갑', 1200, { ore: 10, gold: 3 }, 9, '철벽', '버티기로 피해를 모두 막아요. 연달아 쓰면 절반'],
    ['별무리 망토', 1850, { gem: 4, berry: 6 }, 5, '별의 축복', '두 번째 기술 위력 30% 증가'],
  ].map(([name, price, recipe, base, skill, tip], i) => ({
    name,
    price,
    recipe,
    base,
    skill,
    tip,
    // 갑옷이 지닌 힘. 효과는 boss.mjs의 perks에 있다.
    perk: { 4: 'ready', 5: 'wall', 6: 'bless' }[i] || '',
    weapon: i < 4,
    slot: i < 4 ? 'weapon' : 'armor',
  }))
  // 기존 장비의 저장 번호(0~6)를 유지한다. 제작 전용 장비는 구매나 일반 드롭에서 제외한다.
  const sunBlade = 7,
    moonMail = 8
  const relics = [sunBlade, moonMail]
  const materials = {
    ember: { name: '태양불씨', chance: 30 },
    scale: { name: '달빛 비늘', chance: 30 },
  }
  // 상점에서만 파는 물품. 숲 재료와 섞이지 않게 materials 칸에 함께 담는다.
  const goods = {
    stone: { name: '강화석', tip: '강화 성공률이 20% 올라요' },
    tonic: { name: '용기 물약', tip: '힘을 끝까지 끌어올려요' },
    dew: { name: '새벽이슬', tip: '체력 30%를 채우고 나쁜 상태를 씻어요' },
  }
  const prices = { potion: 95, tonic: 220, dew: 160, shard: 550, stone: 480 }
  const equipmentChance = 3
  gear.push(
    {
      name: '해오름 검',
      weapon: true,
      slot: 'weapon',
      special: true,
      base: 26,
      fee: 360,
      recipe: { ember: 3, gem: 2 },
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
      perk: 'veil',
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
    progress: bosses.map(() => ({ wins: 0, trips: 0 })),
  })
  const status = (R, i) => {
    const b = bosses[i],
      p = R.progress[i]
    return {
      max: Math.ceil(b.hp * (1 + 0.4 * p.wins)),
      power: Math.round(b.power * (1 + 0.15 * p.wins)),
      unlocked: i === 0 || R.progress[i - 1].wins > 0,
      fee: [0, 65, 160, 320, 600][i] + p.wins * (i + 1) * 60,
    }
  }
  // 등급과 별 보너스를 미리보기와 실제 전투에서 함께 사용한다.
  const maxLevel = 99
  // 한계돌파 단계. 초월 장비의 별(성)도 같은 단계로 읽는다. 예전 기록은 둘 가운데 높은 쪽을 잇는다.
  const limitLevel = item => Math.min(10,Math.max(0,item?.breakLevel || 0,item?.grade===3 ? 1+Math.floor(Math.log2(item.copies || 1)) : 0))
  const limitBonus = n => 3*n+5*Math.floor(n/5)
  function setStage(item,n) {
    item.breakLevel=Math.min(10,Math.max(0,n))
    if(item.grade===3)item.copies=Math.max(item.copies||0,2**Math.max(0,item.breakLevel-1))
    return item
  }
  // 예전에 따로 만들어 둔 예비 무기는 단계로 바꿔 준다.
  function absorb(item) {
    if(!item?.spare)return
    setStage(item,limitLevel(item)+item.spare.count)
    delete item.spare
  }

  // ── 만들 때마다 달라지는 능력치 ───────────────
  // 기본 능력치의 80%부터 120%까지 나온다. 기록이 없는 예전 장비는 100%로 본다.
  const rollRange = [80,120]
  const rollStats = (random=Math.random) => [0,1].map(()=>rollRange[0]+Math.min(40,Math.floor(random()*41)))
  const rate = (item,k=0) => (item?.roll?.[k] ?? 100)/100
  const forgeNew = (random,more) => ({level:0,miss:0,roll:rollStats(random),...more})
  const bagSize = 96
  const bagOf = R => (R.bag ??= [])
  const roomy = (R,i) => !R.items[i] || bagOf(R).length<bagSize
  // 같은 장비가 이미 있으면 가방에 따로 담는다.
  function put(R,i,item) {
    if(!R.items[i])R.items[i]=item
    else bagOf(R).push({g:i,...item})
    api.made=item
  }
  // 가방의 장비를 꺼내 대표 자리의 같은 장비와 맞바꾼다.
  function swap(R,n) {
    const c=bagOf(R)[n]
    if(!c)return -1
    const {g,...item}=c, old=R.items[g]
    R.items[g]=item
    if(old)R.bag[n]={g,...old}
    else R.bag.splice(n,1)
    return g
  }
  const gradeTurn=[0,1,3,4,2]
  const score = item => (item.myth?1e4:0)+gradeTurn[item.grade||0]*1e3+limitLevel(item)*100+(item.level||0)*2+(item.roll||[100,100])[0]/10
  // 대표 장비가 사라지면 가방의 같은 장비 가운데 가장 좋은 것이 자리를 잇는다.
  function lose(R,i) {
    delete R.items[i]
    const next=bagOf(R).map((c,n)=>[c,n]).filter(([c])=>c.g===i).sort((x,y)=>score(y[0])-score(x[0]))[0]
    if(next)swap(R,next[1])
    else if(worn(R,gear[i].slot)===i)unequip(R,gear[i].slot)
  }
  const salvageValue = (i,item) => Math.floor(craftCost(i)*.3+[0,300,1200,4000,640][item.grade||0]+(item.myth?20000:0)+(item.level||0)*40)
  function salvage(S,i,n=-1) {
    const R=S.raid,item=n<0?R.items[i]:bagOf(R)[n]
    if(!item || (n<0 && worn(R,gear[i].slot)===i))return 0
    const value=salvageValue(i,item)
    if(n<0)lose(R,i)
    else R.bag.splice(n,1)
    S.gold+=value
    return value
  }

  // ── 한계돌파: 모든 장비가 같은 규칙으로 10단계까지 오른다 ──
  const plainCopy = c => !c.level && limitLevel(c)<=(c.grade===3?1:0) && !c.sc && !c.myth
  function limitPlan(S,i) {
    const item=S.raid.items[i],g=gear[i]
    if(!item || !g)return null
    const grade=item.grade||0,level=limitLevel(item),next=level+1
    const base=grade ? api.plan(S,i,grade) : null
    if(grade && !base)return null
    const needs=base ? {[base.key]:base.amount*(grade===3?Math.ceil(next/2):1)} : {...g.recipe}
    if(item.myth)needs[api.relicFor(i).key]=1
    const fee=(base?.fee ?? craftCost(i))+next*next*(g.crafted?2500:g.special?1200:450)
    const twins=bagOf(S.raid).map((c,n)=>[c,n]).filter(([c])=>c.g===i && (c.grade||0)===grade && plainCopy(c))
      .sort((x,y)=>(x[0].roll?.[0]??100)-(y[0].roll?.[0]??100)).map(([,n])=>n)
    const room=level<10
    return {grade,level,next,needs,fee,room,twins,spare:item.spare?.count||0,
      ready:room && S.gold>=fee && Object.entries(needs).every(([key,n])=>stock(S,key)>=n)}
  }
  // how: spare 예전 예비 무기, twin 가방의 같은 장비, make 재료와 골드, free 운영자
  function limitBreak(S,i,how='make') {
    const plan=limitPlan(S,i)
    if(!plan?.room)return false
    const item=S.raid.items[i]
    if(how==='spare'){
      if(!plan.spare)return false
      if(!--item.spare.count)delete item.spare
    }else if(how==='twin'){
      if(!plan.twins.length)return false
      S.raid.bag.splice(plan.twins[0],1)
    }else if(how!=='free' || !globalThis.Admin?.on?.()){
      if(!plan.ready || !cost(S,plan.fee))return false
      for(const [key,n] of Object.entries(plan.needs))purseOf(S,key)[key]-=n
    }
    setStage(item,plan.next)
    return true
  }

  // ── 주문서 ──────────────────────────────
  // 장비마다 정해진 횟수만큼 바른다. 성공해도 실패해도 횟수는 한 번 줄어든다.
  const scrolls = {
    s100:{name:'100% 주문서',rate:100,gain:1,price:600,color:'#5fae6a',tip:'반드시 성공해요'},
    s60:{name:'60% 주문서',rate:60,gain:2,price:1200,color:'#4a93d6',tip:'100% 주문서의 2배로 올라요'},
    s10:{name:'10% 주문서',rate:10,gain:5,price:2000,color:'#d8a02c',tip:'100% 주문서의 5배로 올라요'},
    d70:{name:'어둠의 70% 주문서',rate:70,gain:2,boom:50,price:3000,color:'#8a55b8',tip:'2배로 올라요. 실패하면 절반의 확률로 장비가 부서져요'},
    d30:{name:'어둠의 30% 주문서',rate:30,gain:5,boom:50,price:5000,color:'#b8375c',tip:'5배로 올라요. 실패하면 절반의 확률로 장비가 부서져요'},
    sclean:{name:'새잎 주문서',rate:20,price:7000,color:'#8fbf4d',mark:'회복',tip:'실패로 잃은 횟수를 한 번 되살려요'},
    schaos:{name:'변덕 주문서',rate:60,price:9000,color:'#dd6fae',mark:'변덕',tip:'주문서로 오른 능력치가 무작위로 오르거나 내려요'},
    sinno:{name:'첫눈 주문서',rate:50,price:12000,color:'#68c3d4',mark:'처음',tip:'주문서를 바르기 전으로 되돌려요'},
    shammer:{name:'황금 망치',rate:100,price:15000,color:'#e0a63a',mark:'+1회',tip:'바를 수 있는 횟수를 한 번 늘려요. 장비마다 두 번까지'},
    sward:{name:'수호 부적',rate:100,price:10000,color:'#3fa08c',mark:'수호',tip:'다음 어둠의 주문서가 실패해도 부서지지 않아요'},
  }
  const scrollSlots = {weapon:7,armor:7,helm:7,ear:5,neck:5,belt:3,ring:3,badge:3}
  // 주문서 한 몫의 크기: a 공격, d 방어, v 체력
  const scrollUnit = slot => slot==='weapon'?{a:4}:slot==='armor'?{d:2,v:12}:slot==='helm'?{d:1,v:8}:{a:1,v:6}
  function scrollState(i,item) {
    const c=item?.sc||{}, total=scrollSlots[gear[i].slot]+(c.ham||0), up=c.up||0, bad=c.bad||0
    return {total,up,bad,ham:c.ham||0,ward:!!c.ward,left:total-up-bad,a:c.a||0,d:c.d||0,v:c.v||0}
  }
  function scrollBlock(S,i,k) {
    const s=scrolls[k],item=S.raid.items[i]
    if(!s || !item)return '장비가 없어요'
    const c=scrollState(i,item)
    if(s.gain)return c.left>0?'':'바를 수 있는 횟수가 없어요'
    if(k==='schaos')return !c.up?'먼저 주문서로 능력치를 올려 주세요':c.left>0?'':'바를 수 있는 횟수가 없어요'
    if(k==='sclean')return c.bad?'':'실패로 잃은 횟수가 없어요'
    if(k==='sinno')return c.up||c.bad||c.ham?'':'아직 주문서를 바르지 않았어요'
    if(k==='shammer')return c.ham<2?'':'이 장비에는 두 번 모두 썼어요'
    return c.ward?'이미 수호 부적이 붙어 있어요':''
  }
  function useScroll(S,i,k,random=Math.random) {
    const R=S.raid,s=scrolls[k]
    if(scrollBlock(S,i,k) || !(R.materials?.[k]>0))return null
    R.materials[k]--
    const item=R.items[i],c=(item.sc ??= {}),unit=scrollUnit(gear[i].slot)
    const ok=random()*100<s.rate
    const gains={}
    const guarded=!!(s.boom && c.ward)
    if(s.boom)delete c.ward
    if(s.gain){
      if(ok){
        c.up=(c.up||0)+1
        for(const [key,n] of Object.entries(unit))c[key]=(c[key]||0)+(gains[key]=n*s.gain)
      }else{
        c.bad=(c.bad||0)+1
        if(s.boom && random()*100<s.boom){
          if(!guarded){lose(R,i);return {ok,boom:true,gains}}
          return {ok,guarded,gains}
        }
      }
    }else if(k==='schaos'){
      if(ok){
        c.up=(c.up||0)+1
        for(const [key,n] of Object.entries(unit)){
          const before=c[key]||0
          c[key]=Math.max(0,before+n*(Math.floor(random()*11)-5))
          gains[key]=c[key]-before
        }
      }else c.bad=(c.bad||0)+1
    }else if(ok){
      if(k==='sclean')c.bad--
      else if(k==='sinno')item.sc=c.ward?{ward:1}:{}
      else if(k==='shammer')c.ham=(c.ham||0)+1
      else c.ward=1
    }
    return {ok,gains}
  }
  // 전투에서 이기면 가끔 나온다.
  const scrollDrops = [['s60',25],['s10',12],['d70',6],['d30',4],['sclean',3]]

  const gradeBonus = (item,values,step) => (item?.myth?1.25:1)*((item?.grade===4 ? Math.round((values[1]+values[2])/2) : values[item?.grade||0])+Math.max(0,(api.stars?.(item)||0)-1)*step)
  const attr = (i, level, item) => {
    const slot=gear[i].slot
    const bonus=slot==='weapon' ? gradeBonus(item,[0,30,115,420],160)
      : slot==='armor' ? gradeBonus(item,[0,20,85,270],64)
      : slot==='helm' ? gradeBonus(item,[0,12,45,140],32) : 0
    const base=(gear[i].base+bonus)*rate(item) + Math.min(maxLevel,level)*({weapon:4,armor:2,helm:1}[slot]||0)
    const stage=limitLevel(item)
    return Math.round(base*(1+limitBonus(stage)/100))+stage*(slot==='weapon'?2:1)+(item?.sc?.[slot==='weapon'?'a':'d']||0)
  }
  const vitality = (i,level,item) => {
    const armor=gear[i].slot==='armor'
    const base=armor ? 20+gradeBonus(item,[0,120,480,1800],420) : 10+gradeBonus(item,[0,60,240,900],210)
    return Math.round((base*rate(item,1)+level*(armor?8:4))*(1+limitBonus(limitLevel(item))/100))+(item?.sc?.v||0)
  }
  const grown = (level) => 1 + (1.5 * level) / (level + 10)
  function powers(i,level=0,item) {
    const power={...gear[i].power}
    if(gear[i].power && item?.grade) {
      const extra=gradeBonus(item,[0,4,10,18],2)
      power.attack=(power.attack||0)+extra
      power.hp=(power.hp||0)+extra
      power.guard=(power.guard||0)+gradeBonus(item,[0,1,3,8],.5)
    }
    return Object.fromEntries(Object.entries(power).map(([k,n],j)=>[k,Math.round(n*rate(item,Math.min(1,j))*grown(level)*(1+limitBonus(limitLevel(item))/100)*100)/100]))
  }
  const forgeable = (i) => !!gear[i]
  // 운영자가 강화 단계를 정한다. 쌓인 실패는 지운다.
  function setLevel(R, i, n) {
    if (!R.items[i]) return false
    if (!Number.isSafeInteger(n) || n<0 || n>maxLevel) return false
    R.items[i] = { ...R.items[i], level: n, miss: 0 }
    return true
  }
  // 같은 도안의 예비품, 돌파 재료와 성급 복사본은 중복 집계하지 않는다.
  function collectionRank(i,item) {
    const g=gear[i]
    return item?.myth ? 10 : item?.grade ? 5 + api.gradeOrder.indexOf(item.grade)
      : g.rank ?? (g.special ? 3 : g.price > 1000 ? 2 : 1)
  }
  function collectionBonus(i,item) {
    const g=gear[i]
    const stat=g.weapon || g.slot==='weapon' ? 'attack' : ['armor','helm'].includes(g.slot) ? 'defense' : 'max'
    const points=1+Math.floor(collectionRank(i,item)/2)
    return {stat, value:stat==='max'?points*6:points}
  }
  function collectionItems(R) {
    const best={...R.items}
    for(const c of R.bag||[]){
      if(!gear[c.g])continue
      if(!best[c.g] || collectionRank(c.g,c)>collectionRank(c.g,best[c.g]))best[c.g]=c
    }
    return best
  }
  function collection(R) {
    const items=collectionItems(R)
    const sum={attack:0,defense:0,max:0}
    for(const id in items){
      if(!items[id] || !gear[id])continue
      const {stat,value}=collectionBonus(+id,items[id])
      sum[stat]+=value
    }
    return sum
  }
  function stats(R) {
    const passive=collection(R)
    const a = R.armor,
      w = R.weapon,
      h = R.wear?.helm ?? -1
    // 장신구에 바른 주문서는 공격과 체력을 더한다.
    const charm = {a:0,v:0}
    for(const [slot,i] of Object.entries(R.wear||{}))if(slot!=='helm')for(const k in charm)charm[k]+=R.items[i]?.sc?.[k]||0
    return {
      max: Math.round(
        (100 + charm.v + api.boost("vital") + (a === -1 ? 0 : vitality(a,R.items[a].level,R.items[a])) + (h === -1 ? 0 : vitality(h,R.items[h].level,R.items[h]))) *
          (1 + api.boost('hp') / 100) + passive.max,
      ),
      attack: w === -1 ? passive.attack : Math.round((charm.a + api.boost("force") + attr(w, R.items[w].level, R.items[w])) * (1 + api.boost('attack') / 100)) + passive.attack,
      // 받는 피해 감소(%)는 절반을 조금 넘기까지만 쌓인다.
      ward: Math.min(60, api.boost('guard')),
      defense: Math.round((api.boost("shell") + (a === -1 ? 0 : attr(a, R.items[a].level, R.items[a])) + (h === -1 ? 0 : attr(h, R.items[h].level, R.items[h]))) * (1+api.boost('defense')/100)) + passive.defense,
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
    return (materials[key] || scrolls[key] || api.mythDrops?.some(r=>r.key===key) || goods[key] || api.parts[key] || api.modes?.some(c=>c.keys.includes(key)) ? S.raid.materials?.[key] : S.forest.items[key]) || 0
  }
  const purseOf = (S,key) => materials[key] || scrolls[key] || api.mythDrops?.some(r=>r.key===key) || api.parts[key] || api.modes?.some(c=>c.keys.includes(key)) ? S.raid.materials : S.forest.items
  const canCraft = (S, i) => Object.entries(gear[i].recipe).every(([k, n]) => stock(S, k) >= n)
  function acquire(S, i, method) {
    const R = S.raid,
      g = gear[i],
      bag = S.forest.items
    if (!g || !roomy(R, i)) return false
    if (method === 'craft') {
      if (!canCraft(S, i) || !cost(S, craftCost(i))) return false
      for (const [key, n] of Object.entries(g.recipe)) {
        if (materials[key] || api.parts[key]) R.materials[key] -= n
        else bag[key] -= n
      }
    } else if (method !== 'buy' || g.special || !cost(S, g.price)) return false
    const first = !R.items[i]
    put(R, i, forgeNew())
    if (!first) return true
    // 놀이 재료로 만든 장비는 창고에 넣고, 빈자리일 때만 바로 입는다.
    return g.crafted && worn(R, g.slot) !== -1 ? true : equip(R, i)
  }
  // 운영자가 바로 만들어 창고에 넣거나 거둔다.
  function give(R, i, on = true) {
    if (!gear[i] || !!R.items[i] === on) return false
    if (on) R.items[i] = { level: 0, miss: 0 }
    else {
      // 거둘 때는 가방에 있는 같은 장비도 함께 거둔다.
      R.bag = bagOf(R).filter((c) => c.g !== i)
      if (worn(R, gear[i].slot) === i) unequip(R, gear[i].slot)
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
        R.items[id] = forgeNew(random)
        loot.push(gear[id].name)
      }
    }
    for (const [key, material] of Object.entries(materials)) {
      if (random() * 100 >= material.chance) continue
      R.materials[key] = (R.materials[key] || 0) + 1
      loot.push(material.name + ' 1개')
    }
    for (const [key, chance] of scrollDrops) {
      if (Math.random() * 100 >= chance) continue
      R.materials[key] = (R.materials[key] || 0) + 1
      loot.push(scrolls[key].name + ' 1장')
    }
    return loot
  }
  function equip(R, i) {
    if (!R.items[i]) return false
    const { slot } = gear[i]
    if (slot === 'weapon' || slot === 'armor') R[slot] = i
    else (R.wear ??= {})[slot] = i
    return true
  }
  const worn = (R, slot) => (slot === 'weapon' || slot === 'armor' ? R[slot] : (R.wear?.[slot] ?? -1))
  function unequip(R, slot) {
    if (slot === 'weapon' || slot === 'armor') R[slot] = -1
    else delete R.wear?.[slot]
    return true
  }
  // 연속 네 번 실패하면 다음 시도는 반드시 성공한다. 장비별로 따로 기록한다.
  // 강화석을 쓰면 성공률이 20% 오른다.
  const great = { three: 18, five: 5 }
  function odds(item, stone = false) {
    const { level: n, miss } = item
    if(n>=maxLevel)return {cost:0,success:0,drop:0,stay:100,maxed:true}
    const success = miss >= 4 ? 100 : Math.min(100, Math.max(24, 100 - 4*Math.min(n,15) - Math.floor(Math.max(0,n-15)/5)) + (miss||0)*8 + (stone ? 20 : 0))
    const drop = n < 3 || n%10===0 ? 0 : Math.min(100-success,Math.min(30,6+Math.floor(n/4)))
    return { cost: 85 + 50 * n + 14 * n * n, success, drop, stay: 100 - success - drop }
  }
  function enhance(S, i, protect = false, random = Math.random, stone = false) {
    const R = S.raid,
      item = R.items[i]
    if (!item || item.level>=maxLevel || !forgeable(i)) return null
    const plain = odds(item),
      o = odds(item, stone)
    if (protect && (!o.drop || !R.shards)) return null
    if (stone && (plain.success >= 100 || !R.materials?.stone)) return null
    if (!cost(S, o.cost)) return null
    if (protect) R.shards--
    if (stone) R.materials.stone--
    const roll = random() * 100
    const jump = roll / o.success * 100
    const change = roll < o.success ? (jump < great.five ? 5 : jump < great.three + great.five ? 3 : 1) : roll < o.success + o.stay || protect ? 0 : -1
    const applied=Math.min(maxLevel-item.level,change)
    item.level+=applied
    item.miss=applied>0?0:(item.miss||0)+1
    return applied
  }
  // 상점의 값. 열 개를 한꺼번에 사면 한 개 값을 깎아 준다. 세트 재료는 등급이 높을수록 비싸다.
  function price(k, n = 1) {
    const c = api.contents?.find((x) => x.part?.[0] === k)
    const one = c ? 60 + 60 * c.rank : prices[k] || scrolls[k]?.price
    return one ? one * (n >= 10 ? n - Math.floor(n / 10) : n) : 0
  }
  function buy(S, k, n = 1) {
    const R = S.raid,
      sum = price(k, n)
    if (!sum || !Number.isSafeInteger(n) || n < 1 || !cost(S, sum)) return false
    if (k === 'potion') R.potions += n
    else if (k === 'shard') R.shards += n
    else {
      R.materials ??= {}
      R.materials[k] = (R.materials[k] || 0) + n
    }
    return true
  }
  // 모자란 재료를 골드로 채워 바로 사는 값. 숲 재료는 파는 값의 세 배이고, 보스 재료가 모자라면 살 수 없다.
  function quote(S, i) {
    const g = gear[i],
      short = {}
    if (!g?.recipe || !roomy(S.raid, i)) return null
    let sum = craftCost(i)
    for (const [k, n] of Object.entries(g.recipe)) {
      const need = n - stock(S, k)
      if (need <= 0) continue
      const one = price(k) || (materials[k] || api.parts[k] ? 0 : (api.values?.[k] || 0) * 3)
      if (!one) return null
      short[k] = need
      sum += one * need
    }
    return { short, sum }
  }
  function order(S, i) {
    const q = quote(S, i)
    if (!q || S.gold < q.sum || !cost(S, q.sum - craftCost(i))) return false
    for (const [k, n] of Object.entries(q.short)) {
      const bag = api.parts[k] ? (S.raid.materials ??= {}) : S.forest.items
      bag[k] = (bag[k] || 0) + n
    }
    return acquire(S, i, 'craft')
  }
  function supply(S, k) {
    const R = S.raid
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
  // 출전 비용을 내고 떠난다. 전투는 boss.mjs의 규칙으로 진행한다.
  function depart(S, i) {
    const R = S.raid
    if (!bosses[i] || R.weapon < 0) return null
    const info = status(R, i)
    if (!info.unlocked || !cost(S, info.fee)) return null
    R.progress[i].trips++
    return { max: info.max, power: info.power }
  }
  function triumph(S, i, random = Math.random) {
    const R = S.raid,
      p = R.progress[i]
    p.wins++
    R.shards += i + 1
    return { amount: i + 1, loot: dungeonLoot(R, random) }
  }
  const api = {
    // 업적과 칭호의 전투 보너스(%). 게임 화면에서 연결한다.
    boost: () => 0,
    gear,
    // 놀이마다 얻는 재료. gear.js에서 채운다.
    parts: {},
    maxLevel, limitLevel, limitBonus, limitPlan, limitBreak, setStage, absorb,
    rollRange, forgeNew, put, swap, salvage, salvageValue, score, roomy, bagSize, bagOf,
    scrolls, scrollSlots, scrollUnit, scrollState, scrollBlock, useScroll,
    forgeable,
    powers,
    setLevel,
    worn,
    unequip,
    give,
    relics,
    materials,
    goods,
    price,
    buy,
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
    stats, collectionItems, collectionRank, collectionBonus, collection,
    attr, vitality,
    odds, great,
    acquire,
    equip,
    enhance,
    depart,
    triumph,
    supply,
    quote,
    order,
    craftCost,
    enough,
  }
  return api
})()
if (typeof module !== 'undefined') module.exports = Raid
