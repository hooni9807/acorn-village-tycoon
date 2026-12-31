"""숫자가 커져도 시장과 경영 창이 옆으로 넘치지 않는지, 장비 창고의 스크롤이 유지되는지 검사한다."""
import os
import shutil
from playwright.sync_api import sync_playwright
from session import login

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME_PATH") or shutil.which("chromium"))
    errors = []
    for width, height in ((320, 568), (360, 740), (390, 844), (844, 390), (1280, 800)):
        page = browser.new_page(viewport=dict(width=width, height=height), reduced_motion="reduce")
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.set_default_timeout(12000)
        page.goto(os.getenv("GAME_URL", "http://127.0.0.1:3000/"))
        login(page)
        js = page.evaluate
        for gold in (0, 98765, 123456789):
            for tab in range(6):
                wide = js("""([g,p])=>{S.gold=g;S.nuts=g;S.cookies=g;S.skill.lv.sell=10;openPage(p);render()
                  const b=document.querySelector('#book'),r=b.getBoundingClientRect()
                  const out=[...b.querySelectorAll('h2,.row,.row *,.purse,.purse *')].filter(e=>{const a=e.getBoundingClientRect();return a.right>r.right+1||a.left<r.left-1}).map(e=>e.textContent)
                  const cut=[...b.querySelectorAll('.purse span,button')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.textContent)
                  const head=b.querySelector('h2').getBoundingClientRect().width>=b.clientWidth-1
                  const ok=b.scrollWidth<=b.clientWidth&&head;b.close();return ok&&!out.length&&!cut.length?null:[ok,head,out,cut]}""", [gold, tab])
                assert not wide, (width, gold, tab, wide)

        # 손님이 골드를 내도, 재료나 분야가 바뀌어도 보던 자리에 머문다.
        js("S.gold=0;Armory.show('craft')")
        page.wait_for_timeout(150)
        where = """()=>[...document.querySelectorAll('.ar-body,.ar-page')].map(e=>e.scrollTop)"""
        js("document.querySelectorAll('.ar-body,.ar-page').forEach(e=>e.scrollTop=430)")
        before = js(where)
        assert max(before) > 50, before
        page.wait_for_timeout(600)
        for change in ("S.gold+=37", "S.gold+=1e6", "S.raid.materials.ember=(S.raid.materials.ember||0)+5"):
            js(change + ";Armory.tick()")
            page.wait_for_timeout(60)
            assert js(where) == before, (width, change, before, js(where))
            page.wait_for_timeout(560)
        assert js("(Armory.tick(),document.querySelector('.ar-purse').textContent.includes(S.gold.toLocaleString('ko-KR')+'골드'))")
        js("document.querySelectorAll('.ar-places button')[3].click()")
        # 분야를 바꾸면 새 목록의 첫 줄이 화면 위쪽에 보인다.
        assert js("""()=>{const b=document.querySelector('.ar-body').getBoundingClientRect(),m=document.querySelector('.ar-places').getBoundingClientRect();return m.top>=b.top-2&&m.top<b.bottom}"""), width
        js("document.querySelector('#vault').close()")
        # 첫 화면에서 이야기책을 바로 연다.
        page.click("#to-story")
        assert page.locator("#story[open]").count()
        page.close()
    assert not errors, errors
    print("큰 숫자에서도 넘치지 않는 경영 창, 장비 창고의 스크롤 유지, 이야기 버튼 확인")
    browser.close()
