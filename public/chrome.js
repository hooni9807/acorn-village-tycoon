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
    const card = el(document.createElement('div'), 'section', 'chrome-gate')
    card.setAttribute('aria-labelledby', 'chrome-title')
    const mark = el(card, 'span', 'chrome-mark')
    mark.setAttribute('aria-hidden', 'true')
    el(card, 'h2', '', '크롬에서 만나요!').id = 'chrome-title'
    el(card, 'p', '', jump ? '도토리 마을은 크롬에서 열려요. 자동으로 넘어가지 않으면 아래 단추를 눌러 주세요.' : '도토리 마을은 크롬에서 열려요. 주소를 복사해 크롬 주소창에 붙여 넣어 주세요.')
    if (jump) link(card, 'chrome-go', '크롬으로 열기', jump)
    const row = el(card, 'div', 'chrome-address')
    const field = el(row, 'input')
    field.readOnly = true
    field.value = address
    field.setAttribute('aria-label', '게임 주소')
    const button = el(row, 'button', '', '주소 복사')
    button.type = 'button'
    button.onclick = () => copy(button, field)
    link(card, 'chrome-get', '크롬이 없다면 설치하기', get)
    if (left) {
      el(card, 'small', '', '이 브라우저에 아직 저장하지 못한 기록이 있어요.')
      const here = el(card, 'button', 'chrome-here', '여기서 기록부터 저장하기')
      here.type = 'button'
      here.onclick = () => {
        store('sessionStorage', (s) => s.setItem('chrome:here', '1'))
        location.reload()
      }
    }
    actions.replaceWith(card)
    // 뒤로 돌아왔을 때 다시 튕기지 않도록 자동 이동은 한 번만 한다.
    if (jump && !left && !store('sessionStorage', (s) => s.getItem('chrome:sent'))) {
      store('sessionStorage', (s) => s.setItem('chrome:sent', '1'))
      // 그림을 받는 도중에 이동하면 안내 화면이 덜 그려진다.
      addEventListener('load', () => setTimeout(() => (location.href = jump), 60))
    }
  }
  document.addEventListener('DOMContentLoaded', show)
})()
