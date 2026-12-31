"""기존 저장, 부족한 재료, 전용 장비 제작, 확률 표시와 전투를 검사한다."""
import os
from pathlib import Path
import shutil
from playwright.sync_api import sync_playwright
from session import login, ready, road

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME_PATH") or shutil.which("chromium"))
    page = browser.new_page(viewport=dict(width=390, height=844))
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.set_default_timeout(12000)
    page.goto(os.getenv("GAME_URL", "http://127.0.0.1:3000/"))
    login(page)
    click=page.click
    js=page.evaluate

    def snap(name):
        if os.getenv("CAPTURE"):
            page.wait_for_timeout(350)
            page.screenshot(path=Path(os.environ["CAPTURE"]) / (name+".png"))

    def width_check():
        assert js("()=>{const r=document.querySelector('#raid');return r.scrollWidth<=r.clientWidth+1}")

    try:
        click("#forest .flex button:last-child")
        js("arrival=now()+600000; delete S.raid.materials; save()")
        road(page, ".raid-launch")
        click(".raid-nav button:last-child")
        assert page.locator(".make-relic").is_disabled()
        snap("empty-shop")
        for w,h in [(320,640),(390,844),(960,820)]:
            page.set_viewport_size(dict(width=w,height=h))
            width_check()
            assert js("Array.from(document.querySelectorAll('.supply')).every(row=>row.scrollWidth<=row.clientWidth+1)")
        js("S.raid.materials={ember:3,scale:3};S.gold=2500;S.forest.items.gem=4;save()")
        click(".patterns button:last-child")
        snap("moon")
        page.set_viewport_size(dict(width=390,height=844))
        click(".make-relic")
        assert js("S.raid.armor===8 && S.raid.materials.scale===0 && S.forest.items.gem===2 && S.gold===2140")
        assert not page.locator(".make-relic").count()
        click(".patterns button:first-child")
        snap("sun")
        click(".make-relic")
        assert js("S.raid.weapon===7 && S.raid.materials.ember===0 && S.forest.items.gem===0 && S.gold===1780")
        click(".relic-controls button:last-child")
        assert "100%" in page.inner_text(".forge-chance")
        click("#raid .major")
        assert js("S.raid.items[7].level===1")
        assert "90%" in page.inner_text(".forge-chance")
        js("Object.assign(S.raid.items[8],{level:4,miss:1}); S.raid.shards=1;save()")
        click(".gear-picker button:last-child")
        assert "68%" in page.inner_text(".forge-chance")
        snap("chance")
        click(".ward")
        assert "하락 0%" in page.inner_text(".odds")
        assert "68%" in page.inner_text(".forge-chance")
        click(".raid-nav button:nth-child(2)")
        click(".filters button:last-child")
        assert "강화 성공률 68%" in page.inner_text(".gear-card:last-of-type")
        page.reload()
        ready(page)
        assert js("S.raid.armor===8 && S.raid.weapon===7 && S.raid.items[8].miss===1")
        road(page, ".raid-launch")
        click("#raid .major")
        page.click(".m-guard")
        page.wait_for_function("Lair.state().round===2")
        assert js("Lair.state().team[0].perk==='veil' && Lair.state().team[0].kind==='blade' && S.raid.progress[0].trips===1")
        assert not errors,errors
        print("재료·골드 차감, 전용 장비 제작·착용·강화·전투, 확률 표시와 저장 확인")
    except Exception:
        print(errors,page.inner_text("#raid")[:440])
        snap('shop-failure')
        raise
    finally:
        browser.close()
