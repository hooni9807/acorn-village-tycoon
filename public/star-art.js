// 동일한 성급 장식을 장비 아이콘, 마을 SVG와 전투 캐릭터에 사용한다.
window.StarArt = (() => {
  // 이름, 외곽 금속, 보석, 반사광, 좌우 장식의 한쪽 윤곽
  const levels = [null,
    ['새싹','짙은 숲','#43713b','#98e549','#f6ffbf','M0 2Q-15 3-20-13Q-5-14 0 2Z'],
    ['물결','물방울','#116574','#22e3c7','#cafffa','M0 4Q-18 11-23-8Q-13-1-10-12Q-3-10 0 4Z'],
    ['달빛','초승달','#314699','#60aaff','#effaff','M0 6Q-29 6-22-19Q-17-3 0-3L-8 1Z'],
    ['나침반','수정창','#552690','#bf79ff','#fff2ff','M0 0L-9-8L-27 0L-10 6Z M-6-5L-15-16L-14-4Z'],
    ['개화','꽃잎','#9c2757','#ff6caf','#fff1bf','M0 2Q-26 1-19-15Q-6-16 0 2M-4 4Q-26 15-25-3Q-13-8-4 4'],
    ['불사조','불꽃','#a73a12','#ff8227','#fff7a0','M0 5Q-21 11-27-16L-15-9L-19-24Q-8-19-5-5L-1-11Z'],
    ['빙정','눈꽃','#2069a4','#6ce6ff','#ffffff','M0 2L-13 1L-21 9L-19 1L-30-2L-19-5L-23-14L-13-5L-16-18L-6-9Z'],
    ['적룡','용뿔','#811939','#ff3659','#ffea96','M0 8L-16 5L-9 2Q-29-5-28-25Q-19-13-11-14L-14-21L-3-9Z'],
    ['일식','별의 궤도','#391b71','#a564ff','#fbd6ff','M0 0L-10-7L-33-1L-16 1L-26 9L-8 5Z M-8-8L-18-24L-16-6Z'],
    ['천상의 왕관','황금 날개','#9c5915','#ffd042','#fffef1','M0 5L-14 8L-24 4L-15 1Q-30 2-33-10L-19-7Q-33-14-34-24Q-21-16-12-16L-6-9L-10-24L-1-15Z'],
  ]
  const valid = n => Number.isInteger(n) && n>=1 && n<=10
  const label = n => valid(n) ? levels[n][0] : ''
  const src = n => 'art/expedition/crest-'+n+'.webp'
  const cache = new Map()
  function mark(n,x,y,scale,turn=0) {
    if(!valid(n))return ''
    if(!cache.has(n)){
      const [, ,rim,gem,hot,shape] = levels[n]
      const wing = '<path d="'+shape+'" fill="'+gem+'" stroke="'+rim+'" stroke-width="2"/><path d="M-3 1L-17-5L-9 1Z" fill="'+hot+'"/>'
      const size=22+n*.95
      const orbit = n===9?'<ellipse rx="29" ry="10" transform="rotate(-25)" stroke="'+hot+'" stroke-width="2" fill="none"/>':''
      const rays = [
        '', 'M-4-4Q-2-14 0-21Q7-10-4-4',
        'M-25 2Q-8-12 0 0T25-3Q5 11 0 4T-25 2',
        'M-17 6Q-31-21-2-27Q-22-16-17 6',
        'M0-29L4-5L0 21L-4-5Z M-24 0L0-3L24 0L0 3Z',
        'M0-26Q12-13 0-7Q-12-13 0-26M-19-19Q-5-19-8-7Q-20-6-19-19M19-19Q5-19 8-7Q20-6 19-19',
        'M-12 1Q-17-11-6-26L-5-14L5-33L13-11L5-14L0 2Z',
        'M0-30L4-11L18-22L8-4L29 0L8 4L17 19L3 9L0 25L-3 9L-17 19L-8 4L-29 0L-8-4L-18-22L-4-11Z',
        'M-30 7L-21-7L-4-15L-15-4L-8-5ZM30 7L21-7L4-15L15-4L8-5Z',
        'M-33 0Q0-15 33 0Q0-7-33 0M0-31L4-12L0-2L-4-12Z',
        'M0-35L5-12L30-8L6-3L0 26L-6-3L-30-8L-5-12Z',
      ][n]
      cache.set(n,'<g class="stella stella-'+n+'" stroke="none" stroke-linejoin="round" style="--spark:'+gem+';--shine-core:'+hot+'">'+
        '<g class="stella-wings">'+wing+'<g transform="scale(-1 1)">'+wing+'</g></g>'+orbit+
        '<image href="'+src(n)+'" x="'+(-size/2)+'" y="'+(-size/2-4)+'" width="'+size+'" height="'+size+'"/>'+
        '<path class="stella-rays" d="'+rays+'" fill="'+hot+'" opacity=".68"/></g>')
    }
    return '<g transform="translate('+x+' '+y+') rotate('+turn+') scale('+scale+')">'+cache.get(n)+'</g>'
  }
  // 100×100 도안 좌표. 손잡이와 무기마다 다른 날의 방향을 따른다.
  function ornament(id,n) {
    const g=Raid.gear[id]
    if(!valid(n)||!g?.ascArt)return ''
    if(g.slot==='weapon') {
      const anchors={
        staff:[53,41,44],spear:[61,38,45],bow:[38,43,44],hammer:[56,39,45],
        scythe:[37,36,34],pan:[39,63,45],blade:[28,70,40],cannon:[37,61,51],
        great:[34,63,43],orb:[50,76,0],fan:[47,72,0]
      }
      const [x,y,a]=anchors[g.kind]||[45,55,45]
      return mark(n,x,y,.84,a)
    }
    if(g.slot==='armor')return mark(n,50,34,.82)
    if(g.slot==='helm')return mark(n,50,23,.9)
    if(g.slot==='belt')return mark(n,50,53,.8)
    return mark(n,50,g.slot==='neck'?68:75,.79)
  }
  function icon(node,id,n) {
    const deco=ornament(id,n)
    if(!deco)return node
    node.classList.add('star-relic')
    node.dataset.stars=n
    node.style.setProperty('--star-tint',levels[n][3])
    node.insertAdjacentHTML('beforeend','<svg class="star-ornament" viewBox="0 0 100 100" aria-hidden="true">'+deco+'</svg>')
    return node
  }
  function worn(art,n,id,slot,x,y) {
    if(!art || !valid(n) || !Raid.gear[id]?.ascArt)return art
    const trim=slot==='helm'?mark(n,50,20,.83)
      :slot==='armor'?mark(n,31,63,.39,-18)+mark(n,69,63,.39,18)
      :mark(n,x,y,slot==='ring'?.32:.38)
    return '<g class="star-worn" style="--star-tint:'+levels[n][3]+'">'+art+trim+'</g>'
  }
  const palette = n => levels[n].slice(3,5)
  return {mark,ornament,icon,worn,label,src,palette}
})()
