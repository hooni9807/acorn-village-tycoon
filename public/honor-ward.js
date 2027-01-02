// 장비 반응은 몸체에, 칭호의 무게 이동은 바깥 레이어에 적용한다.
window.HonorWard=(()=>{
  const tau=Math.PI*2
  const inks=[
    ['#e73528','#ff9335','#fff7b5'],['#4255ed','#38deff','#eaffff'],
    ['#8537e6','#f39aff','#fff0ff'],['#bd632c','#ffcd53','#fffcd7']
  ]
  // 100위권 → 1위. 충격 흡수와 자세 회복, 방패를 펼칠 때의 중심 이동 (x,y,각도)
  const poses=[
    [ // 불꽃을 낮게 눌렀다가 위로 걷어낸다.
      [[-4,2,-4],[1,1,2],[4,2,5]],
      [[-6,4,-7],[2,-2,4],[6,3,8]],
      [[-8,5,-10],[3,-5,6],[9,1,12]],
      [[-9,6,-8],[5,-8,9],[12,-3,15]],
      [[-7,7,-12],[8,-11,6],[14,-7,12]],
      [[-5,8,-9],[10,-16,12],[16,-12,18]]
    ],
    [ // 별의 궤도를 따라 옆으로 미끄러진 뒤 복귀한다.
      [[-6,0,-3],[-2,-2,2],[4,-1,3]],
      [[-9,-2,-5],[-3,-4,5],[7,-2,6]],
      [[-12,1,-7],[4,-6,3],[10,-4,9]],
      [[-15,-3,-9],[6,-7,-4],[12,-6,11]],
      [[-17,-5,-6],[9,-3,8],[16,-2,14]],
      [[-19,2,-12],[12,-9,-6],[19,-5,16]]
    ],
    [ // 초승달을 따라 떠올랐다가 사뿐히 착지한다.
      [[-2,-4,-5],[1,1,2],[1,-4,-3]],
      [[-4,-7,-8],[3,2,4],[3,-7,-6]],
      [[-6,-10,-11],[4,3,7],[5,-10,-9]],
      [[-8,-13,-14],[6,4,9],[3,-13,7]],
      [[-6,-16,-17],[8,3,12],[7,-16,-12]],
      [[-3,-20,-20],[10,5,14],[10,-20,10]]
    ],
    [ // 멈춘 시곗바늘처럼 굳었다가 역회전한다.
      [[-3,1,-6],[2,0,4],[3,1,6]],
      [[-5,2,-9],[3,-2,7],[5,2,9]],
      [[-7,-2,-12],[5,2,10],[7,-2,13]],
      [[-9,3,-15],[7,-3,13],[9,3,16]],
      [[-6,-4,-18],[9,2,16],[11,-4,19]],
      [[-4,4,-22],[11,-5,19],[13,1,23]]
    ]
  ]
  function play(id,u,at,mode,unit,move,add){
    const art=HonorArt.read(id)
    if(!art||!u.crest)return
    const {theme,power}=art,[hit,recover,guard]=poses[theme][power-1]
    const opening=mode==='guard'||mode==='team',block=mode==='block'
    const pose=([x,y,a],factor,offset,s=1)=>({
      offset,transform:'translate('+x*factor*unit+'px,'+y*factor*unit+'px) rotate('+a*factor+'deg) scale('+1/s+','+s+')',
      easing:'cubic-bezier(.18,.72,.28,1)'
    })
    const peak=opening?guard:hit,amount=block ? .52 : mode==='team' ? .7 : 1
    const frames=[
      pose(hit,0,0),
      opening?pose(hit,.55,.19,.94):pose(hit,amount,.13,block ? .96 : .91),
      pose(peak,amount,theme===3 ? .52 : .39,opening?1.05:.97),
      pose(block?guard:recover,block ? .82 : amount,.72,1.025),
      pose(hit,0,1)
    ]
    u.crestMotion?.cancel()
    u.crestMotion=move(u.crest,frames,opening?410:390,'linear')
    add('honor',at.x,at.y,{defense:true,theme,power,mode,unit,clock:performance.now(),
      life:mode==='team'?820:opening?610:block?540:465})
  }

  function draw(c,b){
    const {theme,power:p,mode}=b,[dark,tone,light]=inks[theme]
    const t=b.t/b.life,hit=mode==='hit',team=mode==='team',block=mode==='block'
    const f=1-(1-t)**3,open=hit||block?1:1-Math.max(0,1-t*3.6)**3
    const spin=(theme%2?-1:1)*(f*.65+t*.22)
    const arc=(r,a,z,color,width)=>{
      c.beginPath();c.arc(0,0,r,a,z);c.strokeStyle=color;c.lineWidth=width;c.stroke()
    }
    function gem(x,y,r,col){
      c.beginPath();c.moveTo(x,y-r);c.lineTo(x+r*.56,y);c.lineTo(x,y+r);c.lineTo(x-r*.56,y)
      c.closePath();c.fillStyle=col;c.fill()
    }
    c.save()
    try{
      c.translate(b.x,b.y)
      const size=b.unit*(.69+.065*p)*(team?1.16:1)*(.54+.46*open)*(hit?1+.27*f:1+.09*Math.sin(t*tau))
      c.scale(size,size)
      const fade=Math.min(1,(1-t)*3.1)
      c.globalAlpha=fade
      c.lineJoin='round'
      c.lineCap='round'
      const radius=56
      const glow=c.createRadialGradient(0,0,31,0,0,68)
      glow.addColorStop(0,tone+'00');glow.addColorStop(.7,tone+'50');glow.addColorStop(1,dark+'00')
      c.fillStyle=glow;c.fillRect(-68,-68,136,136)
      c.rotate(-.28)
      const span=team?Math.PI:(.86+p*.16)*open
      // 피격 시 갈라지고 방어 시 충격파가 바깥으로 퍼진다.
      const gap=hit ? .06+.69*f : 0
      for(const side of [-1,1]){
        c.save();c.scale(1,side)
        arc(radius,gap,span,dark,7)
        arc(radius,gap,span,tone,4)
        arc(radius-2,gap,span,light,1.6)
        if(p>=4)arc(47,gap,span,light,1.1)
        c.restore()
      }
      if(block||team)arc(55+38*f,-span,span,light,3*(1-t))
      const count=[0,3,5,7,9,11,13][p]
      for(let i=0;i<count;i++){
        const q=2*i/(count-1)-1
        c.save()
        c.rotate(q*span+(hit?Math.sign(q)*gap:0))
        c.translate(56+(hit?f*(7+i%3*7):0),0)
        const len=(9+2*p+5*(i%2))*(1-.32*Math.abs(q))*open
        c.fillStyle=tone+'c9';c.strokeStyle=light;c.lineWidth=1.25
        c.beginPath()
        if(theme===0){
          c.moveTo(0,-6);c.quadraticCurveTo(len*.4,-8,len*1.36,-6-9*f)
          c.quadraticCurveTo(len*.64,6,0,6)
        }else if(theme===1){
          const x=len*(.68+.32*Math.cos(spin*5+i))
          const angle=2*span/(count-1)
          c.moveTo(0,0);c.lineTo(x,0)
          if(i<count-1)c.lineTo(56*(Math.cos(angle)-1),56*Math.sin(angle))
          c.stroke()
          c.rotate(spin);gem(x,0,4+p*.6,light)
        }else if(theme===2){
          c.moveTo(-6,0);c.bezierCurveTo(2,-12,len,-6,len+6,0)
          c.bezierCurveTo(len,6,2,12,-6,0)
        }else{
          c.rotate(spin*.28)
          c.rect(1,-3,len*.68,6)
          if(!(i%2))c.rect(len*.68+5,-2,3,4)
        }
        if(theme!==1){c.closePath();c.fill();c.stroke();gem(4,0,3,light)}
        c.restore()
      }
      c.save()
      c.rotate(spin)
      if(theme===2){
        for(const a of [0,Math.PI]){
          c.rotate(a)
          c.beginPath();c.arc(0,0,44,-1.27,1.27)
          c.quadraticCurveTo(60,0,13,-42)
          c.fillStyle=light;c.fill()
        }
      }
      if(theme===3){
        for(let i=0;i<12;i++){
          c.rotate(tau/12);c.fillStyle=light;c.fillRect(39,-1,i%3===0?9:4,2)
        }
        c.rotate(-2*spin);gem(44,0,8,tone)
      }
      if(p>=4){
        for(let j=0;j<p;j++){
          c.rotate(tau/p)
          arc(71,.06,tau/p-.14,tone,1.5)
          gem(71,0,5,light)
          if(p>=5){
            arc(78,.18,tau/p-.2,light,1)
            gem(78,0,7,tone)
          }
        }
      }
      c.restore()
      if(p===6){
        c.save()
        c.rotate(.28)
        c.translate(0,-72-8*open)
        c.beginPath()
        c.moveTo(-15,5);c.lineTo(-22,-12);c.lineTo(-8,-4);c.lineTo(0,-20)
        c.lineTo(8,-4);c.lineTo(22,-12);c.lineTo(15,5);c.closePath()
        c.fillStyle=dark;c.fill();c.strokeStyle=light;c.lineWidth=2;c.stroke()
        gem(0,-4,8,light)
        c.restore()
      }
      // 충돌점의 섬광과 파편은 별도 입자 객체 없이 같은 프레임에 그린다.
      c.translate(hit?38:56,0)
      c.globalAlpha=fade*(1-t)
      for(let i=0;i<4+p*2;i++){
        c.rotate(2.4)
        const d=(11+f*(19+5*(i%5)))*open
        gem(d,0,2+p*.48,i%2?tone:light)
      }
      c.rotate(t*2)
      for(let i=0;i<2;i++){
        gem(0,0,(block?35:23)*(1-f),light)
        c.rotate(Math.PI/2)
      }
    }finally{c.restore()}
  }
  return {play,draw}
})()
