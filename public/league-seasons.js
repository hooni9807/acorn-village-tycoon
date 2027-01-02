// 한국 표준시 기준. 주간은 월요일 0시, 월간은 매월 1일 0시에 교체한다.
window.LeagueSeasons=(()=>{
  const labels={d:'일간',w:'주간',m:'월간',a:'누적'}
  const keys=Object.keys(labels),day=86400000,zone=9*3600000
  const now=()=>Date.now()+(window.villageAccount.offset||0)
  function span(kind,prev=false,time=now()){
    if(kind==='a')return {key:'',start:0,end:Infinity}
    const date=new Date(time+zone)
    let start=Math.floor((time+zone)/day)*day-zone,end
    if(kind==='m'){
      const month=date.getUTCMonth()-Number(prev)
      start=Date.UTC(date.getUTCFullYear(),month,1)-zone
      end=Date.UTC(date.getUTCFullYear(),month+1,1)-zone
    }else{
      const week=kind==='w',length=week?7*day:day
      if(week)start-=(date.getUTCDay()+6)%7*day
      if(prev)start-=length
      end=start+length
    }
    // 날짜 두 개를 함께 키에 넣어 월 길이가 다른 마감 기록을 분리한다.
    return {start,end,key:kind+Math.floor(start/day)+'_'+Math.floor(end/day)}
  }
  function date(n){
    const d=new Date(n+zone)
    return (d.getUTCMonth()+1)+'월 '+d.getUTCDate()+'일'
  }
  function range(s){
    if(!s.key)return '전체 기간 · 최고 구간 달성 보상'
    return (s.end-s.start===day?date(s.start):date(s.start)+' ~ '+date(s.end-1))+' · 한국 시간'
  }
  const tiers=[1,2,3,10,30,100]
  const suffix=['패왕','군주','영웅','기사','수호자','도전자']
  const prefix=['새벽의','은하의','월광의','영원의']
  function title(n){
    return n>=25&&n<=48 ? prefix[Math.floor((n-25)/6)]+' '+suffix[(n-25)%6] : ''
  }
  function prize(kind,i){
    const idx=keys.indexOf(kind),factor=[1,4,12,20][idx],badges=[15,12,10,7,4,2][i]*factor
    return {id:25+idx*6+i,medals:badges,gold:badges*1000,shards:[5,4,3,2,1,1][i]*factor}
  }
  function rewards(parent,{kind,mode,stats,modes,metrics,api,demo,el,btn,cup,publish,draw}){
    parent.replaceChildren()
    const closed=span(kind,true)
    const season=labels[kind]
    const wallet=stats.prizes??={medals:0,owned:[],paid:{}}
    const key=kind+'-'+mode
    const previous=wallet.paid[key]
    const paid=previous?.period===closed.key?previous:null
    const head=el(parent,'div','ls-head')
    el(head,'span','ls-icon').innerHTML=cup
    const text=el(head,'div')
    el(text,'b','',modes[mode]+' · '+season+' 보상')
    el(text,'small','',kind==='a'?'상위 구간 진입 시 차액 추가 지급':range(closed)+' 마감')
    el(head,'strong','','✦ '+wallet.medals.toLocaleString('ko-KR')).title='보유 별빛 훈장'
    const note=el(parent,'div','ls-note',kind==='a'?'누적 순위에서 달성한 구간별로 한 번씩 받아요.':'직전 기간의 순위로 받아요. '+date(span(kind).end)+' 0시까지 수령할 수 있어요.')
    el(note,'div','','전체·보스 원정·월드 보스 각각 5개 항목 중 최고 순위 기준 · 동점은 공동 순위')
    const receipt=el(parent,'section','ls-receipt')
    const message=el(receipt,'b','',paid?'수령한 순위 '+paid.rank+'위 · '+title(paid.id):'내 순위를 확인하고 보상을 받으세요.')
    message.role='status'
    const claim=btn(receipt,'ls-claim',demo?'체험 모드':paid && (kind!=='a'||paid.tier===0)?'수령 완료':'순위 확인',async()=>{
      claim.disabled=true
      message.textContent='랭킹 정산 중…'
      try{
        const result=await (await api()).score(closed.key,mode,Object.keys(metrics))
        if(!parent.isConnected || !receipt.isConnected)return
        if(!result||result.rank>100){
          message.textContent=result?'100위 안에 들면 보상을 받아요.':'이 기간에 등록된 기록이 없어요.'
          claim.disabled=false
          return
        }
        const tier=tiers.findIndex(n=>result.rank<=n)
        const award=prize(kind,tier)
        const score=metrics[result.metric]+' '+result.rank+'위'
        if(paid && paid.tier<=tier){
          message.textContent=score+' · 이미 받은 구간이에요.'
          claim.textContent='수령 완료'
          return
        }
        const old=paid?prize(kind,paid.tier):{medals:0,gold:0,shards:0}
        const gain=award.medals-old.medals
        message.textContent=score+' · '+title(award.id)+' · 별빛 훈장 +'+gain
        claim.textContent='보상 받기'
        claim.disabled=false
        parent.querySelectorAll('.ls-tier')[tier].classList.add('ls-earned')
        claim.onclick=()=>{
          if(!receipt.isConnected || wallet.paid[key]!==previous || span(kind,true).key!==closed.key){
            message.textContent='정산 기간이 바뀌었어요. 다시 열어 주세요.'
            return
          }
          claim.disabled=true
          wallet.paid[key]={period:closed.key,rank:result.rank,tier,id:award.id}
          wallet.medals+=gain
          S.gold+=award.gold-old.gold
          S.raid.shards+=award.shards-old.shards
          if(!wallet.owned.includes(award.id))wallet.owned.push(award.id)
          save()
          render()
          redraw()
          parent.querySelector('.ls-receipt b').textContent=score+' · 훈장 +'+gain+' · 골드 +'+(award.gold-old.gold).toLocaleString('ko-KR')+' · 보호석 +'+(award.shards-old.shards)
        }
      }catch{
        message.textContent='서버 연결을 확인하고 다시 시도해 주세요.'
        claim.disabled=false
      }
    })
    claim.disabled=demo||!!paid&&(kind!=='a'||paid.tier===0)
    const redraw=()=>{
      const scroll=parent.scrollTop
      rewards(parent,{kind,mode,stats,modes,metrics,api,demo,el,btn,cup,publish,draw})
      parent.scrollTop=scroll
    }
    el(parent,'h3','','순위별 전용 칭호와 보상')
    const preview=el(parent,'div','hr-preview')
    const stage=el(preview,'div','hr-stage')
    const info=el(preview,'div','hr-info')
    const pickers=el(info,'div','hr-pickers')
    const demoBox=el(preview,'div','hr-demo')
    demoBox.hidden=true
    let selectedHonor,selectedDemo='attack'
    const tries=el(info,'div','hr-tries')
    for(const [mode,name] of [['attack','공격'],['hit','피격'],['guard','방어'],['counter','반격']]){
      btn(tries,'hr-try',name,()=>{
        selectedDemo=mode
        for(const button of tries.children)button.setAttribute('aria-pressed',String(button.textContent===name))
        demoBox.hidden=false
        HonorStrike.preview(demoBox,selectedHonor,mode)
      })
      tries.lastElementChild.setAttribute('aria-label',name+' 미리보기')
    }
    const tiersUI=[]
    function previewRank(i){
      const n=prize(kind,i).id
      selectedHonor=n
      if(!demoBox.hidden)HonorStrike.preview(demoBox,n,selectedDemo)
      const data=HonorArt.read(n)
      const actor=Actors.sprite({...Actors.profile(),honor:n},'front')
      actor.dataset.dir='down'
      stage.replaceChildren(actor)
      preview.className='hr-preview '+data.cls
      info.querySelector('.hr-badge')?.remove()
      info.querySelector('.hr-caption')?.remove()
      const caption=el(info,'small','hr-caption',data.name+' · '+data.rank+' 미리보기')
      const label=el(info,'span','',title(n))
      HonorArt.mark(label,n)
      info.prepend(caption,label)
      tiersUI.forEach((b,j)=>b.ariaPressed=String(j===i))
    }
    tiers.forEach((_,i)=>{
      const n=prize(kind,i).id
      const b=btn(pickers,'',i<3?(i+1)+'위':tiers[i]+'위권',()=>previewRank(i))
      b.ariaLabel=title(n)+' 미리보기'
      tiersUI.push(b)
    })
    const equipped=tiers.findIndex((_,i)=>prize(kind,i).id===stats.badge)
    previewRank(equipped>=0?equipped:paid?.tier??0)
    const table=el(parent,'div','ls-tiers')
    tiers.forEach((limit,i)=>{
      const item=prize(kind,i)
      const row=el(table,'div','ls-tier'+(paid?.tier===i?' ls-earned':''))
      row.dataset.medal=i
      el(row,'b','',(i<3?'':(tiers[i-1]+1)+'~')+limit+'위')
      const desc=el(row,'div')
      HonorArt.mark(el(desc,'strong','',title(item.id)),item.id)
      el(desc,'small','','골드 '+item.gold.toLocaleString('ko-KR')+' · 보호석 '+item.shards)
      el(row,'em','','✦ '+item.medals)
    })
    el(parent,'h3','','내 랭킹 칭호 · '+wallet.owned.length+' / 24')
    el(parent,'div','ls-note','칭호는 영구 소장해요. 마을과 광장에는 즉시, 보스 원정과 월드 보스에는 다음 입장부터 보여요. 기존 칭호 능력치는 유지돼요.')
    const gallery=el(parent,'div','ls-gallery')
    if(!wallet.owned.length)el(gallery,'small','','순위 보상을 받으면 여기에서 칭호를 달 수 있어요.')
    for(const n of wallet.owned){
      const item=btn(gallery,'',(stats.badge===n?'✓ ':'')+title(n),()=>{
        stats.badge=stats.badge===n?0:n
        save()
        dispatchEvent(new Event('outfit'))
        dispatchEvent(new Event('village-move'))
        publish()
        draw()
        redraw()
      })
      HonorArt.mark(item,n)
      item.ariaPressed=String(stats.badge===n)
    }
    el(parent,'h3','','별빛 훈장 교환소')
    el(parent,'div','ls-note','원하는 신화 소재를 골라 훈장 30개로 1개씩 교환해요.')
    const shop=el(parent,'div','ls-shop')
    for(const r of Raid.mythDrops){
      const row=el(shop,'div')
      row.append(Armory.itemArt(r.key))
      el(row,'b','',r.name)
      const buy=btn(row,'','✦ 30 교환',()=>{
        if(wallet.medals<30 || !row.isConnected)return
        wallet.medals-=30
        Armory.trophy(r.key,1)
        save()
        render()
        redraw()
      })
      buy.disabled=wallet.medals<30
    }
  }
  return {labels,span,title,range,rewards}
})()
