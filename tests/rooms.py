"""캐릭터 저장, 공개 방, 4인 대기실, 동시 이동, 채굴 보상과 혼자 도전을 검사한다."""
import os
import shutil
from pathlib import Path
from playwright.sync_api import sync_playwright
from session import login, ready

url = os.getenv("GAME_URL", "http://127.0.0.1:3000/")
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME_PATH") or shutil.which("chromium"))
    errors = []

    def player(width, height):
        page = browser.new_page(viewport=dict(width=width, height=height))
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("console", lambda m: print(m.text[:160]) if m.type == "error" else None)
        page.set_default_timeout(11000)
        page.goto(url)
        login(page)
        page.click("#forest .flex button:last-child")
        page.evaluate("arrival=now()+600000")
        return page

    def capture(page, name):
        if os.getenv("CAPTURE"):
            page.wait_for_timeout(300)
            page.screenshot(path=Path(os.environ["CAPTURE"]) / (name + ".png"))

    def balance(p):
        return p.evaluate("[S.gold, S.forest.items.gem || 0, !!S.forest.found.gem]")

    a, b = player(390, 844), player(960, 800)
    observer = player(430, 870)
    c = player(600, 820)
    try:
        a.evaluate("S.cast=[9]")
        a.click("#my-actor")
        assert a.locator("#wardrobe .avatar").count() == 10
        a.click("[data-cast='9']")
        a.click(".closet-tabs button:last-child")
        a.locator(".swatch").nth(4).click()
        a.locator(".trim").nth(3).click()
        a.locator(".trim").nth(5).click()
        capture(a, "style")
        a.click(".apply")
        assert a.evaluate("S.partyIcon === 9 && S.wear === '431'")
        a.click("#to-party")
        a.click(".new-room")
        a.click(".activity-dungeon")
        capture(a, "create")
        a.click(".create-room")
        a.wait_for_selector(".start-room:disabled")
        assert not a.locator(".mine-card").count()
        b.click("#to-party")
        target = b.locator(".enter").filter(has_text="수정 던전")
        target.first.wait_for()
        capture(b, "lobby")
        target.first.click()
        b.wait_for_selector(".ready-up")
        assert not b.locator(".start-room").count()
        b.click(".ready-up")
        a.wait_for_selector(".start-room:enabled")
        b.click(".ready-up")
        a.wait_for_selector(".start-room:disabled")
        for guest in (c,observer):
            guest.click("#to-party")
            guest.locator(".enter").filter(has_text="수정 던전").first.click()
            guest.wait_for_selector(".ready-up")
        c.click(".ready-up")
        observer.click(".ready-up")
        a.wait_for_selector(".confirmed:nth-child(4)")
        assert a.locator(".start-room").is_disabled()
        capture(b,"guest")
        b.click(".ready-up")
        a.wait_for_selector(".start-room:enabled")
        capture(a,"host")
        a.click(".start-room")
        for p in (a,b,c,observer):
            p.wait_for_selector(".mine-card")
            p.wait_for_selector(".walker:not(.self)")
            assert p.evaluate("document.querySelector('#party').scrollWidth<=document.querySelector('#party').clientWidth+1")
        assert b.locator(".member:not(.me)").first.inner_text().startswith("설기")
        assert b.locator(".walker:not(.self) svg").first.inner_html() == a.locator(".walker.self svg").inner_html()
        a.locator(".square").click(position=dict(x=112,y=100))
        b.wait_for_selector('.walker:not(.self)[data-action=walk]')
        assert a.locator(".walker.self").get_attribute("style")==b.locator(".walker:not(.self)").first.get_attribute("style")
        for key in ('Down','Left','Up','Right'):
            a.keyboard.press('Arrow'+key)
            for p, who in [(a,'.self'),(b,':not(.self)')]:
                p.wait_for_selector(f'.walker{who} .actor[data-dir="{key.lower()}"]')
        assert all(balance(p)==[120,0,False] for p in (a,b,observer))
        # 테스트 브라우저에서만 희귀 보상 전부/없음 양쪽을 재현한다.
        a.evaluate("() => { const roll=Raid.dungeonLoot; Raid.dungeonLoot=r=>roll(r,()=>0) }")
        b.evaluate("() => { const roll=Raid.dungeonLoot; Raid.dungeonLoot=r=>roll(r,()=>0.99) }")
        for i in range(4):
            for p,j in [(a,0),(b,2) if i<3 else (c,1)]:
                p.locator(".vein:enabled").nth(j).click()
            for p in (a,b):
                p.wait_for_function("n=>document.querySelector('.mine-card progress').value===n",arg=(i+1)*2)
            if i==1:
                capture(a,"mine")
                capture(b,"mine-wide")
            if i==2:
                assert all(balance(p)==[120,0,False] for p in (a,b,observer))
        for p in (a,b,c,observer):
            p.wait_for_selector(".mine-card.won")
            assert p.locator(".vein:enabled").count()==0
        capture(a,"paid")
        for p in (a,b,c):
            assert balance(p)==[240,1,True],balance(p)
            assert "120골드 · 달수정 1개" in p.locator(".mine-reward").inner_text()
        assert a.evaluate("S.raid.items[0].level===0 && S.raid.items[4].level===0 && S.raid.materials.ember===1 && S.raid.materials.scale===1")
        assert b.evaluate("!Object.keys(S.raid.items).length && !Object.keys(S.raid.materials).length")
        assert '새벽검' in a.locator('.mine-extra').inner_text()
        assert balance(observer)==[120,0,False]
        assert observer.locator(".mine-reward").is_hidden()
        a.click(".mode-hunt")
        a.click(".mode-dungeon")
        a.click("#party .exit")
        a.wait_for_selector(".enter:disabled")
        assert balance(a)==[240,1,True]
        for p in (b,c,observer):
            p.click("#party .exit")
            p.wait_for_selector(".new-room")
        target.first.wait_for(state="detached")
        # 방장 퇴장과 빈자리 재사용 뒤에도 먼저 입장한 사람이 방장을 맡아야 한다.
        a.click(".new-room")
        a.click(".activity-hunt")
        a.click(".create-room")
        for guest in (b,c):
            guest.locator(".enter").filter(has_text="협동 토벌").first.click()
            guest.wait_for_selector(".ready-up")
        a.click(".exit")
        b.wait_for_selector(".start-room:disabled")
        a.locator(".enter").filter(has_text="협동 토벌").first.click()
        a.wait_for_selector(".ready-up")
        a.click(".ready-up")
        c.click(".ready-up")
        b.click(".start-room:enabled")
        for p in (a,b,c):
            p.wait_for_selector(".team-arena")
            p.click("#party .exit")
            p.wait_for_selector(".new-room")
        a.click(".collapse")
        a.reload()
        ready(a)
        a.evaluate("arrival=now()+600000")
        assert a.evaluate("S.partyIcon === 9 && S.wear === '431'")
        assert balance(a)==[240,1,True]
        assert a.evaluate("S.raid.materials.ember===1 && S.raid.materials.scale===1 && S.raid.shards===0")
        a.click("#to-party")
        a.click(".solo-dungeon")
        assert a.locator(".walker").count()==1
        for i in range(10):
            a.locator(".vein:enabled").nth(i%3).click()
            if i==4:
                capture(a,"solo")
        a.wait_for_selector(".mine-card.won")
        assert balance(a)==[360,2,True], balance(a)
        a.click(".replay")
        assert a.locator(".mine-card progress").get_attribute("value")=="0"
        a.click("#party .exit")
        a.click(".solo-hunt")
        a.wait_for_selector("#raid[open]")
        assert not errors,errors
        print("꾸미기, 이동, 동시 채굴, 개별 지급, 관전자 제외, 준비·취소, 방장 인계, 혼자 도전, 방 종료, 다시 불러오기 확인")
    except Exception:
        for p in (a,b):
            print(p.locator("#party").text_content()[:420], errors)
        capture(a,"failure")
        capture(b,"failure-wide")
        raise
    finally:
        browser.close()
