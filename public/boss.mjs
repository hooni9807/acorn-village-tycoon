// 모든 보스 전투의 턴제 규칙. 원정, 토벌, 협동 토벌, 동굴의 층 주인이 모두 이 파일로 같은 결과를 낸다.
// 여럿이면 자리 순서대로 한 사람씩 때리고, 모두 마치면 보스가 우리를 때린다. 혼자면 빠른 쪽부터 움직인다.
// 보스나 우리 팀이 모두 쓰러질 때까지 한 판에 끝낸다. 여럿이 오래 끌면 보스가 폭주해 매 턴 막을 수 없는 피해를 준다.
// 월드 보스 외에는 혼자면 폭주가 없다. 원정 보스는 둘이 나눌 체력을 혼자 깎아야 해서 오래 걸리지만, 끝까지 버티면 이긴다.
export const hits = 8 // 한 사람 몫의 체력을 깎는 데 드는 최소 공격 횟수
export const wait = 32000 // 이 시간이 지나면 고르지 않은 친구를 기다리지 않는다.
export const pause = 20000 // 여럿일 때 한 사람이 고를 수 있는 시간. 한 번 놓친 친구는 다음부터 짧게 기다린다.
const hasty = 8000
export const limit = 14000 // 저장하는 글자 수 한도. 데이터베이스 규칙과 같다.
// 여럿이면 한 번에 줄 수 있는 피해도 조금 커진다. 둘까지는 같다.
const reach = [1, 1, 1, 1.08, 1.15, 1.22, 1.3]
const share = [0, 1, 0.9, 0.92, 0.88, 0.82, 0.72]

// 공격 속성: [효과가 큰 속성 둘]
export const strong = {
  leaf: ['water', 'rock'],
  fire: ['leaf', 'dark'],
  water: ['fire', 'rock'],
  rock: ['fire', 'light'],
  light: ['dark', 'water'],
  dark: ['light', 'leaf'],
}
export const match = (from, to) =>
  strong[from]?.includes(to) ? 2 : from === to || strong[to]?.includes(from) ? 0.5 : 1

// 무기 갈래: 빠르기, 힘(phys) 또는 마력(magic), 기술 이름 넷, 마지막 기술의 효과
const other = { phys: 'magic', magic: 'phys' }
export const styles = {
  blade: [72, 'phys', ['베기', '연속 베기', '검기', '선제 찌르기'], 'first'],
  great: [44, 'phys', ['크게 베기', '대지 가르기', '검풍', '기합 넣기'], 'up'],
  axe: [42, 'phys', ['찍기', '회전 찍기', '도끼바람', '갑옷 부수기'], 'soften'],
  hammer: [36, 'phys', ['내려치기', '지진 망치', '돌가루', '머리 울리기'], 'slow'],
  spear: [66, 'phys', ['찌르기', '꿰뚫기', '물결 창', '약점 찌르기'], 'soften'],
  scythe: [60, 'phys', ['낫질', '거두기', '이삭바람', '생기 거두기'], 'drain'],
  pan: [52, 'phys', ['팬 휘두르기', '무쇠 강타', '뜨거운 기름', '지글지글 볶기'], 'burn'],
  bow: [76, 'phys', ['화살', '강한 화살', '정령 화살', '과녁 표시'], 'mark'],
  cannon: [38, 'magic', ['축포', '불꽃놀이', '포신 후려치기', '색종이 응원'], 'cheer'],
  staff: [50, 'magic', ['마법 구슬', '큰 마법', '지팡이 치기', '치유의 빛'], 'heal'],
  orb: [55, 'magic', ['별빛 구슬', '유성', '수정 밀치기', '별의 장막'], 'shield'],
  fan: [70, 'magic', ['바람', '회오리', '부채 치기', '뜨거운 김'], 'shield'],
}
const effects = {
  first: '급소를 잘 찌르고, 혼자면 먼저 움직여요',
  up: '내 공격력이 두 단계 올라요',
  soften: '두 턴 동안 보스가 25% 더 아파해요',
  slow: '두 턴 동안 보스가 느려지고 가끔 쉬어요',
  drain: '준 피해로 체력을 채워요',
  burn: '세 턴 동안 보스에게 화상을 입혀요',
  mark: '다음 턴까지 모두의 공격이 급소를 찔러요',
  cheer: '모두의 공격력이 한 단계 올라요',
  heal: '모두의 체력을 22% 채워요',
  shield: '두 턴 동안 모두가 받는 피해를 35% 줄여요',
}
// 기술: 이름, 속성, 갈래, 위력, 명중률
// Outfit의 초월 외형 번호 60~95 순서. 열은 기술명, 속성, 갈래, 방어구/장신구 슬롯, 추가 효과.
const ultimates = [
  ['세계수의 심판','leaf','magic',1,4,'drain'],
  ['해일 삼지창','water','phys',1,3,'soften'],
  ['정령의 화살비','leaf','phys',2,4,'first'],
  ['지심 대붕괴','rock','phys',2,6,'slow'],
  ['황금의 수확','light','phys',2,7,'drain'],
  ['홍련 로스팅','fire','phys',1,7,'burn'],
  ['산호 용오름','water','phys',2,3,'slow'],
  ['천공 대축제','fire','magic',1,5,'burn'],
  ['고대 룬의 단죄','dark','phys',1,5,'soften'],
  ['성운 대폭발','light','magic',2,4,'first'],
  ['영구동토의 창','water','phys',1,7,'slow'],
  ['화산의 숨결','fire','magic',2,6,'burn'],
]
const ripostes=[
  ['가시뿌리 역습','leaf'],['역류의 작살','water'],['정령의 반시','leaf'],
  ['지맥 파쇄','rock'],['황금 되베기','light'],['불꽃 뒤집기','fire'],
  ['산호 역파','water'],['축포 반사탄','fire'],['룬 반전참','dark'],
  ['궤도 반전','light'],['빙정 관통','water'],['열천 분출','fire']
]
export const counterName = f => ripostes[f.ultimate][0]
// 칭호 25~48은 기간별 1위부터 100위권까지 여섯 구간이다.
const honors=[
  ['일륜 봉황진','홍염 비상','태양 십자참','화익 돌파','불꽃 반월','여명탄'],
  ['은하 유성우','쌍성 공명','성좌 관통','혜성 도약','별빛 속사','유성탄'],
  ['만월 천화','월식 쌍무','연화 난무','초승달 베기','꽃잎 비수','달빛 파동'],
  ['영겁의 심판','시간 역행','천구 분쇄','황금 시침','태엽 회전','초침 반사']
]
export function honorCounter(id){
  if(!Number.isInteger(id)||id<25||id>48)return null
  const theme=Math.floor((id-25)/6),rank=(id-25)%6
  return {name:honors[theme][rank],type:['fire','water','dark','light'][theme],
    percent:[180,148,122,99,79,62][rank],ceiling:[1.15,.98,.83,.7,.58,.46][rank]}
}
function setMoves(p) {
  if(!/^\d{14}$/.test(p.outfit || '')) return []
  const glints=String(p.glints || '').split(',')
  const found=new Map()
  // 전투에서 주고받는 슬롯 순서는 무기, 갑옷, 투구, 목, 귀, 반지, 허리, 배지.
  function count(group,slot) {
    const rank=/^0(0[1-9]|10)\d+$/.exec(glints[slot])
    const s=found.get(group) || {group,stars:10,count:0}
    s.stars=Math.min(s.stars,rank ? Number(rank[1]) : 1)
    s.count++
    found.set(group,s)
  }
  const weapon=(p.gear-9)/3
  if(p.ascended && Number.isInteger(weapon) && ultimates[weapon]) count(weapon,0)
  for(let slot=1;slot<=7;slot++){
    const index=Number(p.outfit.slice(slot*2-2,slot*2))-60
    const group=Math.floor(index/3)
    if(index>=0 && index%3 && ultimates[group]?.[2+index%3]===slot) count(group,slot)
  }
  return [...found.values()].filter(s=>s.count>=2)
    .sort((a,b)=>b.count-a.count || b.stars-a.stars || a.group-b.group)
    .map(({group,stars,count})=>{
      const [name,type,kind,,,fx]=ultimates[group]
      const bonus=count===3 ? 1.15 : 1
      return {name,type,kind,fx,tip:effects[fx],acc:100,group,stars,count,
        pow:Math.round((85+25*stars)*bonus), ceiling:(1+stars*.2)*bonus}
    })
}

// 기본 방어력과 방어 계산 후의 피해 감소를 별도로 적용한다.
export const formDefense = f => ({
  defense: 4 + 6*f.stars + (f.complete ? 10 : 0),
  resist: 2 + 3*f.stars + (f.complete ? 5 : 0),
})
export const formPower = f => (1.35 + f.stars * .16) * (f.complete ? 1.15 : 1)
export function moves(card) {
  const [, kind, names, fx] = styles[card.kind] || styles.blade
  const calm = ['up', 'mark', 'cheer', 'heal', 'shield'].includes(fx)
  const normal = [
    { name: names[0], type: card.type, kind, pow: 50, acc: 100 },
    { name: names[1], type: card.type, kind, pow: 85, acc: 85 },
    { name: names[2], type: card.sub, kind: other[kind], pow: 55, acc: 100 },
    { name: names[3], type: card.sub, kind, pow: calm ? 0 : fx === 'slow' || fx === 'soften' ? 40 : 45, acc: 100, fx, tip: effects[fx] },
  ]
  if (card.form?.turns > 0) {
    const {stars,complete} = card.form
    const boost = formPower(card.form)
    for (const move of normal) {
      move.pow = Math.round(move.pow * boost)
      move.ceiling = (1.1 + stars * .13) * (complete ? 1.15 : 1)
    }
  }
  return [...normal,...setMoves(card)]
}

// 행동: 이름, 속성, 위력, 대상, 덧붙는 효과, 그림에서 움직이는 팔다리 번호
const act = (name, type, kind, pow, to = 'one', fx = '', limb = null) => ({ name, type, kind, pow, to, fx, limb })
export const bosses = [
  {
    name: '여덟 손의 바르곤', short: '바르곤', place: '불타는 돌제단', tier: 28, power: 42, speed: 40, type: 'rock',
    tip: '손 여덟 개로 쉬지 않고 때려요. 움켜쥐기에 잡히면 몸이 저려요.',
    acts: [act('내려치기', 'fire', 'phys', 62, 'one', '', 0), act('움켜쥐기', 'rock', 'phys', 56, 'one', 'para', 1), act('돌 던지기', 'rock', 'phys', 58, 'one', '', 2), act('불꽃 손뼉', 'fire', 'magic', 44, 'all', '', 3), act('용암 숨', 'fire', 'magic', 50, 'one', 'burn', 4), act('제단 울리기', 'rock', 'phys', 40, 'all', '', 4)],
    rage: act('제단 무너뜨리기', 'rock', 'phys', 92, 'all'),
  },
  {
    name: '세 머리 물룡 네레이드', short: '물룡', place: '폭포 뒤 용의 둥지', tier: 37, power: 50, speed: 55, type: 'water',
    tip: '꼬리 휘두르기가 가장 아파요. 앞발의 손짓을 보면 혼란에 빠질 수 있어요.',
    acts: [act('꼬리 휘두르기', 'rock', 'phys', 84, 'one', '', 0), act('홀리는 손짓', 'dark', 'magic', 26, 'one', 'conf', 1), act('물대포', 'water', 'magic', 58, 'one', '', 2), act('번개 숨', 'light', 'magic', 46, 'all', 'para', 3), act('소용돌이', 'water', 'magic', 50, 'all', '', 4), act('깨물기', 'water', 'phys', 70, 'one', '', 4)],
    rage: act('세 갈래 해일', 'water', 'magic', 94, 'all'),
  },
  {
    name: '붉은 달의 마녀 벨로사', short: '벨로사', place: '박쥐 저택', tier: 50, power: 60, speed: 64, type: 'dark',
    tip: '물어뜯고 흡혈할 때마다 체력을 되찾아요. 버티면 빼앗기는 체력이 줄어요.',
    acts: [act('날갯짓', 'dark', 'phys', 44, 'all', '', 0), act('물어뜯기', 'dark', 'phys', 58, 'one', 'suck', 1), act('흡혈', 'dark', 'magic', 60, 'one', 'suck', 2), act('붉은 불꽃', 'fire', 'magic', 54, 'one', 'burn', 2), act('자장가', 'light', 'magic', 16, 'one', 'sleep', 2)],
    rage: act('보름달 만찬', 'dark', 'magic', 82, 'all', 'suck'),
  },
  {
    name: '가시 여왕 로제린', short: '로제린', place: '시든 장미 정원', tier: 56, power: 70, speed: 58, type: 'leaf',
    tip: '꽃가루에 닿으면 화상을 입어요. 덩굴이 물약을 묶는 턴도 있으니 미리 마셔 두세요.',
    acts: [act('덩굴 채찍', 'leaf', 'phys', 62, 'one', '', 0), act('뿌리 묶기', 'rock', 'phys', 50, 'one', 'para', 1), act('장미 폭풍', 'leaf', 'magic', 48, 'all', '', 2), act('독 꽃가루', 'dark', 'magic', 44, 'all', 'burn', 2), act('가시 꿰뚫기', 'leaf', 'phys', 72, 'one', '', 2)],
    rage: act('가시 왕관', 'leaf', 'phys', 92, 'all'),
  },
  {
    name: '별똥 폭군 메테르', short: '메테르', place: '무너진 별자리 성', tier: 80, power: 80, speed: 46, type: 'fire',
    tip: '운석이 떨어지는 턴에는 버티세요. 종말의 별은 힘을 모아 별을 깨야 멈춰요.',
    acts: [act('바위 주먹', 'rock', 'phys', 66, 'one', '', 0), act('불 주먹', 'fire', 'phys', 60, 'one', 'burn', 1), act('졸음 가스', 'dark', 'magic', 18, 'one', 'sleep', 2), act('땅 울리기', 'rock', 'phys', 50, 'all', '', 2), act('화염 베기', 'fire', 'phys', 72, 'one', '', 2)],
    rage: act('별자리 추락', 'fire', 'magic', 96, 'all'),
  },
  {
    name: '꿈나비 여왕 루나리에', short: '루나리에', place: '깨지 않는 꿈의 정원', tier: 100, power: 92, speed: 80, type: 'light',
    tip: '꿈 폭탄은 친구가 응원해 줘야 사라져요. 두 턴 안에 풀지 못하면 모두 다쳐요.',
    acts: [act('빛 가루', 'light', 'magic', 48, 'all', '', 0), act('악몽 가루', 'dark', 'magic', 44, 'one', 'conf', 1), act('꿈 폭탄', 'light', 'magic', 24, 'one', 'bomb', 2), act('나비 떼', 'leaf', 'magic', 54, 'all', '', 2), act('달빛 화살', 'light', 'magic', 74, 'one', '', 2)],
    rage: act('끝나지 않는 꿈', 'dark', 'magic', 94, 'all'),
  },
  // 여기부터 토벌의 수호자. 세 턴마다 특기를 쓴다.
  // tier, power는 협동 토벌의 값이다. 혼자 싸울 때는 회차에 맞춘 값을 따로 받는다.
  {
    name: '뿌리왕 그루', short: '그루', place: '이끼 사원', tier: 13, power: 13, speed: 34, type: 'leaf',
    tip: '느리지만 묵직해요. 덩굴 강타에 맞으면 몸이 저릴 수 있으니 그 턴에는 버티세요.',
    acts: [act('나무 주먹', 'leaf', 'phys', 50), act('버섯 포자', 'dark', 'magic', 42), act('뿌리 솟구치기', 'rock', 'phys', 46, 'all')],
    sign: act('덩굴 강타', 'leaf', 'phys', 88, 'one', 'para'),
    rage: act('숲의 분노', 'leaf', 'phys', 84, 'all'),
  },
  {
    name: '빙하의 집게발', short: '집게발', place: '푸른 빙굴', tier: 20, power: 19, speed: 40, type: 'water',
    tip: '몸이 단단해요. 서리 집게에 물리면 몸이 저리니 예고가 보이면 버티세요.',
    acts: [act('집게 후리기', 'water', 'phys', 52), act('고드름 비', 'water', 'magic', 42, 'all'), act('얼음 거품', 'water', 'magic', 48)],
    sign: act('서리 집게', 'water', 'phys', 80, 'one', 'para'),
    rage: act('빙하 무너뜨리기', 'water', 'phys', 84, 'all'),
  },
  {
    name: '여왕벌 밀리아', short: '밀리아', place: '황금 수림', tier: 24, power: 22, speed: 70, type: 'light',
    tip: '독침에 쏘이면 세 턴 동안 체력이 줄어요. 버티면 독에 걸리지 않아요.',
    acts: [act('꿀 지팡이', 'light', 'phys', 50), act('일벌 부르기', 'leaf', 'magic', 42, 'all'), act('달콤한 향기', 'light', 'magic', 34, 'one', 'conf')],
    sign: act('독침 세례', 'light', 'phys', 76, 'all', 'venom'),
    rage: act('여왕의 행진', 'light', 'phys', 86, 'all'),
  },
  {
    name: '그림자 늑대 루온', short: '루온', place: '보랏빛 협곡', tier: 40, power: 36, speed: 78, type: 'dark',
    tip: '몹시 빨라요. 달빛 사냥은 피해가 두 배라 예고가 보이면 꼭 버티세요.',
    acts: [act('그림자 발톱', 'dark', 'phys', 52), act('보랏빛 불꽃', 'dark', 'magic', 48, 'one', 'burn'), act('울부짖기', 'dark', 'magic', 26, 'all', 'conf')],
    sign: act('달빛 사냥', 'dark', 'phys', 104),
    rage: act('그믐의 습격', 'dark', 'phys', 88, 'all'),
  },
  {
    name: '불꽃 용왕 라칸', short: '라칸', place: '잿빛 왕성', tier: 47, power: 41, speed: 60, type: 'fire',
    tip: '용의 숨결은 모두를 불태워요. 체력이 줄면 왕의 불길까지 뿜으니 물약을 아껴 두세요.',
    acts: [act('용의 발톱', 'fire', 'phys', 52), act('꼬리 휩쓸기', 'rock', 'phys', 44, 'all'), act('불씨 폭풍', 'fire', 'magic', 50)],
    sign: act('용의 숨결', 'fire', 'magic', 88, 'all', 'burn'),
    rage: act('왕의 불길', 'fire', 'magic', 92, 'all'),
  },
]

// 월드 보스는 원정과 같은 전투방에서 싸우되, 인원에 맞춰 생명력과 피해 상한을 정한다.
export const world = bosses.length
const titans = [
  ['사령왕 모르간','네크로맨서','망자의 성역','leaf',21000,425,48,'망령의 손','혼령 쇄도','영혼 결박','para','백귀야행','영혼 결박은 마비를 걸어요. 결박을 버틴 뒤 불과 어둠으로 반격하세요.'],
  ['혈마 진무극','혈마','적월의 단상','fire',30000,560,74,'혈풍참','붉은 검무','흡혈마공','suck','혈해무량','흡혈마공으로 생명력을 빼앗아요. 버티기로 피해와 흡혈을 함께 줄이세요.'],
  ['뇌검장군 카이','뇌검장군','폭풍의 해협','water',42000,740,78,'뇌광 발도','창뢰 난무','빙뢰 봉인','sleep','천뢰일섬','빙뢰 봉인에 잠들면 차례를 놓쳐요. 봉인을 막고 숲 속성으로 반격하세요.'],
  ['소림 금강대사','소림 무승','금강 절벽','rock',57000,925,33,'나한권','사자후','금강진각','para','대력금강장','금강진각은 전원을 마비시킬 수 있어요. 느린 장법보다 먼저 보호 기술을 쓰세요.'],
  ['태양의 발키리','발키리','백야의 성소','light',76000,1180,80,'성창 돌진','여명의 날개','현혹의 광륜','conf','천상의 심판','혼란은 자신의 체력을 깎아요. 광륜을 막고 바위와 어둠으로 반격하세요.'],
  ['공허제 녹티스','공허제','검은 왕좌','dark',99000,1520,88,'파멸의 칙령','공허의 별비','영겁의 저주','venom','개기일식','독이 쌓이면 이슬로 씻어 내세요. 절반부터 개기일식이 이어지니 회복을 아껴 두세요.'],
]
const special = ['영혼 수확','혈도 추격','뇌옥','금강염주','태양의 창비','차원 절단']
for (const [index,[name,short,place,type,hp,power,speed,claw,wave,seal,fx,burst,tip]] of titans.entries()) {
  bosses.push({
    name,short,place,type,hp,power,speed,tip,tier:Math.ceil(hp/20),
    acts:[act(claw,type,'phys',57),act(wave,type,'magic',45,'all'),act(special[index],strong[type][0],'magic',52)],
    sign:act(seal,type,'magic',89,'all',fx),
    rage:act(burst,type,'phys',104,'all'),
  })
}
export const worldHp = (i, size) => Math.round(bosses[i].hp * size * share[size])
export const guardian = 6 // 이 번호부터는 토벌의 수호자다.
export const fury = (boss) => (boss >= world ? 24 : boss >= guardian ? 20 : 12) // 이 턴부터 폭주한다.
const meteor = act('운석 비', 'fire', 'magic', 96, 'all')
const doom = act('종말의 별', 'dark', 'magic', 0, 'all', 'doom')

// 혼자 싸우는 전투. 오래 끌어도 폭주하지 않고, 원정 보스는 조금 살살 때린다.
export const alone = (st) => Object.keys(st.team).length < 2
const gentle = 0.75
// 전투에서 쓰는 물약. 한 사람이 쓸 수 있는 병은 모두 더해 둘, 오래 싸우는 혼자는 넷이다.
export const brews = ['potion', 'tonic', 'dew']
export const flasks = (st) => (alone(st) ? 4 : 2)
const clone = (x) => JSON.parse(JSON.stringify(x))
const clamp = (n, a, b) => Math.max(a, Math.min(b, Math.round(Number(n) || 0)))
const alive = (st) => Object.keys(st.team).filter((k) => st.team[k].hp > 0)
// 같은 상태에서는 누가 계산해도 같은 값이 나온다.
function dice(st) {
  st.seed = (st.seed + 0x6d2b79f5) | 0
  let t = Math.imul(st.seed ^ (st.seed >>> 15), 1 | st.seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
export const ratio = (st) => st.hp / st.max

// 혼자 하는 토벌은 solo에 보스의 체력(max)과 위력(power)을 담아 보낸다.
export function create(boss, size, id, seed, solo) {
  const b = bosses[boss]
  if (!b) throw Error('STALE')
  const base = { id, boss, seed: seed | 0, stage: 'gather', round: 0, team: {}, picks: {}, plan: [], ban: 0, burn: 0, slow: 0, soft: 0, mark: 0, shield: 0, doom: 0, turn: '', beat: 0, log: [] }
  if (boss >= world) {
    const n = clamp(size, 1, 6)
    const max = worldHp(boss,n)
    return { ...base, size:n, max, hp:max, cap:Math.ceil(max/(13*n)), power:b.power }
  }
  if (solo) {
    const max = clamp(solo.max, 1, 1e6)
    return { ...base, size: 1, solo: 1, max, hp: max, cap: Math.ceil(max * 0.2), power: clamp(solo.power, 1, 1e6) }
  }
  const n = Math.max(2, Math.min(6, size))
  // 추천 공격력으로 한 사람이 맡을 몫. 친구가 많을수록 몫이 줄어든다.
  const easy = boss >= guardian
  const each = b.tier * (easy ? 6 : 8)
  const max = Math.round(each * n * share[n] * (easy ? 1 : 0.9))
  return { ...base, size: n, max, hp: max, cap: Math.floor(easy ? (each * share[n]) / 6.5 : (each * share[n] * reach[n]) / hits), power: size < 2 ? Math.round(b.power * gentle) : b.power }
}
export function card(p) {
  return {
    uid: String(p.uid).slice(0, 128),
    icon: String(p.icon).slice(0, 1),
    wear: String(p.wear).slice(0, 3),
    ...(/^[0-9]{14}$/.test(p.outfit) ? { outfit: String(p.outfit) } : {}),
    ...(typeof p.glints === 'string' && /^[0-9]{1,16}(,[0-9]{1,16}){7}$/.test(p.glints) ? { glints: p.glints } : {}),
    level: clamp(p.level, 1, 999),
    honor: clamp(p.honor, 0, 99),
    ...(p.ascended===true ? {ascended:true} : {}),
    gear: clamp(p.gear, 0, 199),
    kind: styles[p.kind] ? p.kind : 'blade',
    type: strong[p.type] ? p.type : 'leaf',
    sub: strong[p.sub] ? p.sub : 'rock',
    perk: perks[p.perk] ? p.perk : '',
    limit:clamp(p.limit,0,10),
    critMeal:clamp(p.critMeal*2,0,45)/2,
    critPower:clamp(p.critPower,0,90),
    specialWard:clamp(p.specialWard*2,0,70)/2,
    evade:clamp(p.evade*4,0,50)/4,
    atk: clamp(p.atk, 1, 99999),
    def: clamp(p.def, 0, 99999),
    max: clamp(p.max, 1, 99999),
    ward: clamp(p.ward*4, 0, 240)/4, // 장신구와 업적이 줄여 주는 피해(%)
  }
}
// 갑옷이 지닌 힘
export const perks = { ready: '힘을 모으고 시작', wall: '버티면 피해 없음', bless: '큰 기술 위력 +30%', veil: '받는 피해 20% 감소' }
const speed = (p) => styles[p.kind][0] * (p.para ? 0.5 : 1)

// 다음 턴에 할 일을 미리 정해 보여 준다.
function plan(st) {
  const b = bosses[st.boss],
    team = alive(st),
    r = st.round
  st.plan = []
  st.ban = 0
  st.doom = 0
  const target = (a) => (a.to === 'all' ? 'all' : team[Math.floor(dice(st) * team.length)])
  const push = (a, i) => st.plan.push({ i, to: target(a) })
  const count = 1 + Number(st.size >= 5)
  if (st.boss === 3 && r % 5 === 1 && r > 1) st.ban = 1
  // 정해진 턴에 나오는 큰 기술
  if (st.boss === 4 && r % 6 === 0) {
    st.doom = Math.round(st.cap * team.length * 0.5)
    st.plan.push({ i: 'doom', to: 'all' })
    return
  }
  if (st.boss === 4 && r % 6 === 3) {
    st.plan.push({ i: 'meteor', to: 'all' })
    return
  }
  if (b.sign && r % 3 === 2) {
    st.plan.push({ i: 'sign', to: target(b.sign) })
    return
  }
  if (ratio(st) < (st.boss >= world ? 0.5 : 0.34) && r % 3 === 0) {
    st.plan.push({ i: 'rage', to: 'all' })
    return
  }
  const able = b.acts.map((a, i) => i)
  for (let k = 0; k < count; k++) {
    const last = st.plan.map((x) => x.i)
    const pool = able.filter((i) => !last.includes(i) && !(b.acts[i].to === 'all' && last.some((j) => b.acts[j].to === 'all')))
    const i = (pool.length ? pool : able)[Math.floor(dice(st) * (pool.length || able.length))]
    push(b.acts[i], i)
  }
}
export function plot(st, step) {
  return step.i === 'doom' ? doom : step.i === 'meteor' ? meteor : step.i === 'rage' || step.i === 'sign' ? bosses[st.boss][step.i] : bosses[st.boss].acts[step.i]
}

function begin(st, now) {
  st.stage = 'fight'
  st.round = 1
  st.since = now
  st.picks = {}
  st.log = []
  st.from = st.hp
  plan(st)
  // 둘 이상이면 자리 순서대로 돌아간다. 등장 장면을 보는 동안은 시간을 재지 않는다.
  if (Object.keys(st.team).length > 1) hand(st, alive(st)[0], now + 4000)
}
// 차례를 넘긴다.
function hand(st, k, now) {
  st.turn = k
  st.due = now + (st.team[k].idle ? hasty : pause)
}

// 혼자 싸우는 한 턴. 내 행동과 보스의 행동을 빠른 순서로 섞는다.
function resolve(st, live) {
  const team = st.team
  st.log = []
  st.from = st.hp
  // 자리를 비운 친구는 버티고 있는다.
  for (const k of alive(st)) if (!st.picks[k] || !live.includes(k)) st.picks[k] ??= { m: 'guard' }
  // 하늘의 별이나 기절처럼 턴 시작에 걸린 것
  const { mine, theirs } = arena(st)
  const order = alive(st).map((k) => {
    const { m } = st.picks[k],
      p = team[k]
    const pri = m === 'guard' ? 4 : brews.includes(m) || m === 'cheer' ? 3 : moves(p)[m]?.fx === 'first' ? 1 : 0
    return { k, pri, spd: speed(p), roll: dice(st) }
  })
  const foeSpeed = bosses[st.boss].speed * (st.slow ? 0.5 : 1)
  st.plan.forEach((step, i) => order.push({ step, pri: step.i === 'doom' || step.i === 'meteor' ? -2 : 0, spd: foeSpeed - i * 8, roll: dice(st) }))
  order.sort((x, y) => y.pri - x.pri || y.spd - x.spd || y.roll - x.roll)
  for (const p of Object.values(team)) p.guard = 0

  for (const turn of order) {
    if (!st.hp || !alive(st).length) break
    if (turn.step) theirs(turn.step)
    else if (team[turn.k].hp > 0) mine(turn.k)
  }
  finish(st)
  st.beat = (st.beat || 0) + st.log.length
}

// 여럿이 싸울 때 한 사람의 차례를 치르고 다음 사람에게 넘긴다. 마지막 사람 뒤에는 보스가 움직인다.
function step(st, live, now) {
  const { mine, theirs } = arena(st),
    team = st.team
  const old = st.log.length
  mine(st.turn)
  // 잠들었거나 자리를 비운 친구는 지나친다.
  let next
  while (st.hp && alive(st).length && (next = alive(st).find((k) => +k > +st.turn))) {
    if (live.includes(next) && !team[next].sleep) break
    st.turn = next
    st.picks[next] = { m: 'guard', away: live.includes(next) ? undefined : 1 }
    mine(next)
  }
  if (st.hp && !next) {
    for (const x of st.plan) if (st.hp && alive(st).length) theirs(x)
    finish(st)
    // 새 턴의 첫 사람이 잠들었거나 나갔으면 그 자리도 지나친다.
    next = st.stage === 'fight' && alive(st).find((k) => live.includes(k) && !team[k].sleep)
    if (next)
      for (const k of alive(st).filter((k) => +k < +next)) {
        st.picks[k] = { m: 'guard', away: live.includes(k) ? undefined : 1 }
        arena(st).mine(k)
      }
    // 모두 잠들었으면 첫 사람이 잠꼬대로 차례를 넘긴다.
    else if (st.stage === 'fight') next = alive(st)[0]
  } else if (!st.hp || !alive(st).length) finish(st)
  const fresh = st.log.length - old
  st.beat += fresh
  st.log = st.log.slice(-40) // 늦게 따라오는 화면이 앞 장면을 이어 볼 만큼만 남긴다.
  // 친구들이 장면을 보는 시간만큼 더 준다.
  if (st.stage === 'fight') hand(st, next, now + Math.min(14000, fresh * 1700))
}

// 지금 상태에서 움직이는 방법
function arena(st) {
  const b = bosses[st.boss],
    { team, log } = st
  let budget = st.cap * alive(st).length // 한 번에 줄 수 있는 피해의 합
  const wound = (n, ceiling = 1) => {
    // 궁극기 추가 피해는 다른 파티원의 기본 공격 몫을 소모하지 않는다.
    const extra = Math.round(st.cap * (ceiling - 1))
    const real = Math.max(0, Math.min(Math.round(n), st.cap + extra, budget + extra, st.hp))
    st.hp -= real
    budget -= Math.min(real,st.cap)
    return real
  }
  const hurt = (k, n) => {
    const p = team[k]
    p.hp = Math.max(0, p.hp - Math.max(1, Math.round(n)))
    if (!p.hp) delete p.form
    if (!p.hp) Object.assign(p, { rest: 2, burn: 0, para: 0, sleep: 0, conf: 0, bomb: 0, venom: 0, up: 0 })
  }
  const heal = (k, n) => {
    const p = team[k],
      before = p.hp
    p.hp = Math.min(p.max, p.hp + Math.max(1, Math.round(n)))
    return p.hp - before
  }
  // 본인의 행동만 한 턴으로 센다. 발동/재발동은 새 상태를 부여하므로 제외한다.
  // 연출상의 타수와 관계없이 상한 및 잔여 체력 적용 뒤의 피해를 한 번만 기록한다.
  function credit(p,e) {
    if (!(e.dmg > 0)) return
    p.dealt = (p.dealt || 0) + e.dmg
    if (e.crit) p.criticalHits = (p.criticalHits || 0) + 1
    if (e.dmg > (p.peak || 0)) {
      e.oldPeak = p.peak || 0
      p.peak = e.dmg
    }
  }
  function mine(k) {
    const p=team[k], before=p.form
    actHero(k)
    // 마지막 버티기도 보스의 반격까지 유지되도록 해제는 finish에서 한다.
    if (before && p.form===before) before.turns=Math.max(0,before.turns-1)
  }
  function actHero(k) {
    const p = team[k],
      pick = st.picks[k]
    const say = { who: k }
    // 전투 재생이 네트워크보다 늦더라도 마지막 변신 공격까지 정확하게 그린다.
    if(p.form) {
      const {ultimate,stars,complete,turns}=p.form
      say.form=[ultimate,stars,Number(complete),turns]
    }
    if (p.sleep > 0) {
      p.sleep--
      return log.push({ ...say, t: 'sleep', wake: !p.sleep })
    }
    if (pick.m === 'guard') {
      p.held = (p.held || 0) + 1
      p.guard = p.held > 1 ? 0.5 : p.perk === 'wall' ? 1 : 0.75
      return log.push({ ...say, t: 'guard', weak: p.held > 1, away: pick.away })
    }
    p.held = 0
    if (brews.includes(pick.m)) {
      if (st.ban) return log.push({ ...say, t: 'banned' })
      p.used = (p.used || 0) + 1
      if (pick.m === 'tonic') p.up = 3
      if (pick.m === 'dew') Object.assign(p, { burn: 0, para: 0, conf: 0, bomb: 0, venom: 0 })
      const recipient = pick.m === 'potion' && team[pick.t]?.hp > 0 ? pick.t : k
      const n = heal(recipient, team[recipient].max * { potion: 0.5, tonic: 0.1, dew: 0.3 }[pick.m])
      return log.push({ ...say, t: 'potion', brew: pick.m === 'potion' ? undefined : pick.m, heal: [[recipient, n, team[recipient].hp]] })
    }
    if (pick.m === 'cheer') {
      const to = team[pick.t] ? pick.t : k,
        q = team[to]
      const back = q.hp <= 0
      if (back) {
        q.hp = Math.round(q.max * 0.4)
        q.rest = 0
        return log.push({ ...say, t: 'cheer', to, back, heal: [[to, q.hp, q.hp]] })
      }
      const n = heal(to, q.max * 0.12)
      const bomb = to !== k && q.bomb > 0
      if (to !== k) Object.assign(q, { burn: 0, para: 0, sleep: 0, conf: 0, bomb: 0, venom: 0 })
      q.up = Math.min(3, (q.up || 0) + 1)
      return log.push({ ...say, t: 'cheer', to, bomb, heal: [[to, n, q.hp]] })
    }
    if (p.para && dice(st) < 0.25) return log.push({ ...say, t: 'para' })
    const mv = moves(p)[pick.m]
    if (p.conf > 0) {
      p.conf--
      if (dice(st) < 0.34) {
        const n = p.max * 0.12
        hurt(k, n)
        return log.push({ ...say, t: 'conf', hurt: [[k, Math.round(n), p.hp]] })
      }
    }
    const e = { ...say, t: 'move', m: pick.m, name: mv.name, type: mv.type }
    if (mv.stars) {
      Object.assign(e,{ultimate:mv.group,stars:mv.stars,complete:mv.count===3})
      p.form={ultimate:e.ultimate,stars:e.stars,complete:e.complete,turns:3}
    }
    log.push(e)
    const { fx } = mv
    if (!mv.pow) {
      e.fx = fx
      if (fx === 'up') p.up = Math.min(3, (p.up || 0) + 2)
      if (fx === 'mark') st.mark = 2
      if (fx === 'shield') {
        st.shield = 2
        st.shieldStars = Math.max(st.shieldStars || 0,p.form?.stars || 0)
      }
      if (fx === 'cheer') for (const x of alive(st)) team[x].up = Math.min(3, (team[x].up || 0) + 1)
      if (fx === 'heal') e.heal = alive(st).map((x) => [x, heal(x, team[x].max * (0.22 + (p.form?.stars || 0)*.015)), team[x].hp])
      return
    }
    if (dice(st) * 100 >= mv.acc) return void (e.miss = 1)
    const eff = match(mv.type, b.type)
    const crit = st.mark > 0 || dice(st) < (fx === 'first' ? 0.3 : 0.08) + (p.critMeal||0)/100
    let n = ((p.atk * mv.pow) / 50) * eff * (1 + 0.25 * (p.up || 0)) * (crit ? 1.5+(p.critPower||0)/100 : 1) * (0.92 + dice(st) * 0.16)
    if (p.burn && mv.kind === 'phys') n *= 0.7
    if (st.soft) n *= 1.25
    if (p.perk === 'bless' && pick.m === 1) n *= 1.3
    const real = wound(Math.max(1, n), (mv.ceiling||1)*(1+(p.limit||0)/100))
    Object.assign(e, { dmg: real, left: st.hp })
    if (eff !== 1) e.eff = eff
    if (eff > 1) p.weak = (p.weak || 0) + 1
    if (crit) e.crit = 1
    credit(p,e)
    if (fx === 'soften') st.soft = 3
    if (fx === 'slow') st.slow = 3
    if (fx === 'burn') st.burn = 4
    if (fx === 'drain') e.heal = [[k, heal(k, p.max * 0.18), p.hp]]
    if (fx && fx !== 'first') e.fx = fx
  }

  // 반격은 이미 사용한 방어 행동의 결과다. 다음 사람의 행동과 피해 한도는 건드리지 않는다.
  function counter(k) {
    const p=team[k], f=p.form
    if (!st.hp || !p.hp || !f || !p.guard) return
    const [name,type]=ripostes[f.ultimate]
    const scale=(1.2+.23*f.stars)*(f.complete?1.15:1)
    const eff=match(type,b.type)
    const raw=p.atk*scale*eff*(p.guard===1?1.15:p.guard<.75 ? .7 : 1)
    const cap=Math.round(st.cap*(.65+.15*f.stars)*(f.complete?1.15:1)*(1+(p.limit||0)/100))
    const dmg=Math.min(st.hp,cap,Math.max(1,Math.round(raw)))
    st.hp-=dmg
    if(eff>1)p.weak=(p.weak||0)+1
    const counterHit={who:k,t:'counter',name,type,dmg,eff,left:st.hp,
      form:[f.ultimate,f.stars,+f.complete,f.turns]}
    credit(p,counterHit)
    log.push(counterHit)
  }
  // 속성 상성 없이 같은 순위의 칭호는 동일한 위력. 연속 방어는 감쇠한다.
  function retaliate(k){
    const p=team[k]
    if(!st.hp||!p.hp||!p.guard||p.honorRound===st.round)return
    const skill=honorCounter(p.honor)
    if(!skill)return
    p.honorRound=st.round
    const factor=p.guard===1?1.15:p.guard<.75 ? .7 : 1
    const cap=st.cap*skill.ceiling*(1+(p.limit||0)/100)
    const dmg=Math.min(st.hp,Math.max(1,Math.round(Math.min(cap,p.atk*skill.percent/100)*factor)))
    st.hp-=dmg
    const e={who:k,t:'counter',honor:p.honor,name:skill.name,type:skill.type,dmg,left:st.hp}
    credit(p,e)
    log.push(e)
  }
  function theirs(step) {
    const a = plot(st, step)
    const e = { who: 'b', t: 'move', name: a.name, type: a.type, all: Number(a.to === 'all') }
    log.push(e)
    if (st.slow && dice(st) < 0.25) return void (e.t = 'slow')
    const targets = a.to === 'all' ? alive(st) : team[step.to]?.hp > 0 ? [step.to] : alive(st).slice(0, 1)
    if (a.fx === 'doom') {
      if (st.from - st.hp >= st.doom) return void (e.t = 'saved')
      e.hurt = targets.map((k) => {
        const n = Math.ceil(team[k].max * (alone(st) ? 0.6 : 0.9))
        hurt(k, n)
        return [k, n, team[k].hp]
      })
      return
    }
    let gained = 0
    e.hurt = targets.map((k) => {
      const p = team[k]
      if(!p.guard && p.evade && dice(st)<p.evade/100){
        ;(e.evaded ??= []).push(k)
        return [k,0,p.hp]
      }
      let n = (st.power * a.pow) / 50 * match(a.type, p.type) ** 0.5 * (0.92 + dice(st) * 0.16)
      if (a.to === 'all' && st.size > 2) n *= 0.85
      const form=p.form
      const ward=form && formDefense(form)
      const defense=p.def*(1+(ward?.defense || 0)/100)
      n = Math.max(n * 0.25, n - defense * 0.9)
      if (ward) n *= 1-ward.resist/100
      if (['rage','sign','meteor'].includes(step.i)) n *= 1-(p.specialWard||0)/100
      if (st.burn && a.kind === 'phys') n *= 0.8
      n *= (1 - (p.guard || 0)) * (st.shield ? 0.65 - .015*(st.shieldStars || 0) : 1) * (p.perk === 'veil' ? 0.8 : 1) * (1 - (p.ward || 0) / 100)
      n = p.guard === 1 ? 0 : Math.max(1, Math.round(n))
      if (n) hurt(k, n)
      if (a.fx === 'suck') gained += (st.cap * 0.24 * (1 - (p.guard || 0))) / targets.length
      // 피격 뒤 변신이 해제되어도 로그에는 타격 직전의 모습과 방어 여부를 남긴다.
      const hit=[k,n,p.hp]
      if (form) hit.push([form.ultimate,form.stars,+form.complete,+!!p.guard])
      return hit
    })
    if (gained) {
      const n = Math.max(0, Math.min(Math.round(gained), st.max - st.hp))
      if (n) {
        st.hp += n
        Object.assign(e, { suck: n, left: st.hp })
      }
    }
    if (['burn', 'para', 'sleep', 'conf', 'bomb', 'venom'].includes(a.fx))
      e.ail = targets.filter((k) => {
        const p = team[k]
        if (p.hp <= 0 || p.guard || e.evaded?.includes(k) || p[a.fx] || (a.fx !== 'bomb' && dice(st) > (a.to === 'all' ? 0.35 : alone(st) ? 0.45 : 0.75))) return false
        p[a.fx] = { burn: 3, para: 3, sleep: 1 + Math.floor(dice(st) * 2), conf: 3, bomb: 2, venom: 3 }[a.fx]
        return true
      })
    if (e.ail) e.fx = a.fx
    for (const k of targets) {
      counter(k)
      retaliate(k)
    }
  }
  return { mine, theirs, wound, hurt }
}

// 한 턴의 끝
function finish(st) {
  const { team, log } = st
  // 턴이 끝날 때 남는 효과
  const { wound, hurt } = arena(st)
  if (st.hp && alive(st).length) {
    if (st.burn > 0) {
      const n = wound(st.cap * 0.25)
      if (n) log.push({ who: 'b', t: 'burn', dmg: n, left: st.hp })
    }
    for (const k of alive(st)) {
      const p = team[k]
      if (p.burn) {
        const n = Math.round(p.max / 14)
        hurt(k, n)
        log.push({ who: k, t: 'burn', hurt: [[k, n, p.hp]] })
      }
      if (p.hp > 0 && p.venom) {
        const n = Math.round(p.max / 12)
        hurt(k, n)
        log.push({ who: k, t: 'venom', hurt: [[k, n, p.hp]] })
      }
      if (p.hp > 0 && p.bomb && !--p.bomb) {
        const list = alive(st).map((x) => {
          const n = Math.round(team[x].max * (alone(st) ? 0.35 : x === k ? 0.6 : 0.4))
          hurt(x, n)
          return [x, n, team[x].hp]
        })
        log.push({ who: k, t: 'bomb', hurt: list })
      }
      for (const x of ['burn', 'para', 'venom']) if (p[x] > 0) p[x]--
    }
    // 폭주: 턴이 갈수록 커지고 버티기로도 막을 수 없다.
    const late = st.round - fury(st.boss) + 1
    if (st.hp && late > 0 && (!alone(st) || st.boss >= world) && alive(st).length)
      log.push({
        who: 'b', t: 'fury',
        hurt: alive(st).map((k) => {
          const n = Math.ceil(team[k].max * (st.boss >= guardian ? 0.12 : 0.3) * late)
          hurt(k, n)
          return [k, n, team[k].hp]
        }),
      })
    for (const x of ['burn', 'slow', 'soft', 'mark', 'shield']) if (st[x] > 0) st[x]--
    if (!st.shield) delete st.shieldStars
  }
  for(const p of Object.values(team)) if(p.form?.turns===0) delete p.form
  if (!st.hp) st.end = 'win'
  else if (!alive(st).length) st.end = 'down'
  st.picks = {}
  if (st.end) {
    st.stage = 'over'
    st.plan = []
    return
  }
  // 쓰러진 친구는 두 턴 뒤 절반의 체력으로 일어난다.
  for (const k of Object.keys(team)) {
    const p = team[k]
    if (p.hp > 0 || p.rest-- > 0) continue
    p.hp = Math.round(p.max * 0.5)
    p.rest = 0
    log.push({ who: k, t: 'rise', heal: [[k, p.hp, p.hp]] })
  }
  st.round++
  st.from = st.hp
  for (const p of Object.values(team)) p.guard = 0
  plan(st)
}

// 지금 고를 차례인 자리
export const waiting = (st, live) => (st.turn ? [st.turn] : alive(st)).filter((k) => live.includes(k) && !st.picks[k])

// 한 사람의 동작을 받아 다음 상태를 돌려준다. 받을 수 없는 동작이면 STALE을 던진다.
export function reduce(prev, action, { seat, uid, size, live, now }) {
  const stale = () => {
    throw Error('STALE')
  }
  if (action.do === 'open') {
    if (prev && prev.stage !== 'over' && !(prev.stage === 'gather' && now - prev.since > wait)) stale()
    // 회차에 맞춘 값은 내 기기에서 혼자 싸울 때만 받는다.
    const solo = uid === 'me' && action.boss >= guardian && action.boss < world ? action.solo : null
    const st = create(action.boss, size, String(action.id).slice(0, 24), action.seed, solo)
    st.since = now
    st.team[seat] = join(action.card, uid)
    if (solo?.hp) st.team[seat].hp = clamp(solo.hp, 1, st.team[seat].max)
    if (size < 2) begin(st, now)
    return st
  }
  if (!prev) stale()
  const st = clone(prev)
  if (action.do === 'enter') {
    if (st.stage !== 'gather' || st.team[seat] || action.id !== st.id) stale()
    st.team[seat] = join(action.card, uid)
    if (live.every((k) => st.team[k])) begin(st, now)
    return st
  }
  if (action.do === 'begin') {
    if (st.stage !== 'gather' || !st.team[seat] || now - st.since < 6000 || Object.keys(st.team).length < 2) stale()
    begin(st, now)
    return st
  }
  if (st.stage !== 'fight' || st.team[seat]?.uid !== uid || action.round !== st.round) stale()
  // 이 방식이 생기기 전에 시작한 전투도 이어 간다.
  if (!st.turn && Object.keys(st.team).length > 1) {
    st.picks = {}
    st.from = st.hp
    st.beat ??= 0
    hand(st, alive(st)[0], now)
  }
  if (action.do === 'pick') {
    const { m, t } = action,
      p = st.team[seat]
    if (p.hp <= 0 || st.picks[seat] || (st.turn && st.turn !== seat)) stale()
    p.idle = 0
    if (m === 'guard') st.picks[seat] = { m }
    else if (brews.includes(m)) {
      if (st.ban || (p.used || 0) >= flasks(st)) stale()
      if (m === 'potion' && t != null) {
        const target = String(t)
        if (!alive(st).includes(target) || st.team[target].hp >= st.team[target].max) stale()
        st.picks[seat] = { m, t: target }
      } else st.picks[seat] = { m }
    } else if (m === 'cheer') {
      if (!st.team[t]) stale()
      st.picks[seat] = { m, t: String(t) }
    } else {
      const mv = moves(p)[m]
      if (!Number.isInteger(m) || !mv) stale()
      st.picks[seat] = { m }
    }
  } else if (action.do === 'hurry') {
    // 차례를 놓쳤거나 방을 나간 친구는 버틴 것으로 치고 넘어간다.
    if (st.turn) {
      if (action.turn !== st.turn || (now < st.due && live.includes(st.turn))) stale()
      st.team[st.turn].idle = 1
      st.picks[st.turn] = { m: 'guard', away: 1 }
      step(st, live, now)
      st.since = now
      return st
    }
    if ((now - st.since < wait && waiting(st, live).length) || st.picks[seat] === undefined && st.team[seat].hp > 0) stale()
    resolve(st, Object.keys(st.picks))
    st.since = now
    return st
  } else stale()
  if (st.turn) {
    step(st, live, now)
    st.since = now
  } else if (!waiting(st, live).length) {
    resolve(st, live)
    st.since = now
  }
  return st
}
function join(values, uid) {
  const p = card({ ...values, uid })
  return { ...p, peak: 0, criticalHits: 0, up: p.perk === 'ready' ? 1 : 0, hp: p.max }
}
// 방에 저장하는 모양. 규칙이 읽을 숫자만 밖으로 꺼내고 나머지는 글자로 묶는다.
export const pack = (st) => ({ boss: st.boss, stage: st.stage, round: st.round, hp: st.hp, max: st.max, data: JSON.stringify(st) })
export function unpack(node) {
  if (!node?.data) return null
  try {
    const st = JSON.parse(node.data)
    return bosses[st.boss] && st.hp >= 0 ? st : null
  } catch {
    return null
  }
}
