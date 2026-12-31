"""모자란 재료를 눌러 얻는 곳으로 가고, 모으는 동안 진행을 보고, 만들던 곳으로 돌아오는 길찾기를 검사한다."""
import os, shutil
from playwright.sync_api import sync_playwright
from session import login, ready

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME_PATH") or shutil.which("chromium"))
    page = browser.new_page(viewport=dict(width=390, height=844), reduced_motion="reduce")
    page.set_default_timeout(9000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(os.getenv("GAME_URL", "http://127.0.0.1:3000/"))
    login(page, unlock=False)
    js, click, wait = page.evaluate, page.click, page.wait_for_selector
    shut = "document.querySelectorAll('dialog[open]').forEach(d=>d.close())"
    js(shut + ";arrival=work=baker=now()+6e6;S.gold=900;S.nuts=S.cookies=0")
    page.wait_for_function("Lair.bosses.length>0")

    # 만드는 데 쓰는 모든 재료에 얻는 곳이 있고, 업적과 칭호의 목적지도 모두 있다.
    assert js("Finder.kinds().filter(k=>!Finder.sources(k).length||Finder.sources(k).some(s=>!s.name||!s.how||!s.go||!s.art()))") == []
    assert js("[...new Set(Raid.gear.flatMap(g=>Object.keys(g.recipe||{})))].filter(k=>!Finder.sources(k).length)") == []
    assert js("Awards.ways.length===Awards.titles.length&&Awards.ways.every(k=>Finder.places[k])")

    # 잠긴 곳은 떠나지 않고 여는 조건을 알려 준다.
    js("Raid.room(4)")
    row = "#raid .supply:first-child .fd-fetch button"
    assert page.locator(row).first.inner_text() == "여는 조건 보기"
    page.locator(row).first.click()
    wait("#gate[open]")
    assert js("!S.hunt&&document.querySelector('#raid').open")
    click("#gate .way-close")
    # 광산이 잠겨 있으면 갈 수 있는 곳을 대신 추천한다.
    assert js("Finder.best('gem').key") == "pit"
    js(shut + ";Way.unlock()")

    # 제작소에서 한 번 누르면 바로 도착하고, 다른 곳도 고를 수 있다.
    js("Raid.room(4)")
    page.locator(row).first.click()
    wait("#party[open]")
    assert js("S.hunt.k==='ember'&&S.hunt.at==='crystal'")
    click("#hunt .fd-acts button:last-child")
    wait("#raid[open]")
    assert js("!!document.querySelector('.recipe-supplies')&&!document.querySelector('#hunt').offsetWidth")
    page.locator(row).last.click()
    wait("#finder[open]")
    click("#finder [data-place='raid']")
    wait("#raid[open] .boss-facts")
    assert js("S.hunt.at") == "raid"

    # 모으는 동안 진행을 보여 주고, 다음 재료를 거쳐 만들던 장비로 돌아온다.
    click("#hunt .fd-stop:last-child")
    assert js("!S.hunt&&!document.querySelector('#hunt')")
    js(shut + ";Raid.room(1,{tab:0})")
    page.locator("#raid .gear-card").first.locator(".fd-chip").first.click()
    click("#finder .best")
    wait("#forest[open] .gather")
    assert js("S.hunt.k==='wood'&&document.body.dataset.hunt==='wood'")
    assert js("[...document.querySelectorAll('.gather')].map(b=>getComputedStyle(b).outlineStyle==='solid')") == [True, False, False]
    js("S.forest.gate=0")
    click("#forest .gather")
    page.wait_for_function("document.querySelector('#hunt strong')?.textContent.includes('다 모았어요')")
    assert js("!document.body.dataset.hunt")
    click("#hunt .fd-acts .green")
    wait("#forest .stones")
    assert js("S.hunt.k") == "ore"
    # 접어 두면 단추만 남고, 다시 누르면 펼쳐진다. 끌어 옮긴 자리는 다시 열어도 그대로다.
    page.locator("#hunt .fd-stop").first.click()
    assert js("document.querySelector('.fd-card').hidden")
    box = page.locator(".fd-knob").bounding_box()
    page.mouse.move(box["x"] + 30, box["y"] + 30)
    page.mouse.down()
    page.mouse.move(350, 300, steps=4)
    page.mouse.up()
    assert js("document.querySelector('.fd-card').hidden&&document.querySelector('#hunt').classList.contains('right')")
    js("save()")
    page.wait_for_timeout(600)
    page.reload()
    ready(page)
    assert js("S.hunt.k==='ore'&&document.querySelector('#hunt').classList.contains('right')")
    page.wait_for_timeout(300)
    js("arrival=work=baker=now()+6e6;S.forest.items.ore=5")
    page.wait_for_function("document.querySelector('#hunt strong')?.textContent.includes('모두 모았어요')")
    click("#hunt .fd-acts .green")
    wait("#raid[open] .gear-card")
    assert js("!S.hunt")
    page.locator("#raid .gear-card").first.locator(".options button").nth(1).click()
    assert js("!!S.raid.items[0]")

    # 찾는 중에 재료를 써 버리거나 장비를 얻으면 저절로 끝난다.
    js(shut + ";Finder.fetch('herb',{title:'물약',verb:'만들러',want:{berry:2,herb:1},back:['supply']});S.forest.items.berry=2;S.forest.items.herb=1;Finder.tick();Raid.supply(S,'brew');Finder.tick()")
    assert js("!S.hunt")
    js("S.hunt={k:'없는것',want:{x:1},back:['none']};Finder.tick()")
    assert js("!S.hunt")

    # 다른 화면의 바로가기
    for code, chip, place in [
        ("openTrail(6)", "#forest .fd-chip[data-item='egg']", "ranch"),
        ("openPage(0)", "#book button.fd-chip[data-item='cookies']", "oven"),
        ("Port.show(1)", "#harbor button.fd-chip[data-item='cargo0']", "port"),
        ("Armory.show('craft',0)", "#vault .ar-need button.fd-chip", "farm"),
    ]:
        js(shut + ";" + code)
        page.locator(chip).first.click()
        click(f"#finder [data-place='{place}']")
        assert js("S.hunt.at") == place, (code, js("S.hunt"))
    js("Finder.stop();" + shut + ";Armory.show('craft',1)")
    page.locator("#vault .ar-seek").first.click()
    wait("#forest[open] .track")
    js(shut + ";Armory.show('stock')")
    page.locator("#vault .ar-leave").nth(1).click()
    wait("#forest[open] .track")
    js("Finder.stop();" + shut + ";document.querySelector('#my-title').click();document.querySelectorAll('#honors .honor-modes button')[1].click()")
    page.locator("#honors .fd-visit").first.click()
    assert js("!view&&!document.querySelector('dialog[open]')")
    js("Actors.dress();document.querySelector('.cast-shut button').click()")
    click("#wardrobe .unlock .fd-visit")
    assert js("!document.querySelector('#wardrobe').open")
    # 모든 목적지에 오류 없이 도착한다.
    for key in js("Object.keys(Finder.places)"):
        js("k=>Finder.visit(k)", key)
        page.wait_for_timeout(30)
    # 작은 화면과 누운 화면에서도 카드의 버튼이 화면 안에 있다.
    for w, h in [(320, 640), (844, 390)]:
        page.set_viewport_size(dict(width=w, height=h))
        js(shut + ";Finder.fetch('gem',{title:'월광 비늘갑',verb:'제작하러',want:{gem:99,scale:9,wood:99,ore:99},back:['relic',8]})")
        page.wait_for_timeout(80)
        assert js("""()=>[...document.querySelectorAll('#hunt button')].filter(b=>b.checkVisibility({visibilityProperty:true})).every(b=>{
          const r=b.getBoundingClientRect(),e=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
          return r.x>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&b.contains(e)})"""), (w, h)
    assert not errors, errors
    browser.close()
print("재료마다 얻는 곳, 잠긴 길 안내, 바로 이동, 진행 표시, 돌아가기, 다른 화면의 바로가기 확인")
