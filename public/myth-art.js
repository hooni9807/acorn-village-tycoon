// 월드 보스별 금속, 보석, 문장. 모든 좌표는 장착용 100단위 그림과 아이콘에서 공유한다.
window.MythArt=(()=>{
  const themes=[
    ['망령','혼불','#112035','#305267','#99ffce','#24ef9a','#eaffb9','M-9-8L-6 2-2 7V11H2V7L6 2 9-8 4-4 0-12-4-4Z'],
    ['적월','핏빛 꽃잎','#2c1026','#901537','#ffb087','#ff215b','#fff4ca','M0-13C-3-6-13 2-6 8Q0 14 6 8C13 2 3-6 0-13Z'],
    ['창뢰','번개','#0d1c48','#2958a7','#bcfaff','#22beff','#ffffed','M3-13L-10 2H-2L-6 14 10-3H3L8-13Z'],
    ['금강','연꽃','#391731','#a44226','#ffdb74','#ff8c12','#fffdd1','M0-13Q6-6 5 0L12-6Q12 7 0 11Q-12 7-12-6L-5 0Q-6-6 0-13Z'],
    ['백야','광익','#40385e','#bc8335','#fff6bf','#ffca39','#fff','M0-14L4-5 12-8 7 0 12 8 4 5 0 14-4 5-12 8-7 0-12-8-4-5Z'],
    ['공허','일식','#140c30','#50248d','#ffa9ef','#ad68ff','#f8fcff','M0-14L11 0 0 14-11 0Z']
  ]
  const names=['점화','쌍성','삼각 봉인','사방 광채','별꽃','육각 결계','칠성 궤도','팔각 성륜','구중 왕관','천상 개화']
  const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
  const group=(tr,s,cls='')=>`<g transform="${tr}" class="${cls}">${s}</g>`
  const at=(x,y,s,obj,a=0)=>group(`translate(${x} ${y}) rotate(${a}) scale(${s})`,obj)
  const pair=s=>s+group('scale(-1 1)',s)
  const path=(d,f='none',c='#170f26',w=2)=>`<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${w}"/>`
  const line=(d,c,w=1.5)=>path(d,'none',c,w)
  const circle=(r,f,c='none',w=1)=>`<circle r="${r}" fill="${f}" stroke="${c}" stroke-width="${w}"/>`
  const ray='M0-10L1.6-2 7 0 1.6 2 0 10-1.6 2-7 0-1.6-2Z'
  const cache=new Map()
  function build(id,rank,mode){
    const n=Math.max(1,Math.min(10,Math.floor(rank)||1)),key=[id,n,mode].join('/')
    if(cache.has(key))return cache.get(key)
    const g=Raid.gear[id],r=Raid.relicFor(id),b=r.id
    const [, ,ink,steel,gold,fire,hot,mark]=themes[b]
    const alt=g.group===r.groups[1]
    const trim=alt?fire:gold
    const crest=path(mark,fire,gold,1.6)+(b===5?circle(5,ink,hot,1.5):path('M0-7L3 0 0 6-3 0Z',hot,'none'))
    const gem=circle(13,ink,gold,2)+crest
    const fin=[
      'M0 1Q8-7 6-18L16-7 22-26Q29-5 13 7L4 11Z',
      'M0 0Q18-3 24-23Q29-2 12 2L24 0Q18 11 3 9Z',
      'M0 2L17-19 14-8 28-16 12 5 14 0 5 9Z',
      'M0 0Q0-11 9-16L12-5Q14-14 23-15Q21-4 15 0L26-3Q19 12 1 8Z',
      'M0 1Q13 1 29-21L24-5 16 0 23-1 14 6 6 9Z',
      'M0 0L10-7 10-16 17-9 25-20 20 0 10 7 1 9Z'
    ][b]
    const wing=path(fin,steel,gold,1.6)+line('M3 4L11 0 19-8',hot,1.6)
    const wings=(x,y,size,a=0)=>pair(at(x,y,size,wing,a))
    // 방향과 궤적은 보스, 광원 수·회전·문양은 성급으로 결정한다.
    function aura(size){
      const points=repeat(n,i=>at(0,0,1,at(0,-25,i%2 ? .27:.42,path(i%2?mark:ray,i%2?gold:hot,'none')),360*i/n))
      const orbit=[
        'M0-20Q14-9 0 4Q-14-9 0-20',
        'M-21 4Q0-18 21 4Q0 19-21 4Z',
        'M0-24L21 12H-21Z',
        'M0-24L24 0 0 24-24 0Z',
        'M0-25L15 20-24-8H24L-15 20Z',
        'M0-24L21-12V12L0 24-21 12V-12Z',
        'M0-24L23 5-10 22-19-15H19L10 22-23 5Z',
        'M0-25L25 0 0 25-25 0ZM-17-17H17V17H-17Z',
        'M0-26L23 13H-23ZM17-20L9 24-26-4ZM26-4L-9 24-17-20Z',
        'M0-28L16 22-26-9H26L-16 22ZM0 28L16-22-26 9H26L-16-22Z'
      ][n-1]
      const rays=n>=7?repeat(n,i=>at(0,0,1,path('M-2-23L0-'+(n===10?37:30)+' 2-23',i%2?fire:gold,'none'),360*i/n)):''
      const halo=n>=4?circle(22,'none',gold,1):''
      const track=line(orbit,fire,3)+line(orbit,hot,.9)
      return at(0,0,size,`<g class="my-orbit">${rays}${halo}${track}${points}</g>`+
        (n>=6?`<g class="my-reverse">${repeat(n-3,i=>at(0,0,1,at(0,-30,.29,crest),360*i/(n-3)))}</g>`:''))
    }
    function radiance(x,y,k){
      const spark=at(0,0,.52,path(ray,hot,fire,.6))
      return at(x,y,k,`<g class="my-sparks">${at(12,-11,1,spark)}${n>1?at(-15,4,.72,spark):''}${n>=5?at(5,16,.69,spark):''}${n>=9?at(-8,-15,.84,spark):''}</g>`)
    }
    function core(x,y,k){
      return at(x,y,k,aura(.81)+gem+radiance(0,0,1))
    }
    let art=''
    if(mode==='weapon'){
      const handle=path('M-4 7V-60H4V7L0 15Z',ink,gold,1.6)+repeat(5,i=>line(`M-4 ${6-5*i}l8-4`,trim,2))+line('M0-20V-61',fire,2)
      const edge=(d,mid)=>path(d,steel,gold,2.4)+path(mid,fire,hot,1.2)
      const guard=wings(2,-19,.76,10)+core(0,-21,.69)
      const long=(head)=>at(17,83,1,handle+head,45)
      switch(g.group){
        case 0:art=long(wings(2,-62,.9)+circleAt(-66,18)+core(0,-66,1)+line('M0-39V-54',hot,3));break
        case 1:art=long(pair(edge('M4-53L18-83 15-57 6-45Z','M6-55L15-72 10-56Z'))+edge('M0-99L9-67 0-49-9-67Z','M0-89L4-68 0-57Z')+core(0,-54,.62));break
        case 2:art=at(46,52,1,line('M20-44L-24 0 20 44',hot,1.6)+
          pairBow()+line('M-29 0H38',trim,3)+path('M45 0L28-7 32 0 28 7Z',fire,gold,1)+core(0,0,.77),-23);break
        case 3:art=long(path('M-32-74H32V-44H-32Z',steel,gold,3)+pair(path('M18-82L34-76 34-44 20-37 15-60Z',ink,trim,2)+line('M25-72V-48',hot,3))+core(0,-59,1));break
        case 4:art=long(edge('M-15-76Q26-91 64-39Q34-61 1-58Z','M0-75Q20-79 51-50Q27-67 0-65Z')+at(-4,-64,.8,wing,-74)+core(0,-65,.85));break
        case 5:art=long(circleAt(-59,27)+circleAt(-59,21)+wings(9,-66,.8)+core(0,-59,1.1));break
        case 6:art=long(edge('M-8-20L-13-49-6-45 0-99 14-58 8-20Z','M0-85L6-58 0-26-3-52Z')+guard);break
        case 7:art=long(path('M-10-10L-21-49 21-49 12-10Z',ink,gold)+path('M-24-71H24L20-49H-20Z',steel,gold,3)+line('M-20-61H20',fire,5)+wings(3,-35,.86)+core(0,-34,.88));break
        case 8:art=long(edge('M-13-20L-19-61-12-58-9-80 0-98 9-80 12-58 19-61 13-20Z','M0-85L7-68 0-31-7-68Z')+guard);break
        case 9:art=at(50,50,1,aura(1.34)+circle(27,ink,gold,2)+circle(20,steel,fire,3)+line('M-41 13Q-6 20 41-15Q14 12-41 13',hot,2)+core(0,0,1.12));break
        case 10:art=long(edge('M0-100L16-61 6-43 0-51-6-43-16-61Z','M0-92L7-61 0-54-7-61Z')+wings(3,-49,.62)+core(0,-53,.64));break
        case 11:art=at(50,82,1,repeat(9,i=>at(0,0,1,path('M0 0L-7-54 0-67 7-54Z',i%2?steel:ink,gold,1.6)+line('M0-29V-53',fire,2),12*(i-4)))+core(0,-15,.82));break
      }
      function circleAt(y,r){return at(0,y,1,circle(r,ink,gold,3)+circle(r-4,steel,fire,1.5))}
      function pairBow(){
        const half=edge('M-4 0Q-14-21 19-46L12-30 29-32Q0-19 5 0Z','M0-7Q-6-24 14-36L8-25Z')
        return half+group('scale(1 -1)',half)
      }
    }else if(mode==='helm'){
      art=path('M-31 10Q-30-15 0-13Q30-15 31 10L14 6 0 12-14 6Z',ink,gold,2.1)+
        pair(path(alt?'M3 5L14-17 24 7Z':'M1 4L12-10 29 8Z',steel,trim,1.5)+line('M7 4L16 0 23 5',hot))+
        wings(18,3,.84+n*.018)+core(0,0,.64)+line('M-23 9L0 14 23 9',gold,1.7)
    }else if(mode==='armor'){
      art=path(alt?'M-24-10L-13-17 0-9 13-17 24-10 18 13 0 20-18 13Z':'M-23-13L0-8 23-13 20 16 8 12 0 21-8 12-20 16Z',ink,gold,1.8)+
        pair(path('M2 0L22-12 17 8 4 13Z',steel,trim,1.4)+line('M5 7L18 0M6 12L17 6',gold,1.4))+
        wings(10,-6,.75+n*.018,18)+core(0,0,.68)
    }else{
      const band=path('M-23-6L0-3 23-6V5L0 8-23 5Z',ink,gold,1.7)
      const frame={
        neck:line('M-19-12Q0 12 19-12',gold,3),
        belt:band,
        badge:pair(path('M0 1L14 3 11 20 4 13 0 15Z',steel,trim,1.4)),
        ring:at(0,6,1,circle(12,'none',gold,5)+circle(12,'none',fire,1)),
        ear:line('M0-17V11',gold,3)+at(0,-17,1,circle(4,fire,gold,2))+at(0,15,.47,crest)
      }[g.slot]
      art=frame+wings(4,0,alt ? .61:.48,alt?30:0)+core(0,0,.86)
    }
    const result=`<g class="my-art my-b${b} my-n${n}" stroke-linecap="round" stroke-linejoin="round" stroke="none" style="--my-fire:${fire};--my-time:${7.9-.46*n}s;--my-pulse:${3.4-.17*n}s;--my-alpha:${.48+.05*n}">${art}</g>`
    cache.set(key,result)
    return result
  }
  const weapon=(i,n)=>build(i,n,'weapon')
  function worn(i,n,side){
    const slot=Raid.gear[i].slot
    return at(side?55:50,slot==='helm'?18:69,side ? .9:1,build(i,n,slot))
  }
  function jewel(i,n,x,y){
    const slot=Raid.gear[i].slot
    return at(x,y,({neck:.84,belt:.93,badge:.55,ring:.48,ear:.5})[slot],build(i,n,slot))
  }
  function grip(i){
    const kind=Raid.gear[i].kind
    return ({bow:[57,46,52,0],orb:[45,50,50,0],fan:[49,50,82,24]})[kind] || [kind==='great'?73:65,17,83,-21]
  }
  function icon(i,n){
    const node=document.createElement('span'),slot=Raid.gear[i].slot
    node.className='equipment relic-art myth-gear'
    node.ariaHidden='true'
    const art=slot==='weapon'?weapon(i,n):at(50,50,slot==='helm'?1.1:slot==='armor'?1.25:1.85,build(i,n,slot))
    node.innerHTML=`<svg viewBox="0 0 100 100" aria-hidden="true">${art}</svg>`
    return node
  }
  return {icon,weapon,worn,jewel,grip,label:(i,n)=>themes[Raid.relicFor(i).id][0]+' · '+names[n-1]}
})()
