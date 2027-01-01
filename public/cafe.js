// 카페의 지도 위치와 기록 키를 유지해 기존 마을과 이야기 진행을 이어받는다.
window.Kitchen = (() => {
  const panel=$('#cafe')
  const legacy=S.cafe ??= {}
  legacy.served ??= 0
  const state=S.meals ??= {cooked:{},eaten:{},pantry:{},made:0}
  const pantry=state.pantry
  if(!state.converted){
    const beans=(legacy.acorns || []).reduce((a,b)=>a+(Number(b)||0),0)
    const roast=(legacy.roast || []).reduce((a,r)=>a+(r?([6,8,10,14][r.k]||0):0),0)
    S.nuts+=beans+roast
    state.converted=beans+roast || -1
  }
  const extras={wildcap:['수정송이','던전 두 층마다', 'cave'],kelp:['별빛 해초','항해 보상 수령','port']}
  const labels={hp:'최대 체력',attack:'공격력',defense:'방어력',special:'필살기 피해 감소',evade:'회피율',crit:'치명타 확률',critPower:'치명타 피해',guard:'받는 피해 감소'}
  // 음식마다 다섯 접시까지 영구 적용. 치명타와 회피율은 퍼센트포인트.
  const recipes=[
    ['도토리 영양죽','hp',3,{nuts:6},'#efb857','grain'],
    ['당근 달걀말이','attack',3,{carrot:3,egg:2},'#ffc639','roll'],
    ['단호박 크림수프','defense',5,{pumpkin:2,milk:2,corn:1},'#f1982c','soup'],
    ['버들붕어 솔잎구이','crit',1.5,{fish:3,herb:2},'#df924c','fish'],
    ['노을송어 덮밥','critPower',6,{trout:2,egg:1,carrot:2},'#f6815f','salmon'],
    ['산딸기 우유 푸딩','evade',1,{berry:4,milk:2},'#e46b92','berry'],
    ['수정송이 전골','special',4,{wildcap:3,corn:2,herb:3},'#9e72cb','cap'],
    ['별빛 해초 무침','guard',1,{kelp:3,fish:1,carrot:2},'#3bb688','kelp'],
    ['별빛잉어 스테이크','attack',2,{moon:1,kelp:2,egg:1},'#fb7a54','fish'],
    ['황금송이 리소토','hp',2,{wildcap:2,milk:2,pumpkin:1},'#dda54d','cap']
  ].map(([name,stat,bonus,needs,tone,kind],id)=>({name,stat,bonus,needs,tone,kind,id}))
  const eaten=r=>Math.min(5,state.eaten[r.id]||0)
  const boost=k=>recipes.reduce((v,r)=>v+(r.stat===k?eaten(r)*r.bonus:0),0)
  const held=k=>k==='nuts'?S.nuts:extras[k]?pantry[k]||0:S.forest.items[k]||0
  const ingredient=k=>k==='nuts'?'도토리':extras[k]?.[0]||trailItems[k]
  function gather(key,n=1){
    const k=key==='dungeon'?'wildcap':key==='port'?'kelp':null
    if(!k || !Number.isSafeInteger(n) || n<=0)return
    pantry[k]=(pantry[k]||0)+n
    return [k,n]
  }
  const el=(root,tag,cls='',text)=>{
    const node=document.createElement(tag)
    node.className=cls
    if(text!=null)node.textContent=text
    root.append(node)
    return node
  }
  const button=(root,cls,text,click,enabled=true)=>{
    const b=el(root,'button',cls,text)
    b.type='button'
    b.disabled=!enabled
    b.onclick=click
    return b
  }
  // 도자기 그릇과 음식별 고명
  function plate(r){
    const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
    const oval=(x,y,a,b,fill)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${fill}"/>`
    const leaf=(x,y)=>`<g transform="translate(${x} ${y})"><path d="M0 0Q-14 1-14-12Q-2-12 0 0Q2-15 14-12Q12 1 0 0" fill="#73bd53" stroke="#306546" stroke-width="1.8"/><path d="M-8-8L0 0 8-8" stroke="#d5f191" fill="none" stroke-width="1.5"/></g>`
    const dish=document.createElement('span')
    dish.className='meal-art'
    const shade=r.tone
    let topping=''
    if(r.kind==='fish')topping=`<g transform="rotate(-16 50 46)"><path d="M29 47L15 36 15 58Z" fill="${shade}" stroke="#673c33" stroke-width="2"/><path d="M23 47Q48 20 81 46Q60 73 23 47" fill="${shade}" stroke="#673c33" stroke-width="2.4"/><path d="M36 43L44 52M46 40L54 51M56 40L62 48" stroke="#92402e" stroke-width="3"/>${oval(71,45,2,2,'#312333')}</g>`
    else if(r.kind==='roll'||r.kind==='salmon')topping=many(3,i=>`<g transform="translate(${21+16*i} ${43-i*3}) rotate(-10)"><rect width="23" height="18" rx="6" fill="${shade}" stroke="#ae5a31" stroke-width="2"/><path d="M4 3L13 15M13 3L19 11" stroke="#fff1b3" stroke-width="3"/></g>`)
    else if(r.kind==='cap')topping=many(3,i=>`<g transform="translate(${30+20*i} ${i===1?35:47}) rotate(${(i-1)*16})"><rect x="-5" y="0" width="10" height="17" rx="3" fill="#fff5c9" stroke="#985843" stroke-width="2"/><path d="M-13 3Q0-24 13 3Q0 13-13 3" fill="${shade}" stroke="#613841" stroke-width="2"/>${oval(-3,-2,3,2,'#fff2ad')}</g>`)
    else if(r.kind==='berry')topping=oval(50,47,25,16,'#fff7dc')+many(5,i=>oval(31+i*9,44+i%2*8,7,7,i%2?'#a82255':'#ff4864')+oval(29+i*9,41+i%2*8,2,2,'#ffcfcb'))
    else if(r.kind==='kelp')topping=many(5,i=>`<path d="M${25+i*10} 57q-13-10 0-22q14 7 0 22" fill="${i%2?'#247659':'#8ac749'}" stroke="#155e52" stroke-width="2"/>`)
    else if(r.kind==='soup')topping='<path d="M29 48C28 28 74 35 71 47S40 59 39 48Q42 40 57 46" stroke="#fff1c3" stroke-width="4" fill="none"/>'
    else topping=many(14,i=>oval(25+(i*17)%50,39+(i*7)%18,4,2.5,i%2?'#ba7541':'#fff0ba'))
    dish.innerHTML=`<svg viewBox="0 0 100 100" aria-hidden="true">
      ${oval(50,86,37,6,'#44172733')}
      <path d="M21 24Q13 18 23 9M48 25Q38 17 50 6M73 25Q65 19 76 11" fill="none" stroke="#fff4d4" stroke-width="4" stroke-linecap="round"/>
      <path d="M6 46Q11 86 50 86Q89 86 94 46" fill="#407391" stroke="#412939" stroke-width="3"/>
      <path d="M13 60Q47 92 86 60" fill="none" stroke="#ffe4a4" stroke-width="4"/>
      <ellipse cx="50" cy="46" rx="44" ry="24" fill="#ffebc6" stroke="#412939" stroke-width="3"/>
      ${oval(50,46,38,18,shade)}${oval(50,48,36,16,['soup','grain'].includes(r.kind)?shade:'#ffebbc')}
      ${topping}${leaf(49,37)}</svg>`
    return dish
  }

  let selected=0,message='',last=''
  const can=r=>Object.entries(r.needs).every(([k,n])=>held(k)>=n)
  const servings=r=>state.cooked[r.id]||0
  const desc=r=>labels[r.stat]+' +'+r.bonus+(['evade','crit','critPower'].includes(r.stat)?'%p':'%')
  function commit(text){
    message=text
    beep()
    save()
    render()
    paint()
  }
  function cook(r){
    if(!can(r))return
    for(const [k,n] of Object.entries(r.needs)){
      if(k==='nuts')S.nuts-=n
      else if(extras[k])pantry[k]-=n
      else S.forest.items[k]-=n
    }
    state.cooked[r.id]=servings(r)+1
    state.made++
    legacy.served++
    recordTask('meal')
    commit(r.name+' 완성 · 볶음 장인 재료도 받았어요')
  }
  function eat(r){
    if(!servings(r)||eaten(r)>=5)return
    state.cooked[r.id]--
    state.eaten[r.id]=eaten(r)+1
    commit(r.name+' · '+desc(r)+' 영구 적용')
  }
  function sell(r){
    if(!servings(r))return
    state.cooked[r.id]--
    const price=75+25*r.id
    S.gold+=price
    commit(r.name+' 판매 · '+price+'골드')
  }
  const launch=button(main,'','',()=>show())
  launch.id='to-cafe'
  const info=el(launch,'span')
  const dot=el(launch,'i','dot','!')
  function show(id=selected){
    if(main.inert || window.lessonActive || window.villageAccount.paused || window.Way?.locked('cafe'))return
    if(recipes[id])selected=id
    message=''
    paint()
    if(!panel.open)panel.showModal()
  }
  function key(){return recipes.map(r=>[servings(r),eaten(r),...Object.keys(r.needs).map(held)].join()).join('|')}
  function tick(){
    const ready=recipes.filter(r=>servings(r)&&eaten(r)<5).length
    const text=ready?'식사 가능 '+ready+'종':'요리 '+state.made+'회'
    if(info.textContent!==text)info.textContent=text
    dot.hidden=!ready
    if(panel.open&&last!==key())paint()
  }
  function paint(){
    const top=panel.scrollTop
    last=key()
    panel.replaceChildren()
    const head=el(panel,'header','meal-head')
    const title=el(head,'div')
    el(title,'small','','오늘의 식탁  ·  요리 '+state.made+'회')
    el(title,'h2','','도토리 주방').id='cafe-label'
    button(head,'','닫기',()=>panel.close())
    const body=el(panel,'div','meal-body')
    const r=recipes[selected]
    const hero=el(body,'section','meal-hero')
    hero.style.setProperty('--dish',r.tone)
    hero.append(plate(r))
    const words=el(hero,'div')
    el(words,'small','','보유 '+servings(r)+'접시  ·  섭취 '+eaten(r)+'/5')
    el(words,'h3','',r.name)
    el(words,'b','',desc(r))
    const meter=el(words,'div','meal-meter')
    for(let i=0;i<5;i++)el(meter,'i',i<eaten(r)?'fed':'')
    const need=el(body,'div','meal-needs')
    for(const [k,n] of Object.entries(r.needs)){
      const have=held(k)
      const b=button(need,have>=n?'met':'',null,()=>{
        window.Finder.fetch(k,{title:r.name,verb:'요리하러',want:{[k]:Math.max(n,held(k)+1)},back:['meal',r.id]})
      })
      if(extras[k])b.append(plate(recipes[k==='wildcap'?6:7]))
      else b.append(k==='nuts'?Paint.item(1):Art.icon(k))
      const text=el(b,'span')
      el(text,'b','',ingredient(k))
      el(text,'small','',have+' / '+n+'  ›')
    }
    const actions=el(body,'div','meal-actions')
    button(actions,'cook','요리하기',()=>cook(r),can(r))
    button(actions,'eat',eaten(r)===5?'섭취 완료':'먹기',()=>eat(r),servings(r)>0&&eaten(r)<5)
    button(actions,'sell','판매 '+(75+25*r.id)+'G',()=>sell(r),servings(r)>0)
    const note=el(body,'div','meal-note',message||'재료를 누르면 획득처로 이동해요. 요리별로 5접시까지 영구 성장해요.')
    note.setAttribute('role','status')
    const list=el(body,'section','meal-list')
    for(const food of recipes){
      const pick=button(list,'',null,()=>{selected=food.id;message='';paint();panel.scrollTop=0})
      pick.ariaPressed=String(food===r)
      pick.append(plate(food))
      const copy=el(pick,'span')
      el(copy,'b','',food.name)
      el(copy,'small','',desc(food))
      el(copy,'em','',servings(food)?'보유 '+servings(food)+'접시':eaten(food)===5?'성장 완료':can(food)?'요리 가능':'재료 모으기')
    }
    const totals=el(body,'section','meal-totals')
    el(totals,'h3','','누적 식사 효과')
    for(const [stat,label] of Object.entries(labels)){
      const row=el(totals,'div')
      el(row,'span','',label)
      el(row,'b','',boost(stat)+(['evade','crit','critPower'].includes(stat)?'%p':'%'))
    }
    el(body,'p','meal-help','수정송이는 던전 두 층마다, 별빛 해초는 항해 보상을 받을 때 얻어요. 식사 효과는 다음 전투 입장부터 반영돼요. 회피·치명타·필살기 방어는 보스전에서 적용돼요.')
    if(state.converted>0)el(body,'p','meal-help','기존 볶은 도토리와 볶는 중이던 재료를 도토리 '+state.converted+'개로 돌려드렸어요.')
    panel.scrollTop=top
  }
  tick()
  return {show,tick,boost,gather,recipes,plate,held,state,extras,desc}
})()
