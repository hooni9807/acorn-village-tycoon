// 게임은 크롬에서만 연다. 다른 브라우저로 들어오면 크롬으로 넘기고, 넘길 수 없으면 여는 방법을 알려 준다.
;(() => {
  const ua = navigator.userAgent,
    brands = navigator.userAgentData?.brands?.map((b) => b.brand) || []
  const local = ['127.0.0.1', 'localhost'].includes(location.hostname) || location.hostname.endsWith('.chatgpt.site')
  // 크롬과 같은 엔진을 쓰는 브라우저와 앱 속 화면은 이름에 Chrome이 들어 있어도 크롬이 아니다.
  const others =
    /; wv\)|SamsungBrowser|Edg|OPR|Opera|Whale|Vivaldi|YaBrowser|UCBrowser|MiuiBrowser|DuckDuckGo|Firefox|FxiOS|KAKAO|NAVER|DaumApps|Line\/|Instagram|FBA[NV]|FB_IAB|Twitter|TikTok|musical_ly|Snapchat|Slack|Discord/i
  const chrome = !others.test(ua) && (brands.length ? brands.includes('Google Chrome') : /CriOS\/|Chrome\//.test(ua))
  if (local || chrome) return
  const store = (box, run) => {
    try {
      return run(window[box])
    } catch {
      return null
    }
  }
  // 이 브라우저에만 남은 기록이 있으면 저장할 때까지는 여기서도 열 수 있다.
  const left = store('localStorage', (s) => Object.keys(s).some((k) => k === 'tycoon' || k.startsWith('village:pending:')))
  if (left && store('sessionStorage', (s) => s.getItem('chrome:here'))) return
  window.needsChrome = true

  const android = /Android/i.test(ua),
    ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)
  const address = location.href.split('#')[0],
    bare = address.replace(/^https?:\/\//, '')
  const get = android
    ? 'https://play.google.com/store/apps/details?id=com.android.chrome'
    : ios
      ? 'https://apps.apple.com/app/id535886823'
      : 'https://www.google.com/chrome/'
  const jump = android
    ? `intent://${bare}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(get)};end`
    : ios
      ? 'googlechromes://' + bare
      : ''
  const el = (parent, tag, cls, text) => {
    const e = document.createElement(tag)
    if (cls) e.className = cls
    if (text) e.textContent = text
    parent.append(e)
    return e
  }
  function link(parent, cls, text, href) {
    const a = el(parent, 'a', cls, text)
    a.href = href
    return a
  }
  async function copy(button, field) {
    let ok = true
    try {
      await navigator.clipboard.writeText(address)
    } catch {
      // 앱 속 화면은 새 복사 기능을 막기도 한다.
      field.select()
      ok = document.execCommand('copy')
    }
    button.textContent = ok ? '복사했어요!' : '주소를 길게 눌러 복사해 주세요'
    setTimeout(() => (button.textContent = '주소 복사'), 2500)
  }
  function show() {
    const actions = document.querySelector('.login-actions')
    const card = el(document.createElement('div'), 'section', 'chrome-gate ' + (jump ? 'going' : 'stuck'))
    card.setAttribute('aria-labelledby', 'chrome-title')
    const mark = el(card, 'span', 'chrome-mark')
    mark.setAttribute('aria-hidden', 'true')
    const title = el(card, 'h2', '', jump ? '크롬으로 이동하고 있어요' : '크롬에서만 열려요')
    title.id = 'chrome-title'
    const text = el(card, 'p', '', jump ? '잠시만 기다려 주세요.' : '이 브라우저에서는 게임을 할 수 없어요. 주소를 복사해 크롬 주소창에 붙여 넣어 주세요.')
    text.setAttribute('role', 'status')
    const rest = el(card, 'div', 'chrome-rest')
    const row = el(rest, 'div', 'chrome-address')
    const field = el(row, 'input')
    field.readOnly = true
    field.value = address
    field.setAttribute('aria-label', '게임 주소')
    const button = el(row, 'button', '', '주소 복사')
    button.type = 'button'
    button.onclick = () => copy(button, field)
    link(rest, 'chrome-get', '크롬이 없다면 설치하기', get)
    if (left) {
      el(rest, 'small', '', '이 브라우저에 아직 저장하지 못한 기록이 있어요.')
      const here = el(rest, 'button', 'chrome-here', '기록 저장하고 크롬으로 가기')
      here.type = 'button'
      here.onclick = () => {
        store('sessionStorage', (s) => s.setItem('chrome:here', '1'))
        location.reload()
      }
    }
    actions.replaceWith(card)
    if (jump) travel(card, title, text)
  }
  // 묻지 않고 바로 크롬으로 넘긴다. 들어올 때마다 넘긴다.
  function travel(card, title, text) {
    let gone = false
    const go = (to = jump) => (location.href = to)
    const start = () => {
      if (gone) return
      gone = true
      go()
      // 카카오톡이 첫 이동을 막으면 카카오톡이 주는 바깥 브라우저 열기를 쓴다.
      setTimeout(() => !document.hidden && /KAKAO/i.test(ua) && go('kakaotalk://web/openExternal?url=' + encodeURIComponent(address)), 1500)
      setTimeout(() => {
        card.className = 'chrome-gate stuck'
        title.textContent = '화면을 한 번 눌러 주세요'
        text.textContent = '아무 곳이나 누르면 크롬으로 이동해요.'
      }, 2600)
    }
    // 그림이 늦게 오더라도 오래 기다리지 않는다.
    addEventListener('load', () => setTimeout(start, 60))
    setTimeout(start, 900)
    // 누르지 않으면 이동을 막는 브라우저도 있어, 화면 어디를 눌러도 넘어간다.
    document.addEventListener('click', (e) => !e.target.closest('a, button, input') && go())
  }
  document.addEventListener('DOMContentLoaded', show)
})()
