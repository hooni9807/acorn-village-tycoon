"""카페의 도토리 볶기, 음료 만들기, 단골, 꾸미기, 직원과 저장을 검사한다."""
import os
import shutil
from playwright.sync_api import sync_playwright
from session import login, ready

url = os.getenv("GAME_URL", "http://127.0.0.1:3000/")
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
    # 길이 열리기 전에는 손님도 오지 않고 들어갈 수도 없다.
    page.wait_for_timeout(3200)
    assert js("S.cafe.queue.length") == 0
    js("document.querySelector('#to-cafe').click()")
    assert page.locator("#gate h2").inner_text() == "도토리 카페" and "납품 0 / 4건" in page.locator("#gate").inner_text()
    page.keyboard.press("Escape")
    js("Way.unlock();document.querySelector('#to-cafe').click()")
    # 처음 온 날에는 볶은 도토리 세 개와 손님 둘이 기다린다.
    assert js("S.cafe.acorns") == [3, 0, 0, 0] and page.locator(".cf-guest").count() >= 2

    # 볶기: 재료를 쓰고, 다 볶이면 담고, 너무 오래 두면 절반만 남는다.
    js("S.nuts=20;S.gold=1000;render()")
    page.click("[data-slot='0'] .cf-choice:first-child")
    assert js("S.nuts") == 16 and js("Math.round((S.cafe.roast[0].end-now())/1000)") in (29, 30)
    assert js("Cafe.roast(0,0)") is False and js("Cafe.roast(1,0)") is False and js("Cafe.take(0)") == 0
    assert page.locator("[data-slot='0'] .green").is_hidden()
    js("S.cafe.roast[0].end=now()-1;render()")
    assert page.locator("#to-cafe .dot").evaluate("e=>!e.hidden")
    page.click("[data-slot='0'] .green")
    assert js("S.cafe.acorns[0]") == 9
    js("Cafe.roast(0,0);S.cafe.roast[0].end=now()-5*36e5;render()")
    assert "절반" in page.locator("[data-slot='0']").inner_text()
    page.click("[data-slot='0'] .green")
    assert js("S.cafe.acorns[0]") == 12
    # 레벨이 모자란 도토리는 볶을 수 없고, 기계는 골드로 늘린다.
    assert js("Cafe.roast(0,3)") is False
    js("S.cafe.exp=10;render()")
    gold = js("S.gold")
    page.click(".cf-new-machine button")
    assert js("S.cafe.count") == 2 and js("S.gold") == gold - 300

    # 음료: 꾹 눌러 붓고 점선에서 떼면 별 세 개를 받는다.
    js("S.cafe.queue=[{who:0,menu:1,look:0},{who:-1,menu:0,look:1}];S.cafe.hearts[0]=0;render()")
    page.locator(".cf-guest").first.click()
    assert "도토리 라떼" in page.locator(".cf-ticket").inner_text()
    page.locator("[data-part=milk]").click()
    assert "도토리 진액 차례" in page.locator(".cf-say").inner_text() and js("Cafe.state().at") == 0
    # 짧게 끊어 부어도 이어서 채울 수 있다.
    def pour(part, goal):
        spot = page.locator(f"[data-part={part}]")
        spot.scroll_into_view_if_needed()
        box = spot.bounding_box()
        page.mouse.move(box["x"] + 20, box["y"] + 20)
        page.mouse.down()
        page.wait_for_function("g=>!Cafe.state().pouring||Cafe.state().level>=g", arg=goal, polling="raf")
        page.mouse.up()
    pour("shot", 8)
    assert js("Cafe.state().at") == 0 and "더 부어요" in page.locator(".cf-say").inner_text()
    before = js("[S.gold,S.cafe.acorns[0],S.cafe.exp,S.cafe.served]")
    pour("shot", 22)
    assert js("Cafe.state().at") == 1
    pour("milk", 70)
    assert js("Cafe.state().at") == 2
    page.click("[data-part=foam]")
    page.wait_for_selector(".cf-done")
    points, stars = js("[Cafe.state().points,Cafe.state().done.stars]")
    assert len(points) == 3 and points[2] == 2 and stars >= 2, points
    after = js("[S.gold,S.cafe.acorns[0],S.cafe.exp,S.cafe.served]")
    assert after[1:] == [before[1] - 1, before[2] + stars, before[3] + 1]
    assert abs(after[0] - before[0] - js(f"Cafe.pay(Cafe.menus[1],{stars})") * js("1+boost('visit')/100")) <= 1
    # 좋아하는 음료라 마음이 두 배로 오른다.
    assert js("S.cafe.hearts[0]") == 4 and js("S.feats.tally.drink") == 1
    # 키보드로도 붓는다. 끝까지 누르고 있으면 넘치기 전에 멈추고 점수는 낮다.
    page.click(".cf-actions .green")
    page.locator("[data-part=shot]").focus()
    page.keyboard.down("Space")
    page.wait_for_function("Cafe.state().at===1")
    page.keyboard.up("Space")
    assert js("Cafe.state().points") == [0] and js("Cafe.state().level") <= 45.01
    waiting = js("S.cafe.queue.length")
    page.click(".cf-skip")
    assert js("S.cafe.queue.length") == waiting - 1 and js("Cafe.state()") is None

    # 도토리가 없으면 볶는 곳으로 안내한다.
    js("S.cafe.queue=[{who:-1,menu:0,look:0}];S.cafe.acorns=[0,0,0,0];render()")
    page.click(".cf-guest")
    assert "부족해요" in page.locator(".cf-say").inner_text() and page.locator(".cf-machine").count()

    # 단골 이야기는 마음을 채운 만큼만 듣고 선물은 한 번만 받는다.
    page.click(".cf-tabs button:nth-child(3)")
    assert not page.locator(".cf-friend .green").count()
    js("S.cafe.hearts[0]=14;render()")
    gold, mood = js("[S.gold,Cafe.mood()]")
    page.click(".cf-friend .green")
    page.click(".cf-friend .green")
    assert js("S.gold") == gold + 650 and not page.locator(".cf-friend .green").count() and page.locator(".cf-tale").count() == 2
    js("S.cafe.hearts[0]=30;render()")
    page.click(".cf-friend .green")
    assert js("Cafe.mood()") == mood + 2

    # 꾸미기와 직원
    js("S.gold=30000;render()")
    page.click(".cf-tabs button:nth-child(4)")
    for i in range(6):
        page.locator(".cf-prop").nth(i).click()
    assert js("Cafe.mood()") == mood + 30 and js("S.gold") == 30000 - 8650
    page.locator(".cf-theme").nth(1).click()
    assert js("Cafe.mood()") == mood + 38 and js("S.gold") == 30000 - 11650
    page.locator(".cf-theme").nth(0).click()
    page.locator(".cf-theme").nth(1).click()
    assert js("S.gold") == 30000 - 11650
    page.click(".cf-hire .green")
    assert js("S.cafe.helper") and page.locator(".cf-mate .actor").count()
    served = js("S.cafe.acorns=[9,9,9,9],S.cafe.served")
    # 라라는 18초마다 별 하나짜리 음료를 낸다. 시간을 앞당겨 확인한다.
    js("()=>{const old=Date.now;Date.now=()=>old()+20000;Cafe.tick();Date.now=old}")
    assert js("S.cafe.served") == served + 1

    # 저장과 복원, 망가진 기록
    js("Cafe.roast(0,0);save()")
    keep = js("JSON.stringify([S.cafe.acorns,S.cafe.told,S.cafe.decor,S.cafe.theme,S.cafe.count,S.cafe.roast,S.cafe.helper])")
    page.reload()
    ready(page)
    assert js("JSON.stringify([S.cafe.acorns,S.cafe.told,S.cafe.decor,S.cafe.theme,S.cafe.count,S.cafe.roast,S.cafe.helper])") == keep
    js("()=>{Object.assign(S.cafe,{acorns:'x',roast:[{k:9,end:5}],queue:[{who:99,menu:77}],hearts:null,theme:8,count:50,exp:-4,told:[99]});save()}")
    page.reload()
    ready(page)
    assert js("[S.cafe.acorns,S.cafe.roast,S.cafe.theme,S.cafe.count,Cafe.level(),S.cafe.told[0]]") == [[0, 0, 0, 0], [None] * 4, 0, 4, 1, 3]
    js("document.querySelectorAll('dialog[open]').forEach(d=>d.close());Cafe.show()")
    assert page.locator("#cafe[open]").count()
    # 닫자마자 다시 열어도 화면이 남는다.
    js("document.querySelector('#cafe').close();Cafe.show()")
    page.wait_for_timeout(100)
    assert page.locator(".cf-tabs button").count() == 4

    # 음료를 만들 때 재료 버튼과 잔이 한 화면에 보인다.
    js("S.cafe.exp=500;S.cafe.acorns=[9,9,9,9];render()")
    for width, height in ((320, 568), (360, 640), (390, 844), (844, 390), (1366, 768)):
        page.set_viewport_size(dict(width=width, height=height))
        for menu in range(9):
            js("m=>{S.cafe.queue=[{who:-1,menu:m,look:0}];Cafe.show();Cafe.start(S.cafe.queue[0])}", menu)
            out = js("""()=>{const p=document.querySelector('.cf-page');p.scrollTop=1e4;const v=p.getBoundingClientRect()
              return [...p.querySelectorAll('.cf-cup,.cf-part')].filter(e=>{const r=e.getBoundingClientRect();return r.top<v.top-2||r.bottom>v.bottom+2||r.left<0||r.right>innerWidth}).map(e=>e.innerText||'잔')}""")
            assert not out, (width, height, menu, out)
    assert not errors, errors
    browser.close()
print("도토리 볶기와 태우기, 음료 만들기, 단골 이야기, 꾸미기, 직원, 저장 복원, 화면 크기 5종 확인")
