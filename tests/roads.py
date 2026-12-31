"""위쪽 버튼 정리, 다섯 갈래 길, 장소마다 다른 이동 장면을 검사한다."""
import os
import shutil
import time
from pathlib import Path
from playwright.sync_api import sync_playwright
from session import login

url = os.getenv("GAME_URL", "http://127.0.0.1:3000/")
places = [
    {"tales": "#tales", "port": "#harbor", "trail": "#forest", "rest": "#rest"},
    {"hall": "#book", "staff": "#book", "album": "#journal", "friends": "#friends", "cafe": "#cafe"},
    {},
    {"dungeon": "#realm", "mine": "#party"},
    {"market": "#realm", "fortune": "#realm"},
    {"sled": "#realm", "spa": "#realm"},
    {"raid": "#raid", "lair": "#lair", "smith": "#raid"},
]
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
    page.click("#forest .flex button:last-child")
    js = page.evaluate
    js("arrival=work=baker=now()+6e6")

    # 위쪽에는 내 정보와 도전만 남고, 날짜를 누르면 일지가 열린다.
    visible = "s=>[...document.querySelectorAll(s)].filter(e=>e.offsetParent).map(e=>e.id)"
    top = js(visible, ".quests button, aside button, nav button")
    assert sorted(top) == ["to-goals", "to-status", "to-vault"], top
    assert len(js(visible, ".tools button")) == 2
    page.click("#day")
    assert "농장 일지" in page.locator("#book").inner_text()
    page.keyboard.press("Escape")

    # 아래 버튼을 누르면 짧은 장면을 지나 갈림길에 도착한다.
    page.click("#to-roads")
    assert page.locator(".journey").get_attribute("data-scene") == "roads"
    page.wait_for_selector(".journey", state="detached")
    assert page.locator("#to-roads").get_attribute("aria-current") == "location"
    assert not js("[...document.querySelectorAll('#lots,#plots,#my-actor')].some(e=>e.offsetParent)")

    # 갈래마다 제 장면이 나오고 알맞은 화면이 열린다.
    looks = set()
    for n, spots in enumerate(places):
        if not spots:
            continue
        js(f"Roads.show({n})")
        assert js("[...document.querySelectorAll('.spots:not([hidden]) .spot')].map(b=>b.dataset.road)") == [*list(spots)[:2], *(["world"] if n == 0 else []), *list(spots)[2:]]
        for key, panel in spots.items():
            page.click(f"[data-road={key}]")
            scene = page.locator(".journey")
            scene.wait_for()
            assert scene.get_attribute("data-scene") == key
            assert not page.locator("dialog[open]").count()
            looks.add(js("(()=>{const t=document.querySelector('.journey');return t.querySelector('.journey-sky').style.backgroundImage"
                         "+[...t.querySelectorAll('.journey-extra')].map(e=>e.className).join()+t.querySelector('.journey-air').innerHTML.slice(0,60)})()"))
            if os.getenv("CAPTURE"):
                page.wait_for_timeout(900)
                page.screenshot(path=Path(os.environ["CAPTURE"]) / f"road-{key}.png")
            scene.click(position=dict(x=30, y=400))
            page.wait_for_selector(panel + "[open]")
            page.wait_for_selector(".journey", state="detached")
            js("document.querySelector('dialog[open]').close()")
    assert len(looks) == 18

    # 누르지 않으면 2초 남짓 뒤에 스스로 도착하고, 연달아 눌러도 한 번만 움직인다.
    js("Roads.show(0)")
    start = time.time()
    page.locator("[data-road=rest]").dblclick()
    page.wait_for_selector("#rest[open]")
    assert 1.6 < time.time() - start < 4.5
    page.wait_for_selector(".journey", state="detached")
    js("document.querySelector('#rest').close()")
    # 장면은 아무 키로도 넘긴다.
    page.focus("[data-road=port]")
    page.keyboard.press("Enter")
    page.locator(".journey").wait_for()
    page.keyboard.press("Escape")
    page.wait_for_selector("#harbor[open]")
    js("document.querySelector('#harbor').close()")

    # 단축키와 다른 화면의 바로가기는 장면 없이 열린다.
    js("moveTo(true)")
    page.wait_for_selector(".journey", state="detached")
    page.keyboard.press("h")
    assert page.locator("#harbor[open]").count() and not page.locator(".journey").count()
    js("document.querySelector('#harbor').close()")
    page.keyboard.press("3")
    assert js("Roads.open()")
    page.keyboard.press("2")
    assert not js("Roads.open()") and js("!view")
    page.keyboard.press("1")

    # 소식이 있는 곳의 수가 아래 버튼과 이정표에 나온다.
    js("S.tales.last='9999-01-01';render()")
    calm = int(page.locator("#to-roads .dot").inner_text() or 0) if page.locator("#to-roads .dot").is_visible() else 0
    js("S.tales.last='';render()")
    assert int(page.locator("#to-roads .dot").inner_text()) == calm + 1
    js("Roads.enter();Roads.show(1)")
    assert page.locator(".road-tabs [data-road=wood] .dot").is_visible()
    page.click(".road-tabs [data-road=wood]")
    assert page.locator(".journey").get_attribute("data-scene") == "wood"
    page.locator(".journey").click(position=dict(x=30, y=400))
    page.wait_for_selector(".journey", state="detached")
    assert js("Roads.place()") == 0

    # 지도 사이의 길마다 탈것이 다르고, 왼쪽 지도로 갈 때는 반대로 흐른다.
    js("moveTo(true)")
    for button, key, ride, back in (
        ("#to-farm", "farm", "cart", False),
        ("#to-roads", "roads", "balloon", False),
        (".road-tabs [data-road=alley]", "alley", "run", False),
        (".road-tabs [data-road=wood]", "wood", "deer", True),
        ("#to-town", "town", "walk", True),
        ("#to-roads", "roads", "balloon", False),
        ("#to-farm", "farm", "cart", True),
        ("#to-town", "town", "walk", True),
        ("#to-roads", "roads", "balloon", False),
        ("[data-road=world]", "world", "coach", False),
        ("[data-road=snow]", "snow", "sleigh", False),
        (".road-tabs [data-road=world]", "world", "coach", True),
        ("[data-road=crystal]", "crystal", "run", False),
        (".road-tabs [data-road=world]", "world", "coach", True),
        ("[data-road=moon]", "moon", "balloon", False),
        (".road-tabs [data-road=world]", "world", "coach", True),
        ("[data-road=ember]", "ember", "walk", False),
        # 먼 마을에서 아래의 갈림길을 누르면 숲 갈림길로 돌아온다.
        ("#to-roads", "wood", "deer", True),
        ("#to-town", "town", "walk", True),
    ):
        page.click(button)
        trip = page.locator(".journey")
        assert trip.get_attribute("data-scene") == key
        assert ("back" in trip.get_attribute("class")) == back, key
        assert trip.locator(".ride-" + ride).count() == 1
        assert js("[...document.querySelectorAll('.trip-strip.land .trip-item')].length") >= 5
        if os.getenv("CAPTURE"):
            for i in range(3):
                page.wait_for_timeout(80 if not i else 450)
                page.screenshot(path=Path(os.environ["CAPTURE"]) / f"trip-{key}-{int(back)}-{i}.png")
        page.locator(".journey").click(position=dict(x=30, y=400))
        page.wait_for_selector(".journey", state="detached")
        assert js("view") == (key == "town") if key in ("town", "farm") else js("Roads.open()")
    js("Roads.enter()")
    # 표지는 어느 지도에서나 지금 있는 곳을 밝힌다.
    for n, zone in enumerate(("wood", "alley", "world", "world", "world", "world", "world")):
        js(f"Roads.show({n})")
        assert js("[...document.querySelectorAll('.road-tab.on')].map(b=>b.dataset.road)") == [zone]
        assert js("[...document.querySelectorAll('.road-tab[aria-current=location]')].length") == (n < 3)
        assert page.locator(".road-here").is_visible() == (n > 2)
    # 길 안내에는 모든 장소와 하는 일이 있고, 다른 지도의 장소로도 한 번에 간다.
    js("Roads.show(0)")
    page.click(".road-help")
    assert js("[...document.querySelectorAll('.atlas-row')].map(b=>b.dataset.to)") == [
        "tales", "port", "world", "trail", "rest", "hall", "staff", "album", "friends", "cafe", "dungeon", "mine", "market", "fortune", "sled", "spa", "raid", "lair", "smith"]
    assert js("[...document.querySelectorAll('.atlas-text small')].every(e=>e.innerText.length>8)")
    page.click("[data-to=spa]")
    assert page.locator(".journey").get_attribute("data-scene") == "spa"
    page.locator(".journey").click(position=dict(x=30, y=400))
    page.wait_for_selector("#realm[open]")
    page.wait_for_selector(".journey", state="detached")
    assert js("Roads.place()") == 5 and "온천" in page.locator("#realm").inner_text()
    js("document.querySelector('#realm').close()")
    # 매력과 직원 수는 장소 이름 아래에서 계속 갱신된다.
    js("Roads.show(1);V.staff[0]=true;render()")
    assert "직원 1/4" in page.locator("#to-staff").inner_text()
    assert f"매력 {js('charm()')}" in page.locator("#to-hall").inner_text()

    # 어느 화면 크기에서도 장소끼리, 위아래 버튼과 겹치지 않는다.
    js("S.tales.buff={key:'visit',end:now()+59000};render()")
    for width, height in ((320, 568), (360, 640), (390, 844), (430, 932), (768, 1024), (844, 390), (1024, 768), (1366, 768), (1920, 1080)):
        page.set_viewport_size(dict(width=width, height=height))
        for n in range(7):
            js(f"Roads.show({n})")
            page.wait_for_timeout(420)
            clash = js("""()=>{
              const box=e=>e.getBoundingClientRect(), hit=(a,b)=>a.left<b.right-3&&b.left<a.right-3&&a.top<b.bottom-3&&b.top<a.bottom-3
              const signs=[...document.querySelectorAll('.spots:not([hidden]) .spot-sign')], out=[]
              const rest=[...document.querySelectorAll('.quests button,aside button,footer,nav .badge,.tools button,.road-tabs,#tip:not([hidden]),.road-here,#buff')]
              signs.forEach((s,i)=>{const a=box(s)
                if(a.left<0||a.right>innerWidth||a.top<0||a.bottom>innerHeight)out.push(s.innerText+' 밖')
                for(const o of [...signs.slice(i+1),...rest])if(hit(a,box(o)))out.push(s.innerText+' × '+(o.id||o.innerText||o.className))})
              const small=[...document.querySelectorAll('.spots:not([hidden]) .spot,.road-tabs button')].filter(b=>b.offsetHeight<40||b.offsetWidth<44)
              return [...out,...small.map(b=>b.innerText+' 작음')]}""")
            assert not clash, (width, height, n, clash)
    # 도전, 내 정보와 황금 도토리 효과 표시도 서로 겹치지 않는다.
        crowd = js("""()=>{const a=document.querySelector('#buff').getBoundingClientRect()
          return [...document.querySelectorAll('.quests button,aside button,nav .badge,.tools button,#day')].filter(e=>{const b=e.getBoundingClientRect()
          return a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1}).map(e=>e.id||e.innerText)}""")
        assert not crowd, (width, crowd)

    # 동작 줄이기를 켜면 장면 없이 바로 도착한다.
    page.emulate_media(reduced_motion="reduce")
    js("Roads.show(1)")
    page.click("[data-road=friends]")
    assert page.locator("#friends[open]").count() and not page.locator(".journey").count()
    assert not errors, errors
    browser.close()
print("위쪽 버튼 정리, 지도 사이의 탈것과 방향, 놀이 17곳과 장면, 건너뛰기, 단축키, 알림 수, 길 표지와 안내, 화면 크기 9종 확인")
