// 운영자 본인에게만 적용한다. 다른 계정의 저장 요청과 섞지 않는다.
window.AdminWorkshop=(()=>{
  const comma=n=>n.toLocaleString("ko-KR")
  let opened=false,index=0,category=0,selected=0,amount=1,message=''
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
    const select=(label,items,at,change)=>{
      const node=el(box,'select')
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
    el(box,'h4','장비 제작 · 성장')
    select('장비 선택',Raid.gear.map(g=>Raid.slots[g.slot]+' · '+g.name),index,i=>{index=i;gearView()})
    const area=el(box,'div')
    function gearView(){
      area.replaceChildren()
      const i=index,item=R.items[i],g=Raid.gear[i],mode=Raid.source(i)
      el(area,'small',item?[Raid.title(item)||'기본',g.name,'+'+item.level,g.weapon?'돌파 '+Raid.limitLevel(item)+' / 10':''].join(' '):'미보유 · '+g.name)
      const row=el(area,'div','','gm-grid')
      action(row,'기본 제작',()=>Raid.give(R,i),!item)
      action(row,'강화 +99',()=>Raid.setLevel(R,i,99),!!item&&item.level<99)
      if(g.weapon){
        const plan=Raid.duplicatePlan(S,i)
        action(row,'예비 무기 +1',()=>Raid.duplicate(S,i,true),!!plan?.room)
        action(row,'10단계 돌파',()=>{
          for(let j=0;j<10 && Raid.duplicate(S,i,true);j++){}
          return Raid.mergeWeapon(R,i,item.spare?.count)
        },!!item&&Raid.limitLevel(item)<10)
      }
      const max=id=>{
        const room=Raid.plan(S,id,3).room
        return room>0 && Raid.shape(S,id,3,room,true)
      }
      if(mode){
        for(const j of Raid.gradeOrder.slice(1))
          action(row,Raid.grades[j]+' 제작',()=>Raid.shape(S,i,j,1,true),Raid.plan(S,i,j).room>0)
        action(row,'초월 10성',()=>max(i),Raid.stars(item)<10)
        action(row,'신화 제작',()=>{if(Raid.stars(item)<3)Raid.shape(S,i,3,4-(item?.copies||0),true);return Raid.myth(S,i,true)},!item?.myth,true)
        action(row,'세트 10성',()=>mode.ids.filter(max).length)
        action(row,mode.seal,()=>Raid.seal(S,mode,true),!R.seals?.[mode.key])
      }
      const bulk=el(area,'div','','gm-grid')
      action(bulk,'36종 모두 초월 10성',()=>Raid.modes.flatMap(m=>m.ids).filter(max).length)
      action(bulk,'특별 아이템 12종',()=>Raid.modes.filter(m=>Raid.seal(S,m,true)).length)
    }
    const bag=R.materials??={}
    const goods=keys=>keys.map(k=>[Armory.itemName(k),bag,k])
    const groups=[
      ['재화와 물약',[['골드',S,'gold'],['도토리',S,'nuts'],['보호석',R,'shards'],['회복 물약',R,'potions'],...goods(Object.keys(Raid.goods))]],
      ['월드 보스 · 신화 소재',goods(Raid.mythDrops.map(r=>r.key))],
      ['모드별 등급 소재',goods(Raid.modes.flatMap(m=>Raid.gradeOrder.map(j=>m.keys[j])))],
      ['보스 원정과 토벌',goods([...Object.keys(Raid.materials),...Raid.trophies.map(t=>t[0])])],
      ['숲 · 재배 · 낚시',Object.entries(trailItems).map(([k,n])=>[n,S.forest.items,k])],
      ['요리와 식재료',[...Kitchen.recipes.map(r=>[r.name,Kitchen.state.cooked,r.id]),...Object.entries(Kitchen.extras).map(([k,[n]])=>[n,Kitchen.state.pantry,k])]]
    ]
    el(box,'h4','아이템 추가')
    select('분류',groups.map(g=>g[0]),category,v=>{category=v;selected=0;stockView()})
    const kind=select('아이템',[],0,v=>{selected=v;stockView()})
    const qty=el(box,'input')
    Object.assign(qty,{type:'number',min:'1',max:'99999999',step:'1',ariaLabel:'추가 수량',value:amount})
    qty.oninput=()=>{amount=qty.valueAsNumber;stockView()}
    const controls=el(box,'div')
    function stockView(){
      const list=groups[category][1]
      kind.replaceChildren()
      list.forEach(([name],i)=>{el(kind,'option',name).value=i})
      kind.selectedIndex=selected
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
    gearView()
    stockView()
  }
  return {mount}
})()
