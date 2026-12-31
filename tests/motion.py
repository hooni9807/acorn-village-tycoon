"""네 방향 보행, 꾸미기, 마을 주민과 항구 동행, 작업 동작을 실제 브라우저에서 확인한다."""
import os
import shutil
from pathlib import Path
from playwright.sync_api import sync_playwright
from session import login

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME_PATH") or shutil.which("chromium"))
    page = browser.new_page(viewport=dict(width=390, height=844), reduced_motion="no-preference")
    page.set_default_timeout(7000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(os.getenv("GAME_URL", "http://127.0.0.1:3000/"))
    login(page)
    page.click("#forest .flex button:last-child")
    page.evaluate("arrival=now()+600000")
    def snap(name):
        if os.getenv("CAPTURE"):
            page.screenshot(path=Path(os.environ['CAPTURE'])/(name+'.png'))
    assert page.locator(".villager").count()==3
    snap("street")
    page.click("#my-actor")
    for i in range(10):
        page.locator(f"[data-cast='{i}']").evaluate("b=>b.click()")
        for j,dir in enumerate(['left','up','down','right']):
            page.locator(".turn").nth(j).evaluate("b=>b.click()")
            actor=page.locator(".model .actor")
            assert actor.get_attribute("data-dir")==dir
            view={"up":"back","down":"front"}.get(dir,"side")
            assert actor.locator(".view-"+view).is_visible()
            assert actor.evaluate("el=>el.getAnimations({subtree:true}).some(a=>a.animationName.startsWith('step-'))")
            if i==0: snap("try-"+dir)
    page.click("#wardrobe .cancel")
    for key in ["Up","Right","Down","Left"]:
        page.keyboard.press("Arrow"+key)
        page.wait_for_selector("#my-actor .actor[data-dir="+key.lower()+"]")
        page.wait_for_timeout(180)
    page.mouse.click(215,215)
    page.wait_for_selector("#my-actor .actor[data-dir=up]")
    for i in range(6):
        page.evaluate("i=>{S.harbor.companion=i;animateTown()}",i)
        assert page.evaluate("i=>Array.from(document.querySelectorAll('.villager')).some(v=>v.pet===i)",i)
    page.click("#to-farm")
    page.locator(".plot").nth(2).click()
    page.click(".grove-submit")
    page.click('[data-action="water"]')
    page.wait_for_selector('#orchard .actor[data-pose="water"] .prop-water')
    snap('watering')
    assert not errors,errors
    print("10종 × 4방향, 주민과 동행 6종, 방향키와 클릭 이동, 물 주기 확인")
    browser.close()
