"""캐릭터 해금, 미리 보기, 중복 결제 방지, 이전 마을 전환과 저장을 검사한다."""
import os
import shutil
from pathlib import Path
from playwright.sync_api import sync_playwright
from session import login, ready

url = os.getenv("GAME_URL", "http://127.0.0.1:3000/")
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME_PATH") or shutil.which("chromium"))
    page = browser.new_page(viewport=dict(width=390, height=844))
    page.set_default_timeout(7000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(url)
    login(page)
    page.click("#forest .flex button:last-child")
    page.evaluate("arrival=now()+600000")

    def snap(name):
        if os.getenv("CAPTURE"):
            page.wait_for_timeout(250)
            page.screenshot(path=Path(os.environ["CAPTURE"]) / (name + ".png"))

    def restart(change):
        """저장 기록을 바꾼 뒤 다시 접속한다."""
        page.evaluate(change + ";save()")
        page.wait_for_timeout(200)
        page.reload()
        ready(page)
        page.evaluate("arrival=now()+600000")

    apply = page.locator("#wardrobe .apply")
    avatar = lambda i: page.locator(f"#wardrobe [data-cast='{i}']")

    # 새 마을은 토리만 열려 있고 잠긴 캐릭터도 미리 볼 수 있다.
    page.click("#my-actor")
    assert page.locator(".avatar.locked").count() == 9
    assert "locked" not in avatar(0).get_attribute("class")
    # 바꾼 것이 없으면 저장할 수 없고, 지금 쓰는 캐릭터에 표시가 있다.
    assert apply.is_disabled() and page.locator(".using:visible").inner_text() == "사용 중"
    snap("cast-start")
    page.click(".closet-tabs button:last-child")
    assert page.locator(".cast").is_hidden() and page.locator(".trim .actor").count() == 8
    page.locator(".trim").nth(2).click()
    assert apply.inner_text() == "이 옷으로 갈아입기"
    snap("cast-wear")
    page.locator(".trim").nth(1).click()
    assert apply.is_disabled()
    page.click(".closet-tabs button:first-child")
    avatar(8).click()
    page.locator(".turn").nth(1).click()
    assert page.locator(".model .actor").get_attribute("data-dir") == "up"
    page.locator(".demo").nth(1).click()
    assert page.locator(".model .actor").get_attribute("data-pose") == "mine"
    assert "주문 납품 0/10" in page.locator(".unlock").inner_text()
    assert "600골드로 바로" in page.locator(".unlock").inner_text()
    assert apply.is_disabled() and "480골드 부족" in apply.inner_text()
    assert page.locator("#wardrobe .options").is_hidden()
    snap("cast-locked")

    # 진행도와 골드는 창을 연 채로 갱신되고 미리 보기 동작은 끊기지 않는다.
    page.evaluate("S.sold=4;S.gold=1000;document.querySelector('.model .actor').kept=true")
    page.wait_for_function("document.querySelector('.unlock').innerText.includes('4/10')")
    assert page.evaluate("document.querySelector('.model .actor').kept")

    # 두 번 연달아 눌러도 결제하지 않고, 취소하면 골드가 그대로 남는다.
    apply.dblclick()
    assert page.evaluate("S.gold") == 1000
    assert "400골드가 남아요" in page.locator(".unlock").inner_text()
    snap("cast-confirm")
    page.click("#wardrobe .back")
    assert page.evaluate("S.gold") == 1000 and "600골드로 해금" in apply.inner_text()

    # 확인 뒤에는 한 번만 결제한다.
    apply.click()
    page.wait_for_timeout(500)
    page.evaluate("const b=document.querySelector('#wardrobe .apply');b.click()")
    assert page.evaluate("[S.gold,S.cast]") == [400, [8]]
    assert apply.inner_text() == "보리로 바꾸기"
    assert page.locator(".cast-own .avatar").count() == 2
    snap("cast-paid")
    apply.click()
    assert page.evaluate("S.partyIcon") == 8

    # 확인 화면을 보는 사이 업적을 달성하면 골드를 쓰지 않는다.
    page.click("#my-actor")
    avatar(4).click()
    page.evaluate("S.gold=900")
    page.wait_for_selector("#wardrobe .apply:enabled")
    apply.click()
    page.wait_for_timeout(500)
    page.evaluate("Orchard.stats().prevent=5;document.querySelector('#wardrobe .apply').click()")
    assert page.evaluate("[S.gold,S.cast]") == [900, [8, 4]]
    page.click("#wardrobe .cancel")

    # 잠긴 캐릭터를 쓰던 이전 마을은 의상을 유지한 채 토리로 바뀐다.
    restart("delete S.cast;Orchard.stats().prevent=0;S.partyIcon=9;S.wear='431'")
    assert page.evaluate("[S.partyIcon,S.wear,Actors.profile().icon]") == [0, "431", "0"]
    # 이미 달성한 업적은 인정하고 쓰던 캐릭터도 유지한다.
    restart("delete S.cast;S.sold=12;S.partyIcon=8")
    assert page.evaluate("[S.partyIcon,S.cast,Actors.profile().icon]") == [8, [8], "8"]
    assert page.get_attribute("#my-actor", "aria-label").startswith("보리")
    # 골드로 연 캐릭터는 다시 접속해도 남는다.
    restart("S.cast=[8,1];S.partyIcon=1")
    assert page.evaluate("[S.partyIcon,S.cast]") == [1, [8, 1]]
    # 망가진 값은 기본 캐릭터로 처리한다.
    restart("S.sold=0;S.cast='x';S.partyIcon='length'")
    assert page.evaluate("Actors.profile().icon") == "0"

    for width, height in [(320, 568), (390, 844), (1100, 800)]:
        page.set_viewport_size(dict(width=width, height=height))
        page.click("#my-actor")
        avatar(9).click()
        assert page.evaluate("(w=>w.scrollWidth<=w.clientWidth+1)(document.querySelector('#wardrobe'))")
        snap(f"cast-{width}")
        page.click("#wardrobe .cancel")
    page.evaluate("S.sold=3;document.querySelector('#titles').click();document.querySelectorAll('.honor-tabs button')[2].click()")
    snap("cast-honors")
    assert "보리 해금" in page.locator("#honors").inner_text()
    assert not errors, errors
    print("기본 캐릭터, 잠금 미리 보기, 진행도, 결제 확인, 업적 우선, 이전 마을 전환, 저장 확인")
    browser.close()
