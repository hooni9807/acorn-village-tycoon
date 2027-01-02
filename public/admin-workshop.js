// 운영자 본인에게만 적용한다. 다른 계정의 저장 요청과 섞지 않는다.
window.AdminWorkshop=(()=>{
  const comma=n=>n.toLocaleString("ko-KR")
  let section=0,opened=false,index=0,category=0,selected=0,amount=1,message=''
  function mount(root){
    if(!window.Admin?.on?.())return
    const R=S.raid
    const el=(p,tag,text='',cls='')=>{
      const n=document.createElement(tag)
      n.className=cls
      n.textContent=text
      p.append(n)
      return n
    }
    const box=el(root,'details','','gm-desk')
    box.open=opened
    box.ontoggle=()=>{if(box.isConnected)opened=box.open}
    el(box,'summary','내 계정 · 즉시 제작과 아이템 추가')
    el(box,'small','내 창고에 즉시 저장돼요. 재료와 골드는 소비하지 않아요.')
    const out=el(box,'output',message)
    const select=(label,items,at,change,parent=box)=>{
      const node=el(parent,'select')
      node.ariaLabel=label
      items.forEach((name,i)=>{el(node,'option',name).value=i})
      node.selectedIndex=at
      node.onchange=()=>change(+node.value)
      return node
    }
    function action(row,label,run,ok=true,primary=false){
      const b=el(row,'button',label,primary?'primary':'')
      b.type='button'
      b.disabled=!ok
      b.onclick=()=>{
        if(!window.Admin?.on?.()||!box.isConnected)return
        const result=run()
        message=out.textContent=result?label+' 완료':'이미 보유했거나 한도에 도달했어요.'
        if(result){
          Actors.syncEquipment()
          save()
          render()
          dispatchEvent(new Event('outfit'))
          beep()
        }
        gearView()
        stockView()
      }
    }
    const nav=el(box,'div','','admin-tabs gm-tabs')
    const gearPage=el(box,'section','','stat-group')
    const stockPage=el(box,'section','','stat-group')
    const tabs=['장비 · 성장','재료 · 재화','요리 100종'].map((name,i)=>{
      const tab=el(nav,'button',name)
      tab.prepend([Raid.gearArt(7),Armory.itemArt('gem'),Kitchen.plate(Kitchen.recipes[4])][i])
      tab.onclick=()=>{
        section=i
        if(i===2)category=6
        if(i===1 && category===6)category=0
        selected=0
        stockSearch.value=''
        syncTabs()
        stockView()
      }
      return tab
    })
    function syncTabs(){
      tabs.forEach((b,i)=>b.ariaPressed=String(section===i))
      gearPage.hidden=section!==0
      stockPage.hidden=section===0
      kinds.hidden=section===2
      kinds.value=category
    }
    function search(p,label,fill){
      const node=el(p,'input','','gm-search')
      node.type='search'
      node.placeholder=node.ariaLabel=label
      node.oninput=fill
      return node
    }
    function cards(grid,list){
      const scroll=grid.scrollTop
      grid.replaceChildren()
      for(const {name,art,sub,select,active} of list){
        const cell=el(grid,'div','','admin-stock')
        const b=el(cell,'button','','admin-pick')
        b.ariaPressed=String(active)
        b.append(art())
        el(b,'span',name)
        el(b,'small',sub)
        b.onclick=select
      }
      if(!list.length)el(grid,'small','검색 결과가 없어요.')
      grid.scrollTop=scroll
    }
    const gearSearch=search(gearPage,'장비 · 부위 · 세트 검색',gearView)
    const gearGrid=el(gearPage,'div','','admin-items gm-cards')
    const area=el(gearPage,'div')
    function gearView(){
      const q=gearSearch.value.trim()
      const ids=Raid.gear.flatMap((g,j)=>[g.name,Raid.slots[g.slot],Raid.contents[g.group]?.set,Raid.source(j)?.name,Raid.relicFor(j)?.boss].join(' ').includes(q)?[j]:[])
      if(ids.length&&!ids.includes(index))index=ids[0]
      cards(gearGrid,ids.map(j=>({name:Raid.gear[j].name,active:index===j,art:()=>Raid.gearArt(j),
        sub:R.items[j]?(Raid.title(R.items[j])||'보유')+' +'+R.items[j].level:'미보유',select:()=>{index=j;gearView()}})))
      area.replaceChildren()
      if(!ids.length)return
      const i=index,item=R.items[i],g=Raid.gear[i],mode=Raid.source(i)
      el(area,'small',item?[Raid.title(item)||'기본',g.name,'+'+item.level,'한계돌파 '+Raid.limitLevel(item)+' / 10'].join(' '):'미보유 · '+g.name)
      const row=el(area,'div','','gm-grid')
      action(row,'기본 제작',()=>Raid.give(R,i),!item)
      action(row,'강화 +99',()=>Raid.setLevel(R,i,99),!!item&&item.level<99)
      action(row,'하나 더 제작',()=>Raid.roomy(R,i)&&(Raid.put(R,i,Raid.forgeNew()),true),!!item)
      action(row,'한계돌파 +1',()=>Raid.limitBreak(S,i,'free'),!!item&&Raid.limitLevel(item)<10)
      action(row,'한계돌파 10단계',()=>!!Raid.setStage(item,10),!!item&&Raid.limitLevel(item)<10)
      // 등급이 낮으면 초월로 올린 뒤 단계를 맞춘다.
      const reach=(id,n)=>{
        if(R.items[id]?.grade!==3&&!Raid.shape(S,id,3,1,true))return false
        if(n>Raid.limitLevel(R.items[id]))Raid.setStage(R.items[id],n)
        return true
      }
      const max=id=>Raid.stars(R.items[id])<10&&reach(id,10)
      if(mode){
        for(const j of Raid.gradeOrder.slice(1))
          action(row,Raid.grades[j]+' 제작',()=>Raid.shape(S,i,j,1,true),Raid.plan(S,i,j).room>0)
        const grow=el(area,'div','','gm-grid')
        const now=Raid.stars(item)
        let goal=Math.max(1,now)
        const stars=select('초월 한계돌파 단계',Array.from({length:10},(_,j)=>(j+1)+'단계'),goal-1,v=>goal=v+1,grow)
        for(const op of stars.options)op.disabled=+op.value+1<now
        action(grow,'초월 단계 적용',()=>reach(i,goal),now<10,true)
        action(row,'초월 10단계',()=>max(i),Raid.stars(item)<10)
        action(row,'신화 제작',()=>reach(i,goal)&&Raid.myth(S,i,true),!item?.myth,true)
        action(row,'세트 모두 10단계',()=>mode.ids.filter(max).length)
        action(row,mode.seal,()=>Raid.seal(S,mode,true),!R.seals?.[mode.key])
      }
      const bulk=el(area,'div','','gm-grid')
      action(bulk,'36종 모두 초월 10단계',()=>Raid.modes.flatMap(m=>m.ids).filter(max).length)
      action(bulk,'특별 아이템 12종',()=>Raid.modes.filter(m=>Raid.seal(S,m,true)).length)
    }
    const bag=R.materials??={}
    const goods=keys=>keys.map(k=>[Armory.itemName(k),bag,k])
    const groups=[
      ['재화와 물약',[['골드',S,'gold'],['도토리',S,'nuts'],['보호석',R,'shards'],['회복 물약',R,'potions'],...goods(Object.keys(Raid.goods))]],
      ['주문서',goods(Object.keys(Raid.scrolls))],
      ['월드 보스 · 신화 소재',goods(Raid.mythDrops.map(r=>r.key))],
      ['모드별 등급 소재',goods(Raid.modes.flatMap(m=>Raid.gradeOrder.map(j=>m.keys[j])))],
      ['보스 원정과 토벌',goods([...Object.keys(Raid.materials),...Raid.trophies.map(t=>t[0])])],
      ['숲 · 재배 · 낚시',Object.entries(trailItems).map(([k,n])=>[n,S.forest.items,k])],
      ['요리와 식재료',[...Kitchen.recipes.map(r=>[r.name,Kitchen.state.cooked,r.id]),...Object.entries(Kitchen.extras).map(([k,[n]])=>[n,Kitchen.state.pantry,k])]]
    ]
    const kinds=select('분류',groups.map(g=>g[0]),category,v=>{category=v;section=v===6?2:1;selected=0;stockSearch.value='';syncTabs();stockView()},stockPage)
    for(const [i,option] of [...kinds.options].entries()){
      const [title,list]=groups[i]
      const icons=[()=>Paint.item(0),()=>GearArt.good('s60'),()=>Armory.itemArt(Raid.mythDrops[0].key),()=>Armory.itemArt(Raid.modes[0].keys[3]),()=>Armory.itemArt(Object.keys(Raid.materials)[0]),()=>Armory.itemArt(Object.keys(trailItems)[0]),()=>Kitchen.plate(Kitchen.recipes[4])]
      Picker.dress(option,{art:icons[i],name:title,sub:list.slice(0,3).map(x=>x[0]).join(', ')+' 등',big:list.length+'종'})
    }
    const stockSearch=search(stockPage,'이름으로 찾기',stockView)
    const stockGrid=el(stockPage,'div','','admin-items gm-cards')
    el(stockPage,'b','추가 수량')
    const qty=el(stockPage,'input')
    Object.assign(qty,{type:'number',min:'1',max:'99999999',step:'1',ariaLabel:'추가 수량',value:amount})
    qty.oninput=()=>{amount=qty.valueAsNumber;stockView()}
    const controls=el(stockPage,'div')
    function stockView(){
      const list=groups[category][1]
      const indexes=list.flatMap(([name],j)=>name.includes(stockSearch.value.trim())?[j]:[])
      if(indexes.length&&!indexes.includes(selected))selected=indexes[0]
      cards(stockGrid,indexes.map(j=>{
        const [name,obj,key]=list[j]
        const art=()=>obj===Kitchen.state.cooked?Kitchen.plate(Kitchen.recipes[key]):
          obj===S?Paint.item(key==='gold'?0:1):obj===R?GearArt.good(key==='shards'?'shard':'potion'):Armory.itemArt(key)
        return {name,art,active:selected===j,sub:'보유 '+comma(obj[key]||0),select:()=>{selected=j;stockView()}}
      }))
      if(!indexes.length){controls.replaceChildren();return}
      const [name,obj,key]=list[selected]
      controls.replaceChildren()
      const row=el(controls,'div','','gm-grid')
      for(const n of [1,10,100,1000]){
        const b=el(row,'button',comma(n))
        b.type='button'
        b.onclick=()=>{qty.value=amount=n;stockView()}
      }
      const count=obj[key]||0
      el(controls,'small',name+' · 보유 '+comma(count))
      action(el(controls,'div','','gm-grid'),name+' 추가',()=>{
        if(!qty.checkValidity()||!Number.isSafeInteger((obj[key]||0)+amount)||amount<1)return false
        obj[key]=(obj[key]||0)+amount
        if(obj===S.forest.items)S.forest.found[key]=true
        return true
      },Number.isInteger(amount)&&amount>=1&&amount<=99999999,true)
      el(controls,'output',message)
    }
    syncTabs()
    gearView()
    stockView()
  }
  return {mount}
})()
