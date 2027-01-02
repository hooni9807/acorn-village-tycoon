// 칭호 동작은 무기/변신 동작 바깥쪽에 겹친다. 피해 판정과 턴 시간은 원래 전투 규칙을 따른다.
window.HonorStrike=(()=>{
  const tau=Math.PI*2
  const colors=[
    ['#fb521e','#ffac32','#fff7ac'],['#5b5eff','#35d8ff','#e8ffff'],
    ['#963aff','#ee91ff','#fff1fc'],['#dd7535','#ffcb4b','#fffad5']
  ]
  // 100위권부터 1위까지. 체중 이동, 준비, 방출, 회수 자세를 각각 x, y, 기울기로 지정.
  const forms=[
    [ // 일출: 낮게 딛고 위로 베기
      [[-2,2,-3],[-5,4,-8],[6,-4,8],[3,-1,4]],
      [[-4,3,-5],[-8,5,-13],[10,-10,12],[6,-4,2]],
      [[3,-4,6],[-9,7,-17],[13,-17,15],[7,-6,-5]],
      [[-6,-5,-9],[-12,8,-21],[16,-23,19],[9,3,9]],
      [[-9,5,-15],[0,-14,6],[20,-27,24],[13,5,-8]],
      [[-12,7,-21],[-5,-24,-8],[25,-35,27],[15,6,13]]
    ],
    [ // 별자리: 반동을 모아 공중 활주
      [[-3,-2,4],[-6,-4,-6],[7,-2,9],[-2,1,-3]],
      [[1,-5,7],[-10,-7,-11],[11,-4,14],[-4,-1,-6]],
      [[4,-7,10],[-13,1,-15],[15,-12,16],[-6,-5,-9]],
      [[-5,3,-8],[-16,-14,-18],[20,-6,20],[4,-13,-8]],
      [[7,-8,13],[-17,-18,-21],[25,-12,15],[-9,2,-12]],
      [[-9,3,-14],[-19,-24,-24],[31,-8,25],[8,-21,-16]]
    ],
    [ // 달빛: 떠오른 뒤 반달 궤적으로 내려찍기
      [[0,-3,-4],[-3,-6,-8],[4,2,6],[1,-1,2]],
      [[-4,2,-6],[-5,-12,-11],[7,4,9],[2,-4,-4]],
      [[2,-6,7],[-8,-18,-15],[11,4,13],[4,-7,-6]],
      [[-8,2,-10],[3,-23,-19],[14,5,16],[5,-9,6]],
      [[-10,-8,-14],[8,-29,-10],[17,6,22],[-2,-12,-9]],
      [[-12,4,-18],[10,-36,-23],[22,7,26],[9,-16,-12]]
    ],
    [ // 천체 시계: 역방향으로 감은 뒤 정지와 돌진
      [[2,0,3],[-4,-1,-5],[6,0,5],[6,0,5]],
      [[5,1,7],[-7,-4,-10],[10,-1,10],[9,-1,9]],
      [[8,-1,11],[-10,-7,-15],[14,1,13],[5,-3,-8]],
      [[10,-5,14],[-13,-11,-18],[19,-1,17],[17,-1,15]],
      [[12,2,18],[-15,-15,-23],[23,-6,21],[-6,0,-10]],
      [[14,-8,20],[-20,-19,-28],[28,-3,25],[23,-3,20]]
    ]
  ]
  const clamp=x=>Math.max(0,Math.min(1,x))
  function profile(p,e,unit){
    const data=HonorArt.read(p.honor)
    if(!data)return
    const {theme,power}=data
    const strength=e.stars?1.34:e.t==='counter'?1.2:e.m===1?1.16:e.m===3?1.08:1
    return {theme,power,unit,mag:strength*(.72+.07*power),variant:e.t==='counter'?4:e.stars?5:e.m||0}
  }
  function launch(p,e,u,from,to,unit,delay,flight,move,add){
    if(!u.crest || !u.crest.isConnected)return
    const data=profile(p,e,unit)
    if(!data)return
    const {theme,power,mag}=data
    const support=e.dmg==null&&!e.miss
    const [step,wind,release,follow]=forms[theme][power-1]
    const duration=delay+flight+175
    const frame=([x,y,angle],time,s=1)=>({
      transform:'translate('+x*unit*mag+'px,'+y*unit*mag+'px) rotate('+angle+'deg) scale('+s+','+(2-s)+')',
      offset:time/duration
    })
    const rest=[0,0,0]
    u.crestMotion?.cancel()
    u.crestMotion=move(u.crest,[
      frame(rest,0),frame(step,delay*.43,1.035),frame(wind,delay,1.07),
      frame(release,delay+flight*(theme===3 ? .4:.72),.96),
      frame(follow,delay+flight+36,1.03),frame(rest,duration)
    ],duration,'linear')
    const target=support?from:e.miss?{x:to.x,y:to.y-82*unit}:to
    add('honor',0,0,{...data,from,target,delay,flight,support,clock:performance.now(),life:delay+flight+100})
  }
  function finish(p,e,at,unit,add){
    const data=profile(p,e,unit)
    if(!data || !e.dmg)return
    add('honor',0,0,{...data,hit:true,target:at,clock:performance.now(),life:370+42*data.power})
  }
  const marks=[
    'M0 9Q-15 2 -8 -10L-4 -4Q3 -9 0 -21Q17 -3 7 6L3 2Z',
    'M0 -16 3 -4 14 0 3 4 0 16 -3 4 -14 0 -3 -4Z',
    'M-7 12A15 15 0 1 0 -9 -13A13 13 0 0 1 -7 12',
    'M0 -16 9 0 0 16 -9 0ZM0 -8 -4 0 0 8 4 0Z'
  ].map(path=>new Path2D(path))
  function draw(c,b){
    const {theme:h,power:n,unit,mag,variant:v}=b
    const [dark,ink,hot]=colors[h]
    const symbol=(x,y,a,s)=>{
      c.save()
      c.translate(x,y)
      c.rotate(a)
      c.scale(s,s)
      c.fillStyle=ink
      c.fill(marks[h],'evenodd')
      c.strokeStyle=hot
      c.lineWidth=1.15
      c.stroke(marks[h])
      c.restore()
    }
    const ring=(r,col,w=1,start=0,end=tau)=>{
      c.strokeStyle=col
      c.lineWidth=w
      c.beginPath()
      c.arc(0,0,r,start,end)
      c.stroke()
    }
    // 기간별 문양과 순위별 외곽 장식
    function seal(r,t){
      c.save()
      c.rotate((h===3?-1:1)*t*(h===3?2.1:1.2)+v*.32)
      if(n>=2)ring(r,ink,1.4)
      if(n>=4){
        c.setLineDash([3,5])
        ring(r+6,hot,1.5)
        c.setLineDash([])
      }
      const count=n+2,step=tau/count
      if(h===1||h===3){
        c.beginPath()
        for(let i=0;i<count;i++)c.lineTo(r*Math.cos(i*step),r*Math.sin(i*step))
        c.closePath()
        c.strokeStyle=ink
        c.lineWidth=1.1
        c.stroke()
      }
      for(let i=0;i<count;i++){
        c.rotate(step)
        if(h===0){
          c.beginPath()
          c.moveTo(r-3,-4)
          c.quadraticCurveTo(r+12,2,r+8+n*2,-9)
          c.lineTo(r,4)
          c.fillStyle=i%2?hot:ink
          c.fill()
        }else if(h===1)symbol(r,0,t+i,.25+n*.036)
        else if(h===2){
          c.beginPath()
          c.moveTo(r-10,0)
          c.quadraticCurveTo(r,16,r+12+n,0)
          c.quadraticCurveTo(r,-16,r-10,0)
          c.strokeStyle=i%2?ink:hot
          c.lineWidth=1.8
          c.stroke()
        }else{
          c.fillStyle=hot
          c.fillRect(r-5,-1,10,2)
          if(n>=3)symbol(r+7,0,Math.PI/2,.42)
        }
      }
      if(n===6){
        ring(r+15,hot,2,0,2.4)
        ring(r+15,hot,2,Math.PI,Math.PI+2.4)
      }
      c.restore()
    }
    c.save()
    try{
      c.lineJoin=c.lineCap='round'
      if(!b.hit && b.t<b.delay){
        const t=b.t/b.delay
        c.translate(b.from.x,b.from.y)
        c.scale(unit*mag,unit*mag)
        c.globalAlpha=.25+.62*Math.sin(Math.PI*t*.8)
        seal(55-22*t,t)
        symbol(0,-52,t*.45,.4+t*.55)
        return
      }
      if(!b.hit&&!b.support){
        const t=clamp((b.t-b.delay)/b.flight)
        const dx=b.target.x-b.from.x,dy=b.target.y-b.from.y
        const length=Math.hypot(dx,dy)
        c.translate(b.from.x,b.from.y)
        c.rotate(Math.atan2(dy,dx))
        c.globalAlpha=.9*clamp((b.life-b.t)/108)
        const rays=n>=5?3:n>=3?2:1
        for(let j=0;j<rays;j++){
          const arc=(j===1?-1:1)*(j===2 ? .22:1)
          const height=Math.min(length*.48,(22+n*6)*unit*mag)
          const lane=f=>arc*height*(h===0?-Math.sin(Math.PI*f)*(.5+f):h===1?Math.sin(tau*f):h===2?-1.45*Math.sin(Math.PI*f):Math.sin(Math.PI*f)*(.65-f)*2)
          const head=h===3?1-(1-t)**3:t
          c.beginPath()
          for(let i=0;i<=12;i++){
            const f=Math.max(0,head-(1-i/12)*(.42+n*.04))
            c.lineTo(length*f,lane(f))
          }
          c.strokeStyle=dark
          c.lineWidth=(5+n*.52)*unit
          c.stroke()
          c.strokeStyle=j?ink:hot
          c.lineWidth=2.2*unit
          c.stroke()
          symbol(length*head,lane(head),h===1?head*tau:Math.PI/2,unit*mag*(j ? .54:.84))
        }
        return
      }
      const t=b.hit?b.t/b.life:(b.t-b.delay)/(b.flight+100)
      const swell=1-(1-t)**3
      c.translate(b.target.x,b.target.y)
      c.scale(unit*mag,unit*mag)
      c.globalAlpha=clamp((1-t)*1.7)
      const radius=24+(16+4*n)*swell
      const light=c.createRadialGradient(0,0,0,0,0,radius*1.5)
      light.addColorStop(0,hot)
      light.addColorStop(.27,ink+'88')
      light.addColorStop(1,dark+'00')
      c.fillStyle=light
      c.fillRect(-radius*1.5,-radius*1.5,radius*3,radius*3)
      seal(radius,t)
      if(b.support)return
      c.rotate(v*.37)
      const count=[0,1,2,3,4,6,8][n]
      for(let i=0;i<count;i++){
        c.rotate(tau/count)
        if(h===0){
          c.fillStyle=i%2?ink:hot
          c.beginPath()
          c.moveTo(-6,0)
          c.quadraticCurveTo(-12,-radius,12,-radius*(1.38+.3*(i%2)))
          c.lineTo(4,-12)
          c.fill()
        }else if(h===1){
          const r=radius*(1.35+.35*(i%2))
          c.strokeStyle=ink
          c.lineWidth=2
          c.beginPath()
          c.moveTo(0,0)
          c.lineTo(r*.5,9)
          c.lineTo(r,0)
          c.stroke()
          symbol(r,0,t*3,.48+.3*(i%2))
        }else if(h===2){
          c.save()
          c.rotate(-t)
          symbol(radius*.92,0,0,1.5-.55*t)
          c.restore()
        }else{
          c.fillStyle=i%2?hot:ink
          c.fillRect(-1.4,0,2.8,radius*(i%2 ? .76:1.42))
          symbol(0,radius*1.35,-t,.62)
        }
      }
      if(n>=5)symbol(0,0,t*1.5,1.7-t)
      if(n===6){
        // 패왕의 왕관은 마지막 타격의 외곽에 나타난다.
        c.rotate(-v*.37)
        c.translate(0,-radius*.94)
        c.scale(.68+swell*.48,.68+swell*.48)
        c.fillStyle=dark
        c.strokeStyle=hot
        c.lineWidth=2
        c.beginPath()
        c.moveTo(-19,5)
        c.lineTo(-24,-11)
        c.lineTo(-9,-4)
        c.lineTo(0,-18)
        c.lineTo(9,-4)
        c.lineTo(24,-11)
        c.lineTo(19,5)
        c.closePath()
        c.fill()
        c.stroke()
        symbol(0,-3,0,.54)
      }
    }finally{c.restore()}
  }
  // 미리보기는 같은 동작 표와 캔버스 연출을 한 번만 재생한다.
  async function preview(stage,honor,mode='attack'){
    if(!stage.isConnected)return
    stage.replaceChildren()
    const surface=document.createElement('canvas')
    const hero=document.createElement('span')
    hero.className='hr-demo-hero'
    const actor=Actors.sprite({...Actors.profile(),honor},'side')
    actor.dataset.dir='right'
    hero.append(actor)
    stage.append(surface,hero)
    const w=stage.clientWidth,h=stage.clientHeight
    if(!w||!h)return
    const scale=Math.min(2,window.devicePixelRatio||1)
    surface.width=w*scale
    surface.height=h*scale
    const c=surface.getContext('2d')
    c.scale(scale,scale)
    const from={x:w*.21,y:h*.53},to={x:w*.74,y:h*.53},unit=Math.min(.83,w/480)
    const p={honor},e={m:1,dmg:1},pending=[]
    const add=(_,x,y,b)=>pending.push(b)
    const move=(node,frames,duration)=>node.animate(frames,{duration,easing:'linear'})
    if(mode==='counter'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      const skip=()=>!surface.isConnected||!stage.clientWidth
      try{
        const rule=await import('./boss.mjs')
        if(skip())return
        await HonorCinema.show({field:stage,e:{honor,name:rule.honorCounter(honor).name},
          p:Actors.profile(),name:Awards.title(honor),skip,
          move:(node,frames,duration,easing,opts)=>node.animate(frames,{duration,easing,...opts}),
          rest:ms=>new Promise(resolve=>setTimeout(resolve,ms))})
      }catch(err){console.warn('칭호 반격 미리보기 생략',err)}
      if(skip())return
    }
    const start=performance.now()
    if(mode==='attack'){
      launch(p,e,{crest:hero},from,to,unit,420,400,move,add)
      finish(p,e,to,unit,add)
      pending[1].clock=start+820
    }else if(mode==='counter'){
      const u={crest:hero}
      HonorWard.play(honor,u,from,'block',unit,move,add)
      setTimeout(()=>{
        if(surface.isConnected&&stage.clientWidth)HonorCounter.launch(honor,u,from,to,unit,move,add)
      },240)
    }else{
      hero.style.left='46%'
      from.x=w*.46
      const u={crest:hero}
      HonorWard.play(honor,u,from,mode,unit,move,add)
      if(mode==='guard')setTimeout(()=>{
        if(surface.isConnected&&stage.clientWidth)HonorWard.play(honor,u,from,'block',unit,move,add)
      },540)
    }
    function tick(time){
      if(!surface.isConnected || !stage.clientWidth)return
      c.clearRect(0,0,w,h)
      c.save()
      if(mode==='attack'||mode==='counter')c.translate(to.x,to.y)
      else{
        const remaining=(mode==='guard'?540:0)-(time-start)
        c.globalAlpha=remaining>0&&remaining<290?1:0
        c.translate(from.x+unit*(54+remaining*.53),from.y-unit*(15+remaining*.15))
      }
      c.rotate(Math.PI/4)
      c.strokeStyle='#e2c3ff97'
      c.lineWidth=1.6
      c.strokeRect(-13,-13,26,26)
      c.fillStyle='#fff7b9'
      c.fillRect(-4,-4,8,8)
      c.restore()
      for(const b of pending){
        b.t=time-b.clock
        if(b.t>=0 && b.t<b.life){
          if(b.riposte)HonorCounter.draw(c,b)
          else if(b.defense)HonorWard.draw(c,b)
          else draw(c,b)
        }
      }
      if(time-start<1490)requestAnimationFrame(tick)
    }
    tick(start)
  }
  return {launch,finish,draw,preview}
})()
