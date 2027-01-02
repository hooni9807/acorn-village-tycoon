// 방패가 흡수한 힘을 돌려보내는 동작. 전투와 칭호 미리보기에서 같은 궤적을 사용한다.
window.HonorCounter=(()=>{
  const tau=Math.PI*2
  const palette=[
    ['#db3228','#ffad42','#fff7b8'],['#3944d8','#55e8ff','#ebffff'],
    ['#8536ce','#ef9aff','#fff1fc'],['#a85720','#ffda67','#fffbd5']
  ]
  const tone=id=>palette[HonorArt.read(id).theme][1]
  // 아래 등급부터 준비 자세, 발사 자세, 반동, 탄도 높이, 회전량
  const forms=[
    [
      [[-4,3,-6],[9,-2,9],[3,0,4],-5,0],
      [[-6,4,-8],[12,-8,14],[2,2,6],-18,1],
      [[-9,5,-11],[18,-4,18],[6,-5,3],12,-1],
      [[-11,-3,-16],[15,5,22],[9,-11,-8],-32,2],
      [[-12,7,-19],[18,-19,25],[12,-7,-9],-44,-2],
      [[-15,8,-23],[26,-28,31],[10,5,14],-56,3]
    ],[
      [[-5,0,-3],[12,0,5],[-2,1,-4],7,1],
      [[-8,-3,-7],[16,2,10],[-5,-3,-7],-9,-2],
      [[-10,2,-11],[19,-12,13],[1,-7,8],-25,3],
      [[-14,-6,-16],[27,-1,16],[-8,3,-10],0,-4],
      [[5,-9,9],[-12,-18,-21],[18,0,14],22,5],
      [[-18,6,-23],[31,-17,25],[-11,-8,-17],-49,-6]
    ],[
      [[0,-5,-5],[6,2,6],[1,-3,3],-12,-1],
      [[-4,-9,-9],[10,3,9],[4,-6,-4],14,1],
      [[-7,4,-13],[9,-16,15],[6,2,8],-30,-2],
      [[-8,-15,-16],[16,5,19],[-5,-8,-6],22,2],
      [[6,-20,13],[-9,-11,-21],[15,3,16],-39,-3],
      [[-12,-24,-24],[21,7,28],[3,-14,-12],-52,4]
    ],[
      [[-2,0,-8],[7,0,8],[1,0,-4],0,1],
      [[-4,2,-12],[10,-2,13],[2,1,-8],-13,2],
      [[-8,-4,-16],[16,2,18],[-4,1,-12],10,-2],
      [[-10,3,-21],[19,-7,22],[6,2,-17],-22,3],
      [[12,-5,20],[-15,2,-26],[22,-3,21],28,-4],
      [[-15,5,-32],[24,-10,34],[-9,4,-23],-34,6]
    ]
  ]
  function launch(id,u,from,to,unit,move,add){
    const {theme,power}=HonorArt.read(id)
    const [wind,cast,recoil,arc,spin]=forms[theme][power-1]
    const delay=365+power*17
    const frame=([x,y,a],offset,s=1)=>({offset,
      transform:'translate('+x*unit+'px,'+y*unit+'px) rotate('+a+'deg) scale('+s+','+(2-s)+')',
      easing:'cubic-bezier(.18,.73,.3,1)'})
    const zero=[0,0,0]
    const frames=[frame(zero,0),frame(wind,.2,1.08),frame(cast,.41,.93)]
    if(theme===3)frames.push(frame(cast,.6,.93))
    frames.push(frame(recoil,.76,1.04),frame(zero,1))
    u.crestMotion?.cancel()
    if(u.crest)u.crestMotion=move(u.crest,frames,delay+155,'linear')
    add('honor',0,0,{riposte:true,theme,power,from,to,unit,arc,spin,delay,clock:performance.now(),life:delay+470})
    return delay
  }

  const shapes=[
    new Path2D('M-19 6Q-5 2 -12 -13Q-1 -7 3 -17Q4 -6 21 0Q3 15 -19 6Z'),
    new Path2D('M19 0L5 4L0 16L-4 4L-18 0L-4 -4L0 -16L5 -4Z'),
    new Path2D('M-6 -19A20 20 0 1 1 -6 19Q18 0 -6 -19Z'),
    new Path2D('M-18 0L-6 -5L0 -3L18 0L0 3L-6 5Z')
  ]
  const wing=new Path2D('M0 0Q-9 -21 -54 -25L-36 -11L-47 -10L-26 -1L-33 2Q-16 12 0 0Z')
  function draw(c,b){
    const {theme,power:p,from,to,unit,arc,spin,t,delay}=b
    const [base,tone,core]=palette[theme]
    const travel=Math.max(0,Math.min(1,(t-120)/(delay-120)))
    const impact=Math.max(0,(t-delay)/470),out=1-(1-impact)**3
    const scale=.64+.12*p
    const dx=(to.x-from.x)/unit,dy=(to.y-from.y)/unit
    const angle=Math.atan2(dy,dx),len=Math.hypot(dx,dy)
    const tracks=[0,1,2,3,4,6,9][p]
    function symbol(x,y,a,s){
      c.save();c.translate(x,y);c.rotate(a);c.scale(s,s)
      c.fillStyle=tone;c.strokeStyle=core;c.lineWidth=1.6
      c.fill(shapes[theme]);c.stroke(shapes[theme])
      c.scale(.55,.55);c.fillStyle=core;c.fill(shapes[theme]);c.restore()
    }
    function ring(r,a,end,w,col){
      c.beginPath();c.arc(0,0,r,a,end);c.strokeStyle=col;c.lineWidth=w;c.stroke()
    }
    function bend(q,i){
      const spread=(i-(tracks-1)/2)*13
      const curve=Math.sin(Math.PI*q)
      if(theme===0)return curve*(arc+spread)
      if(theme===1)return curve*(arc+spread*Math.cos(q*tau+i*.27))
      if(theme===2)return curve*((i%2?-1:1)*arc+spread)+Math.sin(q*tau)*p*2
      return Math.min(1,q*4,(1-q)*4)*(spread+arc)
    }
    c.save()
    try{
      c.translate(from.x,from.y);c.scale(unit,unit);c.rotate(angle)
      c.lineJoin=c.lineCap='round'
      if(t<delay){
        c.save()
        c.translate(34,0)
        c.rotate(spin*t*.003)
        c.globalAlpha=1-travel
        for(let j=0;j<p+3;j++){
          c.rotate(tau/(p+3))
          ring(34*scale,0,tau/(p+3)-.1,3,tone)
          symbol(34*scale,0,0,.38)
        }
        c.restore()
      }
      if(t<120)return
      const q=theme===3?Math.floor(travel*16)/16:travel**1.35
      for(let i=0;i<tracks&&impact<.38;i++){
        c.globalAlpha=Math.max(0,1-impact/.38)*(i===0?1:.82)
        c.beginPath()
        for(let j=0;j<=14;j++){
          const v=Math.max(0,q-(1-j/14)*(.43+.045*p)*(1-impact/.38))
          c.lineTo(v*len,bend(v,i))
        }
        c.strokeStyle=base;c.lineWidth=7*scale;c.stroke()
        c.strokeStyle=tone;c.lineWidth=3.8*scale;c.stroke()
        c.strokeStyle=core;c.lineWidth=1.3;c.stroke()
        symbol(q*len,bend(q,i),spin*q+i,.72*scale)
      }
      if(t<delay)return
      c.translate(len,0);c.scale(scale,scale)
      c.globalAlpha=1-impact*impact
      const r=22+out*51
      const burst=c.createRadialGradient(0,0,1,0,0,r)
      burst.addColorStop(0,core+(impact<.2?'e0':'30'));burst.addColorStop(.68,tone+'61');burst.addColorStop(1,base+'00')
      c.fillStyle=burst;c.fillRect(-r,-r,2*r,2*r)
      if(p===6){
        c.save();c.rotate(-angle);c.translate(0,-r*.72)
        c.fillStyle=tone;c.strokeStyle=core;c.lineWidth=1.6
        for(let j=0;j<2;j++){
          c.scale(-1,1)
          c.save();c.rotate(out*.52);c.fill(wing);c.stroke(wing);c.restore()
        }
        symbol(0,0,-Math.PI/2,1.12)
        c.restore()
      }
      c.rotate(spin*out*.49)
      if(p>=4)ring(r,0,tau,2.4,tone)
      if(p>=5)ring(r+6,0,tau,1,core)
      const n=4+p*2
      for(let i=0;i<n;i++){
        c.rotate(tau/n)
        const a=i%2===0
        if(theme===0){
          c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(r*.55,-18,r*(a?1.24:.8),3)
          c.quadraticCurveTo(r*.43,0,0,0);c.fillStyle=a?tone:core;c.fill()
        }else if(theme===1){
          c.beginPath();c.moveTo(r,0);c.lineTo(r*Math.cos(tau*2/n),r*Math.sin(tau*2/n))
          c.strokeStyle=tone;c.lineWidth=1.8;c.stroke()
        }else if(theme===2){
          c.beginPath();c.moveTo(0,0);c.bezierCurveTo(15,-15,r,-8,r,0)
          c.bezierCurveTo(r,8,15,15,0,0);c.fillStyle=tone+'73';c.fill()
          c.strokeStyle=core;c.lineWidth=1;c.stroke()
        }else{
          ring(r*.83,0,tau/n-.06,3,tone)
          c.fillStyle=core;c.fillRect(a?0:r*.55,-1.4,a?r:r*.45,2.8)
        }
        if(a||p>=5)symbol(r,0,spin*impact,a ? .66 : .39)
      }
    }finally{c.restore()}
  }
  return {launch,draw,tone}
})()
