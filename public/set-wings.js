// 방어구와 무기의 입장 당시 외형을 조합한다. 저장 상태나 전투 능력치는 바꾸지 않는다.
window.SetWings = (() => {
  function active(outfit,stars,weapon,grade) {
    if(!/^\d{14}$/.test(outfit || '')) return null
    const parts=Outfit.equipment('00'+outfit)
    parts[0]={id:weapon,slot:'weapon',grade}
    const sets=new Map()
    for(const {id,slot,grade} of parts){
      const g=Raid.gear[id]
      if(grade!==3 || !g?.ascArt || g.slot!==slot) continue
      const s=sets.get(g.group) || {group:g.group,count:0,n:10}
      s.count++
      s.n=Math.min(s.n,stars[slot]||1)
      sets.set(g.group,s)
    }
    return [...sets.values()].filter(s=>s.count>=2)
      .sort((a,b)=>b.count-a.count || b.n-a.n || a.group-b.group)[0] || null
  }

  // 우측 날개의 외곽, 속날개, 결을 따르는 빛의 선, 보석 위치, 날갯짓 주기
  const wings=[null,
    ['M0 0Q9-28 43-31Q45-10 28-6Q39-8 42-2Q29 12 0 0Z',
     'M4-2Q23-27 39-27Q32-11 4-2',
     'M1 1Q21-12 37-24M17-9L20-20M12-4Q26-1 34-3',24,-13,3.5],
    ['M0 3Q9-25 31-27Q45-29 46-43Q60-22 35-13Q44-13 49-18Q48 1 27 2Q35 5 41 3Q28 17 0 3Z',
     'M3 1C21-26 41-13 47-34Q47-12 23-9Q35-9 41-11Q38 1 3 1',
     'M7 0Q15-11 32-14M17 3Q25 8 33 6M30-24Q42-23 46-31',33,-17,2.85],
    ['M0 3Q19-2 23-29L20-43Q34-29 32-19Q45-25 54-49Q60-17 36-5Q44-1 51-4Q41 8 25 6L30 15Z',
     'M12 0Q40-7 51-36Q47-1 12 0M23-3Q37 5 44 1Q35 7 23-3',
     'M8 1Q28-11 25-29M24-2Q46-10 51-28',36,-11,3.25],
    ['M0 3L18-37 24-21 56-53 43-19 62-24 39-3 52 3 26 8 22 19Z',
     'M7 0L50-44 29-7ZM28 1L53-20 36-2 44 3 22 6Z',
     'M3 2L22-17 18-30M26-5L44-30M13 3L31 2 49-15',30,-10,2.6],
    ['M0 1C5-48 35-63 40-43C59-56 74-27 44-13C68-6 51 15 32 8C30 28 9 20 0 1Z',
     'M5 2Q16-41 34-45Q39-31 29-22Q47-44 56-35Q57-15 5 2M15 3Q43-17 50-4Q47 8 15 3',
     'M8 1Q24-18 29-38M15-3Q39-16 51-31M7 3Q22 15 28 6',32,-14,2.35],
    ['M0 3Q18-19 14-45L27-32Q40-42 39-61L48-42Q60-45 68-61Q69-37 50-24L64-29Q60-10 38-6L54-6Q42 8 24 6L35 19Q11 16 0 3Z',
     'M3 1Q30-19 25-34L33-26 42-47 44-32 62-48Q52-19 20-9L52-20Q41-4 3 1',
     'M10 1Q33-11 42-29M22 2L41-1M51-32L61-43',35,-16,1.95],
    ['M0 4L21-50 27-25 54-65 48-37 72-47 54-19 68-17 39-3 55 5 27 9 25 23Z',
     'M4 1L47-51 32-15ZM24-7L64-40 44-12ZM17 3L56-13 32 4Z',
     'M10-3L21-39 25-15M36-16L46-34M27 2L46-7M15 4L23 15',38,-16,3.6],
    ['M0 2L11-28 32-54 29-66 49-48 77-59 68-35Q52-40 53-14Q36-24 31 2Q23-4 20 19Z',
     'M5-3L32-47 39-42 23-16 47-40 65-48Q51-41 49-24Q32-24 28-8Z',
     'M4-1L37-42 68-53M37-42L52-17M37-42L31-2M11-19L31-49',37,-41,2.18],
    ['M0 4Q21-10 25-58L33-38Q55-52 53-72Q72-54 54-32Q72-35 79-54Q83-21 45-13L67-12 31 3 52 10 25 12 15 25Z',
     'M5 2Q39-20 54-61Q61-27 26-11Q65-30 73-39Q66-14 5 2',
     'M16-8Q33-18 32-34M29-4L56-10M29-25Q49-35 52-51',44,-23,2.75],
    ['M0 3L6-28 22-56 25-32Q51-60 53-79L61-56 85-73Q82-48 61-36L80-42Q72-19 49-15L68-16Q56 2 34 0L50 10 26 11 34 24Q11 19 0 3Z',
     'M4 1L20-41 20-22 50-64 43-37 76-63Q57-30 26-13L68-33Q49-10 4 1',
     'M4 3Q41-14 54-47M24 2L55-12M21 6L37 8M48-31L73-56',38,-22,2.04]
  ]

  const motifs=[null,
    'M-7 4Q-7-7 7-5Q5 6-7 4',
    'M0-9Q11 4 0 7Q-11 4 0-9',
    'M4-8A8 8 0 1 0 7 6Q-4 2 4-8',
    'M0-10L3-3 9 0 3 3 0 10-3 3-9 0-3-3Z',
    'M0-2C-11-13-13 4-4 3Q0 14 4 3C13 4 11-13 0-2',
    'M0 8Q-10 3-4-8L-2-1 4-12Q10 4 0 8',
    'M0-9V9M-8-5L8 5M-8 5L8-5M-5 0L0-5 5 0 0 5Z',
    'M-7 5L-2-8 0-3 8-9 4 3 0 8 1 1Z',
    'M-6 0A6 6 0 1 0 6 0A6 6 0 1 0-6 0M-11 4L11-4',
    'M-8-5L-4-1 0-9 4-1 8-5 6 5H-6ZM-5 8H5'
  ]
  let serial=0
  function art(set) {
    if(!set)return ''
    const {n,count,group}=set
    const [outer,inner,lines,x,y,beat]=wings[n]
    const [gem,hot]=StarArt.palette(n)
    const base=['','#246432','#086b82','#263884','#552782','#a0295e','#9d2516','#235b9c','#781536','#421779','#ae5917'][n]
    const id='aura'+(++serial)
    const many=(qty,f)=>Array.from({length:qty},(_,i)=>f(i)).join('')
    const motif=(scale=1)=>`<path d="${motifs[n]}" fill="${n===7?'none':gem}" stroke="${hot}" stroke-width="1.65" transform="scale(${scale})"/>`
    const pair=part=>part+'<g transform="translate(100 0) scale(-1 1)">'+part+'</g>'
    const plume=`<path d="${outer}" fill="url(#${id})" stroke="${base}" stroke-width="2.6"/>
      <path d="${outer}" fill="none" stroke="${hot}" stroke-width="1.05"/>
      <path d="${inner}" fill="${hot}" opacity=".74"/>
      <path d="${lines}" stroke="${gem}" stroke-width="2" fill="none"/>
      <g transform="translate(${x} ${y})"><circle r="8" fill="${base}" stroke="${hot}" stroke-width="1.2"/>${motif(.66)}</g>`
    const wing=`<g transform="translate(69 61) scale(.84)"><g class="set-beat">
      ${n>=6?'<g transform="rotate(39) scale(.69)" opacity=".87">'+plume+'</g>':''}
      ${n===10?'<g transform="rotate(-24) scale(.69)">'+plume+'</g>':''}
      ${plume}</g></g>`
    const floor=`<g transform="translate(50 90) scale(1 .24)">
      <ellipse rx="56" ry="56" fill="url(#${id}h)" stroke="${gem}" stroke-width="2"/>
      <g class="set-orbit">
        <circle r="48" stroke="${hot}" stroke-width="2.4" stroke-dasharray="${5+n} 7"/>
        ${many(3+n,i=>'<g transform="rotate('+i*360/(3+n)+') translate(55 0)">'+motif(.65)+'</g>')}
      </g></g>`
    const halo=count===3?`<g transform="translate(50 45)">
      <circle r="51" stroke="${hot}" stroke-width="1.3" opacity=".7"/>
      <circle r="54" stroke="${gem}" stroke-width="2" stroke-dasharray="25 7 4 7" class="set-orbit"/>
      ${many(2+Math.floor(n/2),i=>'<g transform="rotate('+(i*180/(1+Math.floor(n/2))-90)+') translate(0 -54)">'+motif(.67)+'</g>')}
      <image href="${StarArt.src(n)}" x="-13" y="-71" width="26" height="26"/>
      </g>`:''
    const dust=many(2+Math.floor(n/2),i=>{
      const a=(i*31+group*13)%71
      return '<g transform="translate('+(91+(i*17)%25)+' '+(85-a)+')"><g class="set-dust" style="animation-delay:-'+(.7*i+.2)+'s">'+motif(.32+i%3*.12)+'</g></g>'
    })
    return `<g class="set-aura set-tier-${n}" stroke="none" fill="none" style="--beat:${beat}s;--cycle:${12-n*.57}s;--sweep:${n%2?'normal':'reverse'}">
      <defs><linearGradient id="${id}" x1="0%" y1="100%" x2="84%" y2="0%">
        <stop stop-color="${base}"/><stop offset=".48" stop-color="${gem}"/><stop offset=".88" stop-color="${hot}"/><stop offset="1" stop-color="white"/>
      </linearGradient><radialGradient id="${id}h">
        <stop stop-color="${hot}" stop-opacity=".1"/><stop offset=".64" stop-color="${gem}" stop-opacity=".44"/><stop offset="1" stop-color="${gem}" stop-opacity="0"/>
      </radialGradient></defs>
      <ellipse cx="50" cy="53" rx="${62+2*n}" ry="${51+n}" fill="url(#${id}h)" class="set-breath"/>
      ${floor}${halo}${pair(wing)}${pair(dust)}
    </g>`
  }
  return {active,art}
})()
