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
  const labels={vital:'기본 체력',force:'기본 공격력',shell:'기본 방어력',hp:'최대 체력',attack:'공격력',defense:'방어력',special:'필살기 피해 감소',evade:'회피율',crit:'치명타 확률',critPower:'치명타 피해',guard:'받는 피해 감소'}
  // 음식마다 세 접시까지 영구 적용. 치명타와 회피율은 퍼센트포인트.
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
  // 앞 10종의 저장 번호는 유지한다. 각 묶음은 10종, 수량은 재료 뒤 숫자.
  const collections=[
    ['vital',35,'숲속 아침상',[
      '솔잎 도토리죽 grain nuts8 herb2','단호박 밤죽 soup pumpkin2 nuts7','포근한 우유죽 grain milk2 nuts5','노란 옥수수죽 grain corn4 milk1','산딸기 오트볼 berry berry5 nuts6 milk1',
      '당근 크림수프 soup carrot4 milk2','달걀 잣죽 grain egg2 nuts6 herb1','구운 옥수수알 grain corn5 herb2','숲 열매 샐러드 berry berry4 carrot2 herb2','단호박 달걀찜 roll pumpkin3 egg2']],
    ['force',12,'화덕 구이',[
      '솔향 송어구이 fish trout2 herb3','도토리 껍질구이 grain nuts12 corn1','옥수수 달걀전 roll corn3 egg2','버섯 꼬치구이 cap wildcap1 carrot3','숯불 잉어구이 fish moon1 herb4',
      '호박 치즈구이 roll pumpkin2 milk3','송어 달걀말이 salmon trout2 egg3','산딸기 송어스테이크 fish trout2 berry4','바다향 붕어전 fish fish4 kelp1 egg1','금빛 당근전 roll carrot4 egg2']],
    ['shell',8,'따뜻한 냄비',[
      '버들붕어 맑은탕 soup fish3 herb3','옥수수 우유스튜 soup corn4 milk3','송어 버섯전골 cap trout2 wildcap1','단호박 채소찜 grain pumpkin2 carrot3','해초 달걀국 kelp kelp2 egg2',
      '새벽 솔잎탕 soup herb5 carrot2 egg1','도토리 버섯찜 cap nuts10 wildcap1','노을송어 크림탕 salmon trout2 milk2','황금 옥수수전골 soup corn3 pumpkin2 egg1','당근 버섯수프 cap wildcap1 milk1 carrot2']],
    ['special',0.5,'별빛 만찬',[
      '별빛잉어 맑은찜 fish moon1 carrot2','달빛 버섯덮밥 cap moon1 wildcap1 corn1','해초 호박수프 kelp kelp2 pumpkin2','성운 달걀찜 roll moon1 egg3','송어 해초전골 salmon trout2 kelp2',
      '산딸기 수정푸딩 berry wildcap1 berry5 milk2','은하 크림리소토 grain moon1 corn2 milk2','별빛잉어 솔잎탕 soup moon1 herb3 egg1','항구의 별미찜 kelp kelp2 fish3 pumpkin1','은빛 해초구이 fish moon1 kelp2']],
    ['evade',0.25,'바람 정원',[
      '솔잎 산딸기무침 berry herb3 berry4','달콤한 당근절임 grain carrot4 berry3','아침 해초샐러드 kelp kelp2 herb2','산딸기 달걀크레페 berry egg2 milk1 berry4','가벼운 솔잎전 roll herb4 egg2',
      '녹빛 옥수수무침 kelp corn3 kelp1','산딸기 호박샐러드 berry berry4 pumpkin2','구름 우유푸딩 soup milk3 egg1 nuts3','버섯 어린잎무침 cap wildcap1 herb3','송어 산딸기냉채 salmon trout1 berry3 carrot2']],
    ['crit',0.5,'사냥꾼 도시락',[
      '노을송어 주먹밥 salmon trout2 corn2','단호박 통구이 grain pumpkin3 nuts4','솔잎 붕어말이 fish fish3 egg2 herb2','수정송이 달걀전 cap wildcap1 egg2','해초 주먹밥 kelp kelp2 corn2 nuts4',
      '참숯 송어꼬치 salmon trout2 carrot3','잉어 산딸기구이 fish moon1 berry4','산길 버섯볶음 cap wildcap2 corn2','달걀 옥수수말이 roll egg3 corn2 carrot2','여행자 파이 roll pie1 egg1 carrot2']],
    ['critPower',2,'심해 진미',[
      '해초 버섯찜 kelp kelp2 wildcap1','삼색 생선회 salmon fish2 trout1 moon1','달빛 어부탕 soup fish3 moon1','산호빛 송어회 salmon trout3 kelp1','별빛잉어 크림구이 fish moon1 milk3',
      '버섯 버들붕어찜 cap fish3 wildcap1','노을빛 해물스튜 soup soup1 trout2','해초 달걀말이 roll egg3 kelp2 corn1','항해사 생선전 fish fish3 corn2 egg2','수정 동굴 해물탕 cap wildcap1 moon1 kelp1']],
    ['guard',0.25,'기사단 식탁',[
      '호박 버섯전골 cap pumpkin2 wildcap2','도토리 풍년전 roll nuts8 egg3 corn2','숲지기 영양스튜 soup soup1 pumpkin2','금빛 생선파이 fish pie1 fish3','목장 크림전골 soup milk3 corn2 carrot2',
      '해초 잉어말이 kelp moon1 kelp1 egg2','솔향 고소한 버섯구이 cap wildcap2 herb4','왕실 단호박파이 roll pie1 pumpkin2','든든한 송어수프 salmon trout3 milk1 corn2','별빛 모둠전 roll wildcap1 kelp1 egg3']],
    ['vital',55,'왕실 후식',[
      '산딸기 숲 파이 berry pie1 berry5','도토리 우유케이크 roll pie1 nuts8 milk2','달걀 커스터드 soup milk3 egg3','황금 옥수수빵 grain pie1 corn3','솔잎 우유셔벗 kelp herb4 milk3',
      '노을빛 당근케이크 roll pie1 carrot4 milk1','단호박 산딸기푸딩 berry pumpkin2 berry3 milk2','숲속 견과강정 grain nuts15 berry3','수정송이 수플레 cap wildcap2 milk2 egg1','별빛 축제 타르트 berry pie1 berry3 egg2']]
  ]
  const tones={grain:'#edb258',soup:'#f3923a',berry:'#dd5c88',salmon:'#f88360',roll:'#ffcd54',kelp:'#53b987',cap:'#a978cc',fish:'#e98744'}
  for(const [stat,bonus,category,rows] of collections)for(const row of rows){
    const words=row.split(' '), at=words.findIndex(word=>Object.hasOwn(tones,word))
    const name=words.slice(0,at).join(' '),kind=words[at],parts=words.slice(at+1)
    const needs=Object.fromEntries(parts.map(part=>[part.replace(/\d+$/,''),Number(part.match(/\d+$/)[0])]))
    recipes.push({name,kind,needs,stat,bonus,category,tone:tones[kind],id:recipes.length})
  }
  const cap=3
  if(!state.legacyStats){
    state.legacyStats={}
    for(const r of recipes.slice(0,10)){
      const count=Math.min(5,state.eaten[r.id]||0)
      if(count>cap){
        state.legacyStats[r.stat]=(state.legacyStats[r.stat]||0)+(count-cap)*r.bonus
        state.eaten[r.id]=cap
      }
    }
  }
  const eaten=r=>Math.min(cap,state.eaten[r.id]||0)
  // 먹은 순간 영구 능력치에 반영하고 전투마다 다시 합산하지 않는다.
  const stats={...state.legacyStats}
  for(const r of recipes)stats[r.stat]=(stats[r.stat]||0)+r.bonus*eaten(r)
  const boost=k=>stats[k]||0
  const unit=k=>['vital','force','shell'].includes(k)?'':['evade','crit','critPower'].includes(k)?'%p':'%'
  const price=r=>r.id<10?75+25*r.id:Math.ceil(Object.entries(r.needs).reduce((sum,[k,n])=>sum+n*(k==='nuts'?3:window.trailValues[k]||60),0)*1.25)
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
      <path d="M6 46Q11 86 50 86Q89 86 94 46" fill="${['#407391','#c15c4a','#40745a','#79619e','#af703d'][r.id%5]}" stroke="#412939" stroke-width="3"/>
      <path d="M13 60Q47 92 86 60" fill="none" stroke="#ffe4a4" stroke-width="4"/>
      <ellipse cx="50" cy="46" rx="44" ry="24" fill="#ffebc6" stroke="#412939" stroke-width="3"/>
      ${oval(50,46,38,18,shade)}${oval(50,48,36,16,['soup','grain'].includes(r.kind)?shade:'#ffebbc')}
      ${topping}${leaf(49,37)}</svg>`
    return dish
  }

  let query='',kind='',scope='전체',page=0
  let selected=0,message='',last=''
  const can=r=>Object.entries(r.needs).every(([k,n])=>held(k)>=n)
  const servings=r=>state.cooked[r.id]||0
  const desc=r=>labels[r.stat]+' +'+r.bonus+unit(r.stat)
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
    if(!servings(r)||eaten(r)>=cap)return
    state.cooked[r.id]--
    state.eaten[r.id]=eaten(r)+1
    stats[r.stat]=(stats[r.stat]||0)+r.bonus
    commit(r.name+' · '+desc(r)+' 영구 적용')
  }
  function sell(r){
    if(!servings(r))return
    state.cooked[r.id]--
    const value=price(r)
    S.gold+=value
    commit(r.name+' 판매 · '+value+'골드')
  }
  const launch=button(main,'','',()=>show())
  launch.id='to-cafe'
  const info=el(launch,'span')
  const dot=el(launch,'i','dot','!')
  function show(id=selected){
    if(main.inert || window.lessonActive || window.villageAccount.paused || window.Way?.locked('cafe'))return
    if(recipes[id])selected=id
    query=kind='';scope='전체';page=Math.floor(selected/10)
    message=''
    paint()
    if(!panel.open)panel.showModal()
  }
  function key(){return [S.nuts,JSON.stringify(S.forest.items),JSON.stringify(pantry),JSON.stringify(state.cooked)].join('|')}
  function tick(){
    const ready=Object.keys(state.cooked).filter(i=>state.cooked[i]>0 && recipes[i] && eaten(recipes[i])<cap).length
    const text=ready?'식사 가능 '+ready+'종':'요리 '+state.made+'회'
    if(info.textContent!==text)info.textContent=text
    dot.hidden=!ready
    if(panel.open&&last!==key()&&!panel.querySelector('.meal-toolbar :focus'))paint()
  }
  function paint(){
    const top=panel.scrollTop
    last=key()
    panel.replaceChildren()
    const head=el(panel,'header','meal-head')
    const title=el(head,'div')
    el(title,'small','','요리 100종 · 성장 완료 '+recipes.filter(r=>eaten(r)===cap).length+'종')
    el(title,'h2','','도토리 주방').id='cafe-label'
    button(head,'','닫기',()=>panel.close())
    const body=el(panel,'div','meal-body')
    const r=recipes[selected]
    const hero=el(body,'section','meal-hero')
    hero.style.setProperty('--dish',r.tone)
    hero.append(plate(r))
    const words=el(hero,'div')
    el(words,'small','','보유 '+servings(r)+'접시  ·  섭취 '+eaten(r)+'/3')
    el(words,'h3','',r.name)
    el(words,'small','meal-category',r.category||'마을 식탁')
    el(words,'b','',desc(r))
    const meter=el(words,'div','meal-meter')
    for(let i=0;i<cap;i++)el(meter,'i',i<eaten(r)?'fed':'')
    const need=el(body,'div','meal-needs')
    for(const [k,n] of Object.entries(r.needs)){
      const have=held(k)
      const b=button(need,have>=n?'met':'',null,()=>{
        window.Finder.fetch(k,{title:r.name,verb:'요리하러',want:{...r.needs},back:['meal',r.id]})
      })
      if(extras[k])b.append(plate(recipes[k==='wildcap'?6:7]))
      else b.append(k==='nuts'?Paint.item(1):Art.icon(k))
      const text=el(b,'span')
      el(text,'b','',ingredient(k))
      el(text,'small','',have+' / '+n+'  ›')
    }
    const actions=el(body,'div','meal-actions')
    button(actions,'cook','요리하기',()=>cook(r),can(r))
    button(actions,'eat',eaten(r)===cap?'섭취 완료':'먹기',()=>eat(r),servings(r)>0&&eaten(r)<cap)
    button(actions,'sell','판매 '+price(r)+'G',()=>sell(r),servings(r)>0)
    const note=el(body,'div','meal-note',message||'재료를 누르면 획득처로 이동해요. 같은 음식은 3접시까지 능력치가 영구적으로 올라요.')
    note.setAttribute('role','status')
    const book=el(body,'section','meal-book')
    const toolbar=el(book,'div','meal-toolbar')
    const search=el(toolbar,'input')
    search.type='search'
    search.placeholder='음식 · 재료 검색'
    search.ariaLabel=search.placeholder
    search.value=query
    const filter=el(toolbar,'select')
    filter.ariaLabel='능력치별 보기'
    for(const [k,v] of Object.entries({'':'모든 능력치',...labels})){
      const option=el(filter,'option','',v), foods=recipes.filter(food=>!k||food.stat===k)
      option.value=k
      if(foods.length)Picker.dress(option,{art:()=>plate(foods[0]),name:v,big:foods.length+'가지'})
      else option.remove()
    }
    filter.value=kind
    const tabs=el(book,'div','meal-tabs')
    const list=el(book,'section','meal-list')
    const nav=el(book,'div','meal-nav')
    function fill(){
      tabs.replaceChildren()
      for(const title of ['전체','요리 가능','먹기 가능','성장 완료']){
        const b=button(tabs,'',title,()=>{scope=title;page=0;fill()})
        b.ariaPressed=String(scope===title)
      }
      const found=recipes.filter(food=>(!kind||food.stat===kind) &&
        (scope==='전체'||(scope==='요리 가능'?can(food):scope==='먹기 가능'?servings(food)&&eaten(food)<cap:eaten(food)===cap)) &&
        [food.name,food.category||'마을 식탁',...Object.keys(food.needs).map(ingredient)].join(' ').includes(query.trim()))
      const pages=Math.max(1,Math.ceil(found.length/10))
      page=Math.min(pages-1,Math.max(0,page))
      list.replaceChildren()
      for(const food of found.slice(page*10,page*10+10)){
        const pick=button(list,'',null,()=>{selected=food.id;message='';paint();panel.scrollTop=0})
        pick.ariaPressed=String(food===r)
        pick.append(plate(food))
        const copy=el(pick,'span')
        el(copy,'b','',food.name)
        el(copy,'small','',desc(food))
        el(copy,'em','',eaten(food)+'/3 · '+(eaten(food)===cap?'성장 완료':servings(food)?'보유 '+servings(food):can(food)?'요리 가능':'재료 모으기'))
      }
      if(!found.length)el(list,'p','meal-help','해당하는 요리가 없어요. 검색어나 필터를 바꿔 보세요.')
      nav.replaceChildren()
      const go=delta=>{page+=delta;fill();book.scrollIntoView({block:'nearest'})}
      button(nav,'','‹ 이전',()=>go(-1),page>0)
      el(nav,'span','',found.length+'종 · '+(page+1)+' / '+pages)
      button(nav,'','다음 ›',()=>go(1),page+1<pages)
    }
    search.oninput=()=>{query=search.value;page=0;fill()}
    filter.onchange=()=>{kind=filter.value;page=0;fill()}
    fill()
    const totals=el(body,'section','meal-totals')
    el(totals,'h3','','영구 성장 능력치')
    for(const [stat,label] of Object.entries(labels)){
      const row=el(totals,'div')
      el(row,'span','',label)
      el(row,'b','',boost(stat)+unit(stat))
    }
    el(body,'p','meal-help','수정송이는 던전 두 층마다, 별빛 해초는 항해 보상을 받을 때 얻어요. 올린 능력치는 다음 전투부터 반영돼요. 회피·치명타·필살기 방어는 보스전에서 적용돼요.')
    if(Object.keys(state.legacyStats).length)el(body,'p','meal-help','이전 4·5회차 성장분은 별도로 보존해 위 능력치에 합산했어요.')
    if(state.converted>0)el(body,'p','meal-help','기존 볶은 도토리와 볶는 중이던 재료를 도토리 '+state.converted+'개로 돌려드렸어요.')
    panel.scrollTop=top
  }
  tick()
  return {show,tick,boost,gather,recipes,plate,held,state,extras,desc}
})()
