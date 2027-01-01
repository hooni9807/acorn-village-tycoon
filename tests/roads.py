"""위쪽과 아래쪽 버튼 정리, 지도에서 떠날 때 장소마다 다른 이동 장면을 검사한다."""
import os
import shutil
import time
from pathlib import Path
from playwright.sync_api import sync_playwright
from session import login

url = os.getenv("GAME_URL", "http://127.0.0.1:3000/")
places = dict(tales="#tales", port="#harbor", trail="#forest", rest="#rest", hall="#book", staff="#book", album="#journal", friends="#friends", cafe="#cafe",
              dungeon="#realm", mine="#party", market="#realm", fortune="#realm", sled="#realm", spa="#realm", raid="#raid", lair="#lair", smith="#raid")
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME_PATH") or shutil.which("chromium"))
    page = browser.new_page(viewport=dict(width=390, height=844), reduced_motion="no-preference")
    page.set_default_timeout(9000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("requestfailed", lambda r: errors.append(r.url))
    page.on("response", lambda r: r.status >= 400 and errors.append(f"{r.status} {r.url}"))
    page.goto(url)
    login(page)
    js = page.evaluate
    js("arrival=work=baker=now()+6e6")

    # 위쪽에는 내 정보와 도전만 남고, 날짜를 누르면 일지가 열린다.
    visible = "s=>[...document.querySelectorAll(s)].filter(e=>e.offsetParent).map(e=>e.id)"
    top = js(visible, ".quests button, aside button, nav button")
    assert sorted(top) == ["to-goals", "to-status", "to-story", "to-vault", "to-world-boss"], top
    assert len(js(visible, ".tools button")) == 2
    page.click("#day")
    assert "농장 일지" in page.locator("#book").inner_text()
    page.keyboard.press("Escape")

    assert js(visible, "footer button") == ["to-town", "to-farm", "to-map", "to-store", "to-business", "to-party", "to-pals"]

    def leave(key):
        js("async()=>{Minimap.show('whole');await Promise.all(document.querySelector('#minimap').getAnimations().map(a=>a.finished))}")
        page.click(f"[data-spot={key}]")

    # 장소마다 제 장면이 나오고 알맞은 화면이 열린다.
    looks = set()
    for key, panel in places.items():
        leave(key)
        scene = page.locator(".journey")
        scene.wait_for()
        assert scene.get_attribute("data-scene") == key
        assert not page.locator("dialog[open]").count()
        looks.add(js("(()=>{const t=document.querySelector('.journey');return t.querySelector('.journey-sky').style.backgroundImage"
                     "+[...t.querySelectorAll('.journey-extra')].map(e=>e.className).join()+t.querySelector('.journey-air').innerHTML.slice(0,60)})()"))
        scene.click(position=dict(x=30, y=400))
        page.wait_for_selector(panel + "[open]")
        page.wait_for_selector(".journey", state="detached")
        js("document.querySelector('dialog[open]').close()")
    assert len(looks) == 18

    # 누르지 않아도 스스로 도착하고, 연달아 눌러도 한 번만 움직인다.
    js("Minimap.show('whole')")
    start = time.time()
    js("()=>{const b=document.querySelector('[data-spot=rest]');b.click();b.click()}")
    assert page.locator(".journey").count() == 1
    page.wait_for_selector("#rest[open]")
    assert 1.1 < time.time() - start < 4
    page.wait_for_selector(".journey", state="detached")
    js("document.querySelector('#rest').close()")
    # 장면은 아무 키로도 넘긴다.
    leave("port")
    page.locator(".journey").wait_for()
    page.keyboard.press("Escape")
    page.wait_for_selector("#harbor[open]")
    js("document.querySelector('#harbor').close()")

    # 단축키와 다른 화면의 바로가기는 장면 없이 열린다.
    page.wait_for_selector(".journey", state="detached")
    page.keyboard.press("h")
    assert page.locator("#harbor[open]").count() and not page.locator(".journey").count()
    js("document.querySelector('#harbor').close()")
    for key, panel in (("3", "#minimap"), ("4", "#store"), ("5", "#business"), ("6", "#party")):
        page.keyboard.press(key)
        assert page.locator(panel + "[open]").count(), key
        js("document.querySelectorAll('dialog[open]').forEach(d=>d.close())")
    for key, town in (("2", False), ("1", True)):
        page.keyboard.press(key)
        page.wait_for_selector(".journey", state="detached")
        assert js("view") == town

    # 소식이 있는 곳의 수가 아래 버튼에, 표시는 마을 탭에 나온다.
    dot = page.locator("#to-map .dot")
    js("S.tales.last='9999-01-01';render()")
    calm = int(dot.inner_text() or 0) if dot.is_visible() else 0
    js("S.tales.last='';render()")
    assert int(dot.inner_text()) == calm + 1
    js("Minimap.show('tales')")
    assert page.locator("[data-tab=wood] .mm-news").is_visible() and page.locator("[data-go=tales] .mm-news").is_visible()
    js("document.querySelector('#minimap').close()")

    # 마을과 농장 사이에는 탈것이 다르고, 마을로 갈 때는 반대로 흐른다.
    for button, key, ride, back in (("#to-farm", "farm", "cart", False), ("#to-town", "town", "walk", True)):
        page.click(button)
        trip = page.locator(".journey")
        assert trip.get_attribute("data-scene") == key
        assert ("back" in trip.get_attribute("class")) == back, key
        assert trip.locator(".ride-" + ride).count() == 1
        trip.click(position=dict(x=30, y=400))
        page.wait_for_selector(".journey", state="detached")
        assert js("view") == (key == "town")
    # 매력과 직원 수는 장소 이름 아래에서 계속 갱신된다.
    js("V.staff[0]=true;render()")
    assert "직원 1/4" in page.locator("#to-staff").text_content()
    assert f"매력 {js('charm()')}" in page.locator("#to-hall").text_content()

    # 도전, 내 정보와 황금 도토리 효과 표시가 서로 겹치지 않고, 아래 버튼은 한 줄에 다 들어간다.
    js("S.tales.buff={key:'visit',end:now()+59000};render()")
    for width, height in ((320, 568), (360, 640), (390, 844), (430, 932), (768, 1024), (844, 390), (1024, 768), (1366, 768), (1920, 1080)):
        page.set_viewport_size(dict(width=width, height=height))
        page.wait_for_timeout(200)
        assert not js("[...document.querySelectorAll('footer button')].filter(b=>{const r=b.getBoundingClientRect();return r.left<0||r.right>innerWidth||r.bottom>innerHeight||r.width<44||r.height<40}).map(b=>b.id)"), width
        crowd = js("""()=>{const a=document.querySelector('#buff').getBoundingClientRect()
          return [...document.querySelectorAll('.quests button,aside button,nav .badge,.tools button,#day')].filter(e=>{const b=e.getBoundingClientRect()
          return a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1}).map(e=>e.id||e.innerText)}""")
        assert not crowd, (width, crowd)

    # 동작 줄이기를 켜면 장면 없이 바로 도착한다.
    page.emulate_media(reduced_motion="reduce")
    leave('friends')
    assert page.locator("#friends[open]").count() and not page.locator(".journey").count()
    assert not errors, errors
    browser.close()
print("버튼 정리, 장소 18곳의 장면, 건너뛰기, 단축키, 알림 수, 마을과 농장 사이의 탈것, 화면 크기 9종 확인")
