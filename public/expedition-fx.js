// 원정 공격 연출. 전투 로그의 한 기술에 하나의 시간축을 사용한다.
window.ExpeditionFX = (() => {
  const root = 'art/expedition/'
  const sheets = [
    ['flame-pillar',121,13,184,256,92,232],
    ['splash',61,6,176,100,88,78],
    ['dark-explosion',92,10,280,248,140,206],
    ['thorns',59,5,232,92,48,78],
    ['fire-ring',95,8,224,128,112,92],
    ['mana-burst',44,6,208,150,104,124],
  ]
  const colors = [
    ['#ff5316','#ffd558'], ['#128cff','#85fff7'], ['#ce0646','#ff919f'],
    ['#b81c60','#ffb1cc'], ['#fa4821','#ffe572'], ['#8551fa','#9cffff'],
  ]
  // 준비 시간, 이동 시간, 반동, 도약 높이, 기울기, 근접 이동 비율
  const poses = [
    [360,250,13,6,8,.56], [260,310,21,22,11,.64], [310,300,8,33,-8,.49],
    [330,290,12,10,5,.12], [390,240,9,42,13,.61], [350,330,18,36,-12,.18],
  ]
  const cache = new Map()
  function asset(name) {
    if (!cache.has(name)) {
      const img = new Image()
      img.src = root + name
      cache.set(name,img)
    }
    return cache.get(name)
  }
  function prepare(i, world = false) {
    if (!sheets[i]) return
    asset(sheets[i][0]+'.png')
    if (!world) asset('strike-'+i+'.webp')
  }
  const tau = Math.PI * 2
  const clamp = t => Math.max(0,Math.min(1,t))
  function start({id,name,big,from,targets,body,move,unit,add,world = false}) {
    const [wind,flight,back,rise,angle,reach] = poses[id]
    const ready = wind + (big ? 170 : 0)
    const hit = ready + flight
    const span = hit + 400
    const dash = /내려치기|움켜쥐기|깨물기|휘두르기|물어뜯기|주먹|베기|혈풍참|발도|일섬|나한권|금강장|돌진|검무/.test(name)
    const dx = dash ? (targets[0].x-from.x)*reach : -16*unit
    const dy = dash ? (targets[0].y-from.y)*reach : -4*unit
    const key = (ms,x,y,r) => ({offset:ms/span,transform:'translate('+x+'px,'+y+'px) rotate('+r+'deg)'})
    move(body,[
      key(0,0,0,0), key(ready*.8,back*unit,-rise*unit,angle),
      key(ready,back*unit,-rise*unit,angle),
      key(hit-42,dx,dy,-angle*.65), key(hit+60,dx,dy,-angle*.65),
      key(hit+210,dx*.35,dy*.3-rise*.25,angle*.2), key(span,0,0,0)
    ],span,'cubic-bezier(.42,0,.25,1)')
    const portrait = body.querySelector('.la-portrait')
    const pose = !world && asset('strike-'+id+'.webp')
    if (portrait && pose?.naturalWidth) {
      const layer = pose.cloneNode()
      layer.className = 'la-portrait la-strike'
      layer.alt = ''
      body.append(layer)
      const frames = [[0,0],[ready-65,0],[ready,1],[hit+95,1],[hit+210,0],[span,0]]
      const anim = move(layer,frames.map(([ms,opacity])=>({offset:ms/span,opacity})),span,'linear')
      move(portrait,frames.map(([ms,v])=>({offset:ms/span,opacity:1-v})),span,'linear')
      if (anim) anim.onfinish = anim.oncancel = () => layer.remove()
      else layer.remove()
    }
    const palette = world ? [
      ['#cf6322','#ffdf75'],['#347aff','#cceeff'],['#c00827','#ff7385'],
      ['#0fbc75','#b1ffd9'],['#fca924','#fffac9'],['#7422dd','#e9afff'],
    ][id] : /독|악몽|가스|홀리는|종말/.test(name) ? ['#942cce','#f2adff']
      : /번개|빛 가루|달빛/.test(name) ? ['#56bcff','#fff3a3'] : colors[id]
    add('expedition',0,0,{id,name,big,from,targets,unit,ready,hit,palette,life:hit+610,clock:performance.now()})
    return hit
  }

  function draw(c,b) {
    const {id,name,big,from,targets,unit,ready,hit,t,palette:[dark,light]} = b
    const charge = clamp(t/ready), p = clamp((t-ready)/(hit-ready)), end = clamp((t-hit)/610)
    const u = unit*(big?1.22:1)
    const has = re => re.test(name)
    c.save()
    c.lineCap = c.lineJoin = 'round'
    function line(points,color,width) {
      c.beginPath()
      for (const [x,y] of points) c.lineTo(x,y)
      c.strokeStyle = color
      c.lineWidth = width*u
      c.stroke()
    }
    function fill(points,color) {
      c.beginPath()
      for (const [x,y] of points) c.lineTo(x,y)
      c.fillStyle = color
      c.fill()
    }
    function halo(x,y,r) {
      if (r<=0) return
      const g = c.createRadialGradient(x,y,0,x,y,r)
      g.addColorStop(0,'#ffffef')
      g.addColorStop(.24,light+'db')
      g.addColorStop(.54,dark+'80')
      g.addColorStop(1,dark+'00')
      c.fillStyle = g
      c.fillRect(x-r,y-r,r*2,r*2)
    }
    function seal(x,y,r,squash,spin) {
      c.save()
      c.translate(x,y)
      c.scale(1,squash)
      c.rotate(spin)
      for (const radius of [r,r*.79]) {
        c.strokeStyle = light
        c.lineWidth = 1.6*u
        c.beginPath()
        c.arc(0,0,radius,0,tau)
        c.stroke()
      }
      for (let j=0;j<8;j++) {
        c.rotate(tau/8)
        fill([[0,-r*1.16],[r*.07,-r],[0,-r*.68],[-r*.07,-r]],j%2?light:'#fff')
      }
      c.restore()
    }
    function glyph(x,y,r,a) {
      c.save()
      c.translate(x,y)
      c.rotate(a)
      c.scale(r,r)
      if (id===5 || id===2 && !has(/불꽃|자장가/)) {
        const flap = .35+.65*Math.abs(Math.sin(t*.017+a))
        c.scale(flap,1)
        for (let side=0;side<2;side++) {
          c.scale(-1,1)
          if (id===2) fill([[0,0],[.5,-.55],[1.5,-.74],[1,.1],[.66,0],[.4,.4],[0,.24]],'#340b35')
          else {
            fill([[0,0],[.5,-.92],[1.25,-1.1],[.98,-.14],[.44,.08],[.79,.6],[.33,.88],[0,.27]],light)
            fill([[.15,-.1],[1,-.88],[.66,-.15]],dark)
          }
        }
        fill([[-.16,-.4],[.16,-.4],[0,.55]],'#fff1ad')
      } else if (id===3) {
        c.fillStyle = light
        c.beginPath()
        c.moveTo(0,1)
        c.bezierCurveTo(-1.7,-.2,-.65,-1.4,0,-.65)
        c.bezierCurveTo(.75,-1.3,1.45,-.2,0,1)
        c.fill()
        fill([[0,1],[-.32,0],[.15,-.42]],dark)
      } else {
        fill([[0,-1.5],[.29,-.23],[1,0],[.25,.24],[0,1.5],[-.29,.22],[-1,0],[-.25,-.24]],light)
        fill([[0,-1],[.18,0],[0,1],[-.18,0]],'#fff')
      }
      c.restore()
    }
    const {x:sx,y:sy} = from
    if (big && (id===2 || id===5)) {
      const r = (22+charge*36)*u
      c.save()
      c.translate(sx,Math.max(r+5,sy-70*u))
      c.globalAlpha = .87*charge*(1-end)
      halo(0,0,r*1.6)
      const disk = c.createRadialGradient(-r*.28,-r*.4,0,0,0,r)
      disk.addColorStop(0,light)
      disk.addColorStop(.93,dark)
      disk.addColorStop(1,'#fff3ca')
      c.fillStyle = disk
      c.beginPath()
      c.arc(0,0,r,0,tau)
      if (id===5) c.moveTo(.9*r,-.25*r)
      if (id===5) c.arc(.28*r,-.25*r,.62*r,0,tau,true)
      c.fill('evenodd')
      seal(0,0,r*1.24,1,-t*.001)
      c.restore()
    }
    if (p<1) {
      c.globalAlpha = Math.min(1,charge*3)*(1-p)
      halo(sx,sy,54*u*charge)
      seal(sx,sy,(14+charge*34)*u,1,t*.003)
      for (let j=0;j<8;j++) {
        const a = j*tau/8+t*.004
        const d = (92-74*charge)*u
        glyph(sx+Math.cos(a)*d,sy+Math.sin(a)*d,u*(3+charge*4),a)
      }
    }
    for (const {x,y} of targets) {
      c.globalAlpha = charge*(1-end)
      if (big || has(/폭탄|제단|묶기|울리기/)) seal(x,y+24*u,46*u*(1+end),.35,-t*.004)
      if (p>0 && end<.5) {
        c.globalAlpha = 1-end*2
        const fall = has(/운석|별자리|종말|내려치기|무너뜨리기/)
        const ground = has(/울리기|뿌리|꿰뚫기|왕관/)
        const vine = id===3 && !has(/폭풍|가루/)
        const bolt = has(/번개/)
        const swarm = has(/나비|가루|가스|날갯짓|폭풍|악몽|꿈$|자장가/)
        const count = swarm ? 10 : has(/해일|운석|별자리|왕관|번개/) ? 3 : has(/손뼉|움켜|깨물|물어|뿌리/) ? 2 : 1
        for (let j=0;j<count;j++) {
          const lane = j-(count-1)/2
          const point = q => {
            const wave = Math.sin(q*Math.PI)
            const a = q*tau+t*.009+j*2.4
            let ax = sx+(x-sx)*q, ay = sy+(y-sy)*q
            if (fall) return [x+(1-q)*(j*75+80)*u+lane*19*u,y-(1-q)*(y+70)]
            if (ground) return [ax,y+30*u-Math.pow(q,5)*u*65+lane*14*u]
            if (bolt) ay += Math.sin(q*143+j*2+Math.floor(t/52))*wave*19*u
            else if (swarm || has(/소용돌이|홀리는/)) {
              ax += Math.sin(a)*wave*29*u
              ay += Math.cos(a)*wave*62*u
            } else if (vine) ay += Math.sin(q*11-t*.013)*wave*32*u
            else ay -= wave*u*(has(/돌 던지기|꼬리|베기/)?105:25+lane*88)
            return [ax,ay]
          }
          const q = clamp(p*(1+(count-j-1)*.015))
          const path = []
          for (let k=0;k<=28;k++) path.push(point(q*(1-(1-k/28)*(swarm ? .14 : fall ? .52 : 1))))
          const [hx,hy] = path.at(-1)
          if (swarm) {
            line(path,light+'88',1.5)
            glyph(hx,hy,(5+j%4*2)*u,Math.sin(j+t*.01))
            continue
          }
          const width = bolt?4:has(/물대포|용암|해일/)?16:has(/화살/)?3:8
          line(path,vine?'#193d2c':dark+'88',width*1.7)
          line(path,vine?'#66ac44':dark,width)
          line(path,vine?'#e6ff8b':light,width*.48)
          line(path,'#fffce5',width*.17)
          if (vine) {
            for (let k=2;k<28;k+=3) {
              const [vx,vy] = path[k]
              fill([[vx,vy],[vx-7*u,vy+(k%2?15:-15)*u],[vx+7*u,vy]],'#e3e880')
            }
          }
          halo(hx,hy,(fall?39:21)*u)
          if (fall || has(/돌 던지기|바위/)) {
            const r = u*(has(/종말/)?37:18)
            const rock = Array.from({length:7},(_,i)=>{
              const a = i*tau/7+t*.006
              return [hx+r*Math.cos(a),hy+r*Math.sin(a)]
            })
            fill(rock,'#48233c')
            line([...rock,rock[0]],light,2)
            glyph(hx,hy,r*.8,t*.006)
          } else if (has(/화살/)) {
            fill([[hx-14*u,hy],[hx+12*u,hy-8*u],[hx+6*u,hy],[hx+12*u,hy+8*u]],'#fff')
          }
        }
      }
      if (t<hit) continue
      const [key,n,cols,w,h,ox,oy] = sheets[id]
      const img = asset(key+'.png')
      c.globalAlpha = 1-end*end
      if (img.naturalWidth) {
        const f = Math.min(n-1,Math.floor(n*end))
        const s = u*(id===0 ? .8 : 1.1)
        c.save()
        c.translate(x,y+28*u)
        if (id===3) c.scale(-1,1)
        c.drawImage(img,f%cols*w,Math.floor(f/cols)*h,w,h,-ox*s,-oy*s,w*s,h*s)
        c.restore()
      }
      halo(x,y,52*u*Math.max(0,1-end*4))
      for (let j=0;j<12;j++) {
        const a = j*tau/12+end*(id===3?2:.4)
        const r = u*(36+j%4*16)*(1-(1-end)**3)
        glyph(x+r*Math.cos(a),y+r*Math.sin(a)+end*end*24*u,(1-end)*u*(j%3+6),a)
      }
    }
    c.restore()
  }
  return { prepare,start,draw }
})()
