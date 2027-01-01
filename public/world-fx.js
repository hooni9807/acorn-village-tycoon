// 월드 보스 전용 연출. 피해 판정은 boss.mjs에서 끝난 로그를 그대로 사용한다.
window.WorldFX = (() => {
  const tau = 2*Math.PI, clamp = x => Math.max(0,Math.min(1,x))
  const cache = []
  function prepare(i) {
    if (cache[i]) return
    const img = cache[i] = new Image()
    img.src = 'art/expedition/world-strike-'+i+'.webp'
  }
  // 기본기, 광역기, 보조 속성, 예고기, 분노기 순서
  const tempos = [
    [640,730,680,880,990], [490,630,550,820,920], [440,570,680,850,740],
    [540,700,680,860,950], [660,740,770,910,1020], [750,840,710,940,1100],
  ]
  const colors = [
    ['#03b571','#95ffce'],['#ca0638','#ff9b8c'],['#1955fa','#84faff'],
    ['#e37509','#ffdf72'],['#ffb32a','#fffbd4'],['#7f16db','#e2a3ff'],
  ]
  function start({id,skill,from,targets,body,move,unit,add}) {
    const hit = tempos[id][skill], big = skill>=3
    const wind = hit*[.46,.53,.62,.54,.55,.57][id], total=hit+380
    const dx=targets[0].x-from.x, dy=targets[0].y-from.y
    const reach=[
      [0,.06,0,0,.12],[.68,.47,.75,.07,.55],[.8,.38,.1,0,.86],
      [.58,.12,0,.18,.36],[.72,.1,.08,0,.25],[0,.03,.08,0,.04],
    ][id][skill]
    const x=dx*reach,y=dy*reach
    const key=(ms,X=0,Y=0,a=0)=>({offset:ms/total,transform:'translate('+X+'px,'+Y+'px) rotate('+a+'deg)'})
    const pose=[
      [[5,-32,6],[-8,-20,-8]],[[22,7,13],[-16,-6,-14]],[[18,12,5],[-8,-30,18]],
      [[12,16,8],[-2,skill===3?-48:3,-4]],[[12,-22,5],[5,-60,-13]],[[0,-12,0],[0,-39,0]],
    ][id]
    const point = (ms,[a,b,c])=>key(ms,a*unit,b*unit,c)
    const angle=[-9,-12,-8,-5,-18,0][id]
    const frames=[key(0),point(wind*.72,pose[0]),point(wind,pose[1]),key(hit,x,y,angle),
      key(hit+88,x*.96,y*.97,angle*.8),key(hit+210,x*.44,y*.42-10*unit,-angle*.3),key(total)]
    move(body,frames,total,'cubic-bezier(.33,0,.35,1)')
    const normal=body.querySelector('.la-portrait:not(.la-strike)')
    if(normal && cache[id]?.naturalWidth) {
      const strike=cache[id].cloneNode()
      strike.alt=''
      strike.className='la-portrait la-strike world-pose'
      body.append(strike)
      const keys=[[0,0],[wind*.69,0],[wind*.92,1],[hit+115,1],[hit+228,0],[total,0]]
      const fade=(node,on)=>move(node,keys.map(([ms,v])=>({offset:ms/total,opacity:on?v:1-v})),total,'linear')
      const anim=fade(strike,true)
      fade(normal,false)
      if(anim) anim.onfinish=anim.oncancel=()=>strike.remove()
      else strike.remove()
    }
    add('world',0,0,{id,skill,big,from,targets,unit,wind,hit,life:hit+600,clock:performance.now()})
    return hit
  }

  function draw(c,b) {
    const {id,skill:s,unit,t,wind,hit,targets,from,big}=b
    const [ink,light]=colors[id], white='#fffef2'
    const load=clamp(t/wind), p=clamp((t-wind)/(hit-wind)), out=clamp((t-hit)/600)
    const u=unit*(big?1.18:1), spin=t*.004
    const at=(x,y,a,fn)=>{c.save();c.translate(x,y);c.rotate(a);fn();c.restore()}
    function path(points,color,width=0) {
      c.beginPath()
      for(const [x,y] of points)c.lineTo(x,y)
      if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke()}
      else{c.closePath();c.fillStyle=color;c.fill()}
    }
    function oval(x,y,r,h,color,w=0) {
      c.beginPath();c.ellipse(x,y,r,h,0,0,tau)
      if(w){c.strokeStyle=color;c.lineWidth=w;c.stroke()}
      else{c.fillStyle=color;c.fill()}
    }
    function glow(x,y,r) {
      if(r<.1)return
      const g=c.createRadialGradient(x,y,0,x,y,r)
      g.addColorStop(0,white);g.addColorStop(.22,light+'bf');g.addColorStop(.59,ink+'77');g.addColorStop(1,ink+'00')
      c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
    }
    function ray(points,w) {
      path(points,ink+'66',w*2.5);path(points,ink,w);path(points,light,w*.57);path(points,white,w*.19)
    }
    function blade(x,y,a,len,r) {
      at(x,y,a,()=>{
        path([[-len,0],[-r,-r],[r*1.8,0],[-r,r]],ink)
        path([[-len,0],[-r,-r*.6],[r,0],[-r,r*.45]],light)
        path([[-len*.7,0],[-r,-r*.25],[r,0]],white)
      })
    }
    function orbit(x,y,r,n,a,flat=1) {
      oval(x,y,r,r*flat,light,1.4)
      for(let j=0;j<n;j++){
        const q=a+tau*j/n
        blade(x+r*Math.cos(q),y+r*flat*Math.sin(q),q,8,3)
      }
    }
    function skull(x,y,r) {
      at(x,y,.22*Math.sin(spin+x),()=>{
        c.scale(r/10,r/10)
        glow(0,0,25)
        oval(0,-2,10,9,light)
        path([[-7,2],[7,2],[5,11],[-5,11]],white)
        for(const d of [-1,1]){
          oval(d*4,0,3,3,'#112a28')
          oval(d*4,0,1,1,ink)
          path([[d*2,8],[d*2,11]],ink,1.5)
        }
        path([[0,3],[2,6],[-2,6]],ink)
      })
    }
    function lightning(x,y,X,Y,w,seed) {
      const dots=[[x,y]]
      for(let j=1;j<10;j++){
        const f=j/10,a=seed+j*45+Math.floor(t/57)*17
        dots.push([x+(X-x)*f+Math.sin(a)*13,y+(Y-y)*f+Math.cos(a*3)*9])
      }
      dots.push([X,Y]);ray(dots,w)
      const [a,d]=dots[5]
      path([[a,d],[a+19,d+9],[a+13,d+15],[a+38,d+32]],light,1.6)
    }
    function crescent(x,y,r,a) {
      at(x,y,a,()=>{
        for(const [w,col] of [[.82,ink],[.51,light],[.29,white]]){
          c.beginPath();c.moveTo(-r,0);c.quadraticCurveTo(0,-r*w,r,0);c.quadraticCurveTo(0,-r*.18,-r,0)
          c.fillStyle=col;c.fill()
        }
      })
    }
    c.save()
    c.lineCap=c.lineJoin='round'
    c.globalAlpha=clamp(load*3)*(1-out)
    const sx=from.x,sy=from.y
    at(sx,sy,0,()=>{
      c.scale(unit,unit)
      const r=(big?67:45)*load*(1-out)
      if(id===0) {
        orbit(0,22,r,8,spin,.33)
        for(let j=0;j<3;j++)skull(Math.cos(spin+j*tau/3)*r,-34+Math.sin(spin+j*tau/3)*18,9*load)
      } else if(id===1){
        for(let j=0;j<3;j++)crescent(0,0,r*1.5,spin*2+j*2.1)
      } else if(id===2){
        for(let j=0;j<3;j++)lightning(0,0,r*Math.cos(spin+j*2),r*Math.sin(spin+j*2),2,j)
      } else if(id===3){
        for(let j=0;j<16;j++)oval(r*Math.cos(1.2*spin+j*tau/16),r*Math.sin(1.2*spin+j*tau/16),4,4,light)
        oval(0,0,r*.82,r*.82,ink,2)
      } else if(id===4){
        orbit(0,-49,r*.72,12,spin,.34)
        for(let j=-4;j<=4;j++)blade(j*12,-r+Math.abs(j)*7,1.7+j*.22,27,3)
      } else {
        glow(-26,-46,r*1.45)
        oval(-26,-46,r*.6,r*.6,'#100922')
        at(-26,-46,-.35,()=>orbit(0,0,r,6,-spin,.28))
      }
    })
    if(t>=wind) for(const target of targets){
      at(target.x,target.y,0,()=>{
        c.scale(u,u)
        const dx=(sx-target.x)/u,dy=(sy-target.y)/u
        const travel=(q=p)=>[dx*(1-q),dy*(1-q)-Math.sin(q*Math.PI)*33]
        const [x,y]=travel()
        const a=Math.atan2(-dy,-dx)
        const f=p+out*.5
        const r=24+out*62
        if(id===0) {
          if(s===0){
            // 지면에서 솟아 닫히는 다섯 손가락
            oval(0,29,38,11,ink)
            for(let j=-2;j<=2;j++){
              const h=(82-9*Math.abs(j))*f
              ray([[j*12,30],[j*16,30-h*.68],[j*10,30-h],[j*6,39-h]],6)
            }
          } else if(s===1 || s===4){
            const n=s===4?7:3
            for(let j=0;j<n;j++){
              const q=clamp(p*1.3-.3*j/n)
              const [X,Y]=travel(q)
              const angle=tau*j/n+spin
              const spread=s===4?46:24
              const tx=X+Math.cos(angle)*(spread*(1-q)+out*80)
              const ty=Y+Math.sin(angle)*(spread*(1-q)+out*80)
              path([[tx,ty],[tx+19,ty-6],[tx+39,ty+5]],ink+'99',7)
              skull(tx,ty,s===4?13:9)
            }
          } else if(s===2){
            ray([[dx,dy],[x,y]],3)
            crescent(x,y,45,a+spin*2)
            if(out)skull(dx*out,dy*out-28*Math.sin(out*Math.PI),12)
          } else {
            orbit(0,25,48,9,-spin,.38)
            for(let j=0;j<3;j++)at(0,0,j*tau/3,()=>{
              for(let h=0;h<9;h++)oval(0,(h*10+60*(1-p)),h%2?3:6,7,light,2)
            })
            skull(0,-34,18*p)
          }
        } else if(id===1){
          if(s===0 || s===1 || s===4){
            const count=[1,3,0,0,6][s]
            for(let j=0;j<count;j++){
              const q=clamp(p*1.6-.55*j/count)
              const angle=s===0?-.64:j*2.4+q
              crescent(dx*(1-q),dy*(1-q),40+32*q+out*28,angle)
              if(q>.72)blade(0,0,angle,66,5)
            }
            if(s===4)oval(0,28,60*f,16*f,ink,4)
          } else if(s===2){
            for(let j=-1;j<=1;j++)blade(x+6*j,y+13*j*(1-p),a+j*.21,62,6)
          } else {
            orbit(0,0,42-17*p,6,spin)
            for(let j=0;j<8;j++){
              const q=(out*1.4+p*.4+j/8)%1
              const X=dx*q,Y=dy*q+Math.sin(q*Math.PI)*Math.sin(j*2)*50
              glow(X,Y,15);oval(X,Y,4,6,ink)
            }
          }
        } else if(id===2){
          if(s===0 || s===4){
            const dir=s===0?-.4:.8
            at(0,0,dir,()=>{
              lightning(110,-7,110-220*p,7,s===4?8:4,4)
              blade(110-220*p,0,Math.PI,165,5)
              if(s===4)for(let j=-1;j<=1;j++)blade(0,18*j,Math.PI,110,4)
            })
          } else if(s===1){
            for(let j=-1;j<=1;j++)lightning(j*48,-180,j*7,-180+180*p,4,j*3)
          } else if(s===2){
            for(let j=0;j<6;j++){
              const q=j*tau/6
              lightning(60*Math.cos(q),60*Math.sin(q),x,y,2,j)
            }
          } else {
            orbit(0,0,54,6,spin)
            for(let j=0;j<6;j++)at(0,0,j*tau/6,()=>{
              blade(0,56-p*42,-Math.PI/2,43,8)
              path([[0,6],[0,54],[-9,41],[0,51],[9,41]],white,1.5)
            })
          }
        } else if(id===3){
          if(s===0 || s===4){
            // 나한권은 주먹, 금강장은 펼친 손바닥
            at(x,y,-.42,()=>{
              const scale=(s===4?1.38:.8)*(.48+p*.52)
              c.scale(scale,scale);glow(0,0,59)
              oval(0,6,22,24,ink);oval(0,6,19,21,light)
              for(let j=-2;j<=2;j++){
                const X=j*9,Y=s===4?(j===-2?-10:-43+4*Math.abs(j)):-14
                path([[X*.72,1],[X*1.23,Y]],ink,11)
                path([[X*.72,1],[X*1.23,Y]],light,8)
              }
              orbit(0,6,13,8,spin)
            })
          } else if(s===1){
            for(let j=0;j<4;j++){
              const q=clamp(p*1.4-j*.13)
              at(dx*(1-q),dy*(1-q),a,()=>oval(0,0,8+13*q,12+39*q,light,3))
            }
          } else if(s===2){
            for(let j=0;j<14;j++){
              const q=j*tau/14+spin
              const R=55*(1-p)+19+out*42
              const X=x+R*Math.cos(q),Y=y+R*Math.sin(q)
              oval(X,Y,6,6,ink);oval(X-1,Y-1,4,4,light)
            }
          } else {
            oval(0,28,f*82,f*19,light,4)
            for(let j=-3;j<=3;j++){
              const X=j*15, h=55*f*(1-Math.abs(j)*.14)
              path([[X-9,30],[X,26-h],[X+9,18-h*.64],[X+7,30]],'#85442a')
              path([[X-9,30],[X,26-h],[X+9,18-h*.64]],light,2)
            }
          }
        } else if(id===4){
          if(s===0 || s===2){
            for(let j=0;j<(s===0?1:5);j++){
              const X=s===0?x:(j-2)*18*(1-p*.68),Y=s===0?y:-145*(1-p)
              at(X,Y,s===0?a:Math.PI/2,()=>{
                ray([[-86,0],[0,0]],3)
                blade(0,0,0,30,8)
                blade(-17,0,Math.PI/2,19,3)
              })
            }
          } else if(s===1){
            for(let j=-5;j<=5;j++)at(x,y,a+j*.31,()=>{
              blade(45,0,0,46,7)
              path([[12,0],[52,0]],white,1)
            })
          } else if(s===3){
            for(let j=0;j<3;j++)at(0,0,spin+j*Math.PI/3,()=>orbit(0,0,67-30*p,8,spin,.43))
            glow(0,0,p*41)
          } else {
            orbit(0,-87,36,12,-spin)
            orbit(0,24,47,12,spin,.29)
            ray([[0,-180],[0,-180+201*p]],26+8*Math.sin(spin*4))
            blade(0,-87,0,72,6);blade(0,-87,Math.PI,72,6)
          }
        } else {
          if(s===0 || s===2){
            for(let j=0;j<(s===2?3:1);j++)at(x,y,j*1.05-.85,()=>{
              const w=(s===2?10:21)*p*(1-out)
              path([[-74,0],[0,-w],[74,0],[0,w]],'#130722')
              path([[-74,0],[0,-w],[74,0],[0,w],[-74,0]],light,2)
              if(s===0)oval(0,0,5,w,light)
            })
          } else if(s===1){
            for(let j=-2;j<=2;j++){
              const q=clamp(p*1.4-Math.abs(j)*.17)
              const X=(1-q)*88+j*12,Y=-160*(1-q)
              blade(X,Y,2.1,75,8);glow(X,Y,17)
            }
          } else if(s===3){
            for(let j=0;j<2;j++)at(0,0,j*Math.PI-spin,()=>{
              const dots=[]
              for(let h=0;h<34;h++){
                const q=h/34,angle=q*tau*p,r=53*(1-q)
                dots.push([r*Math.cos(angle),r*Math.sin(angle)])
              }
              ray(dots,4)
            })
            orbit(0,0,49,9,spin)
          } else {
            const R=(12+43*p)*(1-out)
            glow(x,y,R*1.75)
            oval(x,y,R,R,'#0a0417')
            oval(x,y,R,R,light,2)
            at(x,y,-.38,()=>orbit(0,0,R*1.43,14,-spin,.26))
            for(let j=0;j<12;j++)at(x,y,spin+j*tau/12,()=>blade(R+4,0,Math.PI,22,3))
          }
        }
        if(out>0){
          const n=big?14:8
          oval(0,0,r,r*.72,light,2*(1-out))
          glow(0,0,32*(1-out))
          for(let j=0;j<n;j++){
            const q=tau*j/n+s
            const d=(20+out*(40+j%3*20))
            blade(Math.cos(q)*d,Math.sin(q)*d+17*out*out,q,13,2)
          }
        }
      })
    }
    c.restore()
  }
  return {prepare,start,draw}
})()
