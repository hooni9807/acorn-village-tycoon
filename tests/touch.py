"""모든 창에서 버튼과 글자가 다른 요소에 가리지 않고 실제로 눌리는지 검사한다.

el.click()은 위에 투명한 판이 덮여 있어도 성공하므로, 손가락이 닿는 자리의 요소를 직접 확인한다."""
import glob
import os
import re
import shutil
from collections import defaultdict
from pathlib import Path
from playwright.sync_api import sync_playwright
from screens import places, screens, shut, sizes, state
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

own = {"roads.css", "realm.css", "way.css", "skill.css", "visit.css", "cafe.css", "minimap.css", "armory.css", "lair.css", "skirmish.css", "finder.css", "store.css", "set-wings.css", "ascension.css", "world.css"}
others = set().union(*(names(s, False) for s in css if s not in own))
# 초월 장비와 월드 보스는 여러 화면이 함께 쓰는 이름이다.
shared = {"set-aura", "grade-4", "asc-room", "wb-pages"}
clash = (set().union(*(names(s, True) for s in own)) & others) - shared
assert not clash, clash
print("움직임과 화면 이름이 겹치지 않는 것 확인")

AUDIT = """async()=>{
  const d=document.querySelector('dialog[open]'); if(!d) return ['창이 없음']
  const out=[], seen=e=>{const s=getComputedStyle(e);return e.offsetWidth&&s.visibility!=='hidden'&&+s.opacity>0.05}
  const texts=[...d.querySelectorAll('p,b,small,h2,h3,strong,dt,dd,li,span')].filter(e=>[...e.childNodes].some(n=>n.nodeType===3&&n.data.trim()))
  for(const e of new Set([...d.querySelectorAll('button,input,select,a'),...texts])){
    if(!seen(e)||getComputedStyle(e).pointerEvents==='none'||e.closest('.float,[aria-hidden=true],[inert],#chat')) continue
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
    js = page.evaluate
    js(state)
    # SIZE=0처럼 화면 크기 하나만 골라 나눠 돌릴 수 있다.
    chosen = [sizes[int(i)] for i in os.getenv("SIZE", "0123")]
    for width, height in chosen:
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
        for name, code in places:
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
print(f"창 {len(screens)}가지와 지도 9곳 × 화면 크기 {len(chosen)}종({count}회)에서 모든 버튼과 글자가 가리지 않는 것 확인")
