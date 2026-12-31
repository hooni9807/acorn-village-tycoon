;(() => {
  const dock = $('footer')
  const manage = button(dock, 8, '경영', () => business.showModal())
  manage.id = 'to-business'
  dock.insertBefore(manage, $('#to-forest'))
  const roads = button(dock, 9, '갈림길')
  roads.id = 'to-roads'
  roads.firstChild.replaceWith(Paint.prop(1))
  const news = document.createElement('span')
  news.className = 'dot'
  news.hidden = true
  roads.append(news)
  dock.insertBefore(roads, manage)
  // 접힌 지도 그림. 다른 아이콘처럼 canvas에 그려 같은 크기 규칙을 쓴다.
  const chart = document.createElement('button')
  chart.id = 'to-map'
  chart.onclick = () => window.Minimap.show()
  const map = document.createElement('canvas')
  map.width = map.height = 112
  {
    const pen = map.getContext('2d')
    const shape = (d, fill, line = 5) => {
      const p = new Path2D(d)
      if (fill) {
        pen.fillStyle = fill
        pen.fill(p)
      }
      pen.lineWidth = line
      if (line) pen.stroke(p)
    }
    pen.strokeStyle = '#4a2e20'
    pen.lineJoin = pen.lineCap = 'round'
    shape('M8 28L38 16V88L8 100Z', '#bfe58a')
    shape('M38 16L72 28V100L38 88Z', '#8fd0e8')
    shape('M72 28L104 16V88L72 100Z', '#ffd98c')
    shape('M8 66Q24 56 38 64V88L8 100Z', '#7fbf58', 0)
    shape('M72 72Q90 62 104 70V88L72 100Z', '#f0a35f', 0)
    pen.setLineDash([9, 9])
    pen.strokeStyle = '#c1442f'
    shape('M20 82Q38 58 52 72T74 58', '', 5.5)
    pen.setLineDash([])
    pen.strokeStyle = '#4a2e20'
    shape('M80 58Q58 34 60 22Q64 4 80 4Q97 4 100 22Q102 34 80 58Z', '#f0503f')
    shape('M80 15A8 8 0 1 1 79.9 15Z', '#fff', 3.5)
  }
  chart.append(map, '미니맵')
  dock.insertBefore(chart, manage)
  const channel = document.createElement('button')
  channel.id = 'to-party'
  channel.innerHTML = '<span class="friends-icon" aria-hidden="true"></span>채널'
  channel.querySelector('.friends-icon').append(Paint.friend(0), Paint.friend(1))
  dock.append(channel)
  if (location.protocol === 'file:') {
    channel.onclick = () => say('채널은 웹에서 열어야 접속할 수 있어요.')
  } else {
    const loading = import('./channels.js')
    channel.onclick = () => loading.then(() => channel.click())
    loading.catch(() => {
      channel.onclick = () => say('채널을 불러오지 못했어요. 새로고침해 주세요.')
    })
  }
  const back = document.createElement('button')
  back.textContent = '닫기'
  back.onclick = () => business.close()
  const title = document.createElement('h2')
  title.textContent = '농장 경영'
  const heading = document.createElement('div')
  heading.className = 'biz-head'
  heading.append(title, back)
  business.append(heading, tasks)
  const details = [
    '물품을 납품하고 보상을 받아요',
    '도토리로 쿠키를 구워요',
    '재고 판매와 방역권 구매',
    '골드로 농장 시설을 개선해요',
  ]
  tabs.forEach((b, i) => {
    const name = document.createElement('div')
    name.append(b.childNodes[1])
    const desc = document.createElement('small')
    desc.textContent = details[i]
    name.append(desc)
    b.firstChild.after(name)
  })
  const ledger = button(tasks, 3, '재배 수첩', () => {
    business.close()
    Grove.ledger()
  })
  ledger.id = 'open-ledger'
  const badge = document.createElement('span')
  badge.className = 'dot'
  manage.append(badge)
  const labels = ['마을', '농장', '갈림길', '미니맵', '경영', '채널']
  // 탐험 버튼은 roads.js가 갈림길 지도로 옮긴다.
  const kept = Array.from(dock.children).filter((b) => b.id !== 'to-forest')
  kept.forEach((b, i) => {
    b.title = labels[i] + ' (' + (i + 1) + ')'
    b.setAttribute('aria-keyshortcuts', String(i + 1))
    if (i >= 3) b.setAttribute('aria-haspopup', 'dialog')
  })
  window.dockTick = () => {
    const n = orders().filter((o) => o.ok).length + Number(!!S.oven && S.oven <= now() && !window.Skill?.on('oven')) + Number(!!window.Skill?.ready())
    badge.hidden = !n
    badge.textContent = n
    manage.ariaLabel = n ? '경영 · 처리할 일 ' + n + '건' : '경영'
  }
  window.dockTick()
})()
