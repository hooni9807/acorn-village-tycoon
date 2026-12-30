"""에뮬레이터에서 운영자 화면의 노출, 수정과 반영, 입력 확인을 검사한다."""
import json
import os
import shutil
from pathlib import Path
from urllib.request import Request, urlopen
from uuid import uuid4
from playwright.sync_api import sync_playwright
from session import login, ready

url = os.getenv("GAME_URL", "http://127.0.0.1:3000/?emulator=1")


def console(path, method="GET", value=None):
    data = json.dumps(value).encode() if method == "PUT" else None
    address = f"http://127.0.0.1:9000/{path}.json?ns=demo-acorn-default-rtdb"
    with urlopen(Request(address, data, {"Authorization": "Bearer owner"}, method=method)) as r:
        return json.load(r)


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME_PATH") or shutil.which("chromium"))
    errors = []

    def player(name):
        page = browser.new_context(viewport=dict(width=390, height=844)).new_page()
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.set_default_timeout(12000)
        page.goto(url)
        page.wait_for_selector("#google:enabled")
        login(page, f"{name}-{uuid4().hex[:8]}@example.test")
        page.click("#forest .flex button:last-child")
        page.evaluate("arrival=work=baker=now()+6e6")
        page.wait_for_function("Friends.me()")
        return page, page.evaluate("Friends.me().code")

    def snap(page, name):
        if os.getenv("CAPTURE"):
            page.screenshot(path=Path(os.environ["CAPTURE"]) / (name + ".png"))

    boss, code = player("boss")
    guest, other = player("guest")
    # 일반 계정에는 버튼이 없다.
    for page in (boss, guest):
        page.click("#account-open")
        page.wait_for_timeout(500)
        assert not page.locator("#to-admin").count()
        page.click("#close-profile")
    uid = console("friendCodes/" + code)
    console("admins/" + uid, "PUT", True)
    boss.reload()
    ready(boss)
    boss.evaluate("arrival=work=baker=now()+6e6")
    boss.wait_for_selector("#to-admin", state="attached")
    boss.click("#account-open")
    snap(boss, "admin-0")
    boss.click("#to-admin")

    def pick(value):
        boss.wait_for_selector(".admin-person")
        if boss.locator(".admin-search").count():
            boss.fill(".admin-search", value)
        boss.locator(".admin-person", has_text=value[:4] + " " + value[4:]).click()

    field = lambda key: boss.locator("#admin-" + key)
    save = boss.locator(".admin-bar .green")
    note = lambda text: boss.wait_for_function("t=>document.querySelector('.admin-bar p').innerText.includes(t)", arg=text)

    # 다른 사람의 켜 둔 게임에 반영된다.
    pick(other)
    assert save.is_disabled() and field("골드").input_value() == "120"
    field("도토리").fill("1,500")
    boss.get_by_label("골드 1,000 더하기").click()
    field("칭호").select_option(label="단골 상인")
    field("창고단계").select_option(label="8시간")
    # 입력하는 동안 상대의 숫자가 바뀌어도 쓰던 값은 남는다.
    guest.evaluate("S.cookies=6;save()")
    boss.wait_for_function("document.querySelector('#admin-쿠키').value==='6'")
    assert field("도토리").input_value() == "1,500" and save.inner_text() == "4개 저장"
    snap(boss, "admin-1")
    for i, (width, height) in enumerate(((320, 600), (844, 390), (1280, 800), (390, 844))):
        boss.set_viewport_size(dict(width=width, height=height))
        # 입력칸이 카드 밖으로 잘리지 않는다.
        assert boss.evaluate("""[...document.querySelectorAll('#admin :is(input,select,button)')].every(e=>{
            const a=e.getBoundingClientRect(),b=(e.closest('.stat-group')||e.closest('#admin')).getBoundingClientRect();
            return a.left>=b.left&&a.right<=b.right})"""), width
        snap(boss, f"admin-s{i}")
    boss.set_viewport_size(dict(width=390, height=844))
    save.click()
    guest.wait_for_function("S.nuts===1500&&S.gold===1120&&Awards.equipped()===9&&Rest.room()===8")
    note("게임에 반영됐어요")
    snap(boss, "admin-2")
    print("운영자에게만 버튼 노출, 다른 숲지기의 숫자와 칭호 반영 확인")

    # 잘못된 값은 저장할 수 없고 되돌릴 수 있다.
    field("도토리").fill("많이")
    note("숫자만")
    assert save.is_disabled()
    field("도토리").fill("99999999999")
    assert save.is_disabled()
    boss.locator(".admin-bar button").first.click()
    assert field("도토리").input_value() == "1,500"

    # 꺼 둔 게임은 기다렸다가 다음 접속에 반영한다.
    guest.wait_for_timeout(5500)
    guest.goto("about:blank")
    field("도토리").fill("7")
    save.click()
    note("게임을 켜면")
    boss.wait_for_selector(".admin-person em")
    guest.goto(url)
    ready(guest)
    guest.wait_for_function("S.nuts===7")
    note("반영됐어요")

    # 자기 숫자도 고칠 수 있다.
    pick(code)
    field("골드").fill("4321")
    save.click()
    boss.wait_for_function("S.gold===4321")
    # 권한을 거두면 저장이 거절되고 다음 접속부터 버튼이 사라진다.
    console("admins/" + uid, "DELETE")
    boss.wait_for_function("document.querySelector('#admin').innerText.includes('권한')")
    assert boss.evaluate("S.gold") == 4321
    boss.reload()
    ready(boss)
    boss.wait_for_timeout(800)
    assert not boss.locator("#to-admin").count()
    assert not errors, errors
    print("입력 확인, 꺼 둔 게임의 반영 대기, 권한 회수 확인")
    browser.close()
