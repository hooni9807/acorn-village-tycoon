"""내 정보, 도토리 창고의 시간 계산과 강화, 체험용 친구 창을 검사한다."""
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
    page.evaluate("arrival=work=baker=now()+6e6")

    def snap(name):
        if os.getenv("CAPTURE"):
            page.screenshot(path=Path(os.environ["CAPTURE"]) / (name + ".png"))

    def away(seconds, change=""):
        """저장된 서버 시각을 앞당겨 쉬었다 돌아온 상황을 만든다."""
        page.evaluate(change + ";arrival=work=baker=now()+6e6;save()")
        page.wait_for_timeout(150)
        page.evaluate(
            """s=>{villageAccount.paused=true;const k='village:trial',r=JSON.parse(localStorage[k]);
            r.updated-=s*1000;localStorage[k]=JSON.stringify(r)}""",
            seconds,
        )
        page.reload()
        ready(page)
        page.evaluate("arrival=work=baker=now()+6e6")

    # 첫 접속과 새로고침, 3분이 안 되는 공백에는 쌓이지 않는다.
    assert page.evaluate("Rest.amount()") == 0
    road(page, "#to-rest")
    assert page.locator(".rest-take").is_disabled()
    away(150)
    assert page.evaluate("Rest.amount()") == 0 and not page.locator("#rest[open]").count()

    # 한 시간을 쉬면 초당 수확량의 20%가 쌓이고 받은 만큼만 도토리가 늘어난다.
    away(3600)
    page.wait_for_selector("#rest[open]")
    assert "1시간 쉬었어요" in page.locator(".rest-words").inner_text()
    n = page.evaluate("Rest.amount()")
    assert abs(n - page.evaluate("Rest.flow().second") * 0.2 * 3600) <= 2 and n > 20, n
    nuts, harvest = page.evaluate("[S.nuts,Orchard.stats().harvest||0]")
    snap("rest")
    page.locator(".rest-take").dblclick(force=True)
    assert page.evaluate("S.nuts") == nuts + n and page.evaluate("Rest.amount()") == 0
    assert page.evaluate("Orchard.stats().harvest||0") == harvest

    # 다시 접속해도 같은 시간을 두 번 받지 않고, 나눠 쉬어도 창고 시간을 넘지 않는다.
    away(0)
    assert page.evaluate("Rest.amount()") == 0
    away(5400)
    away(5400)
    assert page.evaluate("S.rest.time") == 7200
    assert "가득 찼어요" in page.locator(".rest-crate").inner_text()
    full = page.evaluate("Rest.amount()")
    away(999999)
    assert page.evaluate("Rest.amount()") == full

    # 강화하면 골드를 한 번만 쓰고 창고 시간과 효율이 늘어난다.
    page.evaluate("S.gold=1100;save()")
    page.wait_for_selector(".rest-up button:enabled")
    page.locator(".rest-up button").nth(0).click()
    page.locator(".rest-up button").nth(1).click()
    assert page.evaluate("[S.gold,Rest.room(),Rest.lamp()]") == [0, 4, 25]
    assert page.locator(".rest-up button:disabled").count() == 2

    # 켜 둔 기기가 잠들었다 깨어난 시간도 쉰 시간으로 센다.
    page.locator(".rest-take").click()
    page.click("#rest .grove-close")
    page.evaluate("S.rest.at=now()-1800000")
    page.wait_for_selector("#rest[open]")
    assert 1799 <= page.evaluate("S.rest.time") <= 1803
    # 기기 시계를 뒤로 돌려도 줄어들거나 잘못 쌓이지 않는다.
    before = page.evaluate("Rest.amount()")
    page.evaluate("S.rest.at=now()+9e6")
    page.wait_for_timeout(1300)
    assert page.evaluate("Rest.amount()") == before and page.evaluate("S.rest.at<=now()")
    page.click("#rest .grove-close")
    print("쉰 시간 계산, 중복 지급 방지, 창고 한도, 강화와 절전 복귀 확인")

    # 내 정보의 수치는 실제 게임 계산과 같고 창을 연 채 갱신된다.
    page.evaluate("S.up[0]=0;S.auto=false;S.start=now()-1000;render()")
    page.click("#to-status")
    text = page.locator("#status").inner_text()
    assert "토리" in text and "한 그루 수확량" in text and "칭호" in text
    assert f"{page.evaluate('Rest.flow().second'):.2f}" in page.locator(".stat-tiles").inner_text()
    assert "4개" in page.locator(".stat-lines li").first.inner_text()
    page.evaluate("S.up[0]=2;S.auto=true;Raid.acquire(Object.assign(S,{gold:9999}),0,'buy')")
    page.wait_for_function("document.querySelector('.stat-lines li').innerText.includes('6개')")
    assert "자동 급수기" in page.locator("#status .pairs").inner_text()
    assert "새벽검" in page.locator("#status").inner_text()
    snap("status")
    page.locator(".sheet-actions button").first.click()
    page.wait_for_selector("#wardrobe[open]")
    page.click("#wardrobe .cancel")
    print("내 정보 수치와 실시간 갱신, 바로가기 확인")

    # 체험용 친구 창에서 상태 표시와 입력 확인을 본다.
    road(page, "#to-friends")
    page.wait_for_selector(".pal.online")
    text = page.locator("#friends").inner_text()
    assert "접속 중" in text and "3시간 전 접속" in text and "2일 전 접속" in text
    assert page.locator(".pal-hello").count() == 1 and page.locator("#to-pals .dot").inner_text() == "1"
    page.click("#friends [data-page=add]")
    page.fill("#friend-code", "abc")
    page.click(".add-pal button")
    assert "8자리" in page.locator(".pal-message").inner_text()
    page.fill("#friend-code", "try-acrn2")
    page.click(".add-pal button")
    page.wait_for_function("document.querySelector('.pal-message').innerText.includes('내 코드')")
    page.click("#friends [data-page=list]")
    page.locator(".pal.asking .green").click()
    page.wait_for_function("document.querySelectorAll('.pal.online').length===2")
    snap("friends")
    assert not errors, errors
    print("친구 상태 문구, 코드 확인과 요청 수락 확인")
    browser.close()
