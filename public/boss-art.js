// 원정과 토벌은 같은 초상화를 쓴다. 이미지 로딩 실패 시 기존 그림으로 복구한다.
window.BossArt = (() => {
  const ink = '#2f1a2e'
  const p = (d, fill = 'none', w = 5, extra = '') => `<path d="${d}" fill="${fill}" stroke-width="${w}" ${extra}/>`
  const o = (x, y, rx, ry, fill, w = 5, extra = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke-width="${w}" ${extra}/>`
  const light = (d, w = 5, op = 0.45) => `<path d="${d}" fill="none" stroke="#fff" stroke-opacity="${op}" stroke-width="${w}"/>`
  const glow = (d, c, w = 5) => `<path class="ember" d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`
  const part = (i, s) => `<g data-part="${i}">${s}</g>`
  const flip = (s, x = 400) => `<g transform="translate(${x} 0) scale(-1 1)">${s}</g>`
  const grad = (id, a, b, c, x2 = 0.35) => `<linearGradient id="${id}" x2="${x2}" y2="1"><stop stop-color="${a}"/><stop offset=".48" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`
  const eye = (x, y, c, s = 1, tilt = 0) => `<g class="eye" transform="translate(${x} ${y}) rotate(${tilt}) scale(${s})">${p('M-17 -3Q0 -15 17 3Q2 14 -17 -3Z', '#fff7d6', 3.4)}${o(2, 0, 6.4, 7.4, c, 0)}${o(2, 0, 2.6, 5.4, '#1f0f1d', 0)}${o(-0.5, -3, 1.8, 2, '#fff', 0)}</g>`

  // 돌 손: 손등, 손가락 넷, 붉게 갈라진 틈
  const hand = (fill, crack) =>
    p('M-34 -14Q-40 -40 -26 -44Q-14 -46 -12 -24Q-14 -58 2 -58Q16 -56 14 -26Q18 -54 32 -48Q44 -42 38 -14Q46 -30 56 -22Q62 -12 48 8Q44 34 14 40Q-28 42 -38 14Q-60 12 -56 -4Q-50 -14 -34 -14Z', fill) +
    p('M-12 -24V-6M14 -26V-8M38 -14L34 2', 'none', 3.4) + glow('M-22 12L-6 6L4 20L22 12', crack, 5) + light('M-29 -28Q-26 -38 -21 -36M-3 -46Q0 -52 6 -48', 4)
  const arm = (d, fill) => `<path d="${d}" fill="none" stroke="${ink}" stroke-width="45"/><path d="${d}" fill="none" stroke="${fill}" stroke-width="35"/><path d="${d}" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="9" transform="translate(-5 -7)"/>`
  const totem = () => {
    const stone = '#8b7180'
    return `<defs>${grad('tS', '#b79aa2', '#806879', '#4d3b52')}${grad('tF', '#fff2a0', '#ff9a2e', '#d8322c', 0)}${grad('tR', '#ffb16a', '#c8573f', '#6e2a3d')}</defs>
      ${part(0, arm('M142 150Q86 128 62 88', '#a8543f') + `<g transform="translate(56 66) rotate(-24)">${hand('url(#tR)', '#ffe27a')}</g>`)}
      ${part(1, flip(arm('M142 150Q86 128 62 88', stone) + `<g transform="translate(56 66) rotate(-24)">${hand('url(#tS)', '#ff9a3c')}</g>`))}
      ${part(2, arm('M138 226Q88 232 60 262', stone) + `<g transform="translate(50 268) rotate(-64) scale(.94)">${hand('url(#tS)', '#ff9a3c')}</g>`)}
      ${part(3, flip(arm('M138 226Q88 232 60 262', '#a8543f') + `<g transform="translate(50 268) rotate(-64) scale(.94)">${hand('url(#tR)', '#ffe27a')}</g>`))}
      ${part(4, `<g class="flame">${p('M130 88Q112 48 136 18Q142 40 154 46Q150 14 178 -6Q176 24 194 32Q198 4 222 -8Q218 22 238 34Q250 26 252 8Q284 40 268 88Z', 'url(#tF)')}${p('M158 84Q148 60 164 44Q172 60 182 62Q184 40 202 28Q206 52 222 60Q234 54 236 44Q250 64 240 84Z', '#fff0a0', 0)}</g>
        ${p('M118 96L142 74H258L282 96L292 190L274 294L236 322H164L126 294L108 190Z', 'url(#tS)')}
        ${p('M118 96L142 74H258L282 96L262 116H138Z', '#c0a3a8')}
        ${p('M108 190L132 176L138 116M292 190L268 176L262 116M126 294L150 280H250L274 294', 'none', 4)}
        ${p('M136 128L190 144L184 164L134 156ZM264 128L210 144L216 164L266 156Z', '#3b2338')}
        <g class="eye">${o(164, 148, 12, 8, '#ffd23f', 0)}${o(236, 148, 12, 8, '#ffd23f', 0)}${o(166, 148, 4, 7, '#b3242d', 0)}${o(234, 148, 4, 7, '#b3242d', 0)}</g>
        ${p('M188 162H212L222 194Q200 206 178 194Z', '#9d818c', 4)}
        ${p('M140 212Q200 196 260 212L254 262Q200 282 146 262Z', '#4a1c2c')}
        ${p('M152 211L160 232L172 207ZM182 205L190 228L202 204ZM214 205L222 230L232 208ZM240 209L246 228L252 211ZM158 265L166 244L176 269ZM190 272L200 250L210 272ZM224 269L234 246L244 264Z', '#fff2cf', 3.4)}
        ${glow('M126 206L142 222L134 246M276 204L262 226L270 250M172 88L184 104L176 114M226 90L216 104', '#ff8a32')}
        ${light('M128 108L124 176M146 84H190')}
        ${p('M188 96L200 82L212 96L200 112Z', '#ff5a3a', 4)}${light('M196 96L201 89', 3, 0.9)}`)}`
  }

  const jaw = (id, c, up = true) =>
    p('M-46 -26Q-40 -54 -6 -54Q34 -54 62 -30Q78 -22 76 -8Q70 2 46 2L8 6Q-8 22 -34 14Q-54 0 -46 -26Z', `url(#${id})`) +
    p('M8 6Q36 20 62 10Q58 28 30 32Q0 34 -18 14', '#7c2f49', 4) +
    p('M22 4L27 16L34 4M42 3L47 13L53 2M60 1L63 9L68 -1', '#fff7dc', 2.6) +
    p('M-34 -44Q-58 -62 -54 -84Q-36 -76 -20 -54M-10 -54Q-18 -76 -6 -92Q8 -78 10 -53', c, 4) +
    p('M-44 -14L-66 -12L-50 0L-60 14L-36 12', c, 4) +
    o(62, -20, 3, 4, ink, 0) + eye(16, -28, '#d8283c', 0.95, 14) + p('M-2 -44L30 -34', 'none', 5) + light('M-30 -36Q-20 -46 0 -46')
  const neck = (d, a, w = 50) => `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${w}"/><path d="${d}" fill="none" stroke="${a}" stroke-width="${w - 10}"/><path d="${d}" fill="none" stroke="#d9fff0" stroke-width="${w * 0.34}" stroke-dasharray="7 6" transform="translate(5 3)"/>`
  const hydra = () => `<defs>${grad('hA', '#7ff0e4', '#259fc4', '#1d4f94')}${grad('hB', '#b8f7ff', '#4a7fe0', '#392f8f')}${grad('hC', '#fff3b0', '#e7b13f', '#8a5a2b')}</defs>
    ${part(0, neck('M282 292Q372 306 370 232Q366 184 330 190', '#2d8fb8', 40) + p('M334 206L300 188L318 158L338 172L352 144L364 182Z', '#ff9d73') + p('M352 250L380 246L368 264M340 286L364 296L340 304', '#ff9d73', 4))}
    <g class="torso">${p('M96 306Q76 222 142 196Q200 176 258 196Q324 222 304 306Q286 332 200 332Q114 332 96 306Z', 'url(#hA)')}
      ${p('M150 214Q200 196 250 214Q272 268 246 326Q200 336 154 326Q128 268 150 214Z', '#d9fff0', 4)}${p('M146 238Q200 254 254 238M141 264Q200 282 259 264M145 292Q200 310 255 292', 'none', 4)}
      ${p('M104 236L78 214L98 210L88 186L116 200M296 236L322 214L302 210L312 186L284 200', '#ff9d73', 4)}</g>
    ${part(1, [0, 1].map((k) => (k ? flip : (s) => s)(p('M112 266Q78 272 74 304Q60 318 74 328L88 316L94 332L108 318L120 330Q138 322 138 296Z', 'url(#hA)') + p('M74 328L66 338M94 332L92 342M120 330L124 341', 'none', 6, 'stroke="#fff3c4"'))).join(''))}
    ${part(2, neck('M142 226Q94 190 96 132', '#2c93bd') + `<g transform="translate(92 96) scale(-.94 .94) rotate(6)">${jaw('hB', '#8fd9ff')}</g>`)}
    ${part(3, neck('M258 226Q306 190 304 132', '#d9a13a') + `<g transform="translate(308 96) scale(.94) rotate(6)">${jaw('hC', '#fff0a6')}</g>`)}
    ${part(4, neck('M200 236Q186 170 200 100', '#2196b8', 60) + `<g transform="translate(200 62)">${p('M-46 -30L-70 -72L-34 -52L-30 -92L-6 -56L0 -98L6 -56L30 -92L34 -52L70 -72L46 -30Z', '#ff9d73')}${p('M-50 -20Q-48 -54 0 -56Q48 -54 50 -20Q56 8 36 26Q30 52 0 54Q-30 52 -36 26Q-56 8 -50 -20Z', 'url(#hA)')}${p('M-28 18Q0 6 28 18Q32 44 0 46Q-32 44 -28 18Z', '#7c2f49', 4)}${p('M-22 17L-16 30L-9 14ZM9 14L16 30L22 17Z', '#fff7dc', 2.8)}${eye(-22, -14, '#d8283c', 1, 16)}<g transform="scale(-1 1)">${eye(-22, -14, '#d8283c', 1, 16)}</g>${p('M-40 -32L-10 -20M40 -32L10 -20', 'none', 6)}${o(-8, 4, 2.6, 3.4, ink, 0)}${o(8, 4, 2.6, 3.4, ink, 0)}${light('M-38 -20Q-34 -42 -10 -46')}${p('M-9 -46L0 -62L9 -46L0 -32Z', '#fff0a6', 3.4)}</g>`)}`

  const bat = (id) =>
    p('M-14 -2Q-40 -40 -86 -34Q-76 -20 -82 -4Q-64 -10 -56 6Q-42 -4 -34 12Q-24 2 -14 14ZM14 -2Q40 -40 86 -34Q76 -20 82 -4Q64 -10 56 6Q42 -4 34 12Q24 2 14 14Z', `url(#${id})`, 4.4) +
    p('M-20 -8L-60 -24M20 -8L60 -24', 'none', 3) + p('M-22 -18L-20 -42L-6 -27H6L20 -42L22 -18Q30 24 0 28Q-30 24 -22 -18Z', '#5a3660', 4.4) + o(-9, -6, 6, 7, '#ff4a5e', 0) + o(9, -6, 6, 7, '#ff4a5e', 0) + o(-8, -8, 2, 2, '#fff', 0) + o(10, -8, 2, 2, '#fff', 0) + p('M-9 9H9M-6 9L-3 17L0 9M0 9L3 17L6 9', '#fff', 2.4)
  const witch = () => `<defs>${grad('wA', '#a15bb5', '#5d3178', '#29163f')}${grad('wB', '#ff8296', '#d1304f', '#711c42')}${grad('wH', '#f7f0ff', '#c9b2e6', '#7d62ad')}</defs>
    <g class="moon">${o(200, 128, 120, 120, '#ef4a5a', 0, 'fill-opacity=".85"')}${o(170, 96, 22, 18, '#d43a52', 0)}${o(246, 168, 28, 22, '#d43a52', 0)}${o(258, 92, 12, 10, '#d43a52', 0)}</g>
    ${part(2, `${p('M200 128Q92 140 62 300Q88 290 104 316Q126 298 148 322Q172 304 200 326Q228 304 252 322Q274 298 296 316Q312 290 338 300Q308 140 200 128Z', 'url(#wA)')}
      ${p('M200 150Q160 190 152 318Q172 304 200 326Q228 304 248 318Q240 190 200 150Z', 'url(#wB)')}${p('M176 230L224 254M224 230L176 254M172 270L228 294M228 270L172 294', 'none', 3.4, 'stroke="#ffd9e0"')}
      ${p('M150 72Q122 118 134 190Q156 178 160 140M250 72Q278 118 266 190Q244 178 240 140', 'url(#wH)')}
      ${p('M152 88Q150 142 200 146Q250 142 248 88Q240 48 200 48Q160 48 152 88Z', '#ffe9e2')}
      ${p('M146 100Q142 42 200 42Q258 42 254 100Q232 90 222 70Q200 96 146 100Z', 'url(#wH)')}
      ${p('M130 60Q168 38 200 40Q232 38 270 60Q238 74 200 72Q162 74 130 60Z', '#3a1e52')}${p('M154 56Q162 6 214 -26Q210 -6 226 4Q216 10 246 56Q200 70 154 56Z', '#4c2768')}${p('M155 48Q200 64 243 48L246 57Q200 71 154 57Z', '#e23b5a', 4)}${p('M190 50L200 42L210 50L200 62Z', '#ffd24a', 3)}
      ${eye(177, 106, '#d1304f', 0.86, 10)}<g transform="translate(400 0) scale(-1 1)">${eye(177, 106, '#d1304f', 0.86, 10)}</g>
      ${p('M162 92L188 98M238 92L212 98', 'none', 4)}${p('M184 126Q200 138 216 126', '#7c1f3f', 3.4)}${p('M188 128L191 135L195 130M205 130L209 135L212 128', '#fff', 2)}${o(164, 122, 7, 4, '#ff9fae', 0)}${o(236, 122, 7, 4, '#ff9fae', 0)}
      ${p('M150 152L118 122L124 172L160 178L200 160L240 178L276 172L282 122L250 152Q200 170 150 152Z', '#3a1e52')}${o(200, 168, 11, 12, '#ff4a5e')}${light('M196 166Q196 160 202 160', 3, 0.9)}
      ${p('M104 214Q84 196 66 210Q58 190 72 184Q92 178 116 196ZM296 214Q316 196 334 210Q342 190 328 184Q308 178 284 196Z', '#ffe9e2', 4)}
      <g class="orb">${o(66, 180, 24, 24, '#ff5068', 4, 'fill-opacity=".92"')}${light('M52 176Q54 164 66 162', 4, 0.9)}</g>${light('M116 210Q124 176 142 164')}`)}
    ${part(0, `<g class="flap" transform="translate(86 60) scale(.9)">${bat('wA')}</g>`)}${part(1, `<g class="flap late" transform="translate(318 78) scale(.9)">${bat('wA')}</g>`)}`

  const rose = (x, y, r, a = '#ff6f9c', b = '#d32f6a') => o(x, y, r, r, b) + [0, 72, 144, 216, 288].map((t) => `<g transform="rotate(${t} ${x} ${y})">${p(`M${x} ${y}Q${x - r * 0.9} ${y - r * 0.7} ${x} ${y - r}Q${x + r * 0.9} ${y - r * 0.7} ${x} ${y}Z`, a, 3)}</g>`).join('') + o(x, y, r * 0.36, r * 0.36, '#ffc2d4', 3)
  const vine = (c, dark) => {
    const d = 'M120 300Q20 296 34 208Q48 146 92 158Q120 172 100 194Q82 202 78 186'
    return `<path d="${d}" fill="none" stroke="${ink}" stroke-width="35"/><path d="${d}" fill="none" stroke="${c}" stroke-width="25"/>` + `<path d="${d}" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="6" transform="translate(-4 -5)"/>` + p('M34 252L10 246L30 234ZM40 200L16 184L44 184ZM66 160L56 134L80 154ZM66 292L52 316L82 304ZM108 172L130 158L112 190Z', dark, 4) + rose(52, 228, 17) + rose(98, 292, 14)
  }
  const queen = () => `<defs>${grad('qA', '#d9f57a', '#5fae48', '#22664c')}${grad('qB', '#ffb3cb', '#e4407f', '#7d1f56')}</defs>
    ${part(0, vine('#69b84e', '#e7f2a4'))}${part(1, flip(vine('#a07a4a', '#ffe0a0')))}
    ${part(2, `${p('M200 176Q136 186 108 262Q92 312 118 320Q140 306 152 326Q176 308 200 328Q224 308 248 326Q260 306 282 320Q308 312 292 262Q264 186 200 176Z', 'url(#qB)')}
      ${p('M200 186Q172 230 176 320M200 186Q228 230 224 320M158 206Q132 250 136 312M242 206Q268 250 264 312', 'none', 3.4)}
      ${p('M152 196Q176 166 200 166Q224 166 248 196L262 224L228 214L200 238L172 214L138 224Z', 'url(#qA)')}
      ${p('M136 92Q96 128 108 206Q138 196 150 150M264 92Q304 128 292 206Q262 196 250 150', 'url(#qA)')}
      ${p('M150 110Q146 172 200 178Q254 172 250 110Q242 66 200 66Q158 66 150 110Z', '#fff0d9')}
      ${p('M144 126Q136 60 200 60Q264 60 256 126Q236 118 226 92Q208 118 172 100Q164 118 144 126Z', 'url(#qA)')}
      ${p('M138 74L118 26L150 50L160 4L182 44L200 -12L218 44L240 4L250 50L282 26L262 74Q200 90 138 74Z', '#ffd45a')}${p('M140 66Q200 82 260 66L262 76Q200 92 138 76Z', '#e79a35', 4)}${rose(200, 60, 17)}${rose(158, 66, 10)}${rose(242, 66, 10)}
      ${eye(176, 134, '#5b9a2e', 0.9, 10)}<g transform="translate(400 0) scale(-1 1)">${eye(176, 134, '#5b9a2e', 0.9, 10)}</g>${p('M160 118L188 124M240 118L212 124', 'none', 4)}${p('M187 158Q200 150 213 158Q200 166 187 158Z', '#c92b5f', 3)}${o(162, 150, 7, 4, '#ff9fae', 0)}${o(238, 150, 7, 4, '#ff9fae', 0)}
      ${p('M146 214Q110 222 104 254M254 214Q290 222 296 254', 'none', 24)}${p('M146 214Q110 222 104 254M254 214Q290 222 296 254', 'none', 14, 'stroke="#fff0d9"')}
      ${p('M296 262L292 142', 'none', 13)}${p('M296 262L292 142', 'none', 6, 'stroke="#8fc458"')}${rose(292, 132, 19)}${light('M124 260Q132 224 152 210')}`)}`

  const fist = (id, c) => p('M-46 -20Q-50 -48 -26 -50L30 -50Q50 -46 50 -22L46 26Q36 46 0 46Q-38 46 -46 22Z', `url(#${id})`) + p('M-22 -50V-22M2 -50V-20M26 -50V-22M-46 -20Q0 -8 50 -22', 'none', 4) + glow('M-30 8L-8 2L4 20L26 10L36 20', c) + light('M-36 -34Q-34 -42 -28 -42', 4)
  const tyrant = () => `<defs>${grad('mA', '#8f86b8', '#4c4674', '#211c3e')}${grad('mB', '#ffd67a', '#ff7a33', '#9c2438')}${grad('mC', '#6f6590', '#3b3558', '#1b1730')}</defs>
    <g class="flame">${p('M88 200Q50 120 104 60Q104 96 124 106Q126 50 166 22Q160 62 184 72Q196 30 236 14Q226 58 254 76Q276 60 280 34Q344 100 314 200Z', 'url(#mB)', 4, 'fill-opacity=".9"')}</g>
    ${part(2, `${p('M200 118L294 146L314 226L272 306L238 326H162L128 306L86 226L106 146Z', 'url(#mA)')}${p('M200 150L252 176L244 254L200 288L156 254L148 176Z', 'url(#mC)')}
      ${p('M200 170L228 196L220 238L200 256L180 238L172 196Z', '#ff8a3a')}<g class="ember">${p('M200 186L214 204L200 238L186 204Z', '#fff2b0', 0)}</g>
      ${p('M106 146L62 130L46 176L92 206L126 178ZM294 146L338 130L354 176L308 206L274 178Z', 'url(#mA)')}${p('M62 130L52 96L82 134M338 130L348 96L318 134M46 176L22 164L46 152M354 176L378 164L354 152', '#ffd67a', 4)}
      ${p('M148 92Q146 142 200 150Q254 142 252 92L240 50H160Z', '#362f52')}${p('M150 56L118 10Q150 14 172 40L200 18L228 40Q250 14 282 10L250 56L240 74H160Z', '#ffc14d')}${p('M156 68L200 82L244 68L240 98L200 108L160 98Z', '#1c1630', 4)}
      <g class="eye">${p('M164 82L190 90L186 98L166 92ZM236 82L210 90L214 98L234 92Z', '#ffe27a', 0)}</g>${p('M172 116H228L222 138Q200 146 178 138ZM186 117V142M200 117V145M214 117V142', '#5d5480', 3.4)}
      ${glow('M112 224L132 236L126 262M288 224L268 236L274 262M170 300L200 292L230 300', '#ff8a3a')}${light('M112 158L98 214M162 58L190 40')}
      ${p('M150 306L142 334H186L192 318M250 306L258 334H214L208 318', '#2b2446')}`)}
    ${part(0, `<g transform="translate(60 262)">${fist('mC', '#b9a6ff')}</g>`)}${part(1, `<g transform="translate(340 262) scale(-1 1)">${fist('mB', '#fff2b0')}</g>`)}`

  const wing = (id, c, dots) => p('M184 178Q130 40 56 30Q14 34 24 92Q34 150 130 172Q58 178 58 232Q64 292 120 282Q172 262 190 200Z', `url(#${id})`) + p('M180 176Q124 92 58 62M172 180Q112 140 46 112M180 196Q124 210 88 256M186 200Q148 240 128 276', 'none', 3.4, `stroke="${c}"`) + dots.map(([x, y, r, k]) => o(x, y, r, r, k, 3.4) + o(x - r * 0.3, y - r * 0.3, r * 0.3, r * 0.3, '#fff', 0)).join('') + light('M40 82Q34 52 58 44')
  const dream = () => `<defs>${grad('dA', '#fff8cf', '#ffc6ec', '#a57bff')}${grad('dB', '#a98bff', '#5b45b5', '#241a55')}${grad('dC', '#ffffff', '#e2d2ff', '#9b84dc')}</defs>
    ${part(0, `<g class="flap">${wing('dA', '#fff', [[70, 74, 15, '#ffe27a'], [104, 116, 9, '#8be4ff'], [92, 236, 13, '#ff9fcf']])}</g>`)}
    ${part(1, `<g class="flap">${flip(wing('dB', '#d9ccff', [[70, 74, 15, '#ff7fc0'], [104, 116, 9, '#ffe27a'], [92, 236, 13, '#7fe0d8']]))}</g>`)}
    ${part(2, `${p('M200 178Q160 192 146 256Q138 300 160 318Q180 306 200 330Q220 306 240 318Q262 300 254 256Q240 192 200 178Z', 'url(#dC)')}${p('M200 190Q184 240 186 312M200 190Q216 240 214 312', 'none', 3.4)}${p('M160 262Q200 284 240 262M154 286Q200 306 246 286', 'none', 3, 'stroke="#b79cf0"')}
      ${p('M150 98Q120 150 138 226Q160 214 162 160M250 98Q280 150 262 226Q240 214 238 160', '#8b6be0')}
      ${p('M152 114Q150 172 200 178Q250 172 248 114Q240 72 200 72Q160 72 152 114Z', '#fff3ea')}${p('M146 128Q138 64 200 64Q262 64 254 128Q240 116 232 94Q200 118 168 94Q160 116 146 128Z', '#8b6be0')}
      ${p('M184 66Q170 28 142 24M216 66Q230 28 258 24', 'none', 5)}${o(140, 23, 9, 9, '#ffe27a', 4)}${o(260, 23, 9, 9, '#ffe27a', 4)}${p('M164 70L176 44L188 64L200 34L212 64L224 44L236 70Q200 84 164 70Z', '#ffd45a')}${o(200, 60, 6, 7, '#8be4ff', 3)}
      <g class="eye">${o(178, 136, 11, 14, '#5b3fb0', 3.4)}${o(222, 136, 11, 14, '#5b3fb0', 3.4)}${o(181, 131, 4, 5, '#fff', 0)}${o(225, 131, 4, 5, '#fff', 0)}${o(175, 142, 2.4, 2.8, '#ffc6ec', 0)}${o(219, 142, 2.4, 2.8, '#ffc6ec', 0)}</g>
      ${p('M164 120L178 116M236 120L222 116', 'none', 3.4)}${p('M192 160Q200 167 208 160', 'none', 3.4)}${o(160, 154, 8, 5, '#ffb0c4', 0)}${o(240, 154, 8, 5, '#ffb0c4', 0)}
      ${p('M162 214Q122 222 118 190M238 214Q278 222 282 190', 'none', 20)}${p('M162 214Q122 222 118 190M238 214Q278 222 282 190', 'none', 11, 'stroke="#fff3ea"')}<g class="orb">${o(200, 226, 25, 25, '#cdb8ff', 4, 'fill-opacity=".85"')}${p('M200 208L206 220L219 222L209 231L212 244L200 237L188 244L191 231L181 222L194 220Z', '#ffe27a', 2.6)}</g>`)}`
  const draws = [totem, hydra, witch, queen, tyrant, dream]
  const aura = ['#ff7a3d', '#39c6dc', '#e23b5a', '#f06fa0', '#ff9a3c', '#c59bff']
  // 팔다리와 몸(마지막)의 자리(%). 공격이 시작되고 피해 숫자가 뜨는 곳이다.
  const spots = [
    [[18, 25], [82, 25], [17, 66], [83, 66], [50, 58]],
    [[90, 62], [25, 90], [21, 34], [79, 34], [50, 24]],
    [[31, 32], [80, 22], [50, 56]],
    [[17, 66], [83, 66], [50, 56]],
    [[16, 54], [84, 54], [50, 50]],
    [[17, 44], [83, 44], [50, 58]],
  ]
  // 토벌의 수호자는 도트 그림을 쓴다.
  const guardian = draws.length
  aura.push('#9ee05a', '#7fd8ff', '#ffcf4a', '#c06bff', '#ff7434')
  for (let i = 0; i < 5; i++) spots.push([[52, 46]])
  aura.push('#8fea96','#ff7946','#6bdcff','#f1aa61','#ffe99b','#bd78ff')
  for (let i = 0; i < 6; i++) spots.push([[48,45]])
  function beast(i) {
    const e = document.createElement('span')
    e.className = 'la-beast guardian beast-' + (guardian + i)
    e.ariaHidden = 'true'
    e.style.setProperty('--aura', aura[guardian + i])
    e.append(Raid.art(i, true))
    return e
  }
  const cache = []
  // 같은 이름의 색 정의가 겹치지 않게 그릴 때마다 번호를 붙인다.
  let count = 0
  function fallback(i) {
    if (i >= guardian) return beast(i - guardian)
    const n = ++count
    const e = document.createElement('span')
    e.className = 'la-beast beast-' + i
    e.ariaHidden = 'true'
    cache[i] ??= draws[i]()
    e.innerHTML = `<svg viewBox="-8 -30 416 378" stroke="${ink}" stroke-linejoin="round" stroke-linecap="round" fill="none">${cache[i].replace(/id="(\w+)"/g, `id="$1-${n}"`).replace(/url\(#(\w+)\)/g, `url(#$1-${n})`)}</svg>`
    // 움직이는 조각은 자리를 정하는 바깥 묶음과 나눠야 제자리에서 움직인다.
    for (const g of e.querySelectorAll('g[class][transform]')) {
      const outer = document.createElementNS('http://www.w3.org/2000/svg', 'g')
      outer.setAttribute('transform', g.getAttribute('transform'))
      g.removeAttribute('transform')
      g.replaceWith(outer)
      outer.append(g)
    }
    return e
  }
  function sprite(i) {
    const e = document.createElement('span')
    e.className = 'la-beast beast-' + i
    e.ariaHidden = 'true'
    e.style.setProperty('--aura', aura[i])
    const portrait = new Image()
    portrait.alt = ''
    portrait.className = 'la-portrait'
    portrait.onerror = () => {
      const old = fallback(i >= 11 ? 5 : i)
      if (i >= guardian) e.classList.add('guardian')
      e.replaceChildren(...old.childNodes)
    }
    portrait.src = 'art/expedition/boss-' + i + '.webp'
    e.append(portrait)
    return e
  }
  return { sprite, spots, aura }
})()
