// 칭호 번호로 구도와 움직임을 정한다. 파티원마다 같은 장면을 재생한다.
window.HonorCinema=(()=>{
  const themes=[
    ['일간','#3c0c20','#e53c1b','#ffb338','#fff5b4'],
    ['주간','#101338','#424ad4','#47ddff','#ecffff'],
    ['월간','#260f42','#8a32b4','#fa97ed','#fff0fc'],
    ['누적','#25132b','#aa5417','#f9c44a','#fff6c7']
  ]
  // 31~100위부터 1위까지. 문양, 진입 위치, 몸을 싣는 방향, 문양 회전각
  const shots=[
    [
      ['M0 -91Q8 -64 33 -54L0 -38 -32 -55Q-6 -60 0 -91',-55,20,8,-18,32],
      ['M-86 11Q-61 -85 55 -77Q-24 -62 -86 11',-42,-28,14,7,-84],
      ['M-99 -67Q-32 -61 -5 -15L-68 -22 -39 -28Z',-72,3,18,-12,18],
      ['M-12 -89L0 -115 12 -89 5 -48 -5 -48Z',-28,48,12,-6,90],
      ['M0 -49Q-35 -73 -9 -114Q-10 -92 7 -87L16 -101Q33 -65 0 -49',-15,60,8,-24,55],
      ['M-4 -39Q-46 -98 -126 -104L-93 -76 -120 -82 -74 -45 -99 -51Q-69 -13 -15 -13L-58 -52Z',-70,50,24,-15,20]
    ],[
      ['M0 -93L7 -73 25 -68 7 -62 0 -40 -6 -61 -26 -68 -7 -74Z',-46,-32,11,6,44],
      ['M-23 -62L-13 -86 45 -109 -4 -67Z',-63,-18,14,-5,-40],
      ['M-111 0Q-50 -89 82 -76L42 -59Q-55 -52 -111 0',-68,45,16,-17,63],
      ['M0 -124L11 -79 1 -38 -11 -79Z',-78,0,23,0,-110],
      ['M0 -108L12 -80 39 -68 12 -59 0 -31 -12 -59 -39 -68 -12 -80Z',36,-47,-9,10,165],
      ['M0 -119L9 -87 28 -96 17 -74 39 -65 11 -59 0 -27 -10 -59 -39 -65 -17 -74 -28 -96 -9 -87Z',-80,-53,21,9,-210]
    ],[
      ['M-65 -35Q-2 -95 65 -35Q0 -111 -65 -35',-23,34,3,-12,-25],
      ['M0 -94Q27 -67 0 -40Q-27 -67 0 -94',-42,-18,12,4,52],
      ['M-55 -56A79 79 0 0 1 77 17Q38 -54 -55 -56',21,-51,6,12,-95],
      ['M0 -105Q35 -63 0 -36Q-35 -63 0 -105M0 -91L0 -53',-48,33,12,-17,110],
      ['M-99 0A99 99 0 0 1 99 0Q0 -139 -99 0',37,36,-7,-18,-172],
      ['M0 -113C30 -85 21 -56 0 -34C-21 -56 -30 -85 0 -113M0 -96Q15 -75 0 -55Q-15 -75 0 -96',-22,-68,11,10,150]
    ],[
      ['M0 -101L6 -78 0 -39 -6 -78Z',-52,0,7,0,30],
      ['M-13 -85L-12 -61 12 -61 13 -85 8 -94 -8 -94Z',-35,26,14,-4,75],
      ['M0 -115L10 -65 0 -46 -10 -65Z',-22,-42,8,8,-120],
      ['M-29 -67L0 -103 29 -67 0 -41Z M-13 -67L0 -86 13 -67 0 -54Z',-62,28,19,-8,135],
      ['M-28 -100L28 -100 0 -70 28 -44 -28 -44 0 -70Z',50,0,-15,0,-225],
      ['M-19 -72L-14 -103 0 -119 14 -103 19 -72 0 -45Z M0 -103L8 -80 0 -61 -8 -80Z',-80,0,22,-5,270]
    ]
  ]
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
  const star='M0 -8L2 -2 7 0 2 2 0 8 -2 2 -7 0 -2 -2Z'
  function art(t,p,path){
    const count=[[5,1,2,4,7,2],[3,6,2,6,2,8],[1,5,2,8,2,12],[1,10,3,6,4,12]][t][p-1]
    const mirror=t===0&&(p===3||p===6)
    const petals=repeat(count,i=>`<path d="${path}" fill-rule="evenodd" transform="${mirror?'scale('+(i?-1:1)+' 1)':'rotate('+360*i/count+')'}" fill="${i%2&&!mirror?'var(--hc-bright)':'var(--hc-pop)'}" stroke="var(--hc-light)" stroke-width="1.6"/>`)
    const orbit=[
      `<circle r="57" fill="var(--hc-pop)" stroke="var(--hc-light)" stroke-width="3"/>${repeat(12+p*3,i=>`<path transform="rotate(${360*i/(12+p*3)})" d="M-2 -59L0 -${65+i%4*5} 2 -59Z"/>`)}`,
      `<ellipse rx="110" ry="32" transform="rotate(-27)" fill="none" stroke="currentColor" stroke-width="2"/><path d="M-89 -16L-37 -68 31 -50 73 -74 92 6 32 63 -67 43Z" fill="none" stroke="currentColor"/>`,
      '<path d="M26 -63A68 68 0 1 0 61 29A61 61 0 0 1 26 -63" fill="var(--hc-light)"/><circle r="77" fill="none" stroke="currentColor"/>',
      `<circle r="68" stroke="currentColor" stroke-dasharray="2 5.12" stroke-width="7" fill="none"/><path d="M-51 32L0 0 13 -75" stroke="var(--hc-light)" stroke-width="4" fill="none"/>`
    ][t]
    const gems=repeat(3+p*2,i=>`<path d="${star}" transform="rotate(${360*i/(3+p*2)}) translate(0 -${83+13*(i%3)})"/>`)
    return `<svg class="hc-seal" viewBox="-120 -120 240 240" fill="currentColor">
      <g class="hc-orbit">${orbit}${p>=4?`<circle r="94" fill="none" stroke="currentColor" stroke-dasharray="35 6 2 6"/>`:''}</g>
      <g class="hc-icon">${petals}</g><g class="hc-stars">${gems}</g>
      ${p>=5?'<g fill="none" stroke="var(--hc-light)" stroke-width="2"><path d="M-98 60Q0 167 98 60M-87 64Q0 148 87 64"/></g>':''}
      ${p===6?'<path stroke="var(--hc-light)" stroke-width="2" fill="var(--hc-pop)" d="M-19 -78L-26 -102 -10 -92 0 -111 10 -92 26 -102 19 -78Z"/>':''}
    </svg>`
  }
  async function show({field,e,p,name,move,rest,clang,skip}){
    const data=HonorArt.read(e.honor)
    if(!data||skip())return
    const {theme:t,power:n,rank}=data
    const [period,ink,bright,pop,light]=themes[t]
    const [path,x,y,dx,dy,turn]=shots[t][n-1]
    const ms=770+n*48
    const box=document.createElement('div')
    box.className='hc-shot'
    box.setAttribute('aria-hidden','true')
    box.style.cssText=`--hc-ink:${ink};--hc-bright:${bright};--hc-pop:${pop};--hc-light:${light}`
    const trails=repeat(5+3*n,i=>{
      const a=(i*47)%98,b=(i*31)%90
      const d=[
        `M${a} 110l${12+i%3*7} -${13+i%4*12} -16 46Z`,
        `M${a} ${b}l-14 13 15 -12Z`,
        `M${a} ${b}q5 -2 4 -9q-6 2 -4 9`,
        `M${a} ${b}h20v1h-20Z`
      ][t]
      return `<path d="${d}" opacity="${.16+i%5*.1}"/>`
    })
    box.innerHTML=`<svg class="hc-trails" viewBox="0 0 100 100" preserveAspectRatio="none" fill="currentColor">${trails}</svg>
      ${art(t,n,path)}<div class="hc-lead"></div>
      <div class="hc-caption"><small></small><strong></strong><span></span></div>
      <div class="hc-sweep"></div>`
    const get=s=>box.querySelector(s)
    const actor=Actors.sprite({...p,honor:e.honor,townWeapon:p.gear??p.townWeapon,townGrade:p.ascended?3:p.townGrade||0})
    actor.dataset.dir='right'
    get('.hc-lead').append(actor)
    get('small').textContent=period+'  ✦  '+rank+'  ·  반격'
    get('strong').textContent=e.name
    get('.hc-caption span').textContent=name
    field.append(box)
    try{
      const run=(s,frames,ease='cubic-bezier(.18,.72,.28,1)')=>move(s===box?box:get(s),frames,ms,ease,{fill:'both'})
      const opening=[
        'polygon(0 74%,100% 26%,100% 26%,0 74%)',
        'circle(0% at 26% 50%)','ellipse(50% 0% at 50% 50%)',
        'inset(0 50% 0 50%)','inset(50% 0 50% 0)','circle(0% at 50% 50%)'
      ][n-1]
      const open=['polygon(0 0,100% 0,100% 100%,0 100%)','circle(110% at 26% 50%)',
        'ellipse(90% 90% at 50% 50%)','inset(0 0 0 0)','inset(0 0 0 0)','circle(85% at 50% 50%)'][n-1]
      run(box,[{clipPath:opening},{clipPath:open,offset:.2},{clipPath:open,offset:.86},{clipPath:opening}],'ease-in-out')
      run('.hc-trails',[{translate:['-8% 14%','24% -18%','-10% -9%','-24% 0'][t]},{translate:'0 0'},{translate:['8% -14%','-24% 18%','10% 9%','24% 0'][t]}],'linear')
      run('.hc-lead',[
        {transform:`translate(${x}%,${y}%) rotate(${x*.35}deg) scale(.57)`},
        {transform:'translate(0,0) rotate(0deg) scale(1)',offset:.25},
        {transform:`translate(-6%,6%) rotate(${-n*2}deg) scale(1.04,.89)`,offset:.39},
        {transform:`translate(${dx}%,${dy}%) rotate(${dx*.54}deg) scale(1.09)`,offset:.62},
        {transform:'translate(10%,0) rotate(5deg) scale(1.02)',offset:.87},
        {transform:'translate(45%,-9%) scale(1.23)'}])
      run('.hc-icon',[{transform:`rotate(${turn}deg) scale(.1)`},{transform:'rotate(0deg) scale(1.09)',offset:.45},
        {transform:'rotate(0deg) scale(.98)',offset:.82},{transform:'scale(1.55)',opacity:0}])
      run('.hc-orbit',[{transform:'rotate(0deg)'},{transform:`rotate(${-turn}deg)`}],'linear')
      run('.hc-stars',[{transform:'scale(.3)',opacity:0},{opacity:0,offset:.31},{transform:'scale(1)',opacity:1,offset:.58},{transform:'scale(1.34)',opacity:0}])
      run('.hc-caption',[{transform:'translateX(45%)',opacity:0},{opacity:0,offset:.14},
        {transform:'translateX(0)',opacity:1,offset:.33},{transform:'translateX(-3%)',opacity:1,offset:.88},{opacity:0}])
      run('.hc-sweep',[{translate:'-150% 0'},{translate:'-150% 0',offset:.33},{translate:'830% 0',offset:.74},{translate:'830% 0'}],'linear')
      await rest(ms*.39)
      if(skip())return
      clang?.()
      await rest(ms*.61)
    }finally{box.remove()}
  }
  return {show}
})()
