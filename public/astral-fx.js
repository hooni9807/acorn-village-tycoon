// 성급은 파티원 입장 정보에서만 읽는다. 모션은 기존 타격 시각에 맞춘다.
window.AstralFX = (() => {
  const tau = Math.PI * 2
  const clamp = x => Math.max(0,Math.min(1,x))
  // 준비 각도, 손의 이동, 궤적 굴곡, 타격 시 기울기, 잔상 문양
  const weapons = {
    tree:   [-42,-3,-24,-32,  8,'M-9 1Q-3-9 11-4Q6 7-9 1ZM-7 1L6-3'],
    mist:   [ 18,-23,6,  12, 17,'M-10 0H9M3-5L12 0 3 5M-5-5L4 0-5 5'],
    vine:   [-12,-18,-4,-23, -9,'M-12 0H11L3-4 5 0 3 4 11 0M-10-4L-5 0-10 4'],
    quartz: [-54,-9,-24,-53, 22,'M-9 0L-3-6 9 0-3 6ZM-3-6V6'],
    harvest:[ 65, 5, 12, 36,-14,'M-9-7Q14-2 4 10Q7 0-9-7Z'],
    skillet:[ 29,-7, 14, 24, 12,'M-10 0H-4A6 6 0 1 1 8 0A6 6 0 1 1-4 0'],
    coral:  [-32,-9,-11,-15, 14,'M-12 4Q-1 4 10-6Q6 4-12 4Z'],
    salute: [-16,-9,  5,-66,-21,'M-10-4L1-3Q14 0 1 3L-10 4-4 0Z'],
    rune:   [-46,-8,-19,-40, 21,'M-12 0H11L5-4H-5V4H5L11 0M-6-7V7'],
    star:   [ 42, 9,-17,-44, -5,'M-9 0L-2-2 0-9 2-2 9 0 2 2 0 9-2 2Z'],
    frost:  [-24,-16,-16, -6, 13,'M-12 0L-4-3 13 0-4 3ZM-4-3L-8-6M-4 3L-8 6'],
    steam:  [ 55, 6,  8, 28,-10,'M-7 0L6-8Q12 0 6 8ZM-7 0L8-3M-7 0L8 3']
  }
  // 예비 동작 x/y/회전, 도약, 마무리 높이/각도, 회수 각도, 궤적 파동
  const forms = [null,
    [-4, 5,-12,  3,-11,-16,  7,  5],
    [ 6,-4, 26,  7,  2, 21,-18, 16],
    [-8, 9,-38, 14,-19,-41, 20,-21],
    [ 2,-9, 54, 10, -3, 36,-37,  0],
    [11, 2,-56, 18,-13, 26, 45, 24],
    [-9,12, 33, 27,-24,-56, 19,-32],
    [ 0,-15,-21,12,  5, 51,-28, 14],
    [-13,4, 76, 21,-16,-29, 62, 37],
    [ 8,-11,-93,30, -9, 66,-55,-41],
    [ 0,14,115, 38,-26,-73, 48, 52]
  ]
  const shapes = new Map()
  function profile(p,m,style,setStars) {
    if ((!p.ascended && !setStars) || !weapons[style]) return null
    const n = setStars || GearLight.read(p.glints).stars.weapon || 1
    const [angle,x,y,arc,lean,d] = weapons[style]
    if (!shapes.has(style)) shapes.set(style,new Path2D(d))
    const [dx,dy,turn,jump,end,finish,reset,wave] = forms[n]
    const [ink,shine] = StarArt.palette(n)
    return {n,angle,x,y,arc,lean,dx,dy,turn,jump,end,finish,reset,wave,ink,shine,
      power:[.86,1.2,1,1.08][m], shape:shapes.get(style)}
  }
  function pose(r,{arm,body,point,move,idle,back,angle,release,delay,flight,hits,span,close,spin,thrust,kind,support}) {
    const {angle:prep,x,y,lean,dx,dy,turn,jump,end,finish,reset,power}=r
    const narrow=thrust || kind==='bow' || kind==='cannon'
    const grip=(a,h,v,offset)=>({rotate:a+'deg',translate:point(h,v),offset})
    const stance=(h,v,a,offset)=>({translate:point(h,v),rotate:a+'deg',offset})
    const wind=back+prep*.36+turn*(narrow ? .18:.42)
    const hold=grip(wind,x+dx*.48,y+dy*.4,0)
    if (!span) {
      move(arm,[grip(idle,0,0,0),grip(idle+prep+turn*.68,dx,dy,.37),
        {...hold,offset:.84},{...hold,offset:1}],delay+12,'ease-in-out')
      move(body,[stance(0,0,0,0),stance(dx*.46,dy*.5,turn*.11,.4),
        stance(-6,close?5:-jump*.26,-lean*.64,.88),stance(-6,close?5:-jump*.26,-lean*.64,1)],delay,'ease-in-out')
      return
    }
    const frames=[hold]
    const swing=angle+(spin?360:0)+finish*(narrow ? .16:.75)*power
    for(let i=0;i<hits;i++){
      const hit=flight+i*120
      const stop=grip(i%2?wind:swing,release+(i%2?-10:power*5),end*(narrow ? .45:1), (hit-22)/span)
      frames.push(stop,{...stop,offset:(hit+24)/span})
    }
    frames.push(grip(idle+reset,-dx*.5,dy*.55,1-98/span),grip(idle,0,0,1))
    move(arm,frames,span,'cubic-bezier(.26,.04,.19,1)')
    const at=flight/span
    move(body,[stance(-6,close?5:-jump*.26,-lean*.64,0),
      stance(close?5:0,-jump*.63,turn*.12,at*.54),
      stance(lean*.55,support?-12:end*.38,lean*power,at),
      stance(lean*.55,support?-12:end*.38,lean*power,at+22/span),
      stance(-dx*.4,3,-reset*.18,.84),stance(0,0,0,1)],span,'ease-out')
  }
  function draw(c,b) {
    const {rank:r,phase,from,to,m,unit}=b
    const {n,ink,shine,power,shape,arc,wave}=r
    const t=b.t/b.life, scale=unit*power
    const dx=to.x-from.x, dy=to.y-from.y
    const stamp=(x,y,a,s)=>{
      c.save()
      c.translate(x,y)
      c.rotate(a)
      c.scale(s,s)
      c.strokeStyle=ink
      c.lineWidth=3.6
      c.stroke(shape)
      c.strokeStyle=shine
      c.lineWidth=1.35
      c.stroke(shape)
      c.restore()
    }
    function ring(radius,tilt,rotation,color,width,start=0,length=tau){
      c.beginPath()
      c.ellipse(0,0,radius,radius*tilt,rotation,start,start+length)
      c.strokeStyle=color
      c.lineWidth=width
      c.stroke()
    }
    c.save()
    c.lineJoin=c.lineCap='round'
    c.globalCompositeOperation='screen'
    if(phase==='charge'){
      c.translate(to.x,to.y)
      c.scale(scale,scale)
      c.globalAlpha=clamp(t*5)*.86
      const count=2+Math.floor(n*.65)
      const radius=20+(1-t)*(22+3*n)
      for(let i=0;i<count;i++){
        const a=tau*i/count+t*(r.turn*.024+1)+m*.6
        stamp(14+Math.cos(a)*radius,-12+Math.sin(a)*radius*.72,a+Math.PI,.54+t*.34)
      }
      if(n>=4)ring(radius,.36,-.18,ink,1.8)
      if(n>=8)ring(radius+7,.46,.28,shine,1.3,t*tau,4.8)
    } else if(phase==='shot'||phase==='cut'){
      const q=clamp(b.t/b.flight)
      const lanes=1+Math.floor(n/4)
      c.globalAlpha=.84*clamp((b.life-b.t)/155)
      c.translate(from.x,from.y)
      c.scale(scale,scale)
      const length=Math.hypot(dx,dy)/scale
      c.rotate(Math.atan2(dy,dx))
      for(let j=0;j<lanes;j++){
        const side=(j%2?-1:1)*(b.index%2?-1:1)
        const height=v=>{
          const arch=Math.sin(v*Math.PI)
          const bend=wave*Math.sin(v*Math.PI*(1+m*.5)+j)
          const lane=j*17
          switch(b.style){
            case 'mist': return side*arch*(lane+bend*.5+12*Math.sin(v*tau*2))
            case 'frost': return side*arch*(lane+bend*.28-5)
            case 'salute': return side*(4*v*(1-v)*(arc+lane)+arch*bend*.5)
            case 'vine': return side*arch*(lane+bend+arc*Math.cos(v*tau))
            case 'star': return side*arch*(lane+bend+arc*Math.sin(v*tau))
            case 'quartz': return side*arch*(lane+bend*.6+arc*(1.7-v))
            case 'harvest': return side*arch*(lane+bend+arc*(2*v-1))
            case 'steam': return side*arch*(lane+bend+arc*Math.sin(v*tau*1.5))
            default: return side*arch*(arc+lane+bend)
          }
        }
        const angle=v=>Math.atan2(height(v+.01)-height(v-.01),length*.02)
        c.beginPath()
        for(let k=0;k<=14;k++){
          const v=q*(.2+k*.8/14)
          c.lineTo(length*v,height(v))
        }
        c.strokeStyle=ink+'75'
        c.lineWidth=4+n*.58
        c.stroke()
        c.strokeStyle=j?b.shine:shine
        c.lineWidth=j?1.25:2
        c.stroke()
        stamp(length*q,height(q),angle(q),.8+n*.075)
        if(n>=6)stamp(length*q*.62,height(q*.62),angle(q*.62),.62)
      }
    } else if(phase==='impact'||phase==='bless'){
      const blessing=phase==='bless'
      const expand=1-(1-t)**3
      const radius=(24+n*5)*(blessing ? .8:1)*(.32+expand)
      c.translate(to.x,to.y)
      c.scale(scale,scale)
      c.rotate(blessing?0:r.lean*.012+(m===2?-.44:0))
      c.globalAlpha=clamp((1-t)*1.65)
      // 각 문양은 무기 고유 문양과 함께 퍼지고 중앙의 피격 지점은 비워 둔다.
      const count=3+n+(m===1?2:0)
      for(let i=0;i<count;i++){
        const a=tau*i/count+t*r.turn*.012
        const d=radius*(i%2 ? .89:1.12)
        stamp(Math.cos(a)*d,Math.sin(a)*d-(blessing?24*t:0),a+t*2,(1-t*.64)*(.73+n*.053))
      }
      if(n>=5)ring(radius*.88,.74,t,ink,2.5,-t*tau,4.9)
      if(n>=8)ring(radius*1.08,.44,-t,shine,1.6,t*tau,5.3)
      c.scale(radius/60,radius/60)
      function spokes(num,d,rotation=0){
        c.save()
        c.rotate(rotation)
        for(let i=0;i<num;i++){
          c.rotate(tau/num)
          c.fillStyle=ink+'ab'
          c.fill(d)
          c.strokeStyle=shine
          c.lineWidth=1.3
          c.stroke(d)
        }
        c.restore()
      }
      if(n===1)spokes(3,petal,t)
      if(n===2){
        ring(46,.45,.2,ink,5)
        ring(55,.45,-.2,shine,2)
      }
      if(n===3)spokes(2,moon,t*2)
      if(n===4)spokes(4,prism,Math.PI*.25+t)
      if(n===5)spokes(7,petal,t*1.6)
      if(n===6||n===10){
        for(const side of [-1,1]){
          c.save()
          c.scale(side,1)
          for(let i=0;i<(n===10?6:4);i++){
            c.rotate(-.235)
            c.fillStyle=i%2?ink:shine
            c.fill(feather)
            c.scale(.92,.95)
          }
          c.restore()
        }
      }
      if(n===7){
        spokes(6,ice,t*.46)
        spokes(6,prism,t*.46+Math.PI/6)
      }
      if(n===8){
        spokes(3,fang,t*3)
        spokes(3,moon,-t*2)
      }
      if(n===9){
        ring(30,1,0,ink,10)
        ring(36,1,0,shine,2)
        for(let i=0;i<3;i++)ring(64,.23,t*3+i*Math.PI/3,shine,1.7)
        spokes(6,prism,-t)
      }
      if(n===10){
        spokes(10,prism,t*.75)
        ring(47,1,0,shine,1.7)
        c.translate(0,-29-t*14)
        c.fillStyle=ink
        c.fill(crown)
        c.strokeStyle='#fffbe0'
        c.lineWidth=2.3
        c.stroke(crown)
      }
    }
    c.restore()
  }
  const petal=new Path2D('M14 0Q33-19 54 0Q33 19 14 0Z')
  const moon=new Path2D('M-40-35Q64-60 47 31Q46-31-40-35Z')
  const prism=new Path2D('M25 0L40-5 66 0 40 5Z')
  const feather=new Path2D('M10 4Q39 1 84-24Q68 5 36 7L45 10Q22 15 10 4Z')
  const ice=new Path2D('M12 0H41L33-12 45-3 60 0 45 3 33 12 41 0')
  const fang=new Path2D('M22 8Q60-2 38-51L57-29 53-42Q76 12 22 8Z')
  const crown=new Path2D('M-21 5L-28-17-11-8 0-26 11-8 28-17 21 5ZM-19 10H19')
  return {profile,pose,draw}
})()
