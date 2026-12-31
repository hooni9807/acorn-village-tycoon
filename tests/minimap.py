"""미니맵에 모든 장소가 한 화면에 보이고, 누르면 바로 그곳이 열리는지 검사한다."""
import os
import shutil
from playwright.sync_api import sync_playwright
from session import login

url = os.getenv("GAME_URL", "http://127.0.0.1:3000/")
places = dict(hall=("#book", 1), staff=("#book", 1), album=("#journal", 1), friends=("#friends", 1), cafe=("#cafe", 1),
              port=("#harbor", 0), trail=("#forest", 0), tales=("#tales", 0), rest=("#rest", 0),
              dungeon=("#realm", 3), mine=("#party", 3), market=("#realm", 4), fortune=("#realm", 4),
              sled=("#realm", 5), spa=("#realm", 5), smith=("#raid", 6), lair=("#lair", 6))
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME_PATH") or shutil.which("chromium"))
    page = browser.new_page(viewport=dict(width=390, height=844), reduced_motion="reduce")
    page.set_default_timeout(9000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(url)
    login(page, unlock=False)
    page.click("#forest .flex button:last-child")
    js = page.evaluate
    js("arrival=work=baker=now()+6e6;S.orchard.manual=true")
    shown = "[...document.querySelectorAll('dialog[open]')].map(d=>d.id)"

    # 갈림길의 장소가 하나도 빠지지 않는다. 새 장소를 만들고 지도에 넣지 않으면 여기서 걸린다.
    want = js("[...Roads.junctions.flatMap((j,i)=>i===2?[]:Object.keys(j.spots)),'town','farm'].sort()")
    assert js("[...Minimap.spots].sort()") == want and len(want) == 21

    # 잠긴 곳은 지도를 연 채로 조건을 알려 준다.
    page.click("#to-map")
    assert js(shown) == ["minimap"]
    page.click("[data-spot=port]")
    assert js(shown) == ["minimap", "gate"] and page.locator("#gate h2").inner_text() == "별빛 항구"
    page.keyboard.press("Escape")
    page.click("[data-land=snow]")
    assert page.locator("#gate h2").inner_text() == "눈꽃 마을"
    page.keyboard.press("Escape")
    assert js("document.querySelectorAll('.mm-spot.mm-shut').length") == 15
    page.keyboard.press("Escape")

    js("Way.unlock()")
    for key, (panel, area) in places.items():
        page.keyboard.press("m")
        assert not page.locator(".mm-shut").count()
        page.click(f"[data-spot={key}]")
        page.wait_for_selector(panel + "[open]")
        assert js("Roads.place()") == area and js(shown) == [panel[1:]], key
        js("document.querySelectorAll('dialog[open]').forEach(d=>d.close())")
    page.keyboard.press("4")
    page.click("[data-spot=farm]")
    assert not js("view") and not js("Roads.open()") and js(shown) == []
    for land, area in dict(snow=5, crystal=3, moon=4, ember=6, wood=0, alley=1).items():
        page.click("#to-map")
        page.click(f"[data-land={land}]")
        assert js("Roads.open()&&Roads.place()") == area and js(shown) == []
        page.click("#to-map")
        assert js("[...document.querySelectorAll('.mm-board [aria-current]')].map(b=>b.dataset.land)") == [land]
        page.keyboard.press("Escape")
    page.click("#to-map")
    page.click("[data-spot=town]")
    assert js("view") and not js("Roads.open()")
    page.click("#to-map")
    page.click(".mm-list")
    assert js(shown) == ["atlas"]
    page.keyboard.press("Escape")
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
              const parts=[...document.querySelectorAll('.mm-pic,.mm-name,.mm-land')]
              parts.forEach((e,i)=>{const a=box(e);if(a.left<view.left||a.right>view.right||a.top<view.top||a.bottom>view.bottom)out.push(e.innerText+' 밖')
                for(const o of parts.slice(i+1))if(o.parentNode!==e.parentNode||e.matches('.mm-land'))if(hit(a,box(o)))out.push((e.parentNode.innerText||'').slice(0,9)+' × '+(o.innerText||o.parentNode.innerText))})
              for(const b of document.querySelectorAll('.mm-spot'))if(b.offsetHeight<42||b.offsetWidth<44)out.push(b.innerText+' 작음')
              return out}""")
            assert not wrong, (width, height, state, wrong[:6])
            page.keyboard.press("Escape")

    # 움직임을 켜면 내 캐릭터가 걸어간 뒤 도착한다. 가는 사이 닫으면 따라가지 않는다.
    page.set_viewport_size(dict(width=390, height=844))
    page.emulate_media(reduced_motion="no-preference")
    js("moveTo(true)")
    page.keyboard.press("m")
    page.click("[data-spot=spa]")
    assert js("Minimap.travel('port'),!!document.querySelector('.mm-moving')") and js(shown) == ["minimap"]
    page.wait_for_selector("#realm[open]")
    assert "온천" in page.locator("#realm").inner_text() and not page.locator(".journey").count()
    js("document.querySelector('#realm').close();moveTo(true)")
    page.keyboard.press("m")
    page.click("[data-spot=port]")
    page.keyboard.press("Escape")
    page.wait_for_timeout(800)
    assert js(shown) == [] and js("view") and not js("Roads.open()")
    assert not errors, errors
    browser.close()
print("미니맵의 장소 20곳과 땅 6곳, 바로 이동, 잠김 안내, 새 소식, 화면 크기 11종 확인")
