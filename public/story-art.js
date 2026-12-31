// 이야기 그림: 라온 공주, 까마귀 마왕 그믐, 별빛 도토리와 조각, 새장. 움직일 부분은 묶음으로 나눠 그린다.
window.StoryArt = (() => {
  const ink = '#412534'
  const p = (d, fill = 'none', w = 3, extra = '') => `<path d="${d}" fill="${fill}" stroke-width="${w}" ${extra}/>`
  const o = (x, y, rx, ry, fill, w = 0, extra = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke-width="${w}" ${extra}/>`
  const g = (cls, s) => `<g class="${cls}">${s}</g>`
  const pair = (s, x = 200) => s + `<g transform="translate(${x} 0) scale(-1 1)">${s}</g>`
  const star = (x, y, r, fill, w = 2) => {
    const d = Array.from({ length: 10 }, (_, i) => {
      const a = (i * Math.PI) / 5 - Math.PI / 2,
        k = i % 2 ? r * 0.48 : r
      return (x + Math.cos(a) * k).toFixed(1) + ' ' + (y + Math.sin(a) * k).toFixed(1)
    }).join('L')
    return `<path d="M${d}Z" fill="${fill}" stroke-width="${w}"/>`
  }
  let n = 0
  function wrap(cls, box, draw) {
    const e = document.createElement('span')
    e.className = 'st-art ' + cls
    e.setAttribute('aria-hidden', 'true')
    // 같은 그림이 여러 번 나와도 그러데이션 이름이 겹치지 않게 한다.
    const id = 'st' + ++n
    e.innerHTML = `<svg viewBox="${box}" stroke="${ink}" stroke-linejoin="round" stroke-linecap="round">${draw((k) => `${id}${k}`)}</svg>`
    return e
  }
  const grad = (id, a, b, c) => `<linearGradient id="${id}" x2=".25" y2="1"><stop stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`

  // 크림빛 다람쥐 공주. 별 도토리 관과 별무늬 드레스를 입었다.
  const princess = (mood = 'smile') =>
    wrap('princess ' + mood, '0 6 200 224', (id) => {
      const fur = '#fff0d8',
        rose = '#f7a9a0'
      const eyes =
        mood === 'smile'
          ? pair(p('M63 90Q72 79 81 90', 'none', 4))
          : pair(o(72, 88, 8.5, 10.5, ink) + o(74.5, 84, 3.4, 4, '#fff') + o(69.5, 92, 1.8, 2, '#fff') + p('M62 80L56 76M65 76L61 70', 'none', 2.4))
      const mouth = mood === 'smile' ? p('M92 105Q100 117 108 105Q100 108 92 105Z', '#d9546a', 2.2) : o(100, 109, 5.5, 7, '#a8364f', 2.2)
      return `<defs>${grad(id('d'), '#ffd3e4', '#f58fb8', '#c9558f')}${grad(id('t'), '#ffe9c4', '#f3bd85', '#c9835a')}${grad(id('c'), '#fff6b8', '#ffd24a', '#d8902a')}</defs>
        ${o(100, 222, 62, 7, '#39202d40')}
        ${g('tail', p('M132 198Q196 204 190 140Q186 92 150 94Q126 98 134 122Q142 134 154 126Q164 146 130 164Z', `url(#${id('t')})`, 4) + p('M150 104Q178 108 178 146Q176 178 150 188', 'none', 3, 'stroke="#fff5dc" stroke-opacity=".75"'))}
        ${g('gown', p('M76 140Q100 128 124 140Q132 172 158 208Q128 224 100 222Q72 224 42 208Q68 172 76 140Z', `url(#${id('d')})`, 4) +
          p('M44 206Q56 196 66 210Q78 198 88 215Q100 200 112 215Q122 198 134 210Q144 196 156 206', 'none', 3, 'stroke="#fff3f8"') +
          star(78, 186, 6, '#fff2a8', 0) + star(122, 190, 6, '#fff2a8', 0) + star(100, 172, 5, '#fff2a8', 0) + p('M80 150Q100 160 120 150', 'none', 3, 'stroke="#ffe27a"'))}
        ${g('arm arm-left', p('M80 146Q58 152 50 172Q56 182 64 176Q72 164 86 162Z', fur, 3.4))}
        ${g('arm arm-right', p('M120 146Q142 152 150 172Q144 182 136 176Q128 164 114 162Z', fur, 3.4))}
        <g transform="translate(0 17)">${g('head', pair(p('M54 56Q44 14 62 12Q80 20 82 46Z', fur, 4) + p('M60 48Q55 26 63 23Q71 30 72 44Z', rose, 0)) +
          p('M38 84C36 34 164 34 162 84C166 132 34 132 38 84Z', fur, 4) +
          p('M40 78Q48 38 100 38Q152 38 160 78Q140 74 132 54Q116 70 100 56Q84 70 68 54Q60 74 40 78Z', '#f0b276', 3) +
          pair(p('M40 78Q28 100 36 124Q46 132 50 120Q44 102 50 84Z', '#f0b276', 3)) +
          pair(o(60, 102, 9, 5.5, rose, 0, 'opacity=".8"')) + eyes + p('M96 98H104L100 102Z', ink, 1.6) + mouth +
          g('crown', p('M66 46L60 18L82 32L100 8L118 32L140 18L134 46Q100 36 66 46Z', `url(#${id('c')})`, 3.6) + o(60, 17, 4.5, 4.5, '#ff7f9e', 2.4) + o(140, 17, 4.5, 4.5, '#ff7f9e', 2.4) + star(100, 26, 10, '#fffbe0', 2.4) + p('M72 42Q100 32 128 42', 'none', 2, 'stroke="#fff8cf"')))}</g>`
    })

  // 까마귀 마왕 그믐. 밤하늘 날개를 망토처럼 두르고 이지러진 달 지팡이를 든다.
  const villain = (calm = false) =>
    wrap('villain' + (calm ? ' calm' : ''), '0 0 340 320', (id) => {
      const feather = '#2b2350'
      const wing = p('M146 150Q96 82 18 74Q28 96 14 112Q34 116 26 138Q46 140 40 164Q60 162 58 188Q76 182 80 208Q96 196 106 218Q124 210 146 214Z', `url(#${id('w')})`, 4.4) +
        p('M136 160Q96 112 46 98M136 176Q100 144 60 140M136 192Q112 176 84 178', 'none', 3, 'stroke="#8b7ad8" stroke-opacity=".8"')
      return `<defs>${grad(id('w'), '#6a58b8', '#382c73', '#1b1540')}${grad(id('b'), '#574a9c', '#2f2660', '#17112f')}${grad(id('k'), '#ffe08a', '#f0a02e', '#a85b17')}${grad(id('m'), '#fff9cf', '#e6dcff', '#9d8be8')}</defs>
        ${g('wing wing-left', wing)}<g transform="translate(340 0) scale(-1 1)">${g('wing wing-right', wing)}</g>
        ${g('body', p('M118 176Q122 128 170 126Q218 128 222 176Q240 236 214 284L198 272L188 296L170 278L152 296L142 272L126 284Q100 236 118 176Z', `url(#${id('b')})`, 4.4) +
          p('M130 200Q170 226 210 200M134 228Q170 252 206 228', 'none', 3, 'stroke="#8b7ad8" stroke-opacity=".6"') +
          p('M120 158Q104 146 92 158Q108 160 104 176Q118 168 132 182Q142 170 156 186L170 172L184 186Q198 170 208 182Q222 168 236 176Q232 160 248 158Q236 146 220 158Q170 178 120 158Z', '#4b3e8c', 4) +
          p('M170 172L182 188L170 206L158 188Z', '#ff4f70', 3.4) + p('M165 186L170 179', 'none', 2.4, 'stroke="#fff"') +
          p('M150 292L146 306M150 292L156 306M190 292L184 306M190 292L196 306', 'none', 5, 'stroke="#d8902a"'))}
        ${g('head', p('M112 102Q108 46 170 44Q232 46 228 102Q228 154 170 156Q112 154 112 102Z', feather, 4.4) +
          p('M112 92L84 82L108 76L88 58L118 62M228 92L256 82L232 76L252 58L222 62', feather, 4) +
          p('M126 62L118 22L142 42L152 10L170 38L188 10L198 42L222 22L214 62Q170 44 126 62Z', '#8d99c9', 4) + p('M132 54Q170 40 208 54', 'none', 3, 'stroke="#e6ecff"') + o(170, 36, 6, 7, '#ff4f70', 3) +
          pair(p('M128 86L160 98Q160 118 144 118Q128 114 128 86Z', calm ? '#fff6d8' : '#ffe24a', 3.4) + o(146, 104, 4, calm ? 6.5 : 7.5, calm ? '#2f2660' : '#c81f45') + (calm ? '' : p('M122 80L162 97', 'none', 6)), 340) +
          p('M150 114Q170 104 190 114Q186 146 170 156Q154 146 150 114Z', `url(#${id('k')})`, 4) + p(calm ? 'M156 130Q170 138 184 130' : 'M154 128Q170 122 186 128', 'none', 3) + p('M164 113Q169 110 175 112', 'none', 2.4, 'stroke="#fff6c8"'))}
        ${g('staff', p('M252 300L262 130', 'none', 11) + p('M252 300L262 130', 'none', 6, 'stroke="#7a62b8"') + p('M262 74A34 34 0 1 0 292 120A28 28 0 0 1 262 74Z', `url(#${id('m')})`, 4) + star(278, 90, 9, '#ff6f8d', 2.4) + p('M236 210Q248 200 262 206L260 226Q246 230 236 222Z', '#4b3e8c', 3.6))}`
    })

  const crow = () =>
    wrap('crow', '0 0 80 60', () => g('flap', p('M40 32Q24 6 2 12Q12 18 8 26Q18 24 20 34Q30 30 40 40ZM40 32Q56 6 78 12Q68 18 72 26Q62 24 60 34Q50 30 40 40Z', '#372c6e', 3)) + p('M28 36Q28 22 40 22Q52 22 52 36Q50 52 40 54Q30 52 28 36Z', '#241c48', 3) + pair(o(35, 33, 3, 3.6, '#ffe24a'), 80) + p('M36 39H44L40 47Z', '#f0a02e', 2))

  // 별빛 도토리. 열두 조각이 자리마다 채워진다. filled가 없으면 온전한 모습이다.
  const cuts = 12
  const slice = (i) => {
    const a = (k) => ((k / cuts) * 2 - 0.5) * Math.PI
    const at = (k) => `${(100 + Math.cos(a(k)) * 130).toFixed(1)} ${(112 + Math.sin(a(k)) * 130).toFixed(1)}`
    return `M100 112L${at(i)}L${at(i + 1)}Z`
  }
  const nut = 'M46 88Q42 152 100 190Q158 152 154 88Z'
  const cap = 'M36 90Q34 42 100 40Q166 42 164 90Q100 108 36 90Z'
  const acorn = (filled) =>
    wrap('star-acorn', '0 0 200 210', (id) => {
      const whole = filled == null
      const body = p(nut, `url(#${id('n')})`, 0) + p(cap, `url(#${id('c')})`, 0) + p('M60 100Q60 138 84 162', 'none', 7, 'stroke="#fffbe0" stroke-opacity=".85"') + p('M54 72Q70 54 98 52', 'none', 6, 'stroke="#fff" stroke-opacity=".55"') + star(108, 134, 22, '#fffbe0', 0)
      const line = p(nut, 'none', 5) + p(cap, 'none', 5) + p('M100 40Q98 22 114 14', 'none', 8) + p('M100 40Q98 22 114 14', 'none', 3, 'stroke="#ffd98c"')
      return `<defs>${grad(id('n'), '#fff6b0', '#ffcf3e', '#f08a2a')}${grad(id('c'), '#d9c2ff', '#8d6be0', '#4f34a6')}<clipPath id="${id('p')}">${whole ? '<path d="M0 0H200V210H0Z"/>' : filled.map((i) => `<path d="${slice(i)}"/>`).join('') || '<path d=""/>'}</clipPath><clipPath id="${id('o')}"><path d="${nut}"/><path d="${cap}"/></clipPath></defs>
        ${whole ? '' : p(nut, '#54466e', 0) + p(cap, '#3d3158', 0)}
        <g clip-path="url(#${id('p')})">${body}</g>
        ${whole ? '' : `<g clip-path="url(#${id('o')})" stroke="#2b1e44" stroke-opacity=".6">${Array.from({ length: cuts }, (_, i) => p(slice(i), 'none', 2)).join('')}</g>`}${line}`
    })
  const shard = (i = 0) =>
    wrap('shard', '0 0 60 60', (id) => {
      const shape = ['M30 4L48 22L40 52L18 56L10 28Z', 'M24 4L50 14L52 38L28 56L8 34Z', 'M32 4L54 30L36 56L12 46L14 18Z'][i % 3]
      return `<defs>${grad(id('s'), '#fffbd0', '#ffd24a', '#f08a2a')}</defs>${p(shape, `url(#${id('s')})`, 3.4)}${p('M22 18L30 12M20 28L22 24', 'none', 4, 'stroke="#fff"')}`
    })

  // 새장은 뒤와 앞을 나눠 그 사이에 공주를 넣는다.
  function cage(inside) {
    const box = document.createElement('span')
    box.className = 'st-art cage'
    const back = wrap('cage-back', '0 0 200 250', () => p('M22 214V104Q24 34 100 30Q176 34 178 104V214Z', '#2b235066', 4) + p('M22 214Q100 236 178 214V228Q100 250 22 228Z', '#8d99c9', 4))
    const front = wrap('cage-front', '0 0 200 250', () => [22, 61, 100, 139, 178].map((x) => p(`M${x} 218V104Q${x + (100 - x) * 0.4} 46 100 32`, 'none', 7) + p(`M${x} 218V104Q${x + (100 - x) * 0.4} 46 100 32`, 'none', 3, 'stroke="#c9d3f5"')).join('') + p('M22 128Q100 146 178 128', 'none', 7) + p('M22 128Q100 146 178 128', 'none', 3, 'stroke="#c9d3f5"') + `<circle cx="100" cy="18" r="12" fill="none" stroke-width="6"/>` + p('M22 214Q100 236 178 214V228Q100 250 22 228Z', '#8d99c9', 4) + p('M34 224Q100 240 166 224', 'none', 3, 'stroke="#eef2ff"'))
    box.append(back)
    if (inside) box.append(inside)
    box.append(front)
    return box
  }
  const crown = () => wrap('lost-crown', '0 0 100 64', (id) => `<defs>${grad(id('c'), '#fff6b8', '#ffd24a', '#d8902a')}</defs>${o(50, 58, 40, 5, '#1b12304d')}<g transform="rotate(-9 50 40)">${p('M16 54L10 18L32 34L50 8L68 34L90 18L84 54Q50 44 16 54Z', `url(#${id('c')})`, 3.6)}${star(50, 34, 9, '#fffbe0', 2.2)}</g>`)
  const lantern = (c = '#ff9a5a') => wrap('lantern', '0 0 50 70', () => p('M25 0V12', 'none', 3) + p('M15 12H35V18H15Z', '#7a4309', 3) + o(25, 36, 19, 19, c, 3) + p('M25 18V54M14 21Q8 36 14 51M36 21Q42 36 36 51', 'none', 1.8, 'stroke="#fff5c8" stroke-opacity=".8"') + p('M16 53H34V58H16ZM25 58V68', '#7a4309', 3))
  const bolt = () => wrap('bolt', '0 0 80 200', () => p('M46 0L14 92L38 88L20 200L68 70L42 76L62 0Z', '#fff7b8', 0))
  return { princess, villain, crow, acorn, shard, cage, crown, lantern, bolt }
})()
