"""에뮬레이터의 두 계정으로 친구 농장 방문, 물 주기, 선물, 방명록, 배웅과 문 닫기를 검사한다."""
import os
import shutil
from uuid import uuid4
from playwright.sync_api import sync_playwright
from session import login

url = os.getenv("GAME_URL", "http://127.0.0.1:3000/?emulator=1")
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME_PATH") or shutil.which("chromium"))
    errors = []
    tag = uuid4().hex[:8]

    def player(name):
        page = browser.new_context(viewport=dict(width=390, height=844), reduced_motion="reduce").new_page()
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.set_default_timeout(15000)
        page.goto(url)
        page.wait_for_selector("#google:enabled")
        login(page, f"{name}-{tag}@example.test")
        page.evaluate("arrival=work=baker=now()+6e6")
        page.wait_for_function("Friends.me()")
        return page

    def toast(p, text):
        p.wait_for_function("t=>document.querySelector('.vi-toast')?.innerText.includes(t)", arg=text)

    tool = lambda p, i: p.locator(".vi-tools button").nth(i).click()
    a, b = player("a"), player("b")
    # a의 밭에는 자라는 나무 하나와 다 자란 나무 하나가 있다.
    a.evaluate("S.trees[0]=0;Orchard.plant(0,0);S.trees[0]=now()+9e5;S.trees[1]=0;Orchard.plant(1,0);S.trees[1]=now()-1;save();render()")

    # 친구가 되기 전에는 갈 곳이 없다.
    b.evaluate("Visit.show()")
    b.wait_for_selector(".vi-mine")
    assert "친구를 등록하면" in b.locator("#visit").inner_text()
    b.keyboard.press("Escape")
    b.click("#to-party")
    b.locator("#party .fly-out").click()
    b.wait_for_selector("#visit[open]")
    b.keyboard.press("Escape")
    b.evaluate("document.querySelector('#to-friends').click()")
    b.click("#friends [data-page=add]")
    b.fill("#friend-code", a.evaluate("Friends.me().code"))
    b.click(".add-pal button")
    a.evaluate("document.querySelector('#to-friends').click()")
    a.locator(".pal.asking .green").click()
    a.wait_for_selector(".pal.online")
    b.click("#friends [data-page=list]")
    a.click("#friends .grove-close")
    b.wait_for_selector(".pal.online")

    # 친구 줄의 놀러 가기로 떠나면 주인의 농장이 보이고, 주인에게는 알림이 간다.
    b.locator(".pal").get_by_role("button", name="네 농장에 놀러 가기").click()
    b.wait_for_selector(".vi-scene .vi-plot")
    assert "농장" in b.locator("#visit-label").inner_text()
    a.wait_for_function("document.querySelector('#tip').innerText.includes('놀러 왔어요')")
    assert b.locator(".vi-rest").is_visible() and "마을 일을" in b.locator(".vi-plate").inner_text()
    assert b.locator(".vi-can").count() == 2

    # 물을 주면 손님은 골드를, 주인은 수확을 더 받는다. 같은 나무에는 한 번만 준다.
    gold = b.evaluate("S.gold")
    plain = a.evaluate("Orchard.inspect(1).count")
    tool(b, 0)
    toast(b, "반짝여요")
    tool(b, 0)
    b.wait_for_function("!document.querySelector('.vi-can')")
    b.wait_for_function("g=>S.gold===g&&S.teamHarvests===2", arg=gold + 20)
    b.locator("[data-plot='0']").evaluate("e=>e.click()")
    toast(b, "이미 물을 줬어요")
    assert b.evaluate("S.gold") == gold + 20
    a.wait_for_function("Orchard.sparkle(0)===1&&Orchard.sparkle(1)===1")
    assert a.evaluate("Orchard.inspect(1).count") == plain + 1
    a.click("#to-farm")
    a.wait_for_selector(".plot[data-gift]")
    nuts = a.evaluate("S.nuts")
    a.locator(".plot").nth(1).click()
    a.wait_for_function("S.trees[1]===0")
    assert a.evaluate("S.nuts") == nuts + plain + 1 and a.evaluate("Orchard.sparkle(1)") == 0
    # 다시 불러와도 지난 물은 새 나무에 붙지 않는다.
    a.evaluate("Orchard.plant(1,0);save()")
    a.wait_for_timeout(300)
    assert a.evaluate("Orchard.sparkle(1)") == 0
    print("친구 줄에서 방문, 주인 알림, 물 주기와 수확 +1, 중복 차단 확인")

    # 특산 과일은 하루 한 번, 방문 도장도 하루 한 번이다.
    b.locator(".vi-tree").evaluate("e=>e.click()")
    toast(b, "처음 만난")
    b.locator(".vi-tree").evaluate("e=>e.click()")
    toast(b, "오늘은 이미")
    assert b.evaluate("S.visit.fruits.reduce((x,y)=>x+y)") == 1
    tool(b, 2)
    b.locator(".vi-notes button").nth(1).click()
    toast(b, "방문 도장")
    tool(b, 2)
    b.locator(".vi-notes button").nth(2).click()
    toast(b, "방명록을 남겼어요")
    assert b.evaluate("S.visit.stamps") == 1
    # 선물은 가진 만큼만 두고, 주인이 받기 전에는 하나만 둔다.
    b.evaluate("S.nuts=9;S.cookies=0")
    tool(b, 1)
    b.locator(".vi-goods button").first.click()
    toast(b, "선물 탁자에")
    assert b.evaluate("S.nuts") == 4
    tool(b, 1)
    assert not b.locator(".vi-goods").count()
    tool(b, 1)

    # 주인이 자기 농장을 가꾸는 중에도 서로의 움직임이 실시간으로 보인다.
    a.wait_for_selector(".lawn-guest")
    b.wait_for_function("document.querySelectorAll('.vi-walker').length===2")
    assert b.locator(".vi-rest").is_hidden()
    seen = a.evaluate("document.querySelector('.lawn-guest').style.transform")
    b.focus(".vi-exit")
    b.keyboard.press("ArrowUp")
    a.wait_for_function("t=>document.querySelector('.lawn-guest').style.transform!==t", arg=seen)
    host = "document.querySelector('.vi-walker:not(.vi-me)').style.transform"
    seen = b.evaluate(host)
    a.keyboard.press("ArrowLeft")
    b.wait_for_function("t=>" + host + "!==t", arg=seen)
    a.evaluate("Actors.act('water',3)")
    b.wait_for_function("document.querySelector('.vi-walker:not(.vi-me) .actor').dataset.pose==='water'")
    # 마을로 가면 자리가 비고, 농장으로 돌아오면 다시 보인다.
    a.click("#to-town")
    b.wait_for_selector(".vi-rest:visible")
    assert "마을 일을" in b.locator(".vi-plate").inner_text()
    a.click("#to-farm")
    b.wait_for_function("document.querySelectorAll('.vi-walker').length===2")
    assert a.locator("#to-guest").is_visible()
    print("농장 화면의 주인과 방문한 손님의 걸음, 물 주기, 자리 비움 확인")

    # 주인이 농장으로 나오면 서로 보이고, 걸음과 채팅이 전해진다.
    a.evaluate("Visit.show()")
    assert a.locator(".vi-mine .dot").inner_text() == "2"
    a.locator(".vi-mine .vi-line button").click()
    a.wait_for_selector(".vi-scene .vi-plot")
    for p in (a, b):
        p.wait_for_function("document.querySelectorAll('.vi-walker').length===2")
    b.wait_for_function("document.querySelector('.vi-plate').innerText.includes('주인과 함께')")
    assert b.locator(".vi-rest").is_hidden()
    tool(a, 3)
    a.fill(".ch-form input", "어서 와요!")
    a.keyboard.press("Enter")
    b.wait_for_function("document.querySelector('.vi-walker:not(.vi-me) .ch-bubble')?.innerText==='어서 와요!'")
    b.click(".ch-knob")
    b.locator(".ch-quick button").first.click()
    a.wait_for_function("document.querySelector('.ch-row:not(.mine)')?.innerText.includes('농장 예쁘다!')")
    for p in (a, b):
        p.click(".ch-close")
    spot = "document.querySelector('.vi-walker:not(.vi-me)').style.transform"
    before = a.evaluate(spot)
    b.focus(".vi-exit")
    b.keyboard.press("ArrowUp")
    a.wait_for_function("t=>" + spot + "!==t", arg=before)
    nuts = a.evaluate("S.nuts")
    tool(a, 1)
    a.locator(".vi-tray .green").click()
    toast(a, "님의 선물")
    assert a.evaluate("S.nuts") == nuts + 5
    tool(a, 2)
    assert "물 듬뿍" in a.locator(".vi-tray").inner_text()
    print("과일과 도장의 하루 한도, 선물 전달, 방명록, 함께 걷기와 채팅 확인")

    # 연결이 끊겼다 이어져도 농장에 남아 있다.
    b.context.set_offline(True)
    b.wait_for_timeout(1200)
    b.context.set_offline(False)
    b.wait_for_timeout(2500)
    assert b.locator(".vi-scene").count() == 1

    # 배웅하면 손님은 집으로 돌아가고, 문을 닫으면 다시 올 수 없다.
    tool(a, 0)
    a.get_by_role("button", name="배웅하기").click()
    b.wait_for_selector(".vi-port", timeout=20000)
    a.wait_for_function("document.querySelectorAll('.vi-walker').length===1")
    a.locator(".vi-gate button").first.click()
    b.wait_for_function("document.querySelector('.vi-closed')", timeout=20000)
    # 다른 숲지기가 모두에게 연 농장도 목록에 있을 수 있어 이름으로 고른다.
    name = a.evaluate("Friends.me().name")
    assert b.get_by_role("button", name=name + "네 농장에 놀러 가기").is_disabled()
    # 모두에게 열면 친구가 아니어도 목록에서 찾아온다.
    a.locator(".vi-gate button").last.click()
    c = player("c")
    c.evaluate("Visit.show()")
    door = c.get_by_role("button", name=name + "네 농장에 놀러 가기")
    door.wait_for()
    # 주인이 게임을 꺼도 농장에는 갈 수 있다.
    a.context.close()
    door.click()
    c.wait_for_selector(".vi-scene .vi-plot")
    assert c.locator(".vi-rest").is_visible()
    for w, h in ((320, 568), (844, 390), (1366, 768)):
        c.set_viewport_size(dict(width=w, height=h))
        c.wait_for_timeout(200)
        out = c.evaluate("""()=>[...document.querySelectorAll('.vi-plate,.vi-exit,.vi-tools button')].filter(e=>{const r=e.getBoundingClientRect()
          return r.left<0||r.top<0||r.right>innerWidth+1||r.bottom>innerHeight+1||e.scrollWidth>e.clientWidth+2}).map(e=>e.innerText)""")
        assert not out, (w, h, out)
    c.click(".vi-exit")
    c.wait_for_selector(".vi-port")
    assert not errors, errors
    print("재연결, 배웅, 문 닫기, 모두에게 열기, 주인이 없는 농장 방문, 화면 크기 확인")
    browser.close()
