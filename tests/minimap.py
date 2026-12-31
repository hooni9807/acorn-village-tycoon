"""지도의 첫 장에 모든 장소가 보이고, 마을을 좌우로 넘기며, 누르면 바로 그곳이 열리는지 검사한다."""
import os
import shutil
from playwright.sync_api import sync_playwright
from session import login

url = os.getenv("GAME_URL", "http://127.0.0.1:3000/")
places = dict(hall="#book", staff="#book", album="#journal", friends="#friends", cafe="#cafe", port="#harbor", trail="#forest", tales="#tales",
              rest="#rest", dungeon="#realm", mine="#party", market="#realm", fortune="#realm", sled="#realm", spa="#realm", raid="#raid", smith="#raid", lair="#lair")
lands = ["whole", "alley", "wood", "snow", "crystal", "moon", "ember"]
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME_PATH") or shutil.which("chromium"))
    page = browser.new_page(has_touch=True, viewport=dict(width=390, height=844), reduced_motion="reduce")
    page.set_default_timeout(9000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(url)
    login(page, unlock=False)
    js = page.evaluate
    js("arrival=work=baker=now()+6e6;S.orchard.manual=true")
    shown = "[...document.querySelectorAll('dialog[open]')].map(d=>d.id)"

    tab = "document.querySelector('.mm-tab[aria-selected=true]').dataset.tab"
    at = "()=>{const p=document.querySelector('.mm-pages');return Math.round(p.scrollLeft/p.clientWidth*50)/50}"

    # 장소가 하나도 빠지지 않는다. 새 장소를 만들고 지도에 넣지 않으면 여기서 걸린다.
    want = js("[...Roads.junctions.flatMap(j=>Object.keys(j.spots)),'town','farm'].sort()")
    assert js("[...Minimap.spots].sort()") == want and len(want) == 20
    page.click("#to-map")
    assert js("[...document.querySelectorAll('.mm-card')].map(b=>b.dataset.go).sort()") == want
    assert js("[...document.querySelectorAll('.mm-tab')].map(b=>b.dataset.tab)") == lands

    # 잠긴 곳은 지도를 연 채로 조건을 알려 준다.
    page.click("[data-spot=port]")
    assert js(shown) == ["minimap", "gate"] and page.locator("#gate h2").inner_text() == "별빛 항구"
    page.keyboard.press("Escape")
    assert js("document.querySelectorAll('.mm-spot.mm-shut').length") == 14
    page.click("[data-land=snow]")
    assert js(tab) == "snow"
    page.click(".mm-v-snow .mm-open")
    assert page.locator("#gate h2").inner_text() == "눈꽃 마을"
    page.keyboard.press("Escape")
    page.keyboard.press("Escape")

    # 한 번 누르면 도착한다. 첫 장과 마을 장이 똑같이 움직인다.
    js("Way.unlock()")
    for n, (key, panel) in enumerate(places.items()):
        page.keyboard.press("m" if n % 2 else "3")
        assert js(tab) == "whole" and not page.locator(".mm-shut").count()
        if n % 2:
            page.click(f"[data-land={next(k for k in lands[1:] if page.locator(f'.mm-v-{k} [data-go={key}]').count())}]")
            page.click(f"[data-go={key}]")
        else:
            page.click(f"[data-spot={key}]")
        page.wait_for_selector(panel + "[open]")
        assert js(shown) == [panel[1:]], key
        js("document.querySelectorAll('dialog[open]').forEach(d=>d.close())")
    page.keyboard.press("3")
    page.click("[data-spot=farm]")
    assert not js("view") and js(shown) == []
    page.click("#to-map")
    assert js("[...document.querySelectorAll('.mm-board [aria-current]')].map(b=>b.dataset.spot)") == ["farm"]
    page.click("[data-tab=alley]")
    page.click("[data-go=town]")
    assert js("view") and js(shown) == []

    # 탭, 화살표 키, 손가락으로 넘기면 표시와 화면이 함께 옮겨 간다.
    page.click("#to-map")
    for key in lands[1:]:
        page.keyboard.press("ArrowRight")
        assert js(tab) == key
    page.keyboard.press("ArrowRight")
    assert js(tab) == "ember" and js(at) == 6
    page.click("[data-tab=moon]")
    assert js(at) == 5 and js("[...document.querySelectorAll('.mm-page')].filter(p=>!p.inert).length") == 1
    page.keyboard.press("Escape")
    page.emulate_media(reduced_motion="no-preference")
    page.click("#to-map")
    touch = page.context.new_cdp_session(page)
    page.wait_for_timeout(500)
    touch.send("Input.dispatchTouchEvent", dict(type="touchStart", touchPoints=[dict(x=330, y=470)]))
    for x in range(303, 59, -27):
        touch.send("Input.dispatchTouchEvent", dict(type="touchMove", touchPoints=[dict(x=x, y=470)]))
        page.wait_for_timeout(16)
    touch.send("Input.dispatchTouchEvent", dict(type="touchEnd", touchPoints=[]))
    page.wait_for_function(tab + "==='alley'")
    page.wait_for_function("(" + at + ")()===1")
    # 멀리 있는 탭을 눌러도 지나가는 마을에 멈추지 않는다.
    page.click("[data-tab=snow]")
    assert js(tab) == "snow"
    page.wait_for_function("(" + at + ")()===3")
    assert js(tab) == "snow"
    page.keyboard.press("Escape")
    page.emulate_media(reduced_motion="reduce")

    # 소식이 있는 곳에 빨간 표시가 붙는다.
    js("S.tales.last='';render()")
    page.click("#to-map")
    assert page.locator("[data-spot=tales] .mm-news").is_visible()
    page.keyboard.press("Escape")

    # 어느 크기에서도 넘기지 않고 모두 보이며 서로 겹치지 않는다. 잠긴 상태까지 본다.
    for state in ("S.way.open=['farm']", "Way.unlock()"):
        js(state)
        for width, height in ((320, 568), (360, 640), (375, 667), (390, 844), (430, 932), (768, 1024), (844, 390), (740, 360), (1024, 768), (1366, 768), (1920, 1080)):
            page.set_viewport_size(dict(width=width, height=height))
            js("Minimap.show()")
            page.wait_for_timeout(120)
            wrong = js("""()=>{const box=e=>e.getBoundingClientRect(),hit=(a,b)=>a.left<b.right-2&&b.left<a.right-2&&a.top<b.bottom-2&&b.top<a.bottom-2
              const out=[],s=document.querySelector('.mm-scroll'),view=box(s)
              if(s.scrollHeight>s.clientHeight+1)out.push('넘겨야 보임 '+(s.scrollHeight-s.clientHeight))
              const parts=[...document.querySelectorAll('.mm-board :is(.mm-pic,.mm-name),.mm-land')]
              parts.forEach((e,i)=>{const a=box(e);if(a.left<view.left||a.right>view.right||a.top<view.top||a.bottom>view.bottom)out.push(e.innerText+' 밖')
                for(const o of parts.slice(i+1))if(o.parentNode!==e.parentNode||e.matches('.mm-land'))if(hit(a,box(o)))out.push((e.parentNode.innerText||'').slice(0,9)+' × '+(o.innerText||o.parentNode.innerText))})
              for(const b of document.querySelectorAll('.mm-spot'))if(b.offsetHeight<42||b.offsetWidth<44)out.push(b.innerText+' 작음')
              return out}""")
            assert not wrong, (width, height, state, wrong[:6])
            for n in range(1, 7):
                js(f"Minimap.turn({n},true)")
                wrong = js("""n=>{const p=document.querySelectorAll('.mm-page')[n],v=p.getBoundingClientRect(),out=[]
                  if(Math.abs(v.left-document.querySelector('.mm-pages').getBoundingClientRect().left)>1)out.push('자리 어긋남')
                  if(p.scrollWidth>p.clientWidth+1)out.push('가로로 넘침')
                  for(const e of p.querySelectorAll('b,small,h3,.mm-go'))if(e.scrollWidth>e.clientWidth+1)out.push(e.innerText)
                  for(const b of p.querySelectorAll('button'))if(b.offsetHeight<44)out.push(b.innerText+' 작음')
                  const t=document.querySelector('.mm-tab[aria-selected=true]').getBoundingClientRect()
                  if(t.left<0||t.right>innerWidth)out.push('탭이 가려짐')
                  return out}""", n)
                assert not wrong, (width, height, state, n, wrong[:6])
            page.keyboard.press("Escape")

    assert not errors, errors
    browser.close()
print("지도의 장소 20곳과 마을 6장, 넘기기, 한 번에 이동, 잠김 안내, 새 소식, 화면 크기 11종 확인")
