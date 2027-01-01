// 전투 입장 정보로만 구성한다. 방어 판정과 피해량은 전투 로그를 따른다.
window.WardFX = (() => {
  const tau = Math.PI*2
  const clamp = x => Math.max(0,Math.min(x,1))
  // 피격 반동(x,y,각도), 착지와 반격 자세, 방어 시 무게중심, 문양 회전량
  const forms = [null,
    [-15, -3,-13, -6, 2, -4,  4,  5,  .32], // 새싹
    [-21,  2, -9, -8,-6,  6, -3,  8, -.86], // 물결
    [-14,-12,-25,  3, 1,  9,  9, -4, 1.24], // 달빛
    [-10,  5,-16, -4, 3,-11, 11,  7,-1.57], // 나침반
    [-13, -9,  9, -7, 5, -8, -5, -7, 1.06], // 개화
    [-17,-15,-21,  6,-4, 13, 13,-10, -1.2], // 불사조
    [ -7,  4, -7, -7, 4, -7,  6, 10,   .2], // 빙정
    [-19,  6,-24,  8,-7, 16, 16,  3, 2.44], // 적룡
    [-11,-16, 18,  4,-9,-12, -8,-13,-3.14], // 일식
    [ -5,  4, -4,  7,-13, 7, 10,-16, 1.57]  // 왕관
  ]
  // 장비 위치와 문양이 펼쳐지는 방향
  const slots = {
    armor:[0,10,.25], helm:[0,-27,-1.57], neck:[0,14,1.57],
    ear:[-24,0,-2.45], ring:[24,15,-.76], belt:[0,26,2.36], badge:[13,11,3.14]
  }
  const paths = {
    cloak:'M-9 6Q-10-10 10-8Q9 9-9 6L5-5',
    acorn:'M-6-2Q-7 5 0 9Q7 5 6-2M-8-2Q0-13 8-2ZM0-7L2-10',
    scale:'M-9-7H9Q9 6 0 10Q-9 6-9-7ZM-7-2L0 4 7-2',
    pearl:'M-7 0A7 7 0 1 0 7 0A7 7 0 1 0-7 0M-4 0Q-4-4 0-4',
    hood:'M-9 6Q-9-6 0-10Q10-5 9 6L4 8Q0-4-4 8Z',
    berry:'M0-4C-9-10-12 3 0 9C12 3 9-10 0-4L4-10',
    miner:'M-10 3H10M-8 3Q0-18 8 3M-2 0L0-4 2 0 0 3Z',
    belt:'M-9-5H9V5H-9ZM-4 0H3L0-3M3 0L0 3',
    straw:'M-11 2Q0-1 11 2Q0 9-11 2M-6 1L-4-6H4L6 1',
    sun:'M0-10L3-4 9-5 6 0 9 6 3 4 0 10-3 4-9 6-6 0-9-5-3-4Z',
    apron:'M-4-9H4L5-3 9 7H-9L-5-3ZM-3 1Q0 7 3 1',
    cup:'M-7-4H6Q5 12-7 4ZM6-3Q14-2 5 2M-8 8H7',
    captain:'M-10 4L-7-5 0-8 7-5 10 4Q0 0-10 4M-5 3Q0 10 5 3',
    anchor:'M0-7V8M-8 0Q0 16 8 0M-4-4H4',
    party:'M-7 7L-2-9 8 3ZM3-4L8-8M6-2H10',
    ribbon:'M0 0L-9-6V5L9-6V5ZM0 0L-5 9M0 0L5 9',
    plate:'M-9-6L0-3 9-6 7 4 0 10-7 4ZM0-3V9',
    rune:'M0-10L7 0 0 10-7 0ZM0-10V10M-7 0H7',
    wizard:'M-10 5H10L3 1 0-5 5-9-4-7-6 1Z',
    moon:'M5-8A9 9 0 1 0 8 5Q-4 4 5-8Z',
    fur:'M-9-4L0-8 9-4 6 5 3 2 0 9-3 2-6 5Z',
    snow:'M-9 0H9M-5-8L5 8M5-8L-5 8M-4 0L0-4 4 0 0 4Z',
    towel:'M-9 4Q-10-7 0-7Q10-7 9 4ZM-4 4Q-3-4 6-4',
    stone:'M-9 3L-5-6 4-8 9 1 3 7-5 7ZM-5-6L0 1 9 1'
  }
  const icons = new Map()
  function profile(p) {
    if (!/^\d{14}$/.test(p.outfit || '')) return null
    const {stars}=GearLight.read(p.glints)
    const pieces=[]
    for (const {id,slot,grade} of Outfit.equipment('00'+p.outfit)) {
      const gear=Raid.gear[id]
      if (grade!==3 || !gear?.ascArt || !slots[slot]) continue
      const n=stars[slot] || 1
      const [ink,light]=StarArt.palette(n)
      const [x,y,angle]=slots[slot]
      if(!icons.has(id)) icons.set(id,new Path2D(paths[gear.kind] || paths.rune))
      pieces.push({slot,n,ink,light,x,y,angle,icon:icons.get(id),group:gear.group})
    }
    // 한 몸의 동작은 최고 성급을 따르고 각 부위의 빛은 개별 성급을 유지한다.
    pieces.sort((a,b)=>b.n-a.n)
    return pieces.length ? {pieces,lead:pieces[0]} : null
  }

  function play(u,at,mode,unit,move,add) {
    if (!u.ward) return false
    const {lead:{n,angle,group}}=u.ward
    const [x,y,tilt,bx,by,roll,brace,rise]=forms[n]
    const hit=mode==='hit', block=mode==='block', team=mode==='team'
    const ms=hit?430:block?308:390
    const pose=(dx,dy,a,s,offset)=>({
      transform:'translate('+dx*unit+'px,'+dy*unit+'px) rotate('+a+'deg) scale('+(2-s)+','+s+')',offset
    })
    const weight=hit?1:block ? .48:team ? .38:.8
    const twist=Math.sin(angle)*4+(group%3-1)*2
    const contact=hit||block
      ?pose(x*weight,y*weight,(tilt+twist)*weight,n===7 ? .9:1.04,.18)
      :pose(brace*weight,rise*weight,(brace+twist)*weight,rise>0 ? .89:1.08,.4)
    const hold=contact.offset+(n===7 ? .24:.095)
    move(u.body,[
      pose(0,0,0,1,0),contact,{...contact,offset:hold},
      pose((bx+(block?6:0))*weight,by*weight,roll*weight,.95,.69),
      pose(0,0,0,1,1)
    ],ms,'cubic-bezier(.22,.62,.31,1)')
    if(block||mode==='guard'){
      move(u.shield,[{transform:'scale(1)'},
        {transform:'translateX('+(block?-7:7)+'px) scale('+(1.09+n*.027)+') rotate('+roll+'deg)',offset:.32},
        {transform:'scale(1)'}],ms)
    }
    add('ward',at.x,at.y,{mode,ward:u.ward,unit,life:(hit?410:block?370:550)+n*14,clock:performance.now()})
    return true
  }

  const leaf=new Path2D('M28 0Q39-16 59 0Q39 16 28 0ZM29 0H52')
  const crescent=new Path2D('M-42-31Q17-73 50-4Q13-52-42-31Z')
  const compass=new Path2D('M25 0L42-6 61 0 42 6ZM42-6V6')
  const feather=new Path2D('M20-6Q49-11 77-43Q71-18 51-11L62-13Q48 1 20-6Z')
  const shard=new Path2D('M29 0H63L50-4 40-15 42-3 29 0 42 3 40 15 50 4 63 0')
  const dragon=new Path2D('M-33-34Q23-75 52-7L43-11 40 4 30-16 36-15Q17-51-33-34Z')
  const crown=new Path2D('M-18-40L-25-61-9-51 0-68 9-51 25-61 18-40ZM-16-36H16')
  const kite=new Path2D('M0-42Q19-31 34-31Q38 16 0 41Q-38 16-34-31Q-19-31 0-42Z')
  function draw(c,b) {
    const {mode,ward:{pieces,lead},unit}=b
    const {n,ink,light}=lead
    const t=clamp(b.t/b.life), hit=mode==='hit', block=mode==='block'
    const open=1-(1-clamp(t*(hit||block?2.3:1.64)))**3
    const fade=clamp((1-t)*2.6)
    const spin=forms[n][8]
    const radius=(hit ? .76:block ? .86:1)*(.77+.034*n)*(.6+.4*open)
    c.save()
    c.translate(b.x,b.y)
    c.scale(unit,unit)
    c.lineCap=c.lineJoin='round'
    c.globalAlpha=fade
    function line(path,color,width){
      c.strokeStyle=color
      c.lineWidth=width
      c.stroke(path)
    }
    function seal(path,fill=ink+'66'){
      c.fillStyle=fill
      c.fill(path)
      line(path,ink,3.6)
      line(path,light,1.25)
    }
    function orbit(rx,ry,angle,color,width,start=0,span=tau){
      c.strokeStyle=color
      c.lineWidth=width
      c.beginPath()
      c.ellipse(0,0,rx,ry,angle,start,start+span)
      c.stroke()
    }
    function radial(path,count,angle){
      c.save()
      c.rotate(angle)
      for(let i=0;i<count;i++){
        seal(path)
        c.rotate(tau/count)
      }
      c.restore()
    }
    c.save()
    c.scale(radius,radius)
    if(hit){
      // 방어하지 않은 피격에는 깨져 나가는 호를 그린다.
      for(let i=-1;i<=1;i++){
        c.save()
        c.rotate(i*.62)
        c.translate(15*open,0)
        orbit(31,45,0,ink,6*(1-t)+.2,-.23,.46)
        orbit(31,45,0,light,1.4,-.23,.46)
        c.restore()
      }
    } else if(mode==='team'){
      orbit(44,48,0,ink,3,Math.PI*(1-open),tau*open)
      orbit(48,13,0,light,1.8)
    } else {
      c.save()
      c.translate(block?23-9*Math.sin(t*Math.PI):18*open,2)
      c.scale(block ? .66:.83,1)
      seal(kite,ink+'29')
      c.scale(.88,.88)
      line(kite,light,1)
      c.restore()
    }
    c.globalCompositeOperation='screen'
    const turn=spin*t*(hit?-1:1)
    if(n===1) radial(leaf,3,turn)
    if(n===2) {
      for(let j=0;j<3;j++) orbit(34+16*t+j*6,15+j*5,turn+j*.22,j===1?light:ink,2.7)
    }
    if(n===3) radial(crescent,2,turn)
    if(n===4) {
      orbit(43,43,0,ink,2)
      radial(compass,4,turn)
    }
    if(n===5) radial(leaf,8,turn)
    if(n===6||n===10){
      for(const side of [-1,1]){
        c.save()
        c.scale(side,1)
        c.rotate(.44*(1-open))
        for(let j=0;j<(n===10?6:4);j++){
          seal(feather,j%2?ink+'99':light+'57')
          c.rotate(.21)
          c.scale(.91,.95)
        }
        c.restore()
      }
    }
    if(n===7){
      radial(shard,6,turn)
      radial(compass,6,turn+Math.PI/6)
    }
    if(n===8){
      radial(dragon,3,turn)
      radial(crescent,3,-turn*.6)
    }
    if(n===9){
      orbit(42,42,0,ink,7)
      orbit(47,47,0,light,2)
      for(let i=0;i<3;i++)orbit(65,19,turn+i*Math.PI/3,light,1.7)
    }
    if(n===10){
      radial(compass,10,turn)
      orbit(48,48,0,light,2)
      seal(crown,ink+'dd')
    }
    c.restore()
    // 각 부위에서 시작하는 빛줄기와 장비 문양. 추가 파티클 없이 한 캔버스에서 처리한다.
    for(const p of pieces){
      const a=p.angle+forms[p.n][8]*(hit?-.52:.36)*t
      const r=(31+p.n*2.6)*(hit?open+t*.45:open)
      const x=p.x*(1-open)+Math.cos(a)*r
      const y=p.y*(1-open)+Math.sin(a)*r
      c.save()
      c.globalAlpha=fade*(1-open*.58)
      c.strokeStyle=p.ink
      c.lineWidth=1+p.n*.21
      c.beginPath()
      c.moveTo(p.x,p.y)
      const bend=forms[p.n][8]*7
      c.quadraticCurveTo((x+p.x)*.5-Math.sin(a)*bend,(y+p.y)*.5+Math.cos(a)*bend,x,y)
      c.stroke()
      c.globalAlpha=fade
      c.translate(x,y)
      c.scale(.68+p.n*.043,.68+p.n*.043)
      c.fillStyle='#231d47c9'
      c.beginPath()
      c.arc(0,0,10,0,tau)
      c.fill()
      orbit(11,11,0,p.ink,2)
      line(p.icon,p.light,1.7)
      const sparks=Math.floor(p.n/2)
      for(let i=0;i<sparks;i++){
        const phase=tau*i/sparks+a+forms[p.n][8]*t
        orbit(14+4*t,14+4*t,phase,p.light,1.6,0,.27)
      }
      c.restore()
    }
    c.restore()
  }
  return {profile,play,draw}
})()
