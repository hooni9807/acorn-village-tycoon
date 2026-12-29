const main=$('main'),map=$('#map'),lots=$('#lots')
const V=S.village??={lots:[1,2,0,3,0,0],visits:0,happy:0,income:0,staff:[false,false,false],prizes:0,log:[],reserve:2}
const types=['공터','직판장','꽃밭','카페','벌꿀집','전망대'],cost=[0,80,60,140,110,200],pairs=[[1,2],[2,4],[3,4],[3,5]]
const staff=['농부 모리','제빵사 보리','안내원 솔'],pay=[100,160,220]
const around=i=>[i-3,i+3,i%3?i-1:-1,i%3<2?i+1:-1].filter(x=>x>=0&&x<6)
const match=(a,b)=>pairs.some(p=>p.includes(a)&&p.includes(b)&&a!==b)
const bonus=i=>around(i).filter(j=>match(V.lots[i],V.lots[j])).length
const charm=()=>V.lots.reduce((sum,id,i)=>sum+(id?4+id+4*bonus(i):0),0)+(V.staff[2]?10:0)+(S.forest?.rebuilt===3?15:0)
const rate=()=>V.visits?Math.round(100*V.happy/V.visits):0
let view=true,slot=0,swap=-1,base,points=[],unit,mw,mh,arrival=now()+8000,work=now()+6000,baker=now()+7000,historyMsg='',historyEnd=0
let toggle=button($('footer'),3,'농장',()=>{view=!view;main.classList.toggle('town',view);toggle.lastChild.data=view?'농장':'마을';icon(toggle.firstChild,view?3:8);swap=-1;until=0;render()})
$('footer').prepend(toggle)
const score=button($('aside'),5,'평판',()=>openPage(6)),hire=button($('aside'),0,'직원',()=>openPage(7))
for(let e of [score,hire])e.firstChild.remove()
const logLine=txt=>{V.log.unshift(txt);V.log.length=Math.min(5,V.log.length);historyMsg=txt;historyEnd=now()+3100}
function person(x,y,color,t){
let dark='#462c24';c.save();c.translate(Math.round(x),Math.round(y));oval(0,0,6,2,'#88603266')
for(let a of [-1,1])rect(2*a-1,-4,3,4+(t%2===0?a:0),dark)
rect(-5,-10,11,8,dark);rect(-4,-10,9,6,color);rect(-2,-9,4,3,'#fff2a3')
rect(-6,-18,13,11,dark);rect(-5,-16,11,8,'#ffca90');rect(-3,-14,2,3,dark);rect(3,-14,2,3,dark)
rect(-7,-20,15,6,dark);rect(-5,-22,11,4,dark);rect(-5,-20,11,4,color);rect(-8,-17,17,2,'#814734');rect(-7,-18,15,2,'#ffcf61');c.restore()
}
function building(id){
oval(0,0,36,10,'#679834')
if(!id){for(let x of [-26,23])for(let y of [-20,-2]){rect(x,y,4,9,ink);rect(x+1,y,2,6,'#ffcd83')}rect(-25,-18,50,3,'#99552a');rect(-25,-19,50,1,'#ffde91');rect(-6,-11,13,4,'#fff8d3');rect(-2,-16,5,14,'#fff8d3');return}
if(id===2){for(let j=0;j<3;j++){rect(-28,j*8-20,57,7,'#844924');rect(-28,j*8-21,57,4,'#d48c47')
for(let x=-24;x<=24;x+=8){rect(x,j*8-25,2,7,'#256033');oval(x,j*8-26,4,3,['#ff5d65','#ffefac','#b788ff'][rand(3)]);rect(x-1,j*8-27,3,3,'#ffd329')}}
for(let x of [-28,26]){rect(x,-26,4,31,'#80512c');rect(x,-27,3,28,'#fff5cc')}return}
let roof=[null,['#a52e23','#ec4a34','#ff8550'],null,['#146358','#219e8a','#70dabe'],['#bb6722','#ffa82f','#ffdb60'],['#563e84','#9063bc','#c493d7']][id]
rect(-25,-33,51,36,ink);rect(-23,-31,47,31,'#ffdfa0')
for(let y=-30;y<0;y+=5)rect(-23,y,47,1,'#e9af69')
for(let x of [-21,10]){rect(x,-22,12,15,ink);rect(x+2,-20,8,11,'#75cde5');rect(x+3,-20,4,3,'#e9fff1');rect(x+5,-20,2,11,'#85512b');rect(x-1,-9,14,4,'#397235');for(let j=0;j<4;j++)rect(x+j*3,-11,2,3,'#ff6c58')}
rect(-7,-21,15,23,ink);rect(-5,-19,11,20,'#a15c2c');rect(2,-10,2,3,'#ffe799')
rect(10,-54,10,21,ink);rect(12,-52,6,15,'#c47049')
for(let j=0;j<21;j++){let w=20+Math.floor(j/2);rect(-w,j-48,2*w,5,ink);rect(2-w,j-48,2*w-4,1,roof[j%5===0?0:j%5===1?2:1])}
for(let j=-28;j<28;j+=8){rect(j,-27,8,6,ink);rect(j+1,-27,7,5,j%16===4||j%16===-12?'#fff6cd':roof[1])}
oval(0,-38,11,11,ink);oval(0,-38,9,9,'#ffefa6');c.drawImage(spriteCache[id],-8,-46,16,16)
}
const spriteCache=[0,0,0,7,6,2].map(sprite)
function rebuild(){
let w=innerWidth,h=innerHeight,small=w/h<1.1
unit=Math.min(w/320,h/324)
mw=map.width=Math.round(w/unit);mh=map.height=Math.round(h/unit)
map.dataset.painted='';base=document.createElement('canvas');base.width=mw;base.height=mh;c=base.getContext('2d');c.imageSmoothingEnabled=false;seed=12
let x=mw/2,top=small?Math.max(140/unit,mh*.23):mh*.19,bot=mh-(h<530?65:h<=700?105:small?153:182)/unit
let gap=Math.min(122,(bot-top)*.48),dx=Math.min(137,mw*.305),mid=(top+bot)/2+gap*.19
points=V.lots.map((id,i)=>[Math.round(x+(i%3-1)*dx),Math.round(mid+(i<3?-.5:.5)*gap)])
const landscapeColors=palette();rect(0,0,mw,mh,landscapeColors[0])
for(let i=0;i<mw*mh/95;i++){
let a=rand(mw),b=rand(mh);rect(a,b,rand(10)+2,2,landscapeColors[1+rand(3)])
if(i%7===0){rect(a,b,1,4,'#599c36');oval(a,b,2,2,['#fff9ea','#ff9947','#ff7592'][rand(3)]);rect(a,b,1,1,'#ffdc33')}}
let road=points[0][1]+gap*.34
for(let [pad,col] of [[3,'#95b641'],[2,'#da9e56'],[0,'#f9d58b']]){
rect(0,road-11-pad,mw,22+2*pad,col)
for(let a of [x-dx/2,x+dx/2])rect(a-10-pad,0,20+2*pad,mh,col)}
for(let i=0;i<mw*mh/140;i++){let a=rand(mw),b=rand(mh);if(Math.abs(b-road)<10||Math.abs(Math.abs(a-x)-dx/2)<8)rect(a,b,rand(4)+1,1,'#eeba72')}
if(small&&mh>495){
let stream=points[0][1]-95
for(let a=0;a<mw;a+=2){let b=stream+Math.round(5*Math.sin(a/24));rect(a,b,2,36,'#678e38');rect(a,b+2,2,32,'#eec575');rect(a,b+4,2,28,'#37a8c9');rect(a,b+7,2,23,'#5ed7e4');if(rand(4)===1)rect(a,b+7+rand(21),rand(6)+2,1,'#c5fff5')}
for(let a of [x-dx/2,x+dx/2]){rect(a-14,stream-6,28,48,ink);for(let i=0;i<9;i++){rect(a-13,stream-5+i*5,26,4,'#e49b52');rect(a-13,stream-5+i*5,26,1,'#ffdc8a')}
for(let j of [-14,12]){rect(a+j,stream-8,3,48,'#91502d');rect(a+j,stream-8,1,48,'#ffdc8a')}}
for(let j=0;j<3;j++)foliage(x+60*j-60,points[3][1]+80,18)
}
for(let i=0;i<mw;i+=24){foliage(i,top-35+rand(15),28);foliage(i,bot+53+rand(20),33)}
for(let j=0;j<mh;j+=24)for(let a of [0,mw])if(Math.abs(j-road)>20)for(let l=0;l<Math.max(1,(mw-dx*3)/42);l++)foliage(a+(a?-1:1)*l*20,j,17+rand(10))
lots.replaceChildren()
points.forEach(([a,b],i)=>{
c.save();c.translate(a,b);let z=Math.min(1.22,gap/87,dx/95);c.scale(z,z)
for(let j of [-1,1]){rect(j*34,-21,3,22,'#654125');foliage(j*34,-22,10)}
building(V.lots[i]);c.restore()
let e=document.createElement('button');e.style.cssText='left:'+100*a/mw+'%;top:'+100*(b+z*15)/mh+'%;height:'+z*69*unit+'px;width:'+dx*.85*unit+'px'
e.innerHTML='<span></span>';e.className=V.lots[i]?bonus(i)?'combo':'':'empty';e.firstChild.textContent=V.lots[i]?types[V.lots[i]]+(bonus(i)?' +'+bonus(i):''):'＋ 건설'
e.onclick=()=>{if(swap>=0){let j=swap;swap=-1;[V.lots[i],V.lots[j]]=[V.lots[j],V.lots[i]];rebuild();say('배치 완료 · 매력 '+charm());return}slot=i;openPage(8)};lots.append(e)})
}
function animateTown(){
if(!view||document.querySelector('#forest[open]')&&map.dataset.painted)return
map.dataset.painted='1'
let t=performance.now()/1000;c=map.getContext('2d');c.drawImage(base,0,0)
let gap=points[3][1]-points[0][1],road=points[0][1]+gap*.34
for(let i=0;i<5+(V.staff[2]?3:0);i++){
let f=(t*.054+i*.219)%1,x=mw*(i%2?f:1-f)
let y=road+Math.sin(i*35)*6
if(i===1||i===3){let dest=points[i===1?0:3];let stop=Math.max(0,1-Math.abs(x-dest[0])/38);x+=(dest[0]-x)*stop;y+=(dest[1]-road)*stop*.78}
if(i===4){x=points[0][0]+(points[1][0]-points[0][0])/2;y=mh*f}
person(x,y,['#ff7147','#679afd','#cb78ed','#4fbc7d','#edaa2d'][i%5],Math.floor(t*6+i))}
V.staff.forEach((v,i)=>{if(v)person(points[i][0]+Math.sin(t+i)*28,points[i][1]-3,'#88c242',Math.floor(t*5))})
}
function ticket(){
let good=false,money=0,item=''
if(V.lots.includes(3)&&!V.keep&&S.cookies){S.cookies--;money=75;item='쿠키';good=true}
else if(V.lots.includes(1)&&S.nuts>V.reserve){S.nuts--;money=21;item='도토리';good=true}
else {money=V.lots.includes(5)?13:3;item='입장료';good=V.lots.includes(5)}
money+=Math.floor(charm()/10)+(S.forest?.rebuilt?3:0);V.visits++;V.happy+=Number(good);V.income+=money;S.gold+=money
logLine(item+' +'+money+'골드 · '+(good?'손님이 만족했어요':'판매할 간식이 부족해요'))
}
function operate(){
if(window.lessonActive)return
let t=now(),changed=false
if(t>=work&&V.staff[0]){
let i=S.trees.findIndex(x=>x>0&&x<=t)
if(i>=0){S.nuts+=4+S.up[0];S.trees[i]=0;logLine('모리가 도토리를 수확했어요')}
else i=S.trees.indexOf(0)
if(i>=0)S.trees[i]=t+(rain()?16000:24000)-(S.auto?8000:0)
work=t+6000;changed=true}
if(t>=baker&&V.staff[1]){
if(S.oven&&S.oven<=t){S.cookies+=S.batch;S.oven=0;logLine('보리가 쿠키를 완성했어요')}
else if(!S.oven&&S.nuts>=3+V.reserve){S.batch=Math.min(1+S.up[2],Math.floor((S.nuts-V.reserve)/3));S.nuts-=S.batch*3;S.oven=t+12000-3000*S.up[1]}
baker=t+3500;changed=true}
if(t>=arrival){ticket();arrival=t+Math.max(5200,15000-charm()*75-rate()*20);changed=true}
if(changed){save();render()}
}
window.updateVillage=()=>{
score.textContent='매력 '+charm()+' · 방문 '+V.visits+'명'
hire.textContent='직원 '+V.staff.filter(Boolean).length+'/3'
if(view&&now()>=until)hint.textContent=swap>=0?'바꿀 자리를 선택하세요':now()<historyEnd?historyMsg:!V.staff[0]?'직원 메뉴에서 농부 모리를 고용해 보세요':'손님 만족도 '+rate()+'% · 마을 매출 '+V.income+'골드'
}
function villageMenu(){
let html='<h2>'+(['마을 경영','직원 사무소',types[V.lots[slot]]][page-6])+'</h2>',actions=[]
function add(name,sub,label,ok,fn){html+='<div class=row><div>'+name+'<small>'+sub+'</small></div><button '+(ok?'class=green':'disabled')+'>'+label+'</button></div>';actions.push(()=>{fn();save();render()})}
if(page===6){
html+='<p>매력 '+charm()+' · 만족도 '+rate()+'% · 손님 '+V.visits+'명<br>누적 관광 매출 '+V.income+'골드</p>'
let target=30+V.prizes*15
if(V.prizes<3)add('숲 마을 품평회 '+(V.prizes+1)+'단계','매력 '+target+' 이상 · 만족한 손님 '+V.happy+'/'+(V.prizes+1)*5,'상금 '+(V.prizes+1)*100+'골드',charm()>=target&&V.happy>=(V.prizes+1)*5,()=>{S.gold+=++V.prizes*100;logLine('품평회 수상!')})
else html+='<p>숲 마을 품평회 대상 수상</p>'
add('도토리 보관 '+V.reserve+'개','직판장과 제빵사가 남겨 둘 수량','변경',true,()=>V.reserve=({0:2,2:4,4:8,8:0})[V.reserve])
add('쿠키 자동 판매','끄면 납품용 쿠키를 보관해요',V.keep?'꺼짐':'켜짐',true,()=>V.keep=!V.keep)
html+='<p>시설을 가까이 두면 매력이 올라요.<br>직판장 + 꽃밭 · 꽃밭 + 벌꿀집<br>카페 + 벌꿀집 · 카페 + 전망대</p><small>'+V.log.slice(0,3).join('<br>')+'</small>'
}
if(page===7){
html+='<p>보유 '+S.gold+'골드 · 고용비는 한 번만 내요.</p>'
staff.forEach((n,i)=>add(n,['6초마다 수확하고 다시 심어요','남는 도토리로 쿠키를 구워요','마을 매력 10 증가'][i],V.staff[i]?'근무 중':pay[i]+'골드',!V.staff[i]&&S.gold>=pay[i],()=>{S.gold-=pay[i];V.staff[i]=true;logLine(n+' 합류!')}))
html+='<small>게임을 켜 두면 직원이 일하고 손님이 찾아와요.</small>'
}
if(page===8){
let id=V.lots[slot],info=['','도토리 1개를 21골드 이상에 판매','직판장과 벌꿀집 옆에서 매력 증가','쿠키 1개를 75골드 이상에 판매','꽃밭과 카페 옆에서 매력 증가','간식이 없어도 입장료 13골드와 만족도 획득']
if(!id){html+='<p>시설 건설 · 보유 '+S.gold+'골드</p>';types.forEach((name,i)=>{if(i)add(name,info[i],cost[i]+'골드',S.gold>=cost[i],()=>{S.gold-=cost[i];V.lots[slot]=i;rebuild();book.close();say(name+' 완공!')})})}
else{
html+='<p>'+info[id]+'<br>인접 보너스 '+bonus(slot)+'개 · 매력 +'+(4+id+4*bonus(slot))+'</p>'
add('시설 이동','두 자리를 무료로 교환해요','이동',true,()=>{swap=slot;book.close();until=0})
add('마을 경영','손님 기록과 배치 조합 확인','보기',true,()=>page=6)
}}
html+='<button>닫기</button>'
if(book.dataset.html!==html){book.dataset.html=html;book.innerHTML=html;book.querySelectorAll('button').forEach((b,i)=>b.onclick=actions[i]||(()=>book.close()))}
}
addEventListener('resize',rebuild);rebuild();animateTown();render();save()
setInterval(animateTown,70);setInterval(operate,500)
