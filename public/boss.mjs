// 모든 보스 전투의 턴제 규칙. 원정, 토벌, 협동 토벌, 동굴의 층 주인이 모두 이 파일로 같은 결과를 낸다.
// 한 번에 줄 수 있는 피해와 전체 턴에 한도가 있어, 원정 보스는 아무리 강해도 혼자서 다 깎을 수 없다.
export const turns = 14
const long = 18 // 토벌의 수호자에게는 턴이 넉넉하다.
export const hits = 8 // 한 사람 몫의 체력을 깎는 데 드는 최소 공격 횟수
export const wait = 32000 // 이 시간이 지나면 고르지 않은 친구를 기다리지 않는다.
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
  first: '늘 먼저 움직여요',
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
// 기술: 이름, 속성, 갈래, 위력, 명중률, 쓸 수 있는 횟수
export function moves(card) {
  const [, kind, names, fx] = styles[card.kind] || styles.blade
  const calm = ['up', 'mark', 'cheer', 'heal', 'shield'].includes(fx)
  return [
    { name: names[0], type: card.type, kind, pow: 50, acc: 100, pp: 20 },
    { name: names[1], type: card.type, kind, pow: 85, acc: 85, pp: 6 },
    { name: names[2], type: card.sub, kind: other[kind], pow: 55, acc: 100, pp: 12 },
    { name: names[3], type: card.sub, kind, pow: calm ? 0 : fx === 'slow' || fx === 'soften' ? 40 : 45, acc: 100, pp: calm ? 4 : 6, fx, tip: effects[fx] },
  ]
}

// 부위: [이름, 속성, 체력 몫]. rest는 다른 부위를 모두(또는 정한 만큼) 부수어야 열린다.
// 행동: 이름, 속성, 위력, 대상, 덧붙는 효과, 필요한 부위
const act = (name, type, kind, pow, to = 'one', fx = '', part = null) => ({ name, type, kind, pow, to, fx, part })
export const bosses = [
  {
    name: '여덟 손의 바르곤', short: '바르곤', place: '불타는 돌제단', tier: 28, power: 42, speed: 40, type: 'rock',
    tip: '손을 모두 떼어 내야 몸통을 때릴 수 있어요. 몸통은 힘 막기와 마력 막기를 번갈아 써요.',
    parts: [['왼쪽 윗손', 'fire', 0.13], ['오른쪽 윗손', 'rock', 0.13], ['왼쪽 아랫손', 'rock', 0.12], ['오른쪽 아랫손', 'fire', 0.12], ['몸통', 'rock', 0.5]],
    rest: 4,
    acts: [act('내려치기', 'fire', 'phys', 62, 'one', '', 0), act('움켜쥐기', 'rock', 'phys', 56, 'one', 'para', 1), act('돌 던지기', 'rock', 'phys', 58, 'one', '', 2), act('불꽃 손뼉', 'fire', 'magic', 44, 'all', '', 3), act('용암 숨', 'fire', 'magic', 50, 'one', 'burn', 4), act('제단 울리기', 'rock', 'phys', 40, 'all', '', 4)],
    rage: act('제단 무너뜨리기', 'rock', 'phys', 92, 'all'),
  },
  {
    name: '세 머리 물룡 네레이드', short: '물룡', place: '폭포 뒤 용의 둥지', tier: 37, power: 50, speed: 55, type: 'water',
    tip: '꼬리가 가장 아프고 앞발은 혼란을 걸어요. 가운데 머리는 양쪽 머리를 떼어야 닿아요.',
    parts: [['꼬리', 'rock', 0.12], ['앞발', 'dark', 0.12], ['왼쪽 머리', 'water', 0.2], ['오른쪽 머리', 'light', 0.2], ['가운데 머리', 'water', 0.36]],
    rest: 4,
    need: [2, 3],
    acts: [act('꼬리 휘두르기', 'rock', 'phys', 84, 'one', '', 0), act('홀리는 손짓', 'dark', 'magic', 26, 'one', 'conf', 1), act('물대포', 'water', 'magic', 58, 'one', '', 2), act('번개 숨', 'light', 'magic', 46, 'all', 'para', 3), act('소용돌이', 'water', 'magic', 50, 'all', '', 4), act('깨물기', 'water', 'phys', 70, 'one', '', 4)],
    rage: act('세 갈래 해일', 'water', 'magic', 94, 'all'),
  },
  {
    name: '붉은 달의 마녀 벨로사', short: '벨로사', place: '박쥐 저택', tier: 50, power: 60, speed: 64, type: 'dark',
    tip: '준 피해만큼 체력을 되찾아요. 박쥐를 먼저 쫓으면 흡혈이 약해져요.',
    parts: [['왼쪽 박쥐', 'dark', 0.14], ['오른쪽 박쥐', 'dark', 0.14], ['마녀', 'dark', 0.72]],
    acts: [act('날갯짓', 'dark', 'phys', 44, 'all', '', 0), act('물어뜯기', 'dark', 'phys', 58, 'one', 'suck', 1), act('흡혈', 'dark', 'magic', 60, 'one', 'suck', 2), act('붉은 불꽃', 'fire', 'magic', 54, 'one', 'burn', 2), act('자장가', 'light', 'magic', 16, 'one', 'sleep', 2)],
    rage: act('보름달 만찬', 'dark', 'magic', 82, 'all', 'suck'),
  },
  {
    name: '가시 여왕 로제린', short: '로제린', place: '시든 장미 정원', tier: 56, power: 70, speed: 58, type: 'leaf',
    tip: '가시를 세운 턴에 때리면 그대로 돌려받아요. 덩굴이 물약을 묶는 턴도 있어요.',
    parts: [['왼쪽 덩굴', 'leaf', 0.15], ['오른쪽 덩굴', 'rock', 0.15], ['여왕', 'leaf', 0.7]],
    acts: [act('덩굴 채찍', 'leaf', 'phys', 62, 'one', '', 0), act('뿌리 묶기', 'rock', 'phys', 50, 'one', 'para', 1), act('장미 폭풍', 'leaf', 'magic', 48, 'all', '', 2), act('독 꽃가루', 'dark', 'magic', 44, 'all', 'burn', 2), act('가시 꿰뚫기', 'leaf', 'phys', 72, 'one', '', 2)],
    rage: act('가시 왕관', 'leaf', 'phys', 92, 'all'),
  },
  {
    name: '별똥 폭군 메테르', short: '메테르', place: '무너진 별자리 성', tier: 80, power: 80, speed: 46, type: 'fire',
    tip: '운석이 떨어지는 턴에는 버티세요. 종말의 별은 힘을 모아 별을 깨야 멈춰요.',
    parts: [['왼쪽 주먹', 'rock', 0.16], ['오른쪽 주먹', 'fire', 0.16], ['폭군', 'fire', 0.68]],
    acts: [act('바위 주먹', 'rock', 'phys', 66, 'one', '', 0), act('불 주먹', 'fire', 'phys', 60, 'one', 'burn', 1), act('졸음 가스', 'dark', 'magic', 18, 'one', 'sleep', 2), act('땅 울리기', 'rock', 'phys', 50, 'all', '', 2), act('화염 베기', 'fire', 'phys', 72, 'one', '', 2)],
    rage: act('별자리 추락', 'fire', 'magic', 96, 'all'),
  },
  {
    name: '꿈나비 여왕 루나리에', short: '루나리에', place: '깨지 않는 꿈의 정원', tier: 100, power: 92, speed: 80, type: 'light',
    tip: '꿈 폭탄은 친구가 응원해 줘야 사라져요. 두 턴 안에 풀지 못하면 모두 다쳐요.',
    parts: [['왼쪽 날개', 'light', 0.15], ['오른쪽 날개', 'dark', 0.15], ['여왕', 'light', 0.7]],
    acts: [act('빛 가루', 'light', 'magic', 48, 'all', '', 0), act('악몽 가루', 'dark', 'magic', 44, 'one', 'conf', 1), act('꿈 폭탄', 'light', 'magic', 24, 'one', 'bomb', 2), act('나비 떼', 'leaf', 'magic', 54, 'all', '', 2), act('달빛 화살', 'light', 'magic', 74, 'one', '', 2)],
    rage: act('끝나지 않는 꿈', 'dark', 'magic', 94, 'all'),
  },
  // 여기부터 토벌의 수호자. 결계를 깨야 본체를 때릴 수 있고, 세 턴마다 특기를 쓴다.
  // 체력 몫과 tier, power는 협동 토벌의 값이다. 혼자 싸울 때는 회차에 맞춘 값을 따로 받는다.
  {
    name: '뿌리왕 그루', short: '그루', place: '이끼 사원', tier: 13, power: 13, speed: 34, type: 'leaf',
    tip: '느리지만 묵직해요. 덩굴 강타에 맞으면 몸이 저릴 수 있으니 그 턴에는 버티세요.',
    parts: [['뿌리 결계', 'rock', 0.35], ['그루', 'leaf', 0.65]],
    rest: 1,
    acts: [act('나무 주먹', 'leaf', 'phys', 50), act('버섯 포자', 'dark', 'magic', 42), act('뿌리 솟구치기', 'rock', 'phys', 46, 'all')],
    sign: act('덩굴 강타', 'leaf', 'phys', 88, 'one', 'para'),
    rage: act('숲의 분노', 'leaf', 'phys', 84, 'all'),
  },
  {
    name: '빙하의 집게발', short: '집게발', place: '푸른 빙굴', tier: 20, power: 19, speed: 40, type: 'water',
    tip: '서리 갑각을 두른 턴에는 약점 속성만 제대로 통해요. 다른 공격은 절반으로 줄어요.',
    parts: [['얼음 결계', 'water', 0.38], ['집게발', 'rock', 0.62]],
    rest: 1,
    acts: [act('집게 후리기', 'water', 'phys', 52), act('고드름 비', 'water', 'magic', 42, 'all'), act('얼음 거품', 'water', 'magic', 48)],
    sign: act('서리 집게', 'water', 'phys', 80, 'one', 'para'),
    rage: act('빙하 무너뜨리기', 'water', 'phys', 84, 'all'),
  },
  {
    name: '여왕벌 밀리아', short: '밀리아', place: '황금 수림', tier: 24, power: 22, speed: 70, type: 'light',
    tip: '독침에 쏘이면 세 턴 동안 체력이 줄어요. 버티면 독에 걸리지 않아요.',
    parts: [['벌집 결계', 'leaf', 0.39], ['밀리아', 'light', 0.61]],
    rest: 1,
    acts: [act('꿀 지팡이', 'light', 'phys', 50), act('일벌 부르기', 'leaf', 'magic', 42, 'all'), act('달콤한 향기', 'light', 'magic', 34, 'one', 'conf')],
    sign: act('독침 세례', 'light', 'phys', 76, 'all', 'venom'),
    rage: act('여왕의 행진', 'light', 'phys', 86, 'all'),
  },
  {
    name: '그림자 늑대 루온', short: '루온', place: '보랏빛 협곡', tier: 40, power: 36, speed: 78, type: 'dark',
    tip: '몹시 빨라요. 달빛 사냥은 피해가 두 배라 예고가 보이면 꼭 버티세요.',
    parts: [['그림자 결계', 'dark', 0.39], ['루온', 'dark', 0.61]],
    rest: 1,
    acts: [act('그림자 발톱', 'dark', 'phys', 52), act('보랏빛 불꽃', 'dark', 'magic', 48, 'one', 'burn'), act('울부짖기', 'dark', 'magic', 26, 'all', 'conf')],
    sign: act('달빛 사냥', 'dark', 'phys', 104),
    rage: act('그믐의 습격', 'dark', 'phys', 88, 'all'),
  },
  {
    name: '불꽃 용왕 라칸', short: '라칸', place: '잿빛 왕성', tier: 47, power: 41, speed: 60, type: 'fire',
    tip: '용의 숨결은 모두를 불태워요. 체력이 줄면 왕의 불길까지 뿜으니 물약을 아껴 두세요.',
    parts: [['용염 결계', 'dark', 0.38], ['라칸', 'fire', 0.62]],
    rest: 1,
    acts: [act('용의 발톱', 'fire', 'phys', 52), act('꼬리 휩쓸기', 'rock', 'phys', 44, 'all'), act('불씨 폭풍', 'fire', 'magic', 50)],
    sign: act('용의 숨결', 'fire', 'magic', 88, 'all', 'burn'),
    rage: act('왕의 불길', 'fire', 'magic', 92, 'all'),
  },
]
export const guardian = 6 // 이 번호부터는 토벌의 수호자다.
export const turnsOf = (boss) => (boss >= guardian ? long : turns)
const meteor = act('운석 비', 'fire', 'magic', 96, 'all')
const doom = act('종말의 별', 'dark', 'magic', 0, 'all', 'doom')

const clone = (x) => JSON.parse(JSON.stringify(x))
const clamp = (n, a, b) => Math.max(a, Math.min(b, Math.round(Number(n) || 0)))
const total = (st) => st.parts.reduce((a, b) => a + b, 0)
const alive = (st) => Object.keys(st.team).filter((k) => st.team[k].hp > 0)
// 같은 상태에서는 누가 계산해도 같은 값이 나온다.
function dice(st) {
  st.seed = (st.seed + 0x6d2b79f5) | 0
  let t = Math.imul(st.seed ^ (st.seed >>> 15), 1 | st.seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
export function reachable(st, part) {
  const b = bosses[st.boss]
  if (!(st.parts[part] > 0)) return false
  if (part !== b.rest) return true
  return (b.need || b.parts.map((_, i) => i).filter((i) => i !== part)).every((i) => st.parts[i] <= 0)
}
export const ratio = (st) => total(st) / st.max

// 혼자 하는 토벌은 solo에 부위마다의 최대 체력(tops), 남은 체력(parts), 위력(power)을 담아 보낸다.
export function create(boss, size, id, seed, solo) {
  const b = bosses[boss]
  if (!b) throw Error('STALE')
  const base = { id, boss, seed: seed | 0, stage: 'gather', round: 0, team: {}, picks: {}, plan: [], veil: '', ban: 0, burn: 0, slow: 0, soft: 0, mark: 0, shield: 0, doom: 0, log: [] }
  if (solo) {
    const tops = b.parts.map((_, i) => clamp(solo.tops[i], 1, 1e6)),
      left = tops.map((n, i) => clamp(solo.parts[i], 0, n)),
      sum = tops.reduce((a, c) => a + c, 0)
    return { ...base, size: 1, solo: 1, max: sum, cap: Math.ceil(sum * 0.2), power: clamp(solo.power, 1, 1e6), tops, parts: left }
  }
  const n = Math.max(2, Math.min(6, size))
  // 추천 공격력으로 한 사람이 맡을 몫. 친구가 많을수록 몫이 줄어든다.
  const easy = boss >= guardian
  const each = b.tier * (easy ? 6 : 8)
  const parts = b.parts.map(([, , part]) => Math.round(each * n * share[n] * part))
  const max = parts.reduce((a, c) => a + c, 0)
  return { ...base, size: n, max, cap: Math.floor(easy ? (each * share[n]) / 6.5 : (each * share[n] * reach[n]) / hits), power: b.power, tops: [...parts], parts }
}
export function card(p) {
  return {
    uid: String(p.uid).slice(0, 128),
    icon: String(p.icon).slice(0, 1),
    wear: String(p.wear).slice(0, 3),
    level: clamp(p.level, 1, 999),
    honor: clamp(p.honor, 0, 99),
    gear: clamp(p.gear, 0, 199),
    kind: styles[p.kind] ? p.kind : 'blade',
    type: strong[p.type] ? p.type : 'leaf',
    sub: strong[p.sub] ? p.sub : 'rock',
    perk: perks[p.perk] ? p.perk : '',
    atk: clamp(p.atk, 1, 99999),
    def: clamp(p.def, 0, 99999),
    max: clamp(p.max, 1, 99999),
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
  st.veil = ''
  st.ban = 0
  st.doom = 0
  const target = (a) => (a.to === 'all' ? 'all' : team[Math.floor(dice(st) * team.length)])
  const push = (a, i) => st.plan.push({ i, to: target(a) })
  const count = 1 + Number(st.size >= 5)
  if (st.boss === 0 && reachable(st, 4)) st.veil = Math.floor(r / 2) % 2 ? 'phys' : 'magic'
  if (st.boss === 3 && r % 6 === 3) st.veil = 'reflect'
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
    if (st.boss === guardian + 1) st.veil = 'shell'
    st.plan.push({ i: 'sign', to: target(b.sign) })
    return
  }
  if (ratio(st) < 0.34 && r % 3 === 0) {
    st.plan.push({ i: 'rage', to: 'all' })
    return
  }
  const able = b.acts.map((a, i) => i).filter((i) => b.acts[i].part == null || (st.parts[b.acts[i].part] > 0 && (b.acts[i].part !== b.rest || reachable(st, b.rest))))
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
  plan(st)
}

function resolve(st, live) {
  const b = bosses[st.boss],
    log = (st.log = []),
    team = st.team
  const members = Object.keys(team)
  // 자리를 비운 친구는 버티고 있는다.
  for (const k of alive(st)) if (!st.picks[k] || !live.includes(k)) st.picks[k] ??= { m: 'guard' }
  let budget = st.cap * alive(st).length // 한 턴에 줄 수 있는 피해의 합
  const started = total(st)
  const wound = (part, n) => {
    const real = Math.max(0, Math.min(Math.round(n), st.cap, budget, st.parts[part]))
    st.parts[part] -= real
    budget -= real
    return real
  }
  const hurt = (k, n) => {
    const p = team[k]
    p.hp = Math.max(0, p.hp - Math.max(1, Math.round(n)))
    if (!p.hp) Object.assign(p, { rest: 2, burn: 0, para: 0, sleep: 0, conf: 0, bomb: 0, venom: 0, up: 0 })
  }
  const heal = (k, n) => {
    const p = team[k],
      before = p.hp
    p.hp = Math.min(p.max, p.hp + Math.max(1, Math.round(n)))
    return p.hp - before
  }
  // 하늘의 별이나 기절처럼 턴 시작에 걸린 것
  const order = alive(st).map((k) => {
    const { m } = st.picks[k],
      p = team[k]
    const pri = m === 'guard' ? 4 : m === 'potion' || m === 'cheer' ? 3 : moves(p)[m]?.fx === 'first' ? 1 : 0
    return { k, pri, spd: speed(p), roll: dice(st) }
  })
  const foeSpeed = b.speed * (st.slow ? 0.5 : 1)
  st.plan.forEach((step, i) => order.push({ step, pri: step.i === 'doom' || step.i === 'meteor' ? -2 : 0, spd: foeSpeed - i * 8, roll: dice(st) }))
  order.sort((x, y) => y.pri - x.pri || y.spd - x.spd || y.roll - x.roll)
  for (const p of Object.values(team)) p.guard = 0

  function mine(k) {
    const p = team[k],
      pick = st.picks[k]
    const say = { who: k }
    if (p.sleep > 0) {
      p.sleep--
      return log.push({ ...say, t: 'sleep', wake: !p.sleep })
    }
    if (pick.m === 'guard') {
      p.held = (p.held || 0) + 1
      p.guard = p.held > 1 ? 0.5 : p.perk === 'wall' ? 1 : 0.75
      return log.push({ ...say, t: 'guard', weak: p.held > 1 })
    }
    p.held = 0
    if (pick.m === 'potion') {
      if (st.ban) return log.push({ ...say, t: 'banned' })
      p.used = (p.used || 0) + 1
      const n = heal(k, p.max * 0.5)
      return log.push({ ...say, t: 'potion', heal: [[k, n, p.hp]] })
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
    p.pp[pick.m]--
    if (p.conf > 0) {
      p.conf--
      if (dice(st) < 0.34) {
        const n = p.max * 0.12
        hurt(k, n)
        return log.push({ ...say, t: 'conf', hurt: [[k, Math.round(n), p.hp]] })
      }
    }
    const e = { ...say, t: 'move', m: pick.m, name: mv.name, type: mv.type }
    log.push(e)
    const { fx } = mv
    if (!mv.pow) {
      e.fx = fx
      if (fx === 'up') p.up = Math.min(3, (p.up || 0) + 2)
      if (fx === 'mark') st.mark = 2
      if (fx === 'shield') st.shield = 2
      if (fx === 'cheer') for (const x of alive(st)) team[x].up = Math.min(3, (team[x].up || 0) + 1)
      if (fx === 'heal') e.heal = alive(st).map((x) => [x, heal(x, team[x].max * 0.22), team[x].hp])
      return
    }
    // 고른 부위가 이미 부서졌으면 남은 부위를 노린다.
    const part = reachable(st, pick.t) ? pick.t : st.parts.findIndex((_, i) => reachable(st, i))
    e.part = part
    if (part < 0) return
    if (dice(st) * 100 >= mv.acc) return void (e.miss = 1)
    if (st.veil === mv.kind) return void (e.veil = 1)
    const eff = match(mv.type, b.parts[part][1])
    const crit = st.mark > 0 || dice(st) < 0.08
    let n = ((p.atk * mv.pow) / 50) * eff * (1 + 0.25 * (p.up || 0)) * (crit ? 1.5 : 1) * (0.92 + dice(st) * 0.16)
    if (p.burn && mv.kind === 'phys') n *= 0.7
    if (st.soft) n *= 1.25
    if (p.perk === 'bless' && pick.m === 1) n *= 1.3
    // 서리 갑각은 약점 속성이 아니면 절반만 통한다.
    if (st.veil === 'shell' && eff < 2) {
      n *= 0.5
      e.shell = 1
    }
    const real = wound(part, Math.max(1, n))
    p.dealt = (p.dealt || 0) + real
    Object.assign(e, { dmg: real, left: st.parts[part] })
    if (eff !== 1) e.eff = eff
    if (eff > 1) p.weak = (p.weak || 0) + 1
    if (crit) e.crit = 1
    if (st.parts[part] <= 0) e.broke = 1
    if (st.veil === 'reflect') {
      const back = p.max * 0.3
      hurt(k, back)
      e.back = Math.round(back)
      e.hurt = [[k, e.back, p.hp]]
      return
    }
    if (fx === 'soften') st.soft = 3
    if (fx === 'slow') st.slow = 3
    if (fx === 'burn') st.burn = 4
    if (fx === 'drain') e.heal = [[k, heal(k, p.max * 0.18), p.hp]]
    if (fx && fx !== 'first') e.fx = fx
  }

  function theirs(step) {
    const a = plot(st, step)
    if (a.part != null && st.parts[a.part] <= 0) return // 부서진 부위는 공격하지 못한다.
    const e = { who: 'b', t: 'move', name: a.name, type: a.type, all: Number(a.to === 'all') }
    log.push(e)
    if (st.slow && dice(st) < 0.25) return void (e.t = 'slow')
    const targets = a.to === 'all' ? alive(st) : team[step.to]?.hp > 0 ? [step.to] : alive(st).slice(0, 1)
    if (a.fx === 'doom') {
      if (started - total(st) >= st.doom) return void (e.t = 'saved')
      e.hurt = targets.map((k) => {
        const n = Math.ceil(team[k].max * 0.9)
        hurt(k, n)
        return [k, n, team[k].hp]
      })
      return
    }
    let gained = 0
    e.hurt = targets.map((k) => {
      const p = team[k]
      let n = (st.power * a.pow) / 50 * match(a.type, p.type) ** 0.5 * (0.92 + dice(st) * 0.16)
      if (a.to === 'all' && st.size > 2) n *= 0.85
      n = Math.max(n * 0.25, n - p.def * 0.9)
      if (st.burn && a.kind === 'phys') n *= 0.8
      n *= (1 - (p.guard || 0)) * (st.shield ? 0.65 : 1) * (p.perk === 'veil' ? 0.8 : 1)
      n = p.guard === 1 ? 0 : Math.max(1, Math.round(n))
      if (n) hurt(k, n)
      if (a.fx === 'suck') gained += (st.cap * (0.1 + 0.1 * (Number(st.parts[0] > 0) + Number(st.parts[1] > 0)))) / targets.length
      return [k, n, p.hp]
    })
    if (gained) {
      const part = st.parts[2] > 0 ? 2 : st.parts.findIndex((x) => x > 0)
      const top = st.tops[part]
      const n = Math.max(0, Math.min(Math.round(gained), top - st.parts[part]))
      if (n) {
        st.parts[part] += n
        Object.assign(e, { suck: n, part, left: st.parts[part] })
      }
    }
    if (['burn', 'para', 'sleep', 'conf', 'bomb', 'venom'].includes(a.fx))
      e.ail = targets.filter((k) => {
        const p = team[k]
        if (p.hp <= 0 || p.guard || p[a.fx] || (a.fx !== 'bomb' && dice(st) > (a.to === 'all' ? 0.35 : 0.75))) return false
        p[a.fx] = { burn: 3, para: 3, sleep: 1 + Math.floor(dice(st) * 2), conf: 3, bomb: 2, venom: 3 }[a.fx]
        return true
      })
    if (e.ail) e.fx = a.fx
  }

  for (const turn of order) {
    if (!total(st) || !alive(st).length) break
    if (turn.step) theirs(turn.step)
    else if (team[turn.k].hp > 0) mine(turn.k)
  }
  // 턴이 끝날 때 남는 효과
  if (total(st) && alive(st).length) {
    if (st.burn > 0) {
      const part = st.parts.findIndex((_, i) => reachable(st, i))
      const n = part < 0 ? 0 : wound(part, st.cap * 0.25)
      if (n) log.push({ who: 'b', t: 'burn', dmg: n, part, left: st.parts[part] })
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
          const n = Math.round(team[x].max * (x === k ? 0.6 : 0.4))
          hurt(x, n)
          return [x, n, team[x].hp]
        })
        log.push({ who: k, t: 'bomb', hurt: list })
      }
      for (const x of ['burn', 'para', 'venom']) if (p[x] > 0) p[x]--
    }
    for (const x of ['burn', 'slow', 'soft', 'mark', 'shield']) if (st[x] > 0) st[x]--
  }
  if (!total(st)) st.end = 'win'
  else if (!alive(st).length) st.end = 'down'
  else if (st.round >= turnsOf(st.boss)) st.end = 'time'
  st.picks = {}
  if (st.end) {
    st.stage = 'over'
    st.plan = []
    return
  }
  // 쓰러진 친구는 두 턴 뒤 절반의 체력으로 일어난다.
  for (const k of members) {
    const p = team[k]
    if (p.hp > 0 || p.rest-- > 0) continue
    p.hp = Math.round(p.max * 0.5)
    p.rest = 0
    log.push({ who: k, t: 'rise', heal: [[k, p.hp, p.hp]] })
  }
  st.round++
  plan(st)
}

// 지금 고를 차례인 자리
export const waiting = (st, live) => alive(st).filter((k) => live.includes(k) && !st.picks[k])

// 한 사람의 동작을 받아 다음 상태를 돌려준다. 받을 수 없는 동작이면 STALE을 던진다.
export function reduce(prev, action, { seat, uid, size, live, now }) {
  const stale = () => {
    throw Error('STALE')
  }
  if (action.do === 'open') {
    if (prev && prev.stage !== 'over' && !(prev.stage === 'gather' && now - prev.since > wait)) stale()
    // 회차에 맞춘 값은 내 기기에서 혼자 싸울 때만 받는다.
    const solo = uid === 'me' && action.boss >= guardian ? action.solo : null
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
  if (action.do === 'pick') {
    const { m, t } = action,
      p = st.team[seat]
    if (p.hp <= 0 || st.picks[seat]) stale()
    if (m === 'guard') st.picks[seat] = { m }
    else if (m === 'potion') {
      if (st.ban || (p.used || 0) >= 2) stale()
      st.picks[seat] = { m }
    } else if (m === 'cheer') {
      if (!st.team[t]) stale()
      st.picks[seat] = { m, t: String(t) }
    } else {
      const mv = moves(p)[m]
      if (!mv || p.pp[m] <= 0) stale()
      st.picks[seat] = { m, t: mv.pow ? clamp(t, 0, 9) : 0 }
    }
  } else if (action.do === 'hurry') {
    // 고르지 않은 친구가 방을 나갔다면 기다리지 않는다.
    if ((now - st.since < wait && waiting(st, live).length) || st.picks[seat] === undefined && st.team[seat].hp > 0) stale()
    resolve(st, Object.keys(st.picks))
    st.since = now
    return st
  } else stale()
  if (!waiting(st, live).length) {
    resolve(st, live)
    st.since = now
  }
  return st
}
function join(values, uid) {
  const p = card({ ...values, uid })
  return { ...p, up: p.perk === 'ready' ? 1 : 0, hp: p.max, pp: moves(p).map((m) => m.pp) }
}
// 방에 저장하는 모양. 규칙이 읽을 숫자만 밖으로 꺼내고 나머지는 글자로 묶는다.
export const pack = (st) => ({ boss: st.boss, stage: st.stage, round: st.round, hp: total(st), max: st.max, data: JSON.stringify(st) })
export function unpack(node) {
  if (!node?.data) return null
  try {
    const st = JSON.parse(node.data)
    return bosses[st.boss] ? st : null
  } catch {
    return null
  }
}
