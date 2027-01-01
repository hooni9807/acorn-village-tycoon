"""에뮬레이터에서 두 계정의 친구 요청, 접속 상태와 마지막 접속 시각, 읽기 권한을 검사한다."""
import os
import shutil
from uuid import uuid4
from playwright.sync_api import sync_playwright
from session import login, ready, road

url = os.getenv("GAME_URL", "http://127.0.0.1:3000/?emulator=1")
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME_PATH") or shutil.which("chromium"))
    errors = []
    tag = uuid4().hex[:8]

    def player(name):
        page = browser.new_context(viewport=dict(width=390, height=844)).new_page()
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.set_default_timeout(12000)
        page.goto(url)
        page.wait_for_selector("#google:enabled")
        login(page, f"{name}-{tag}@example.test")
        page.evaluate("arrival=now()+6e6")
        page.click("#to-pals")
        page.click("#friends [data-page=add]")
        page.wait_for_selector(".code-line output")
        return page

    code = lambda p: p.evaluate("Friends.me().code")

    def message(p, text):
        p.wait_for_function("t=>document.querySelector('.pal-message')?.innerText.includes(t)", arg=text)

    def tab(p, name):
        p.click(f"#friends [data-page={name}]")

    def ask(p, value):
        if not p.locator("#friend-code").count():
            tab(p, "add")
        p.fill("#friend-code", value)
        p.click(".add-pal button")

    a, b, c = player("a"), player("b"), player("c")
    assert len({code(a), code(b), code(c)}) == 3

    # 없는 코드와 내 코드는 거절한다. 요청 전에는 이름과 접속 상태를 보여 주지 않는다.
    ask(a, "ZZZZZZZ2")
    message(a, "없어요")
    ask(a, code(a))
    message(a, "내 코드")
    a.click(".rename")
    a.fill("#friend-name", "숲속토리")
    a.press("#friend-name", "Enter")
    message(a, "‘숲속토리’ 이름으로")
    ask(a, code(b).lower())
    message(a, "요청을 보냈어요")
    a.wait_for_selector(".pal.waiting")
    tab(a, "list")
    assert not a.locator(".pal.online, .pal.away").count()

    # 친구 창을 닫아 둔 사이에 온 요청도 알려 주고, 창을 열면 수락 버튼이 바로 보인다.
    c.reload()
    ready(c)
    c.evaluate("arrival=now()+6e6")
    c.wait_for_function("Friends.me()")
    c.wait_for_timeout(1000)
    ask(a, c.evaluate("Friends.me().code"))
    c.wait_for_function("['#to-friends .dot','#to-pals .dot:not(.calm)'].every(q=>document.querySelector(q)?.textContent==='1')")
    c.click("#to-pals")
    assert c.locator(".pal.asking").count() == 1
    assert c.locator(".pal.asking .green").inner_text() == "수락"
    c.locator(".pal.asking button").nth(1).click()
    c.wait_for_selector(".pal.asking", state="detached")

    # 거절한 요청은 양쪽에서 사라지고 다시 요청할 수 있다. 쓰던 글자는 갱신 중에도 남는다.
    b.fill("#friend-code", "ABC")
    b.wait_for_selector(".pal-tabs .dot")
    assert b.input_value("#friend-code") == "ABC"
    tab(b, "list")
    assert "숲속토리" in b.locator(".pal.asking").inner_text()
    b.locator(".pal.asking button").nth(1).click()
    tab(a, "add")
    a.wait_for_function("!document.querySelector('.pal.waiting')")
    ask(a, code(b))
    b.locator(".pal.asking .green").click()
    for p in (a, b):
        tab(p, "list")
        p.wait_for_selector(".pal.online .pal-status")
        assert p.locator(".pal-hello").count() == 1 and "접속 중 1명" in p.locator(".pal-live").inner_text()
        assert p.locator(".pal.online .pal-status").inner_text() == "접속 중"
    assert not a.locator(".pal.waiting").count() and not b.locator(".pal.asking").count()
    # 서로 요청하면 수락 없이 바로 친구가 된다.
    mine = a.evaluate("Friends.me().code")
    ask(c, mine)
    a.wait_for_selector(".pal.asking")
    ask(a, c.evaluate("Friends.me().code"))
    message(a, "바로 친구")
    tab(a, "list")
    tab(c, "list")
    c.wait_for_selector(".pal.online")
    print("코드 등록, 거절과 재요청, 수락, 맞요청 확인")

    # 두 번째 탭을 닫아도 접속 중이고, 모두 닫으면 마지막 접속 시각이 남는다.
    second = b.context.new_page()
    second.goto(url)
    ready(second)
    second.evaluate("arrival=now()+6e6")
    road(second, "#to-friends")
    second.wait_for_selector(".pal.online")
    second.wait_for_timeout(600)
    b.close()
    a.wait_for_timeout(1500)
    assert a.locator(".pal.online").count() == 2
    second.context.close()
    a.wait_for_selector(".pal.away")
    assert a.locator(".pal.away .pal-status").inner_text() == "방금 전 접속"
    a.evaluate("(()=>{const real=Date.now;Date.now=()=>real()+3*3600e3+5e3})()")
    a.wait_for_function("document.querySelector('.pal.away .pal-status')?.innerText==='3시간 전 접속'")
    print("여러 탭의 접속 상태와 몇 시간 전 접속 표시 확인")

    # 로그아웃하면 곧바로 오프라인이 된다.
    c.click("#friends .grove-close")
    c.click("#account-open")
    c.click("#logout")
    c.wait_for_selector("#google:enabled")
    a.wait_for_function("document.querySelectorAll('.pal.away').length===2")
    # 삭제는 한 번 더 확인하고 상대 목록에서도 지운다.
    a.locator(".pal-more").first.click()
    a.locator(".pal .danger").click()
    a.wait_for_function("document.querySelectorAll('.pal.away').length===1")
    assert not errors, errors
    print("로그아웃 상태 반영과 친구 삭제 확인")
    browser.close()
