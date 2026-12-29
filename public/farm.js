const $=s=>document.querySelector(s),land=$('#land'),panel=$('.panel'),hint=$('#hint'),book=$('dialog'),ink='#48291e'
let c,seed=7,W,H,X,Y,bg,step=+localStorage.oak||0,count=+localStorage.grove||0,sound=true,ac,burst=0,last
function rand(n){seed=seed*16807%2147483647;return Math.floor(seed/2147483647*n)}
function rect(x,y,w,h,k){c.fillStyle=k;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function oval(x,y,w,h,k){for(let i=-h;i<=h;i++){let r=Math.round(w*Math.sqrt(1-i*i/(h+.3)**2));rect(x-r,y+i,r*2+1,1,k)}}
function acorn(){
rect(11,1,4,6,ink);rect(13,0,4,3,ink);rect(12,2,2,4,'#b6753d')
oval(12,15,9,8,ink);rect(10,22,5,3,ink);oval(12,15,7,7,'#b45022');oval(11,15,6,6,'#f19232');rect(6,14,2,4,'#ffc455')
oval(12,9,11,5,ink);oval(12,9,9,3,'#925029');rect(5,8,15,2,'#bd7435');rect(8,7,9,1,'#ecac58')
for(let i=5;i<21;i+=4)rect(i,10,2,1,'#63361e')
for(let i of [8,15])rect(i,15,2,3,ink)
rect(11,18,3,1,ink);rect(6,18,2,1,'#fc6260');rect(17,18,2,1,'#fc6260')
}
function icon(el,id){
el.width=el.height=25;c=el.getContext('2d')
if(!id)return acorn()
if(id==1){for(let i=0;i<14;i++){let r=Math.floor(i*.55);rect(12-r,2+i,r*2+1,1,ink)}oval(12,15,8,8,ink);oval(12,15,6,6,'#338be3');oval(12,14,5,5,'#68dafa');for(let i=0;i<10;i++){let r=Math.floor(i*.52);rect(12-r,6+i,r*2+1,1,'#68dafa')}rect(8,13,2,4,'white');rect(10,11,2,2,'white')}
if(id==2){for(let a=0;a<6.2;a+=Math.PI/4){let x=11+10*Math.sin(a),y=11+10*Math.cos(a);rect(x-1,y-1,4,4,ink);rect(x,y,2,2,'#ffcd31')}oval(12,12,7,7,ink);oval(12,12,5,5,'#ff9d1b');oval(12,11,5,4,'#ffe344');rect(9,9,3,2,'#fffabe')}
if(id==3){rect(6,2,13,5,ink);rect(8,3,9,2,'#ecb375');oval(12,15,10,9,ink);oval(12,15,8,7,'#d28b4d');rect(6,8,13,11,'#ffdf95');oval(11,14,4,2,'#67952e');oval(15,12,2,3,'#88c539');rect(12,14,1,4,'#477226')}
if(id==4){rect(2,9,9,8,ink);for(let i=0;i<7;i++)rect(6+i,9-i,2,8+i*2,ink);rect(4,11,6,4,'#ffe49b');rect(10,8,2,10,'#ffe49b');if(sound){for(let r of [4,8])for(let j=-r+2;j<=r-2;j++)rect(14+Math.sqrt(r*r-j*j),12+j,2,2,ink)}else for(let j=-3;j<=3;j++)for(let a of [-1,1])rect(19+j,12+j*a,2,2,ink)}
if(id==5){rect(3,3,19,20,ink);rect(5,5,15,16,'#fff8cc');rect(4,2,18,17,ink);rect(6,4,14,13,'#b86330');rect(8,4,1,13,'#773c20');oval(14,10,3,4,'#ffdc70');rect(11,8,7,2,'#7d4329')}
}
const greens=['#216147','#328549','#58aa38','#8dcc36','#c4e957']
function palette(){
  const season=Math.floor((day()-1)/4)%4
  return [
    ['#a9dc54','#bcec61','#9ace41','#cce968',greens],
    ['#92ce56','#ace256','#7cbd48','#c9e763',['#165444','#287851','#2e9b48','#61be45','#95da45']],
    ['#eeb351','#efc45f','#de9d44','#ffd576',['#7f3931','#b34323','#dd6129','#fa9926','#ffcd40']],
    ['#d4eeff','#def7ff','#b6daed','#ffffff',['#295776','#4c86a6','#7cb4d2','#b8e3f8','#f8ffff']]
  ][season]
}
function foliage(x,y,r,p=palette()[4]){
for(let i=0;i<5;i++){
let a=Math.ceil(r*(1-.115*i)),b=Math.ceil(a*.65),v=y-i*r*.16
oval(x,v,a,b,p[i])
for(let j=0;j<18;j++){let t=rand(628)/100;oval(x+Math.cos(t)*a,v+Math.sin(t)*b,Math.ceil(r*.19),Math.ceil(r*.14),p[i])}
for(let j=0;j<r;j++)rect(x+rand(a*2)-a,v+rand(b*2)-b,rand(4)+1,2,p[i])
}}
function sprite(id){
let e=document.createElement('canvas');icon(e,id)
if(id===6){for(let [r,k] of [[11,ink],[9,'#ff931d'],[7,'#ffdf31']])oval(12,12,r,r,k);rect(11,7,3,11,'#c47518');rect(6,6,4,2,'white')}
if(id===7){oval(12,12,11,11,ink);oval(12,12,9,9,'#e5994d');oval(10,10,7,7,'#ffcf7c');for(let [x,y] of [[7,8],[10,16],[14,6],[16,13],[6,13]])rect(x,y,3,3,ink)}
if(id===8){rect(3,8,19,15,ink);rect(5,9,15,12,'#ffd78b');rect(10,14,5,7,'#885035');for(let j=0;j<5;j++){rect(j*4+1,3,6,10,ink);rect(j*4+2,5,4,6,j%2?'#fff5cc':'#ff6044')}}
if(id===9){for(let i=0;i<8;i++)rect(3+i*2,16-i*2,5,5,ink);rect(5,17,3,2,'#fb9948');rect(9,3,14,9,ink);rect(11,5,10,5,'#9ed0df');rect(8,6,4,4,ink)}
return e}
function scene(){
H=300;W=Math.round(innerWidth/innerHeight*H);X=W/2;land.width=W;land.height=H;c=land.getContext('2d');seed=21
let g=c.createLinearGradient(0,0,0,100);g.addColorStop(0,'#57bcff');g.addColorStop(1,'#fffad6');rect(0,0,W,130,g)
for(let x=0;x<W;x+=103){let y=45+rand(22);oval(x,y,39,5,'#fffdee');oval(x-8,y-6,14,11,'#fffdee');oval(x+9,y-4,12,8,'#fffdee')}
for(let j=0;j<3;j++)for(let i=0;i<W;i+=2)rect(i,71+j*9+Math.sin(i/30+j)*9+rand(3),2,50,['#86ccbd','#5cb89e','#469875'][j])
rect(0,101,W,200,palette()[0])
for(let i=0;i<W;i+=15)foliage(i,99+rand(7),12+rand(12))
for(let i=0;i<W*3;i++){let x=rand(W),y=109+rand(190);rect(x,y,rand(11)+2,2,palette()[1+rand(3)]);if(i%6===0){rect(x,y,1,4,'#49993e');rect(x-2,y-1,5,2,'#fffbe7');rect(x,y-2,2,4,i%4?'#ffcf27':'#ff8c72')}}
for(let y of [111,118]){rect(0,y,W,5,'#884830');rect(0,y,W,3,'#ffca79')}
for(let x=0;x<W;x+=19){rect(x,107,6,19,'#743e29');rect(x+1,106,4,17,'#efab5f');rect(x+1,106,4,3,'#ffe19c')}
for(let x=0;x<W;x+=22)foliage(x,296+rand(18),30)
for(let s of [0,1]){
c.save();if(s){c.translate(W,0);c.scale(-1,1)}
for(let i=0;i<Math.min(W*.19,84);i+=20)foliage(i,33-i*.42,31)
if(W>320){
for(let i=0;i<3;i++)foliage(i*18,152,21)
c.translate(W*.086,155)
oval(0,1,39,7,'#78ae33');rect(-28,-41,56,42,ink);rect(-26,-39,52,37,'#ffe2a0')
for(let y=-34;y<0;y+=6)rect(-26,y,52,1,'#e8ac68')
rect(13,-65,10,25,ink);rect(15,-63,6,22,'#ba6044')
for(let i=0;i<28;i++){let w=24+Math.floor(i*.4);rect(-w,-66+i,w*2,4,ink);rect(2-w,-66+i,w*2-4,1,s?['#166361','#258784','#49b29b'][Math.min(2,i%6)]:['#9a3926','#db4930','#fc7741'][Math.min(2,i%6)])}
rect(-10,-26,20,26,ink);rect(-8,-24,16,22,'#915032');rect(-6,-22,12,19,'#b86935');rect(2,-13,3,3,'#ffd358')
for(let x of [-23,12]){rect(x,-27,11,14,ink);rect(x+2,-25,7,9,'#8dd9ef');rect(x+5,-25,1,10,ink);rect(x,-21,11,1,ink)}
for(let y=0;y<95;y+=3)rect(-12-y*.22,y,25+y*.44,3,y%2?'#f7cf80':'#f3c474')
}
for(let i=0;i<4;i++)foliage(i*9,252+rand(27),21)
c.restore()}
}
const nut=sprite(0)
function tile(el,k){
el.width=104;el.height=82;c=el.getContext('2d');c.imageSmoothingEnabled=false;seed=55
function box(x,y,w,h,col){rect(x+5,y,w-10,h,col);rect(x+2,y+2,w-4,h-4,col);rect(x,y+5,w,h-10,col)}
box(5,44,94,34,'#78ac35');box(6,40,92,34,'#67371e');box(8,42,88,29,'#9e5028');box(8,40,88,26,k<0?'#9ac344':'#f8b460')
box(11,43,82,21,k<0?'#83b53e':'#bc6935')
for(let i=0;i<70;i++)rect(14+rand(74),45+rand(17),rand(4)+1,2,k<0?'#a2ce54':i%2?'#944623':'#df8840')
if(k<0){oval(52,37,9,11,ink);oval(52,37,6,8,'#ffdc6e');oval(52,37,4,6,'#89bc46');rect(40,36,25,19,ink);rect(42,38,21,15,'#ec972e');rect(42,38,21,4,'#ffda57');rect(51,43,4,7,ink);return}
oval(52,53,19,5,'#894221')
if(!k){rect(50,38,5,17,'#ffedb1');rect(44,44,17,5,'#ffedb1')}
if(k===1)c.drawImage(nut,38,26,28,28)
if(k===2){rect(50,29,5,25,'#305d2e');for(let a of [-1,1]){oval(52+a*10,32+a*4,11,7,'#26552a');oval(52+a*10,31+a*4,9,5,'#82ce32')}}
if(k>=3){rect(46,21,13,34,ink);rect(48,22,9,30,'#984e2c');rect(53,22,3,29,'#cf7935')
for(let a of [-1,1])foliage(52+a*15,27,15)
foliage(52,18,18)
if(k===4)for(let [x,y] of [[26,21],[46,10],[65,24],[44,29]])c.drawImage(nut,x,y,13,13)}
}
const now=()=>Date.now(),state=JSON.parse(localStorage.tycoon||'null')||{start:now(),gold:120,nuts:2,cookies:0,trees:[1,now()+12000,0,0,-1,-1],up:[0,0,0],oven:0,orders:[0,0,0],sold:0}
const S=state,day=()=>1+Math.floor((now()-S.start)/90000),rain=()=>day()%3===0,price=()=>[9,12,8,14][day()%4]
let page=-1,until=0,notice='',timer
function save(){localStorage.tycoon=JSON.stringify(S)}
function beep(){if(sound)try{ac??=new AudioContext();let o=ac.createOscillator(),g=ac.createGain();o.connect(g).connect(ac.destination);o.frequency.value=620;o.frequency.exponentialRampToValueAtTime(910,ac.currentTime+.1);g.gain.value=.07;g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.18);o.start();o.stop(ac.currentTime+.2)}catch{}}
function say(msg){notice=msg;until=now()+2600;beep();save();render()}
function button(parent,id,label,fn){
let b=document.createElement('button');b.append(sprite(id),document.createTextNode(label));b.onclick=fn;parent.append(b);return b}
$('.title').prepend(nut);$('.title canvas:last-child').remove()
icon($('#day canvas'),2)
let stats=['골드','도토리','쿠키'].map((n,i)=>{let e=document.createElement('div');e.className='badge';e.title=n;e.append(sprite([6,0,7][i]),document.createElement('span'));$('nav').append(e);return e.lastChild})
let mute=button($('nav'),4,'',()=>{sound=!sound;icon(mute.firstChild,4);beep()});mute.ariaLabel='효과음 전환'
button($('nav'),5,'',()=>openPage(4)).ariaLabel='농장 일지'
let tabs=['주문서','제과점','시장','시설 강화'].map((n,i)=>button($('footer'),[5,7,8,9][i],n,()=>openPage(i)))
let plots=S.trees.map((_,i)=>{let b=document.createElement('button');b.className='plot';b.innerHTML='<canvas></canvas><span></span>';b.onclick=()=>farm(i);$('#plots').append(b);return b})
function farm(i){
let t=S.trees[i]
if(t<0)return openPage(5,i)
if(!t){S.trees[i]=now()+(rain()?16000:24000)-(S.auto?8000:0);say('심기 완료! 물을 주면 더 빨리 자라요')}
else if(t<=now()){let n=4+S.up[0];S.nuts+=n;S.trees[i]=0;say('도토리 +'+n+'개  ·  빈 밭에 다시 심어요')}
else {S.trees[i]=Math.max(1,t-5000);say('물 주기 성공!  5초 단축')}
for(let a=0;a<9;a++){
let dot=document.createElement('i');plots[i].append(dot)
dot.style.background=t>now()?'#63dbff':'#ffdf45'
dot.animate([{transform:'translate(0,0)'},{transform:'translate('+ (Math.random()*100-50)+'px,-'+(30+Math.random()*55)+'px)',opacity:0}],650).onfinish=()=>dot.remove()}
plots[i].animate([{transform:'translateY(-6px)'},{transform:'none'}],300)
}
const orders=()=>S.orders.map((level,i)=>{let a=[4,0,6][i]+(i===1?0:level%4),b=[0,1,2][i]+(i===0?0:level%3);return {a,b,p:a*17+b*65,ok:S.nuts>=a&&S.cookies>=b}})
let selected
function openPage(i,j){page=i;selected=j;book.showModal();render()}
function menu(){
if(page>=6)return villageMenu()
let html='<h2>'+['마을 주문서','숲속 제과점','오늘의 시장','시설 강화','농장 일지','밭 확장'][page]+'</h2><p>'+S.gold+'골드　도토리 '+S.nuts+'　쿠키 '+S.cookies+'</p>',actions=[]
function row(title,sub,label,ok,fn){html+='<div class=row><div>'+title+'<small>'+sub+'</small></div><button '+(ok?'class=green':'disabled')+'>'+label+'</button></div>';actions.push(fn)}
if(page===0)orders().forEach(({a,b,p,ok},i)=>row(['다람쥐 상점','토끼 카페','곰 아저씨 여관'][i],[a?'도토리 '+a+'개':'',b?'쿠키 '+b+'개':''].filter(Boolean).join(' + '),p+'골드 납품',ok,()=>{S.gold+=p;S.nuts-=a;S.cookies-=b;S.orders[i]++;S.sold++;say('납품 완료! +'+p+'골드')}))
if(page===1){
let t=Math.ceil((S.oven-now())/1000),n=S.up[2]+1
row('도토리 쿠키','도토리 3개 → 쿠키 1개',t>0?'굽는 중 '+t+'초':S.oven?'꺼내기':'굽기 '+(12-S.up[1]*3)+'초',t<=0&&(S.oven||S.nuts>=3),()=>{if(S.oven){S.cookies+=S.batch;S.oven=0;say('쿠키 완성!')}else{S.batch=Math.min(n,Math.floor(S.nuts/3));S.nuts-=3*S.batch;S.oven=now()+12000-3000*S.up[1];say('쿠키를 굽기 시작했어요')}})
html+='<p>한 번에 최대 '+n+'개까지 자동으로 반죽해요.<br>다른 일을 하는 동안에도 오븐은 돌아가요.</p>'}
if(page===2){for(let [key,name,p] of [['nuts','도토리',price()],['cookies','쿠키',price()*4]])row(name+' 판매','한 개당 '+p+'골드','모두 판매',S[key]>0,()=>{let total=S[key]*p;S.gold+=total;S[key]=0;say('판매 완료! +'+total+'골드')});html+='<p>매일 시세가 바뀌어요. 주문을 받으면 더 비싸게 팔 수 있어요.</p>'}
if(page===3)S.up.forEach((v,i)=>{let p=(v+1)*[140,100,180][i];row(['비옥한 흙','화덕','반죽기'][i]+' 등급 '+(v+1),['수확량 +1개','굽는 시간 −3초','생산 한도 +1개'][i],v===3?'최고 단계':p+'골드',v<3&&S.gold>=p,()=>{S.gold-=p;S.up[i]++;say('강화 성공!')})})
if(page===3)row('자동 급수기','새로 심는 나무 성장 8초 단축',S.auto?'설치 완료':'240골드',!S.auto&&S.gold>=240,()=>{S.gold-=240;S.auto=true;say('자동 급수 시작!')})
if(page===4)html+='<p>농장 등급 '+(1+Math.floor(S.sold/3))+' · 누적 납품 '+S.sold+'건<br>'+ (S.sold>=10&&S.trees.every(x=>x>=0)?'★ 마을 대표 농장 달성!':'목표 · 밭 6칸 개방과 주문 10건 납품')+'</p><p>빈 밭을 눌러 무료로 심고, 물을 주면<br>수확까지 남은 시간이 5초씩 줄어요.</p><p>주문서에서 도토리와 쿠키를 납품해<br>시설을 강화하고 밭을 늘려 보세요.</p><p>하루는 90초예요. 3일마다 비가 내려<br>새로 심은 나무가 8초 빨리 자라요.</p>'
if(page===5){let p=selected===4?160:280;row((selected+1)+'번 밭','영구적으로 사용할 수 있어요',p+'골드',S.gold>=p,()=>{S.gold-=p;S.trees[selected]=0;book.close();say('밭을 넓혔어요!')})}
if(now()<until)html+='<small>'+notice+'</small>'
html+='<button>닫기</button>'
if(book.dataset.html!==html){book.dataset.html=html;book.innerHTML=html;book.querySelectorAll('button').forEach((b,i)=>b.onclick=actions[i]||(()=>book.close()))}
}
function render(){
stats.forEach((e,i)=>e.textContent=[S.gold,S.nuts,S.cookies][i])
$('#day span').textContent=day()+'일차 · '+(rain()?'비':'맑음')
if($('#day').dataset.icon!==String(rain())){icon($('#day canvas'),rain()?1:2);$('#day').dataset.icon=rain()}
plots.forEach((b,i)=>{let t=S.trees[i],s=Math.ceil((t-now())/1000),k=t<=0?t:s<=0?4:s<=10?3:s<=18?2:1
if(+b.dataset.k!==k){tile(b.firstChild,k);b.dataset.k=k;b.className='plot '+(k===4?'ready':k<0?'lock':'')}
b.lastChild.textContent=k<0?'확장 '+(i===4?160:280)+'골드':!k?'＋ 심기':k===4?'수확 +'+(4+S.up[0]):'물 주기 '+s+'초'})
document.body.classList.toggle('rain',rain())
let n=orders().filter(x=>x.ok).length
;[n,S.oven?(S.oven<=now()?'!':Math.ceil((S.oven-now())/1000)):0].forEach((v,i)=>{let e=tabs[i].querySelector('.dot');if(!v)return e?.remove();if(!e){e=document.createElement('span');e.className='dot';tabs[i].append(e)}e.textContent=v})
hint.textContent=now()<until?notice:S.oven&&S.oven<=now()?'쿠키 완성! 제과점에서 꺼내세요':S.oven&&!n?'쿠키를 굽고 있어요 · '+Math.ceil((S.oven-now())/1000)+'초':n?'납품 가능한 주문이 '+n+'건 있어요!':S.trees.some(x=>x>0&&x<=now())?'열매가 열린 나무를 눌러 수확해요!':S.nuts>=3?'제과점에서 쿠키를 구워 보세요':S.trees.includes(0)?'빈 밭에 도토리를 심어 보세요':'물을 주면 5초씩 빨라져요!'
if(window.updateVillage)window.updateVillage()
if(window.forestTick)window.forestTick()
if(book.open)menu()
}
onresize=scene;scene();render();save();setInterval(render,400)

for(let i=0;i<38;i++){
let f=document.createElement('i');f.className='fire';$('main').append(f)
f.style.cssText='left:'+Math.random()*99+'%;top:'+Math.random()*99+'%;animation-delay:-'+Math.random()*6+'s'}
