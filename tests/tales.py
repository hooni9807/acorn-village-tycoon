"""숲 이야기의 출석 도장, 황금 도토리, 특별 손님, 세계수를 검사한다."""
import os
import shutil
from pathlib import Path
from playwright.sync_api import sync_playwright
from session import login, ready, road

url = os.getenv("GAME_URL", "http://127.0.0.1:3000/")
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME_PATH") or shutil.which("chromium"))
    page = browser.new_page(viewport=dict(width=390, height=844), reduced_motion="reduce")
    page.set_default_timeout(7000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(url)
    login(page)
    page.click("#forest .flex button:last-child")
    js = page.evaluate
    js("arrival=work=baker=now()+6e6")

    # 출석은 하루 한 번이고, 하루를 빠뜨려도 도장이 이어진다.
    assert "news" in page.locator("#to-tales").get_attribute("class")
    road(page, "#to-tales")
    nuts = js("S.nuts")
    page.click(".tale-main")
    assert js("S.nuts") == nuts + 10 and js("S.tales.stamps") == 1
    assert page.locator(".tale-main").is_disabled()
    assert js("Tales.stamp()") is False
    js("S.tales.last='2020-01-01'")
    assert js("Tales.stamp()") and js("S.tales.stamps") == 2
    # 시계를 되돌려도 이미 받은 날보다 이르면 받을 수 없다.
    js("villageAccount.offset=-864e5*3")
    assert js("Tales.stamp()") is False
    js("villageAccount.offset=0")
    for _ in range(5):
        js("S.tales.last='2020-01-01';Tales.stamp()")
    assert js("S.tales.stamps") == 7
    # 다음 판부터 보상이 커진다.
    js("S.tales.last='2020-01-01'")
    nuts = js("S.nuts")
    js("Tales.stamp()")
    assert js("S.nuts") == nuts + 13, js("S.nuts") - nuts
    page.click("#tales .grove-close")

    # 7일 보상 뒤에는 황금 도토리가 바로 나타난다.
    golden = page.locator("#golden")
    golden.wait_for(state="visible")
    # 잡으면 사라지고, 효과 네 가지가 모두 적용된다.
    base = js("boost('nut')")
    assert js("Tales.catchGold(0)") == "nut" and golden.is_hidden()
    assert js("boost('nut')") == base + 200 and js("Tales.catchGold(0)") is None
    assert "풍년" in page.locator("#buff").inner_text()
    js("S.tales.buff.end=now()-1")
    assert js("boost('nut')") == base
    visit = js("boost('visit')")
    js("Tales.appear()")
    assert js("Tales.catchGold(.3)") == "visit" and js("boost('visit')") == visit + 100
    js("S.tales.buff=null;S.trees[0]=now()+15000;S.trees[1]=now()+40000;Tales.appear()")
    assert js("Tales.catchGold(.6)") == "rain"
    assert js("S.trees[0]<=now()&&S.trees[1]>now()+15000&&S.trees[1]<now()+21000")
    js("S.gold=1e9;Tales.appear()")
    assert js("Tales.catchGold(.99)") == "gold"
    # 골드를 많이 쌓아 두어도 2분 수입까지만 준다.
    assert 40 < js("S.gold") - 1e9 < 3000
    # 놓치면 15초 뒤에 사라진다.
    js("Tales.appear();window.realNow=Date.now;Date.now=()=>realNow()+16000;Tales.tick()")
    assert golden.is_hidden()
    js("Date.now=realNow")

    # 특별 손님은 조건이 맞을 때만 오고, 세 번 만나면 추억을 남긴다.
    assert js("new Set(Tales.guests.map(g=>g.name)).size") == 20
    assert js("Tales.visit(.5)") is None
    js("V.lots=[0,0,0,0,0,0];S.nuts=S.cookies=0;S.harbor.moon=false")
    seen = js("Array.from({length:400},(_,i)=>Tales.visit(0,i/400).id)")
    assert not {3, 4, 5, 6, 11, 13, 16, 18} & set(seen) and 0 in seen
    js("S.tales.guests={}")
    gold = js("S.gold")
    js("Tales.visit(0,0)")
    assert js("S.gold") == gold + 20 and js("Tales.keepsakes()") == 0
    visit = js("boost('visit')")
    js("Tales.visit(0,0);Tales.visit(0,0)")
    assert js("Tales.keepsakes()") == 1 and abs(js("boost('visit')") - visit - 0.5) < 1e-9
    charm = js("boost('charm')")
    js("S.tales.guests={0:3,1:1,2:1,3:1,4:1}")
    assert js("boost('charm')") == charm + 2
    js("Tales.open(1)")
    assert page.locator(".guest-face.unknown").count() == 15
    page.click(".guest-grid button:nth-child(20)")
    assert "힌트" in page.locator(".guest-card").inner_text()
    page.click(".guest-grid button:first-child")
    assert "빛바랜 우표" in page.locator(".guest-card").inner_text()

    # 세계수: 점수가 모자라면 시작할 수 없다.
    page.click("#tales .honor-tabs button:nth-child(3)")
    js("Orchard.stats().harvest=0;S.sold=V.happy=0")
    assert js("Tales.reborn()") is False
    page.wait_for_function("document.querySelector('#tales .tale-main').disabled")
    js("Orchard.stats().harvest=5000;S.sold=40;V.happy=V.visits=400;S.gold=9000;S.up=[3,3,3];S.auto=true;"
       "V.staff=[true,true,true];S.rest.room=2;S.rest.nuts=50;S.rest.time=100;S.raid.shards=9;S.trees[4]=0;render()")
    assert js("Tales.harvestable()") == 4  # √(6600 ÷ 400)
    page.wait_for_function("!document.querySelector('#tales .tale-main').disabled")
    done = js("JSON.stringify([S.feats.done,Awards.bits(),S.cast])")
    # 확인을 한 번 더 받고, 취소하면 그대로다.
    page.click("#tales .tale-main")
    page.click(".tree-ask button:first-child")
    assert js("S.gold") >= 9000 and js("S.tales.leaves") == 0
    page.click("#tales .tale-main")
    page.click(".tree-ask .danger")
    assert js("[S.gold,S.nuts,S.cookies,S.up.join(),S.auto,V.staff.some(Boolean),S.rest.nuts,S.trees.join()]") == [
        120, 2, 0, "0,0,0", False, False, 0, "0,0,0,0,-1,-1"]
    assert js("[S.tales.leaves,S.tales.cycles,Tales.score(),Tales.harvestable()]") == [4, 1, 0, 0]
    # 기록과 모은 것은 남는다.
    assert js("JSON.stringify([S.feats.done,Awards.bits(),S.cast])") == done
    assert js("[S.rest.room,S.raid.shards,S.sold,Orchard.stats().harvest]") == [2, 9, 40, 5000]
    for kind in ("nut", "order", "visit"):
        assert js(f"Tales.boost('{kind}')") >= 8
    assert js("Tales.boost('grow')") == 0
    page.click("#tales .grove-close")
    # 새 마을에서도 바로 심고 거둘 수 있다.
    assert js("Orchard.plant(0,0)")
    js("S.trees[0]=now()-1")
    assert js("Orchard.collect(0)") >= 1
    # 내 정보에 나타난다.
    page.click("#to-status")
    assert "세계수 잎 4장" in page.locator("#status").inner_text()
    page.click("#status .grove-close")

    # 새로고침해도 이어지고, 오래된 저장에는 기본값이 생긴다.
    js("save()")
    page.reload()
    ready(page)
    assert js("[S.tales.leaves,S.tales.cycles,S.tales.stamps]") == [4, 1, 8]

    # 화면 크기마다 가로로 넘치지 않는다.
    for width, height in ((320, 600), (390, 844), (768, 1024), (844, 390), (1366, 768)):
        page.set_viewport_size(dict(width=width, height=height))
        page.wait_for_timeout(120)
        for i in range(3):
            js(f"document.querySelector('#tales').close();Tales.open({i})")
            assert js("(()=>{const p=document.querySelector('#tales');return p.scrollWidth<=p.clientWidth+1})()"), (width, i)
            small = js("[...document.querySelectorAll('#tales button')].filter(b=>b.offsetHeight<42||b.offsetWidth<42).length")
            assert not small, (width, i, small)
            if os.getenv("CAPTURE"):
                page.screenshot(path=Path(os.environ["CAPTURE"]) / f"tales-{width}-{i}.png")
        js("document.querySelector('#tales').close()")
    assert not errors, errors
    browser.close()
print("출석 도장, 황금 도토리 네 가지 효과, 특별 손님 20명, 세계수 새로 시작과 유지 항목 확인")
