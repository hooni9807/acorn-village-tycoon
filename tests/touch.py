"""모든 창에서 버튼과 글자가 다른 요소에 가리지 않고 실제로 눌리는지 검사한다.

el.click()은 위에 투명한 판이 덮여 있어도 성공하므로, 손가락이 닿는 자리의 요소를 직접 확인한다."""
import glob
import os
import re
import shutil
from collections import defaultdict
from pathlib import Path
from playwright.sync_api import sync_playwright
from session import login

url = os.getenv("GAME_URL", "http://127.0.0.1:3000/")
css = {Path(f).name: re.sub(r"/\*.*?\*/", "", Path(f).read_text(), flags=re.S)
       for f in glob.glob(str(Path(__file__).parent.parent / "public/*.css"))}

# 같은 이름의 움직임을 두 번 정의하면 나중 것이 앞의 화면까지 바꾼다.
frames = [re.findall(r"@keyframes\s+([\w-]+)\s*(\{(?:[^{}]*\{[^{}]*\})*[^{}]*\})", s) for s in css.values()]
bodies = defaultdict(set)
for name, body in [x for one in frames for x in one]:
    bodies[name].add(re.sub(r"\s+", "", body))
assert not [n for n, b in bodies.items() if len(b) > 1], [n for n, b in bodies.items() if len(b) > 1]

# 이동 장면과 먼 마을처럼 따로 만든 화면의 이름은 다른 화면에서 쓰지 않는다.
def names(sheet, bare):
    found = set()
    for sel in re.findall(r"([^{}]+)\{", css[sheet]):
        for part in re.split(r",(?![^(]*\))", sel):
            first = re.match(r"\s*\.([\w-]+)", part)
            if bare and first and "#" not in part:
                found.add(first[1])
            if not bare:
                found |= set(re.findall(r"\.([a-zA-Z][\w-]*)", part))
    return found

own = {"roads.css", "realm.css", "way.css", "skill.css", "visit.css", "cafe.css", "minimap.css", "armory.css", "lair.css", "skirmish.css", "finder.css"}
others = set().union(*(names(s, False) for s in css if s not in own))
clash = set().union(*(names(s, True) for s in own)) & others
assert not clash, clash
print("움직임과 화면 이름이 겹치지 않는 것 확인")

AUDIT = """async()=>{
  const d=document.querySelector('dialog[open]'); if(!d) return ['창이 없음']
  const out=[], seen=e=>{const s=getComputedStyle(e);return e.offsetWidth&&s.visibility!=='hidden'&&+s.opacity>0.05}
  const texts=[...d.querySelectorAll('p,b,small,h2,h3,strong,dt,dd,li,span')].filter(e=>[...e.childNodes].some(n=>n.nodeType===3&&n.data.trim()))
  for(const e of new Set([...d.querySelectorAll('button,input,select,a'),...texts])){
    if(!seen(e)||getComputedStyle(e).pointerEvents==='none'||e.closest('.float,[aria-hidden=true]')) continue
    e.scrollIntoView({block:'center',inline:'center'})
    const r=e.getBoundingClientRect(), button=e.matches('button,input,select,a')
    const spots=button?[[.5,.5],[.2,.5],[.8,.5],[.5,.25],[.5,.75]]:[[.5,.5]]
    for(const [a,b] of spots){
      // 끌어서 치울 수 있는 채팅 단추는 가린 것으로 보지 않는다.
      const hit=document.elementsFromPoint(r.left+r.width*a,r.top+r.height*b).find(e=>!e.closest('#chat'))
      const ok=hit&&(e===hit||e.contains(hit)||(!button&&hit.contains(e)))
      if(!ok){out.push((e.innerText||e.ariaLabel||e.className).slice(0,18)+' ← '+(hit?hit.tagName+'.'+hit.className:'밖'));break}
    }}
  d.scrollTop=0
  return [...new Set(out)]}"""

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME_PATH") or shutil.which("chromium"))
    page = browser.new_page(reduced_motion="reduce")
    page.set_default_timeout(9000)
    errors, broken, count = [], [], 0
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(url)
    login(page)
    page.click("#forest .flex button:last-child")
    js = page.evaluate
    # 버튼이 가장 많이 나오도록 여러 단계가 섞인 기록을 만든다.
    js("""()=>{arrival=work=baker=now()+6e6;S.gold=50000;S.nuts=40;S.cookies=12
      for(const k in trailItems){S.forest.items[k]=20;S.forest.found[k]=true}
      S.forest.beds=[{k:'carrot',qty:4,end:now()-1},{k:'corn',qty:2,end:now()+9e6},null]
      Raid.acquire(S,0,'buy');save();render()}""")
    shut = "document.querySelectorAll('dialog[open]').forEach(d=>d.close())"
    hub = "document.querySelector('#to-forest').click();document.querySelector('#forest .calendar')||document.querySelector('#forest .bar button').click();"
    screens = [("탐험", hub)] + [(f"탐험 {i}", hub + f"document.querySelector('#forest .cards button:nth-child({i})').click()") for i in range(1, 10)]
    screens += [("탐험 부탁", hub + "document.querySelector('#forest .flex button:last-child').click()")]
    screens += [(f"책 {i}", f"openPage({i})") for i in range(5)]
    screens += [("경영", "business.showModal()"), ("회관", "document.querySelector('#to-hall').click()"), ("직원", "document.querySelector('#to-staff').click()")]
    screens += [("건설", "moveTo(true);[...document.querySelectorAll('#lots button')].find(b=>b.innerText.includes('건설')).click()"), ("밭", "Orchard.inspect&&Grove.open(0)")]
    screens += [("도전", "document.querySelector('#to-goals').click()"), ("마을 장식 공방", "document.querySelector('#to-album').click()")]
    screens += [(f"토벌 {i}", f"document.querySelector('.raid-launch').click();document.querySelector('#raid .raid-nav button:nth-child({i})').click()") for i in range(1, 6)]
    screens += [(f"항구 {i}", f"document.querySelector('#port-launch').click();document.querySelectorAll('.port-tabs button')[{i}]?.click()") for i in range(5)]
    screens += [(f"숲 이야기 {i}", f"Tales.open({i})") for i in range(3)]
    screens += [(f"업적 {i}", f"document.querySelector('#my-title').click();document.querySelectorAll('#honors .honor-modes button')[{i}]?.click()") for i in range(2)]
    screens += [("내 정보", "document.querySelector('#to-status').click()"), ("친구", "document.querySelector('#to-friends').click()"), ("창고", "document.querySelector('#to-rest').click()")]
    screens += [("옷장", "Actors.dress()"), ("재배 수첩", "document.querySelector('#orchard')&&[...document.querySelectorAll('#business button')].find(b=>b.innerText.includes('재배 수첩')).click()"), ("계정", "document.querySelector('#account-open').click()"), ("채널", "document.querySelector('#to-party').click()")]
    screens += [(k, f"Realm.show('{k}')") for k in ("dungeon", "market", "fortune", "spa", "sled")]
    screens += [("모험의 길", "Way.show()"), ("스킬트리", "Skill.show()"), ("길 안내", "Roads.enter();Roads.atlas()"), ("친구 농장", "Visit.show()"), ("미니맵", "Minimap.show()")]
    cafe = "S.cafe.met=true;S.cafe.acorns=[9,9,9,9];S.cafe.queue=[{who:1,menu:0,look:0},{who:-1,menu:1,look:2}];Cafe.show();"
    screens += [(f"카페 {i}", cafe + f"document.querySelectorAll('.cf-tabs button')[{i}].click()") for i in range(4)] + [("음료 만들기", cafe + "Cafe.start(S.cafe.queue[1])")]
    kit = "Raid.gear.forEach((g,i)=>g.crafted&&Raid.give(S.raid,i));S.raid.potions=5;S.lair.wins.fill(1);"
    screens += [(f"장비 {k}", kit + f"Armory.show('{k}')") for k in ("bag", "craft", "stock")]
    screens += [("협동 토벌", kit + "S.lair.run=null;Lair.show(6,true)"), ("수호자 전투", kit + "S.lair.run=null;S.gold=99999;S.raid.progress.forEach(p=>p.wins=1);Raid.equip(S.raid,Raid.gear.findIndex(g=>g.crafted&&g.weapon));Lair.duel(4)"), ("보스 원정", kit + "S.lair.run=null;Lair.show(0)"), ("원정 전투", kit + "S.lair.run||(Lair.show(0),document.querySelector('.la-solo').click(),document.querySelector('#lair').close());Lair.show()"),
                ("원정 기술", "Lair.show();document.querySelector('.m-fight').click()"), ("원정 가방", "Lair.show();document.querySelector('.m-bag').click()")]
    screens += [("재료 찾기", "Finder.ask('gem',{title:'해오름 검',verb:'제작하러',want:{gem:99,ember:3},back:['relic',7]})")]
    screens += [("옷과 모자", "Actors.dress();document.querySelector('.closet-tabs button:last-child').click()")]
    screens += [("dungeon 1층", "Realm.run()||Realm.descend();Realm.show('dungeon')")]
    sizes = ((360, 640), (412, 780), (844, 390), (1366, 768))
    # SIZE=0처럼 화면 크기 하나만 골라 나눠 돌릴 수 있다.
    sizes = [sizes[int(i)] for i in os.getenv("SIZE", "0123")]
    for width, height in sizes:
        page.set_viewport_size(dict(width=width, height=height))
        for name, code in screens:
            js(shut)
            js("()=>{" + code + "}")
            page.wait_for_timeout(60)
            wrong = js(AUDIT)
            count += 1
            if wrong:
                broken.append((width, name, wrong[:5]))
                if os.getenv("CAPTURE"):
                    page.screenshot(path=Path(os.environ["CAPTURE"]) / f"touch-{width}-{name}.png")
        # 창이 닫힌 마을, 농장, 일곱 지도의 버튼도 본다. 버튼 위를 지나는 손님과 내 캐릭터는 잠시 멈춘다.
        js(shut)
        for name, code in [("마을", "moveTo(true)"), ("농장", "moveTo(false)")] + [(f"지도 {i}", f"Roads.enter();Roads.show({i})") for i in range(7)]:
            js("()=>{" + code + "}")
            page.wait_for_timeout(60)
            wrong = js("""()=>[...document.querySelectorAll('main button')].filter(b=>b.offsetWidth&&!b.disabled&&getComputedStyle(b).visibility!=='hidden'&&!b.closest('dialog')&&!b.matches('#my-actor,#golden,.stroller')).filter(b=>{
              const t=b.querySelector('.spot-sign')||b,r=t.getBoundingClientRect()
              const h=document.elementsFromPoint(r.left+r.width/2,r.top+r.height/2).find(e=>!e.closest('#my-actor,.stroller'))
              return !h||!b.contains(h)}).map(b=>(b.innerText||b.id||b.className).slice(0,16))""")
            count += 1
            if wrong:
                broken.append((width, name, wrong))
    for one in broken:
        print(one)
    assert not broken, f"{len(broken)}곳"
    assert not errors, errors
    browser.close()
print(f"창 {len(screens)}가지와 지도 9곳 × 화면 크기 {len(sizes)}종({count}회)에서 모든 버튼과 글자가 가리지 않는 것 확인")
