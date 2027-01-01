// 장면의 색, 좌우 풍경, 각성 장식, 도약 방향·각도, 양팔의 펼침 각도.
// 모든 그림은 시전자의 입장 장비와 전투 로그만 사용한다.
window.SetCinema = (() => {
  const scenes=[
    ['#0c332e','#6adc72',
      'M0 300V55Q72 20 109 56Q140 20 185 41Q192 90 139 91L98 144Q92 218 187 268L119 253 83 216 52 270Z M77 125L114 88 69 82Z',
      'M-2 5Q1-19 28-20Q24 4-2 5M2 1L20-13',-9,-14,63],
    ['#06254e','#23dcd2',
      'M0 300V130Q57 4 158 85Q187 120 141 143Q156 98 109 115Q63 165 172 196L255 235 120 221 153 253 274 300Z',
      'M0 5Q0-8 22-16Q32-8 20 0L23-10Q18 1 0 5',-28,19,36],
    ['#142e22','#b4f156',
      'M0 300V84L37 130 68 10 114 135 88 127 140 182 107 177 185 233 146 224 240 300Z M115 161L155 53 199 174 170 148 180 196Z',
      'M0 4L5-13 10-5 28-25 22-5 12 3ZM6 0L19-13',16,-19,82],
    ['#211341','#bb8fff',
      'M0 300V127L80 199 61 80 91 19 137 92 125 185 183 97 204 161 145 300ZM92 39L87 97 117 166 124 96Z',
      'M0 3L10-19 18-26 23-14 14 2ZM4 1L18-21 14 2',-4,9,25],
    ['#54260f','#ffcb50',
      'M0 300V232Q51 196 84 109Q55 98 49 55Q88 67 89 101Q93 57 128 24Q147 87 102 112Q141 91 177 99Q162 132 102 128L67 205Q148 163 215 197L300 300Z',
      'M0 5Q20 4 29-23Q5-5 3-15L0 5M6 1L21-11',18,32,96],
    ['#481426','#ff8137',
      'M0 300V86Q89 150 44 32Q139 79 103 181Q143 164 144 109Q221 205 149 240L195 229 247 300Z',
      'M0 3Q-3-7 9-19L9-6Q24-10 21-29Q37-5 0 3',-17,-28,47],
    ['#083956','#41c7ff',
      'M0 300V226L70 191 53 135 22 111 14 63 34 72 44 106 74 118 96 61 98 20 118 35 111 85 84 137 102 178 133 151 140 94 163 69 167 99 154 149 177 115 202 110 179 159 121 210 152 300Z',
      'M0 4L12-7 8-20 16-13 22-28 24-10 32-13 22-3Z',24,23,72],
    ['#390f42','#ff829f',
      'M0 300V233L45 210V166H85V213H116V179L138 141 159 179V220L195 208 211 300ZM97 69L108 8 112 71 172 37 124 82 193 91 127 99 164 143 110 110 89 148 91 105 32 132 74 92 16 72 87 78 54 30Z',
      'M0 6L9-9 5-20 16-14 25-26 23-11 33-7Z',-12,-8,112],
    ['#270f38','#bb74ff',
      'M0 300V156L44 145 55 59 99 25 122 62 118 201 139 190 160 110 189 97 198 234 265 300ZM78 74L64 111 89 156 109 109ZM89 96L98 108 87 127 78 109Z',
      'M0 4L6-14 15-5 25-29 27-10 16 3ZM11-1L22-10',-8,-42,31],
    ['#161449','#9b92ff',
      'M0 300V255L46 203 83 247 138 200 225 300ZM23 147Q-7 38 105 33Q186 39 176 121Q156 54 83 81Q46 96 23 147ZM57 150L106 134 124 83 138 132 184 145 136 160 121 202 110 158Z',
      'M0 4L10-4 14-23 19-11 31-12 20-4 16 4Z',6,14,102],
    ['#0a2e52','#92f4ff',
      'M0 300V190L59 97 92 148 138 20 208 186 242 141 294 300ZM138 46L108 145 137 114 160 154 159 125 180 149Z',
      'M0 4L3-20 11-6 20-29 21-8 33-15 17 4Z',-25,-12,42],
    ['#492033','#ffac76',
      'M0 300V216L57 174 99 91 145 90 193 169 258 222 283 300ZM106 105L85 154 117 130 142 187 137 124 160 144 138 105ZM112 78Q64 57 123 18Q103 44 133 52Q156 65 112 78Z',
      'M0 3L5-14 13-24 17-15 30-11 26-6 14 2ZM5 2L17-15',15,27,59]
  ]
  const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
  const mirror=g=>g+'<g transform="translate(100 0) scale(-1 1)">'+g+'</g>'
  function mantle(e){
    const n=e.stars,[base,color,,d]=scenes[e.ultimate]
    const [gem,hot]=StarArt.palette(n)
    const crest=StarArt.mark(n,50,13,.62)
    const horns=many(1+Math.floor(n/4),i=>
      `<g transform="translate(58 17) rotate(${i*24}) scale(${(.64+n*.036)*(1-i*.15)})">
        <path d="${d}" fill="${i?gem:color}" stroke="${base}" stroke-width="2.4"/>
        <path d="${d}" fill="none" stroke="${hot}" stroke-width=".94"/></g>`)
    const shoulder=`<path d="M55 65L76 58 86 69 73 68 76 77 63 74Z" fill="${base}" stroke="${hot}" stroke-width="1.4"/>
      <path d="M59 66L75 61 80 66 70 65 72 72Z" fill="${color}" stroke="none"/>`
    return `<g class="asc-form" stroke="none" pointer-events="none">
      ${mirror(horns+shoulder)}${crest}
      <path d="M40 67L50 70 60 67 50 81Z" fill="${gem}" stroke="${hot}" stroke-width="1.5"/>
      </g>`
  }

  function outfit(e){
    return SetWings.art({n:e.stars,count:e.complete?3:2,group:e.ultimate})
  }
  function dress(actor,e){
    const svg=actor.querySelector('svg')
    const old=svg.querySelector('.set-aura')
    if(old)old.style.display='none'
    svg.querySelector('.view-side').insertAdjacentHTML('beforebegin',outfit(e))
    const wings=svg.querySelector('.view-side').previousElementSibling
    svg.insertAdjacentHTML('beforeend',mantle(e))
    const armor=svg.lastElementChild
    return {armor,wings,clear(){
      armor.remove()
      wings.remove()
      if(old)old.style.removeProperty('display')
    }}
  }

  function landscape(e){
    const n=e.stars,g=e.ultimate
    const [base,color,d,mark]=scenes[g]
    const [gem,hot]=StarArt.palette(n)
    const count=5+n*2
    const stars=many(count,i=>{
      const x=(i*113+g*59)%600,y=(i*79+39)%290
      return `<path transform="translate(${x} ${y}) scale(${.32+i%4*.22})" d="M0-9L2-2 8 0 2 2 0 9-2 2-8 0-2-2Z" fill="${i%2?hot:gem}"/>`
    })
    const rays=many(8+n,i=>`<path transform="rotate(${360*i/(8+n)})" d="M-1-48L-6-224 4-224Z"/>`)
    const seals=many(4+n,i=>`<g transform="rotate(${360*i/(4+n)}) translate(0 -102) scale(.49)">
        <path d="${mark}" fill="${gem}" stroke="${hot}" stroke-width="1.5"/></g>`)
    const zenith=n<6?'':many(2*(n-4),i=>{
      const a=360*i/(2*(n-4))
      const reach=n===10?190:148
      return `<g transform="rotate(${a})"><path d="M-3-106L-10-123 0-${reach} 10-123 3-106 0-132Z"
        stroke="${hot}" stroke-width=".9" fill="${n===10?'#ffd468':gem}" fill-opacity=".64"/></g>`
    })
    const scene=`<path d="${d}" fill="${base}" fill-rule="evenodd" stroke="${color}" stroke-width="1.6" stroke-linejoin="round"/>`
    return `<svg class="cinema-world" viewBox="0 0 600 300" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <g class="cinema-hills">
      ${scene}<g transform="translate(600 0) scale(-1 1)">${scene}</g></g>
      <g transform="translate(300 149)">
        <g class="cinema-rays" fill="${color}" opacity=".23">${rays}</g>
        <g class="cinema-zenith">${zenith}</g>
        <g class="cinema-wheel" stroke="${hot}" fill="none">
          <circle r="93" stroke-width="1.4"/><circle r="98" stroke-dasharray="3 6"/>
          ${n>=4?'<circle r="115" stroke-width="2" stroke-dasharray="29 9 2 9"/>':''}
          ${n>=7?'<path d="M0-129L112 64H-112ZM0 129L112-64H-112Z" opacity=".7"/>':''}
          ${seals}
        </g>
      </g>
      <g class="cinema-stars">${stars}</g>
    </svg>`
  }

  async function show({field,e,p,name,move,rest,swish,skip}){
    if(skip())return
    const n=e.stars,g=e.ultimate
    const [base,color,,,dx,tilt,reach]=scenes[g]
    const [gem,hot]=StarArt.palette(n)
    const box=document.createElement('div')
    box.className='set-cinema'
    box.style.cssText='--scene:'+base+';--flare:'+color+';--jewel:'+gem+';--glint:'+hot
    box.innerHTML=landscape(e)+'<div class="cinema-cast"></div><div class="cinema-flash"></div><div class="cinema-title"><small></small><b></b></div>'
    box.querySelector('small').textContent=name+'  ·  '+Raid.modes[g].set+'  '+n+'성'
    box.querySelector('b').textContent=e.name
    const actor=Actors.sprite({...p,townWeapon:p.gear,townGrade:p.ascended?3:0})
    const stage=box.querySelector('.cinema-cast')
    stage.append(actor)
    const {armor,wings}=dress(actor,e)
    field.append(box)
    const ms=1450+26*n+(e.complete?110:0)
    const animate=(node,frames,ease='cubic-bezier(.23,.65,.32,1)')=>
      move(node,frames,ms,ease,{fill:'both'})
    const select=s=>box.querySelector(s)
    const pop=(at,amount)=>[{opacity:0,scale:'.2'}, {opacity:0,scale:'.2',offset:at},
      {opacity:1,scale:String(amount),offset:at+.16},{opacity:1,scale:'1',offset:.77},{opacity:1,scale:'1.05'}]
    try {
      animate(box,[{clipPath:'inset(49% 0 49%)'},{clipPath:'inset(0)',offset:.14},
        {clipPath:'inset(0)',offset:.91},{clipPath:'inset(49.9% 0 49.9%)'}])
      animate(select('.cinema-hills'),[{scale:'1.4',opacity:0},{scale:'1',opacity:1,offset:.32},{scale:'1.1',opacity:.9}])
      animate(select('.cinema-wheel'),[{rotate:'0deg',scale:'.25'},{rotate:(tilt*2)+'deg',scale:'1.1',offset:.48},
        {rotate:(tilt*2+70+n*6)+'deg',scale:'1'}])
      if(n>=6)animate(select('.cinema-zenith'),[
        {scale:'.42',opacity:0},{scale:'.45',opacity:0,offset:.36},
        {scale:'1.08',rotate:tilt+'deg',opacity:1,offset:.59},
        {scale:'1',rotate:-tilt+'deg',opacity:.78,offset:.88},{scale:'1.6',opacity:0}])
      if(n>=8){
        const count=n===10?4:2
        for(let i=0;i<count;i++){
          const trace=document.createElement('div')
          trace.className='cinema-echo'
          trace.style.background=i%2?gem:hot
          box.insertBefore(trace,stage)
          const y=(i%2?1:-1)*(i<2?18:32)
          animate(trace,[{opacity:0},{translate:'-85% 0',opacity:0,offset:.32+i*.025},
            {translate:'0 0',rotate:y+'deg',opacity:.9,offset:.55+i*.025},
            {translate:'85% 0',rotate:y+'deg',opacity:0,offset:.82+i*.025},{opacity:0}])
        }
      }
      animate(select('.cinema-rays'),[{rotate:'0deg',opacity:0},{opacity:.42,offset:.5},{rotate:(-48-n*5)+'deg',opacity:.08}])
      animate(select('.cinema-stars'),[{translate:'0 40px',opacity:0},{opacity:1,offset:.4},{translate:'0 -42px',opacity:.5}],'linear')
      const dir=dx>0?1:-1
      animate(stage,[
        {translate:dx*2+'% 40%',rotate:tilt+'deg',scale:'.55'},
        {translate:dx*.34+'% 9%',rotate:-tilt*.42+'deg',scale:'1.04 .82',offset:.24},
        {translate:-dx*.4+'% '+(-8-n)+'%',rotate:tilt*.45+'deg',scale:'1.14',offset:.49},
        {translate:'0 -4%',rotate:'0deg',scale:'1',offset:.67},
        {translate:'0 -7%',scale:'1.045',offset:.9},
        {translate:-dir*36+'% -18%',scale:'1.32'}])
      for(const [i,paw] of [...actor.querySelectorAll('.view-front .paw')].entries()){
        const sign=i?1:-1
        animate(paw,[{rotate:'0deg'},{rotate:-sign*28+'deg',offset:.26},
          {rotate:sign*(reach+n*2)+'deg',offset:.48},{rotate:sign*reach*.5+'deg',offset:.83},{rotate:'0deg'}])
      }
      animate(wings,pop(.29,1.11+n*.012))
      animate(armor,pop(.37,1.14))
      animate(select('.cinema-flash'),[{opacity:0},{opacity:0,offset:.32},{opacity:.44,offset:.42},{opacity:0,offset:.58},{opacity:0}])
      animate(select('.cinema-title'),[{opacity:0,translate:'0 25%'},{opacity:0,offset:.36},
        {opacity:1,translate:'0 0',offset:.51},{opacity:1,offset:.91},{opacity:0}])
      await rest(ms*.36)
      if(skip())return
      swish()
      await rest(ms*.64)
    } finally { box.remove() }
  }
  // 반격은 변신 컷신보다 짧게, 방패에 모인 힘이 반대편으로 튀어나가는 순간을 강조한다.
  const breaks=[
    'M-22 4Q-6-22 27-18Q15 13-22 4L12-11',
    'M-24 2Q-6-22 17-9Q27-2 13 5Q9-4 0 1Q7 12 24 6Q5 24-24 2',
    'M-27 0H27L10-7 16 0 10 7 27 0M-18 0L-26-7M-18 0L-26 7',
    'M-23 0L-6-16 19-10 27 0 19 10-6 16ZM-6-16L3 0-6 16M3 0H27',
    'M-14-22Q34 0-14 22Q8 0-14-22',
    'M-24 0L-9-1-14-12Q27-8 17 10Q0 26-24 0ZM-2 0L7 4',
    'M-26 8Q5 4 20-20Q12 16-26 8M-20 1L8-11',
    'M0-23L5-6 23-9 10 2 19 17 3 10-7 22-7 6-24 0-6-5Z',
    'M-25-2H-9V-14L0-7H16L27 0 16 7H0L-9 14V2H-25ZM0 0L8-4 15 0 8 4Z',
    'M0-24L5-5 24 0 5 5 0 24-5 5-24 0-5-5ZM-19 12L19-12',
    'M-26 0L-9-6 28 0-9 6ZM-18-10L-10 0-18 10M-10 0H21',
    'M-24 1L12-19Q34 0 12 19ZM-24 1L20-8M-24 1L20 8'
  ]
  async function counter({field,e,p,name,move,rest,clang,skip}){
    if(skip())return
    const [g,n,full]=e.form
    const data={ultimate:g,stars:n,complete:!!full}
    const [base,color,,,dx,tilt]=scenes[g]
    const [gem,hot]=StarArt.palette(n)
    const box=document.createElement('div')
    box.className='set-cinema riposte-scene'
    box.style.cssText='--scene:'+base+';--flare:'+color+';--jewel:'+gem+';--glint:'+hot
    const spokes=many(n+3,i=>`<g transform="rotate(${i*360/(n+3)}) translate(62 0) scale(.41)">
      <path d="${breaks[g]}" stroke="${hot}" stroke-width="2.8" fill="${color}"/></g>`)
    const shards=many(3+n*2,i=>`<path transform="rotate(${i*360/(3+n*2)})" d="M76 0L${120+35*(i%4)} -4 96 4Z" fill="${i%2?gem:hot}"/>`)
    box.innerHTML=landscape(data)+`<div class="riposte-hero"></div>
      <svg class="riposte-sigil" viewBox="-110 -110 220 220" aria-hidden="true">
        <g class="riposte-shards">${shards}</g>
        <g class="riposte-dial"><circle r="60" stroke="${gem}" stroke-width="3" fill="${base}" fill-opacity=".82"/>
          <circle r="51" fill="none" stroke="${hot}" stroke-dasharray="14 4" stroke-width="1.5"/>${spokes}</g>
        <path class="riposte-bolt" d="${breaks[g]}" stroke="${hot}" stroke-width="2.1" stroke-linejoin="round" fill="${gem}"/>
      </svg>
      <div class="riposte-copy"><small></small><b></b><span></span></div>`
    const get=s=>box.querySelector(s)
    const actor=Actors.sprite({...p,townWeapon:p.gear,townGrade:p.ascended?3:0})
    actor.dataset.dir='right'
    get('.riposte-hero').append(actor)
    dress(actor,data)
    get('small').textContent=name+' · '+Raid.modes[g].set+' '+n+'성'
    get('b').textContent=e.name
    get('.riposte-copy span').textContent='반격  '+ '✦'.repeat(n)
    const ms=840+27*n
    field.append(box)
    try{
      const animate=(s,frames)=>move(get(s),frames,ms,'cubic-bezier(.2,.68,.28,1)',{fill:'both'})
      animate('.riposte-hero',[
        {translate:'-60% 14%',rotate:tilt+'deg',scale:'.7'},
        {translate:'6% 0',rotate:'0deg',scale:'1',offset:.24},
        {translate:'-8% 6%',rotate:'-14deg',scale:'1.03 .84',offset:.39},
        {translate:(12+dx*.3)+'% '+(-n)+'%',rotate:(tilt*.36)+'deg',scale:'1.13',offset:.64},
        {translate:'25% -4%',scale:'1.05'}])
      animate('.riposte-dial',[{scale:'.35',rotate:'-90deg'},{scale:'1',rotate:'0deg',offset:.35},
        {scale:'.82',rotate:'12deg',offset:.43},{rotate:(65+12*n)+'deg',scale:'1.36',opacity:0}])
      animate('.riposte-bolt',[{translate:'185px 0',rotate:'180deg'},{translate:'0 0',rotate:'180deg',offset:.31},
        {scale:'1.5',rotate:'360deg',offset:.53},{translate:'225px '+tilt+'px',scale:'2.5',rotate:'360deg'}])
      animate('.riposte-shards',[{opacity:0,scale:'.16'},{opacity:0,offset:.37},{opacity:.88,scale:'.92',offset:.57},{opacity:0,scale:'1.55'}])
      animate('.riposte-copy',[{translate:'30% 0',opacity:0},{translate:'30% 0',opacity:0,offset:.3},
        {translate:'0 0',opacity:1,offset:.5},{translate:'-3% 0',opacity:1}])
      animate('.cinema-wheel',[{rotate:'0deg'},{rotate:(-80-n*10)+'deg'}])
      move(box,[{clipPath:'polygon(0 65%,100% 35%,100% 35%,0 65%)'},
        {clipPath:'polygon(0 20%,100% 3%,100% 80%,0 97%)',offset:.16},
        {clipPath:'polygon(0 16%,100% 0%,100% 84%,0 100%)',offset:.88},
        {clipPath:'polygon(0 60%,100% 40%,100% 40%,0 60%)'}],ms,'ease-out')
      await rest(ms*.35)
      if(skip())return
      clang()
      await rest(ms*.65)
    }finally{box.remove()}
  }
  return {show,dress,counter}
})()
