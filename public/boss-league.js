// 정산이 끝난 원정만 모은다. 기존 저장에는 모드별 클리어 횟수만 남아 있다.
window.BossLeague = (D,worldStart) => {
  const panel=document.getElementById('boss-league')
  const demo=window.villageAccount.preview
  const sum=values=>values.reduce((a,b)=>a+(Number(b)||0),0)
  const initial=clears=>({mvps:0,damage:0,peak:0,battles:0,clears})
  const stats=D.league ??= {
    raid:initial(sum(D.wins)+sum(D.guard)+sum(S.raid.progress.map(p=>p.wins))),
    world:initial(sum(D.world)),
    alias:Actors.ideas(1)[0]+' '+String(1000+Math.floor(Math.random()*9000))
  }
  const modes={all:'전체',raid:'보스 원정',world:'월드 보스'}
  const metrics={mvps:'MVP',damage:'누적 피해',peak:'최대 피해',clears:'클리어',battles:'참전'}
  const num=n=>n.toLocaleString('ko-KR')
  const value=(n,k)=>num(n)+(['damage','peak'].includes(k)?'':'회')
  const seasons=window.LeagueSeasons
  const periods=stats.periods??={}
  let kind='a',period=seasons.span(kind),past=false,rewardOpen=false,timer
  const blank=()=>({raid:initial(0),world:initial(0)})
  const card=(source=stats)=>{
    const {raid,world}=source
    const all={}
    for(const k of Object.keys(metrics))all[k]=k==='peak'?Math.max(raid[k],world[k]):raid[k]+world[k]
    const name=stats.useName && window.Friends.me()?.name
    return {name:name?Actors.nick(name):stats.alias,badge:stats.badge||0,...Actors.profile(),raid:{...raid},world:{...world},all}
  }
  let api,off,mode='all',metric='clears',request=0,remote={},loading=false,failed=false
  let last='',saving=false,queued=false,problem=false,ui
  const connect=async()=>api??=(await import('./realtime.js')).bossLeague()
  function status(){
    if(!panel.open || !ui)return
    ui.status.textContent=demo?'체험 모드 · 내 기록만 표시':failed?'연결 실패 · 내 기록만 표시':problem?'기록 동기화 대기 중':loading?'순위 불러오는 중…':saving?'기록 저장 중…':past?'마감 · 상위 100명':'실시간 · 상위 100명'
    ui.retry.hidden=!(failed||problem)
  }
  async function publish(){
    if(demo)return
    if(saving){queued=true;return}
    const snapshot=card()
    if(!snapshot.all.battles && !snapshot.all.clears)return
    const timed={}
    for(const k of ['d','w','m']){
      const {key,start,end}=seasons.span(k)
      if(periods[key])timed[key]={...card(periods[key]),start,end}
    }
    const key=JSON.stringify([snapshot,timed])
    if(last===key&&!problem)return
    saving=true
    status()
    try{
      await (await connect()).publish(snapshot,timed)
      last=key
      problem=false
    }catch{problem=true}
    finally{
      saving=false
      status()
      if(queued){queued=false;publish()}
    }
  }
  function record(st,k,mvp){
    const p=st.team[k],scope=st.boss>=worldStart?'world':'raid'
    const active=new Set()
    const lines=[stats[scope]]
    for(const unit of ['d','w','m']){
      const {key}=seasons.span(unit)
      active.add(key)
      active.add(seasons.span(unit,true).key)
      lines.push((periods[key]??=blank())[scope])
    }
    for(const key in periods)if(!active.has(key))delete periods[key]
    for(const line of lines){
      line.battles++
      if(mvp)line.mvps++
      if(st.end==='win')line.clears++
      line.damage+=p.dealt||0
      line.peak=Math.max(line.peak,p.peak||0)
    }
    // 마을 저장과 보상 지급은 네트워크 응답을 기다리지 않는다.
    queueMicrotask(publish)
  }
  const el=(parent,tag,cls='',text)=>{
    const n=document.createElement(tag)
    n.className=cls
    if(text!=null)n.textContent=text
    parent.append(n)
    return n
  }
  const btn=(parent,cls,text,action)=>{
    const b=el(parent,'button',cls,text)
    b.type='button'
    b.onclick=action
    return b
  }
  const cup='<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M14 10H4Q4 25 18 25M34 10H44Q44 25 30 25" fill="none" stroke="#ffc554" stroke-width="4"/><path fill="#ffe699" stroke="#8b4c27" stroke-width="2" d="M11 5H37Q37 26 27 29V35L35 38V43H13V38L21 35V29Q11 26 11 5Z"/><path d="M24 9L26 15L33 15L28 19L30 25L24 21L18 25L20 19L15 15L22 15Z" fill="#b65b26"/><path d="M14 7H34M16 40H32" stroke="#fff9d5" stroke-width="3"/></svg>'
  function launch(parent,scope){
    const trigger=btn(parent,'bl-launch',null,()=>open(scope))
    trigger.innerHTML=cup+'<span>랭킹</span>'
    trigger.ariaLabel=modes[scope]+' 랭킹'
    trigger.setAttribute('aria-haspopup','dialog')
  }
  function tabs(parent,labels,read,select){
    for(const [k,label] of Object.entries(labels)){
      const b=btn(parent,'',label,()=>{
        if(read()===k)return
        select(k)
        for(const item of parent.children)item.ariaPressed=String(item===b)
        watch()
      })
      b.ariaPressed=String(read()===k)
    }
  }
  function refreshRewards(){
    ui.body.hidden=rewardOpen
    ui.rewards.hidden=!rewardOpen
    ui.controls.hidden=rewardOpen
    ui.toggle.textContent=rewardOpen?'순위 보기':'보상 · 칭호'
    ui.toggle.ariaPressed=String(rewardOpen)
    ui.previous.hidden=kind==='a'||rewardOpen
    ui.previous.textContent=past?'현재 보기':'직전 순위'
    ui.period.textContent=rewardOpen?'순위 보상 · 별빛 훈장':seasons.range(period)+(past?' · 마감':'')
    if(rewardOpen)ui.rewards.scrollTop=0
    if(rewardOpen)seasons.rewards(ui.rewards,{kind,mode,stats,modes,metrics,api:connect,demo,el,btn,cup,publish,draw})
    else ui.rewards.replaceChildren()
  }
  async function watch(){
    period=seasons.span(kind,past)
    refreshRewards()
    const token=++request
    off?.()
    off=null
    remote={}
    loading=!demo
    failed=false
    ui.body.scrollTop=0
    draw()
    if(demo)return
    const fail=()=>{
      if(token!==request)return
      loading=false
      failed=true
      remote={}
      draw()
    }
    try{
      const source=await connect()
      if(token!==request || !panel.open)return
      off=source.watch(mode,metric,rows=>{
        if(token!==request)return
        loading=false
        remote=rows
        draw()
      },fail,period.key,past)
    }catch{fail()}
  }
  function details(parent,scores){
    const grid=el(parent,'div','bl-details')
    for(const [k,t] of Object.entries(metrics)){
      const cell=el(grid,'div',k===metric?'chosen':'')
      el(cell,'small','',t)
      el(cell,'b','',value(scores[k],k))
    }
  }
  const normalize=name=>name.normalize('NFC').toLowerCase().replace(/\s+/g,'')
  function filterRows(){
    const term=normalize(ui.search.value)
    let count=0
    for(const item of ui.table.children){
      if(!item.dataset.name)continue
      item.hidden=!!term&&!item.dataset.name.includes(term)
      if(!item.hidden)count++
    }
    const empty=!!term && !count && !ui.table.querySelector('.bl-empty')
    ui.noMatch.hidden=!empty
    ui.count.textContent=term?count+'명 검색됨':modes[mode]+' · '+metrics[metric]+' 순위'
  }
  function jump(item){
    if(!item)return
    ui.search.value=''
    filterRows()
    item.open=true
    item.firstChild.focus({preventScroll:true})
    item.scrollIntoView({block:'start'})
  }
  function compare(item,line,mine,self){
    const box=el(item,'div','bl-compare')
    const title=el(box,'div','bl-compare-title')
    el(title,'b','',self?'내 모드별 기록':'내 기록과 비교')
    el(title,'span','',self?'보스 원정':'대원')
    el(title,'span','',self?'월드 보스':'나')
    if(!self)el(title,'span','','대원 − 나')
    for(const [key,label] of Object.entries(metrics)){
      const row=el(box,'div',key===metric?'bl-highlight':'')
      const a=self?mine.raid[key]:line[key],b=self?mine.world[key]:mine[mode][key]
      el(row,'b','',label)
      el(row,'span','',num(a))
      el(row,'span','',num(b))
      if(!self)el(row,'span',a>b?'bl-higher':a<b?'bl-lower':'',a===b?'동일':(a>b?'+':'−')+num(Math.abs(a-b)))
    }
    if(self)box.classList.add('bl-by-mode')
  }
  function draw(){
    if(!panel.open)return
    status()
    const id=api?.uid||'self'
    const mine=period.key?(past?(remote[id]||card(blank())):card(periods[period.key]||blank())):card()
    const rows=Object.entries({...remote,[id]:mine}).map(([uid,c])=>({
      uid,c,line:c[mode],points:c[mode][metric]
    })).filter(r=>r.points>0).sort((a,b)=>b.points-a.points||a.uid.localeCompare(b.uid))
    let rank=0
    rows.forEach((r,i)=>{
      if(!i || r.points!==rows[i-1].points)rank=i+1
      r.rank=rank
    })
    const own=rows.find(r=>r.uid===id)
    const ownRank=!own?'기록 없음':demo||loading||failed||problem?'—':own.rank>100?'100위 밖':own.rank+'위'
    ui.mine.replaceChildren()
    const heading=el(ui.mine,'div','bl-mine-title')
    el(heading,'b','','내 기록 · '+mine.name)
    el(heading,'strong','',metrics[metric]+' '+ownRank)
    details(ui.mine,mine[mode])
    const previous=new Map([...ui.table.children].filter(e=>e.dataset.player).map(e=>[e.dataset.player,e]))
    const scroll=ui.body.scrollTop
    const leaders=rows.slice(0,100)
    const stageKey=JSON.stringify([mode,metric,id,loading,failed,leaders.slice(0,3).map(r=>[r.uid,r.c.icon,r.c.wear,r.c.badge,r.c.name,r.points,r.rank])])
    const changed=stageKey!==ui.stageKey
    ui.stageKey=stageKey
    if(changed)ui.stage.replaceChildren()
    ui.jump.hidden=loading||failed||demo||!leaders.some(r=>r.uid===id)
    ui.search.disabled=loading||failed||demo||!leaders.length
    if(ui.table.firstChild?.classList.contains('bl-empty'))ui.table.replaceChildren()
    ui.stage.hidden=!leaders.length||loading||failed||demo
    if(changed&&!ui.stage.hidden)leaders.slice(0,3).forEach(({c,points,rank,uid},i)=>{
      const slot=btn(ui.stage,'bl-step bl-seat-'+i,null,()=>{
        jump(ui.table.children[i])
      })
      const icon=Actors.sprite({icon:c.icon,wear:c.wear,honor:c.badge},'front')
      icon.dataset.dir='down'
      slot.append(icon)
      const base=el(slot,'div','bl-plinth')
      el(base,'small','',rank+'위'+(uid===id?' · 나':''))
      el(base,'b','',c.name)
      el(base,'strong','',value(points,metric))
    })
    if(!leaders.length||loading||failed||demo){
      ui.table.replaceChildren()
      el(ui.table,'div','bl-empty',loading?'순위를 불러오고 있어요.':failed||demo?'온라인 순위는 연결 후 확인할 수 있어요.':modes[mode]+' · '+metrics[metric]+' 기록이 아직 없어요.')
    }else leaders.forEach(({uid,c,line,points,rank},index)=>{
      const old=previous.get(uid)
      previous.delete(uid)
      const signature=JSON.stringify([mode,metric,c.name,c.badge,line,rank,leaders[0].points,mine[mode],uid===id?mine:null])
      if(old?.blSignature===signature){
        if(ui.table.children[index]!==old)ui.table.insertBefore(old,ui.table.children[index])
        return
      }
      const item=document.createElement('details')
      item.className=uid===id?'bl-self':''
      item.dataset.player=uid
      item.dataset.name=normalize(c.name)
      item.blSignature=signature
      item.open=!!old?.open
      old?.remove()
      ui.table.insertBefore(item,ui.table.children[index]||null)
      const row=el(item,'summary')
      const medal=el(row,'span','bl-rank',rank+'위')
      medal.dataset.rank=rank
      const name=el(row,'b','',c.name+(uid===id?' · 나':''))
      if(seasons.title(c.badge))HonorArt.mark(el(name,'small','ls-name',seasons.title(c.badge)),c.badge)
      el(row,'strong','',metrics[metric]+' '+value(points,metric))
      const mini=el(row,'span','bl-stats')
      for(const k of ['mvps','damage','peak','clears','battles']){
        if(k===metric)continue
        const stat=el(mini,'span')
        el(stat,'small','',metrics[k])
        el(stat,'b','',value(line[k],k))
      }
      const bar=el(row,'i')
      bar.style.width=100*points/leaders[0].points+'%'
      const expand=()=>{if(item.open && item.childElementCount===1)compare(item,line,mine,uid===id)}
      item.ontoggle=expand
      expand()
    })
    for(const old of previous.values())old.remove()
    filterRows()
    ui.body.scrollTop=scroll
  }
  function open(scope){
    if(panel.open)return
    mode=scope
    past=rewardOpen=false
    panel.replaceChildren()
    const head=el(panel,'header','bl-head')
    el(head,'span','bl-trophy').innerHTML=cup
    const title=el(head,'div')
    el(title,'h2','','보스 명예의 전당').id='league-title'
    const statusText=el(title,'small')
    const retry=btn(head,'bl-retry','재연결',()=>{publish();watch()})
    btn(head,'bl-close','×',()=>panel.close()).ariaLabel='랭킹 닫기'
    const nav=el(panel,'div','bl-modes')
    tabs(nav,modes,()=>mode,k=>mode=k)
    const cycle=el(panel,'nav','ls-cycles')
    cycle.ariaLabel='집계 기간'
    tabs(cycle,seasons.labels,()=>kind,k=>{kind=k;past=false})
    const bar=el(panel,'div','ls-bar')
    const periodText=el(bar,'small')
    const previous=btn(bar,'ls-prev','직전 순위',()=>{past=!past;watch()})
    const toggle=btn(bar,'ls-toggle','보상 · 칭호',()=>{rewardOpen=!rewardOpen;refreshRewards()})
    const rewards=el(panel,'div','ls-rewards')
    const controls=el(panel,'div','bl-metrics')
    tabs(controls,metrics,()=>metric,k=>metric=k)
    const body=el(panel,'div','bl-body')
    const stage=el(body,'div','bl-stage')
    const mine=el(body,'section','bl-mine')
    const guide=el(body,'details','bl-guide')
    el(guide,'summary','','집계 기준 · 공개 이름 설정')
    el(guide,'p','','원정에는 수호자 토벌이 포함돼요. 동굴은 제외하고 솔로와 협동을 함께 집계해요. 동점은 공동 순위예요.')
    el(guide,'p','','누적 클리어는 기존 기록을 포함해요. 기간별 기록은 업데이트 이후부터 한국 시간 0시에 일간, 월요일에 주간, 매월 1일에 월간으로 나눠요.  MVP는 승패와 관계없이 직접 피해 1위, 최대 피해는 한 기술의 실피해 합계예요.')
    el(guide,'p','','로그인한 유저에게 랭킹 별명, 캐릭터와 전투 기록이 공개돼요.')
    const label=el(guide,'label')
    const check=el(label,'input')
    check.type='checkbox'
    check.checked=!!stats.useName
    label.append('랭킹에 친구 닉네임 사용')
    const warning=el(guide,'small')
    check.onchange=()=>{
      warning.textContent=''
      if(check.checked && !window.Friends.me()?.name){
        check.checked=false
        warning.textContent='친구 프로필 연결 후 사용할 수 있어요.'
        return
      }
      stats.useName=check.checked
      save()
      publish()
      draw()
    }
    const tools=el(body,'div','bl-find')
    const search=el(tools,'input')
    search.type='search'
    search.placeholder='상위 100명에서 이름 검색'
    search.ariaLabel=search.placeholder
    search.oninput=filterRows
    const jumpButton=btn(tools,'bl-jump','내 순위 ↓',()=>jump(ui.table.querySelector('.bl-self')))
    const hint=el(body,'div','bl-hint')
    const count=el(hint,'b')
    count.role='status'
    el(hint,'span','','대원을 눌러 비교')
    const table=el(body,'div','bl-table')
    const noMatch=el(body,'div','bl-empty','일치하는 대원이 없어요.')
    ui={body,stage,mine,table,status:statusText,retry,search,jump:jumpButton,count,noMatch,rewards,controls,toggle,previous,period:periodText}
    clearInterval(timer)
    timer=setInterval(()=>{
      if(panel.open && seasons.span(kind,past).key!==period.key)watch()
    },10000)
    panel.showModal()
    publish()
    watch()
  }
  panel.addEventListener('close',()=>{
    if(panel.open)return
    clearInterval(timer)
    request++
    off?.()
    off=null
    remote={}
    ui=null
    panel.replaceChildren()
  })
  document.getElementById('lair').addEventListener('close',()=>panel.close())
  window.addEventListener('online',()=>{publish();if(panel.open)watch()})
  window.addEventListener('outfit',()=>{if(panel.open)publish()})
  setTimeout(publish,3500)
  return {record,launch}
}
