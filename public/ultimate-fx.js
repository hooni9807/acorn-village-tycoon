// 궁극기 전용 동작. 공격마다 하나의 캔버스 항목을 사용하고 시각과 궤적은 전투 로그에서 결정한다.
window.UltimateFX = (() => {
  // 무기 연출, 준비·타격 각도, 도약, 준비 시간, 소환 문양 (오른쪽이 진행 방향)
  const arts=[
    ['tree',-97,12,26,415,'M-22 0Q-3-25 25 0Q-3 25-22 0ZM-18 0H17M-5 0L2-7M4 0L9 5'],
    ['mist',-12,31,17,315,'M-28 0H28L18-6V6L28 0M-5 0L4-10H19L12-6M-5 0L4 10H19L12 6'],
    ['vine',-36,8,29,380,'M-26 0H25L10-7 14 0 10 7 25 0M-14 0L-25-7-20 0-25 7Z'],
    ['quartz',-158,104,57,465,'M-22 0L-9-12 14-9 25 0 14 9-9 12ZM-9-12L4 0-9 12M4 0H25'],
    ['harvest',112,-173,21,365,'M-21-19C22-19 28 12-7 22Q15 0-21-19Z'],
    ['skillet',69,-83,22,326,'M-23-8L-8-6-11-14Q27-6 18 8Q8 21-22 6L-9 3ZM-6 0Q7-3 9 7Z'],
    ['coral',-75,122,38,320,'M-26 6Q-3 8 25-16Q10 14-26 6ZM-19 2Q-8-8 7-7'],
    ['salute',-51,27,13,405,'M-20-7H5Q18-6 24 0Q18 6 5 7H-20L-10 0ZM-2-7V7M5-7V7'],
    ['rune',-156,120,45,470,'M-30 0H-13V-13L-7-7H13L29 0 13 7H-7L-13 13V0M-4 0L6-4 14 0 6 4Z'],
    ['star',-77,37,47,444,'M-24 0L-6-6 0-24 6-6 24 0 6 6 0 24-6 6ZM-7 0L0-7 7 0 0 7Z'],
    ['frost',-59,29,35,350,'M-27 0L-10-7 30 0-10 7ZM-10-7L-20-14-14 0-20 14-10 7M-14 0H27'],
    ['steam',117,-46,27,375,'M-20 0L13-22Q29 0 13 22ZM-20 0L17-9M-20 0L17 9M-20 0H20']
  ]
  const shapes=new Map()
  const tau=Math.PI*2
  const clamp=v=>Math.max(0,Math.min(1,v))
  async function play({e,p,u,unit,from,to,move,rest,land,add,skip,swish,thud}){
    const g=e.ultimate,n=e.stars
    const [style,back,angle,lift,delay,d]=arts[g]
    if(!shapes.has(g))shapes.set(g,new Path2D(d))
    const rank=AstralFX.profile(p,1,style,n)
    const flight=320+g%3*42
    const hits=Math.min(e.dmg,2+Math.floor(n/3)) || 1
    const span=flight+230+(hits-1)*120
    const point=(x,y)=>x*unit+'px '+y*unit+'px'
    const pose={arm:u.arm,body:u.body,point,move,idle:0,back,delay,flight,hits,
      close:false,spin:g===4,thrust:g===1||g===10,kind:Raid.gear[9+3*g].kind,support:false}
    const data={rank,g,n,full:e.complete,shape:shapes.get(g),unit,from,to,style,m:1,shine:rank.shine}
    const emit=(phase,life)=>add('ultimate',0,0,{...data,phase,life,clock:performance.now()})
    u.actor.dataset.pose='skill'
    try {
      AstralFX.pose(rank,pose)
      HonorStrike.launch(p,e,u,from,to,unit,delay,flight,move,add)
      emit('charge',delay)
      await rest(delay)
      if(skip())return
      AstralFX.pose(rank,{...pose,angle,release:12+g%4*4,span})
      const peak=point(6,-lift-n*1.8)
      move(u.actor,[{translate:'0 0'},{translate:peak,offset:.34},
        {translate:point(9,-lift*.32),offset:.62},{translate:'0 0'}],flight+180,'ease-in-out')
      emit('summon',flight)
      swish()
      await rest(flight)
      if(skip())return
      emit('impact',650+32*n)
      thud(1.15)
      await land(hits)
      if(!skip())await rest(190)
    } finally { u.actor.dataset.pose='' }
  }

  // 진행률 1에서 모든 문양은 보스 중심으로 수렴한다.
  function path(g,v,lane,dx,dy,wave){
    const f=1-v,h=Math.sin(Math.PI*v),s=lane*24
    const x=-dx*f,y=-dy*f
    switch(g){
      case 0:return [f*(s*2+wave),f*114-24*h]
      case 1:return [x,y+h*(s+wave+25*Math.sin(v*tau))]
      case 2:return [s*f*1.8,-172*f-24*h]
      case 3:return [s*f,154*(1-v*v)]
      case 4:return [x+38*h,y+(lane<0?-1:1)*h*(68+wave)]
      case 5:return [x,y+h*(s+wave-84)]
      case 6:return [f*107*Math.cos(v*tau+lane),f*(96+wave)+h*s]
      case 7:return [x+h*s,y-h*(132+wave)]
      case 8:return [f*(lane<0?-115:115),-f*(138+s)]
      case 9:return [f*116*Math.cos(v*tau*1.4+lane*2),f*105*Math.sin(v*tau*1.4+lane*2)]
      case 10:return [-156*f,f*(s+wave)]
      case 11:return [f*(s+wave)+18*h*Math.cos(v*tau+lane),f*145]
    }
  }

  // 각성 시 소환 무기의 궤적과 시전자 몸의 중심 이동을 함께 연출한다.
  // 전진 거리, 상승 높이, 기울기, 궤적의 방향
  const strides=[
    [  4,22, -8, 1], [27, 6, 14,-1], [-9,17,-13, 1], [14,39, 21,-1],
    [ 20,14,-24, 1], [13,12, 16, 1], [ 28,21, 19,-1], [-16,9,-18,-1],
    [ 18,30, 26,-1], [ 0,33, -7, 1], [ 32, 5, 10, 1], [ 8,25,-17,-1]
  ]
  async function awaken({e,p,u,unit,from,to,move,rest,land,add,swish,thud,buff,skip}){
    const [g,n,full]=e.form,m=e.m
    const [style,back,angle,,wind,d]=arts[g]
    if(!shapes.has(g))shapes.set(g,new Path2D(d))
    const rank=AstralFX.profile(p,m,style,n)
    const [x,y,lean,sign]=strides[g]
    const support=e.dmg==null && !e.miss
    const target=support && e.fx!=='mark' ? from : e.miss ? {...to,y:to.y-90*unit} : to
    const delay=wind*.47+[0,115,58,84][m]
    const flight=[204,304,266,236][m]+(g%3)*15
    const hits=support||e.miss ? 1 : Math.max(1,Math.min(e.dmg,1+(m===1?1:0)+Math.floor(n/5)))
    const span=flight+230+(hits-1)*120
    const point=(a,b)=>a*unit+'px '+b*unit+'px'
    const pose={arm:u.arm,body:u.body,point,move,idle:0,back:back*.73+sign*[0,28,-44,18][m],
      delay,flight,hits,close:false,spin:m===1&&(g===4||g===6),thrust:g===1||g===10,
      kind:Raid.modes[g] ? Raid.gear[Raid.modes[g].ids[0]].kind : p.kind,support}
    const emit=(phase,life)=>add('ultimate',0,0,{phase,life,rank,g,n,full,shape:shapes.get(g),
      unit,from,to:target,style,m,shine:rank.shine,awake:true,clock:performance.now()})
    u.actor.dataset.pose='skill'
    try {
      AstralFX.pose(rank,pose)
      HonorStrike.launch(p,e,u,from,to,unit,delay,flight,move,add)
      emit('charge',delay)
      await rest(delay)
      if(skip())return
      AstralFX.pose(rank,{...pose,angle:angle+sign*[8,38,-34,55][m],release:8+rank.dx*.4+m*4,span})
      const push=[1,1.24,.68,.48][m]
      move(u.actor,[
        {translate:'0 0',rotate:'0deg'},
        {translate:point(-x*.23,-y*.35),rotate:-lean*.45+'deg',offset:.18},
        {translate:point(x*push,-y*push-rank.jump*.45),rotate:lean*push+'deg',offset:.48},
        {translate:point(x*.54,rank.end*.32),rotate:rank.reset*.2+'deg',offset:.72},
        {translate:'0 0',rotate:'0deg'}
      ],flight+185,'ease-in-out')
      swish()
      emit(support?'bless':'surge',support?780:flight)
      if(support)return await buff()
      await rest(flight)
      if(skip())return
      if(!e.miss){
        emit('impact',430+n*24)
        if(m===1)thud(.85)
      }
      await land(hits)
    } finally { u.actor.dataset.pose='' }
  }

  function surge(c,b,t,stamp){
    const {g,n,m,rank,from,to,unit}=b
    const dx=(to.x-from.x)/unit,dy=(to.y-from.y)/unit
    const count=1+2*Math.floor((n+(m===1?2:0))/4)
    const sign=strides[g][3]
    for(let i=0;i<count;i++){
      const lane=i-(count-1)/2
      const q=clamp(t-(1-t)*Math.abs(lane)*.09)
      if(!q)continue
      const at=v=>{
        const a=Math.PI*v,h=Math.sin(a)
        const [sx,sy]=path(g,v,lane,dx,dy,rank.wave*Math.cos(a+lane))
        const mix=h*(.26+n*.025)
        const arc=[sign*12,sign*45,32*Math.cos(a*3),-38*Math.sin(a*2)][m]
        return [-dx*(1-v)*(1-mix)+mix*sx+rank.dx*h,
          -dy*(1-v)*(1-mix)+mix*sy+h*(arc+lane*19+rank.wave*.48)]
      }
      c.beginPath()
      for(let j=0;j<=12;j++)c.lineTo(...at(q*(.28+j*.06)))
      c.strokeStyle=rank.ink+'99'
      c.lineWidth=5+n*.72
      c.stroke()
      c.strokeStyle=rank.shine
      c.lineWidth=2.1
      c.stroke()
      const [x,y]=at(q),[px,py]=at(q-.02)
      stamp(x,y,Math.atan2(y-py,x-px),lane===0?rank.power*(.68+n*.045):.44)
      if(n>=7 && lane===0){
        for(let j=1;j<=n-5;j++)stamp(...at(q*(1-j*.1)),q*tau+j,.44-.05*j)
      }
    }
  }

  // 반격은 세트별로 방패를 걷어 내는 방향, 반동, 비행 곡선과 잔상 모양을 달리한다.
  const parries=[
    [-18, 18, 14,  35], [-40, 11, -9, 18], [-26,-13,-14,-33],
    [-16, 22, 35,  58], [ 42, 17,  9,-28], [ 49, 11, -8,-49],
    [-36, 24, 13,  26], [-20,-20, 16,-64], [-59, 14, 29,-15],
    [ 31, -7, 26, -32], [-13, 32,  4,  0], [ 55, 12, 12, 48]
  ]
  async function counter({e,p,u,unit,from,to,move,rest,land,add,swish,skip}){
    const [g,n,full]=e.form
    const [style,back,angle,,wind,d]=arts[g]
    const [turn,push,jump,curve]=parries[g]
    if(!shapes.has(g))shapes.set(g,new Path2D(d))
    const rank=AstralFX.profile(p,0,style,n)
    const delay=wind*.42+12,flight=210+Math.abs(curve),hits=Math.min(e.dmg,1+Math.floor(n/4))
    const span=flight+230+(hits-1)*120
    const point=(x,y)=>x*unit+'px '+y*unit+'px'
    const pose={arm:u.arm,body:u.body,point,move,idle:0,back:back*.62+turn,delay,flight,hits,
      close:true,spin:g===4||g===5,thrust:g===1||g===10,kind:Raid.gear[Raid.modes[g].ids[0]].kind,support:false}
    const emit=(phase,life)=>add('ultimate',0,0,{phase,life,rank,g,n,full,curve,shape:shapes.get(g),
      unit,from,to,style,m:0,shine:rank.shine,clock:performance.now()})
    u.actor.dataset.pose='skill'
    u.h.classList.add('la-counter')
    try{
      move(u.shield,[{scale:'1'},{scale:'1.38',rotate:turn+'deg',offset:.23},
        {scale:'.48',opacity:0,offset:.49},{scale:'1',opacity:1}],delay+span)
      AstralFX.pose(rank,pose)
      HonorStrike.launch(p,e,u,from,to,unit,delay,flight,move,add)
      emit('charge',delay)
      await rest(delay)
      if(skip())return
      move(u.actor,[{translate:'0 0'},{translate:point(push,-jump-rank.jump*.58),rotate:turn*.5+'deg',offset:.41},
        {translate:point(push*.55,rank.dy*.5),rotate:-turn*.2+'deg',offset:.68},{translate:'0 0',rotate:'0deg'}],span)
      AstralFX.pose(rank,{...pose,angle:angle-turn,release:12+n,span})
      swish()
      emit('return',flight)
      await rest(flight)
      if(skip())return
      emit('impact',410+26*n)
      await land(hits)
      await rest(100)
    } finally {
      u.actor.dataset.pose=''
      u.h.classList.remove('la-counter')
    }
  }
  function reflected(c,b,t,stamp){
    const {g,n,rank,curve,from,to,unit}=b
    const dx=(to.x-from.x)/unit,dy=(to.y-from.y)/unit
    const lanes=1+2*Math.floor(n/3)
    for(let j=0;j<lanes;j++){
      const side=j-(lanes-1)/2
      const q=clamp(t-(1-t)*.08*Math.abs(side))
      const point=v=>{
        const h=Math.sin(Math.PI*v),r=1-v
        const [x,y]=path(g,v,side,dx,dy,rank.wave)
        const w=h*.46
        return [(1-w)*(-dx*r)+x*w+rank.dx*h,
          (1-w)*(-dy*r)+y*w+h*(curve+side*16+rank.wave*Math.cos(tau*v))]
      }
      c.beginPath()
      for(let i=0;i<=12;i++)c.lineTo(...point(q*(.22+i*.065)))
      c.strokeStyle=rank.ink+'a0'
      c.lineWidth=6+n*.65
      c.stroke()
      c.strokeStyle=rank.shine
      c.lineWidth=2
      c.stroke()
      const [x,y]=point(q),[px,py]=point(q-.02)
      stamp(x,y,Math.atan2(y-py,x-px),side===0 ? .94+n*.047:.52)
      if(!side&&n>=5){
        for(let k=1;k<=Math.floor(n/2);k++)stamp(...point(q*(1-k*.11)),k+t*tau,.5-k*.06)
      }
    }
  }
  function draw(c,b){
    const {n,g,rank,phase,from,to,unit,full,shape}=b
    const {ink,shine,wave}=rank
    const t=clamp(b.t/b.life)
    if(phase!=='summon' && phase!=='surge' && phase!=='return') AstralFX.draw(c,b)
    const center=phase==='charge'?from:to
    c.save()
    c.translate(center.x,center.y)
    c.scale(unit,unit)
    c.lineCap=c.lineJoin='round'
    function stamp(x,y,a,size){
      c.save()
      c.translate(x,y)
      c.rotate(a)
      c.scale(size,size)
      c.fillStyle=ink+'bd'
      c.fill(shape)
      c.strokeStyle=ink
      c.lineWidth=4
      c.stroke(shape)
      c.strokeStyle=shine
      c.lineWidth=1.6
      c.stroke(shape)
      c.restore()
    }
    function arc(r,a,length,col,width){
      c.beginPath()
      c.arc(0,0,r,a,a+length)
      c.strokeStyle=col
      c.lineWidth=width
      c.stroke()
    }
    if(b.awake && phase!=='surge')c.scale(.76,.76)
    if(phase==='return'){
      reflected(c,b,t,stamp)
    }else if(phase==='surge'){
      surge(c,b,t,stamp)
    }else if(phase==='bless'){
      c.globalAlpha=clamp((1-t)*2)
      const count=3+Math.floor(n/2)
      for(let i=0;i<count;i++){
        const a=tau*i/count+t*strides[g][3]*3
        stamp(Math.cos(a)*58,Math.sin(a)*28+28-75*t,a,.72)
      }
    }else if(phase==='charge'){
      const radius=70-23*t+n
      c.globalAlpha=clamp(t*5)
      arc(radius,0,tau,ink,2)
      for(let i=0;i<3;i++){
        const a=i*tau/3+t*2
        arc(radius+5,a,1.4,shine,2.5)
        stamp(radius*Math.cos(a),radius*Math.sin(a),a+Math.PI,.56)
      }
    }else if(phase==='summon'){
      const count=3+2*Math.floor(n/3)+(full?2:0)
      const dx=(to.x-from.x)/unit,dy=(to.y-from.y)/unit
      for(let i=0;i<count;i++){
        const lane=i-(count-1)/2
        const q=clamp(t*(1+.06*Math.abs(lane))-.06*Math.abs(lane))
        if(!q)continue
        const point=v=>path(g,v,lane,dx,dy,wave*Math.sin(v*Math.PI+lane))
        c.beginPath()
        for(let j=0;j<=12;j++)c.lineTo(...point(q*(.4+.05*j)))
        c.strokeStyle=ink+'88'
        c.lineWidth=5+n*.6
        c.stroke()
        c.strokeStyle=shine
        c.lineWidth=1.6
        c.stroke()
        const [x,y]=point(q),[px,py]=point(q-.025)
        stamp(x,y,Math.atan2(y-py,x-px),lane===0?1.3+n*.055:.48+n*.032)
      }
    }else{
      c.globalAlpha=clamp((1-t)*1.65)
      const size=(1-(1-t)**4)*(66+4*n)
      const count=4+Math.floor(n/2)
      for(let i=0;i<count;i++){
        const a=i*tau/count+t*(g%2?-1:1)
        stamp(Math.cos(a)*size,Math.sin(a)*size,a,.82-.44*t)
      }
      if(full){
        c.globalCompositeOperation='screen'
        for(let i=0;i<6;i++)arc(size+10,t*2+i*tau/6,.72,'#ffe7a1',2)
      }
    }
    c.restore()
  }
  return {play,awaken,counter,draw}
})()
