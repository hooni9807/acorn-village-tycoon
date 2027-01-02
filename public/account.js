// 구글 인증 후 개인 기록을 읽기 전에는 게임 코드와 타이머를 시작하지 않는다.
const element = (id) => document.getElementById(id)
const google = element('google'),
  trial = element('trial'),
  info = element('login-info')
const local = ['127.0.0.1', 'localhost'].includes(location.hostname)
const preview =
  location.hostname.endsWith('--preview.chatgpt.site') ||
  location.hostname.endsWith('.preview.chatgpt.site') ||
  (local && new URLSearchParams(location.search).get('emulator') !== '1')
let api,
  user,
  leaving = false,
  frozen = false,
  online = true,
  playing = false,
  conflicted = false,
  choosing = false
let version = 0,
  latest = '',
  confirmed = '',
  sending = '',
  syncing,
  cacheKey,
  lastAt = 0,
  legacy,
  unsubscribe
const account = { initial: null, save, paused: false, preview, away: 0 }
const scripts = [
  'art',
  'sprites',
  'orchard',
  'grove',
  'farm',
  'village',
  'forest',
  'journal',
  'harbor',
  'raid-core',
  'gear',
  'star-art',
  'myth-art',
  'gear-art',
  'gear-light',
  'boss-art',
  'expedition-fx',
  'world-fx',
  'astral-fx',
  'ultimate-fx',
  'ward-fx',
  'weapon-fx',
  'skirmish',
  'raid',
  'outfit',
  'set-wings',
  'set-cinema',
  'honor-art',
  'honor-strike',
  'honor-ward',
  'honor-counter',
  'honor-cinema',
  'actors',
  'pace',
  'perch',
  'chat',
  'dock',
  'awards',
  'rest',
  'feats',
  'tales',
  'realm',
  'status',
  'friends',
  'visit',
  'cafe',
  'picker',
  'armory',
  'scroll',
  'league-seasons',
  'boss-league',
  'lair',
  'store',
  'roads',
  'minimap',
  'skill',
  'story-art',
  'story',
  'way',
  'finder',
  'songs',
  'music',
  'records',
  'admin-workshop',
  'admin',
]
const brief = (text) => {
  info.textContent = text
}
function parse(data) {
  const state = JSON.parse(data)
  if (
    !state ||
    !Number.isFinite(state.start) ||
    !Number.isFinite(state.gold) ||
    !Number.isFinite(state.nuts) ||
    !Array.isArray(state.trees) ||
    state.trees.length !== 6 ||
    !Array.isArray(state.orders) ||
    !Array.isArray(state.up)
  )
    throw Error('BAD_RECORD')
  return state
}
function cache() {
  try {
    if (latest !== confirmed)
      localStorage.setItem(
        cacheKey,
        JSON.stringify({ version, payload: latest, previous: sending !== latest ? sending : '' }),
      )
    else if (JSON.parse(localStorage.getItem(cacheKey) || 'null')?.payload === latest)
      localStorage.removeItem(cacheKey)
  } catch {} // 저장 공간이 가득 차도 서버 저장은 계속한다.
}
function status() {
  const indicator = element('account-open')
  const pending = latest !== confirmed
  const time = lastAt
    ? new Date(lastAt).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })
    : ''
  const msg = !online
    ? '연결 대기 중 · 다시 연결하면 저장해요'
    : pending
      ? '마을을 저장하고 있어요'
      : preview
        ? '체험 기록 · 이 브라우저에만 저장해요'
        : '클라우드 저장 완료' + (time ? ' · ' + time : '')
  if (indicator) {
    indicator.dataset.state = !online ? 'offline' : pending ? 'saving' : 'ready'
    indicator.title = msg
    indicator.ariaLabel = '내 계정 · ' + msg
  }
  element('cloud-info').textContent = msg
  element('logout').disabled = !online || leaving
  element('sync-now').disabled = !online || leaving
}
function block(message) {
  frozen = account.paused = true
  element('problem').textContent = message
  element('backup').hidden = !latest
  if (!element('blocked').open) element('blocked').showModal()
}
// Esc를 거듭 누르면 브라우저가 취소를 막지 못하고 창을 닫으므로 선택할 때까지 다시 연다.
for (const id of ['blocked', 'choose-save']) {
  const dialog = element(id)
  dialog.oncancel = (e) => e.preventDefault()
  dialog.addEventListener('close', () => {
    if (id === 'blocked' ? frozen && !leaving : choosing) dialog.showModal()
  })
}
element('restore').onclick = () => {
  // 서버 기록을 고른 뒤에는 충돌한 기기 기록으로 되돌아가지 않는다.
  if (conflicted) localStorage.removeItem(cacheKey)
  location.reload()
}
element('backup').onclick = () => {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([latest], { type: 'application/json' }))
  link.download = 'acorn-village.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 500)
}
function save(payload) {
  if (frozen || payload === latest) return
  latest = payload
  if (playing) {
    cache()
    status()
    queueMicrotask(flush)
  }
}
// 하나씩 순서대로 저장한다. 서버는 현재 저장 번호의 바로 다음 번호만 허용한다.
async function commit() {
  while (!frozen && online && confirmed !== latest) {
    const data = latest
    sending = data
    try {
      await api.write(user.uid, version + 1, data)
    } catch (e) {
      if (!online) return
      conflicted = /permission_denied/i.test(String(e))
      block(
        conflicted
          ? '다른 기기에서 저장했거나 저장 권한이 바뀌었어요. 이 기기의 기록은 따로 내려받을 수 있어요.'
          : '마을을 저장하지 못했어요. 연결을 확인한 뒤 다시 불러오세요.',
      )
      return
    }
    version++
    sending = ''
    confirmed = data
    lastAt = Date.now()
    if (legacy && localStorage.getItem('tycoon') === legacy) {
      localStorage.removeItem('tycoon')
      legacy = null
    }
    cache()
    status()
  }
}
function flush() {
  if (!playing || !online || frozen) return
  if (!syncing)
    syncing = commit().finally(() => {
      syncing = null
      if (!frozen && online && latest !== confirmed) flush()
    })
  return syncing
}
// 지금까지의 변경이 서버에 모두 저장됐는지 확인한다.
account.settle = async () => {
  await flush()
  return playing && online && !frozen && confirmed === latest
}
async function logout() {
  if (leaving) return
  leaving = true
  account.paused = true
  status()
  try {
    if (playing && !frozen) {
      await flush()
      if (frozen || !online || latest !== confirmed) return
    }
    await window.Visit?.leave().catch(() => {})
    await window.leaveChannel?.()
    await window.Friends?.leave().catch(() => {})
    window.Records?.stop()
    window.Admin?.stop()
    unsubscribe?.()
    await api.logout()
    location.reload()
  } catch {
    block('로그아웃하지 못했어요. 연결을 확인한 뒤 다시 시도하세요.')
  } finally {
    leaving = false
    account.paused = frozen
    status()
  }
}
for (const b of document.querySelectorAll('.change-user')) b.onclick = logout
element('logout').onclick = logout
element('close-profile').onclick = () => element('profile').close()
element('sync-now').onclick = async () => {
  await flush()
  if (!frozen && online && confirmed === latest)
    element('cloud-info').textContent = '모든 변경 사항을 저장했어요.'
}
function profile() {
  const b = document.createElement('button')
  b.id = 'account-open'
  b.innerHTML =
    '<svg viewBox="0 0 28 28" width="28" aria-hidden="true" fill="#24695b" stroke="#4a2e20" stroke-width="1.5"><circle cx="14" cy="8" r="5.4"/><path d="M3 24c1-12 21-12 22 0Z"/></svg>'
  b.onclick = () => {
    status()
    element('player-face').replaceChildren(Actors.sprite())
    element('player-facts').replaceChildren(
      ...[
        ['보유 골드', S.gold.toLocaleString('ko-KR') + '골드'],
        ['누적 납품', S.sold + '건'],
        ['캐릭터', Actors.owned() + '/' + Actors.names.length],
      ].map(([label, value]) => {
        const box = document.createElement('div')
        const dt = document.createElement('dt')
        const dd = document.createElement('dd')
        dt.textContent = label
        dd.textContent = value
        box.append(dt, dd)
        return box
      }),
    )
    element('profile').showModal()
  }
  document.querySelector('.tools').append(b)
  element('player-name').textContent = user.displayName || '숲지기'
  element('player-email').textContent = user.email || '미리보기 전용 계정'
  status()
}
async function play() {
  brief('마을을 열고 있어요')
  window.villageAccount = account
  const main = document.querySelector('main')
  main.hidden = false
  await Promise.all(
    scripts.map(
      (name) =>
        new Promise((resolve, reject) => {
          const script = document.createElement('script')
          script.async = false
          script.src = name + '.js'
          script.onload = resolve
          script.onerror = reject
          document.body.append(script)
        }),
    ),
  )
  if (!element('to-party')) throw Error('GAME')
  profile()
  element('welcome').hidden = true
  main.inert = false
  playing = true
  cache()
  flush()
  window.dispatchEvent(new Event('resize'))
  window.Rest.welcome()
}
function chooseImport(raw, old) {
  element('destination').textContent = user.email || user.displayName
  element('legacy-summary').textContent =
    old.gold.toLocaleString('ko-KR') + '골드 · 도토리 ' + old.nuts + '개'
  const d = element('choose-save')
  choosing = true
  d.showModal()
  return new Promise((resolve) => {
    element('import-save').onclick = () => {
      legacy = raw
      choosing = false
      d.close()
      resolve(old)
    }
    element('create-save').onclick = () => {
      choosing = false
      d.close()
      resolve(null)
    }
  })
}
async function enter(person) {
  user = person
  google.hidden = trial.hidden = true
  brief('저장한 마을을 찾고 있어요')
  cacheKey = 'village:pending:' + user.uid
  unsubscribe = api.watch((current) => {
    if (current?.uid !== user.uid && !leaving) {
      frozen = true
      location.reload()
    }
  })
  api.online((ok) => {
    online = ok
    status()
    if (ok) flush()
  })
  const record = await api.read(user.uid)
  // 출석 날짜를 기기 시계 대신 서버 시각으로 정한다.
  account.offset = (await api.clock()) - Date.now()
  if (record) {
    version = record.version
    lastAt = record.updated
    confirmed = latest = record.payload
    account.initial = parse(confirmed)
    // 기기 시계 대신 마지막으로 저장한 서버 시각을 기준으로 쉬었던 시간을 잰다.
    account.away = Math.max(0, Date.now() + account.offset - record.updated)
  }
  const pending = JSON.parse(localStorage.getItem(cacheKey) || 'null')
  // 새로고침 직전의 쓰기가 서버에 반영된 경우 바로 뒤의 변경도 이어서 저장한다.
  const previousArrived =
    pending?.previous && pending.previous === confirmed && pending.version + 1 === version
  if (pending && pending.payload !== confirmed && (pending.version === version || previousArrived)) {
    account.initial = parse(pending.payload)
    latest = pending.payload
    // 서버에 닿지 못한 기록에는 기기에 남긴 시각을 쓴다.
    account.away = null
  }
  else if (pending && pending.payload !== confirmed) {
    // 다른 기기에서 먼저 저장했다면 이 기기의 기록을 지우지 않고 선택하게 한다.
    latest = pending.payload
    conflicted = true
    block(
      '이 기기에 저장하지 못한 기록이 있어요. 필요하면 먼저 내려받은 뒤 다른 기기에서 저장한 마을을 불러오세요.',
    )
    return
  }
  if (!account.initial && !preview) {
    const raw = localStorage.getItem('tycoon')
    if (raw) {
      let old
      try {
        old = parse(raw)
      } catch {
        throw Error('BAD_RECORD')
      }
      account.initial = await chooseImport(raw, old)
    }
  }
  await play()
}
function failed(e) {
  if (user) {
    block(
      e.message === 'BAD_RECORD'
        ? '기존 기록을 읽을 수 없어 새 마을을 만들지 않았어요.'
        : '마을을 불러오지 못했어요. 연결과 계정 권한을 확인해 주세요.',
    )
    return
  }
  const text = {
    'auth/popup-closed-by-user': '로그인을 취소했어요. 다시 시도할 수 있어요.',
    'auth/popup-blocked': '브라우저에서 팝업을 허용한 뒤 다시 눌러 주세요.',
    'auth/unauthorized-domain': '이 주소에서는 구글 로그인을 사용할 수 없어요.',
    'auth/operation-not-allowed': '이 게임의 구글 로그인 설정이 필요해요.',
    NO_DATABASE: '마을 저장 서버 설정이 필요해요.',
  }
  brief(text[e.code || e.message] || '연결을 확인한 뒤 다시 시도해 주세요.')
  google.disabled = !api
  element('retry').hidden = !!api
}
element('retry').onclick = () => location.reload()
async function init() {
  if (preview) {
    // 시연 전용 계정은 실서비스나 파이어베이스 데이터에 연결하지 않는다.
    const demo = { uid: 'preview', displayName: '체험 숲지기' }
    api = {
      login: async () => {
        sessionStorage.setItem('trial', '1')
        return demo
      },
      logout: async () => sessionStorage.removeItem('trial'),
      read: async () => JSON.parse(localStorage.getItem('village:trial') || 'null'),
      write: async (uid, version, payload) =>
        localStorage.setItem('village:trial', JSON.stringify({ version, payload, updated: Date.now() })),
      watch: () => () => {},
      online: (fn) => fn(true),
      clock: async () => Date.now(),
    }
    if (sessionStorage.getItem('trial')) return enter(demo)
    trial.hidden = false
    trial.onclick = () => {
      trial.disabled = true
      api.login().then(enter).catch(failed)
    }
    google.onclick = () => {
      brief('구글 로그인은 배포한 게임에서 이용할 수 있어요. 이곳에서는 체험 계정으로 시작하세요.')
      element('live-game').hidden = false
    }
  } else {
    const sdk = await import('./realtime.js')
    api = await sdk.accounts()
    if (api.current) return enter(api.current)
    google.onclick = () => {
      google.disabled = true
      brief('구글 계정을 선택해 주세요')
      api.login().then(enter).catch(failed)
    }
  }
  google.disabled = false
  brief('로그인하면 마을이 자동으로 저장돼요')
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) flush()
})
window.addEventListener('pagehide', () => flush())
window.addEventListener('pageshow', (e) => {
  if (e.persisted) location.reload()
})
// 크롬이 아니면 chrome.js의 안내만 보여 주고 게임을 시작하지 않는다.
if (!window.needsChrome) init().catch(failed)
