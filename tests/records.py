"""에뮬레이터에서 콘솔로 고친 숫자가 켜 둔 게임과 다음 접속에 반영되는지 검사한다."""
import json
import os
import shutil
from urllib.parse import quote
from urllib.request import Request, urlopen
from uuid import uuid4
from playwright.sync_api import sync_playwright
from session import login, ready

url = os.getenv("GAME_URL", "http://127.0.0.1:3000/?emulator=1")


def console(path, method="GET", value=None):
    """콘솔처럼 규칙을 거치지 않는 에뮬레이터 관리자 요청이다."""
    data = json.dumps(value).encode() if method == "PUT" else None
    address = f"http://127.0.0.1:9000/{quote(path)}.json?ns=demo-acorn-default-rtdb"
    with urlopen(Request(address, data, {"Authorization": "Bearer owner"}, method=method)) as r:
        return json.load(r)


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME_PATH") or shutil.which("chromium"))
    page = browser.new_page(viewport=dict(width=390, height=844))
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.set_default_timeout(12000)
    page.goto(url)
    page.wait_for_selector("#google:enabled")
    email = f"r-{uuid4().hex[:8]}@example.test"
    login(page, email)
    quiet = "arrival=work=baker=now()+6e6"
    page.evaluate(quiet)
    page.wait_for_function("Friends.me()")
    uid = console("friendCodes/" + page.evaluate("Friends.me().code"))
    edit = f"players/{uid}/수정"

    def until(check):
        for _ in range(60):
            if check():
                return
            page.wait_for_timeout(200)
        raise AssertionError(console(f"players/{uid}"))

    # 게임의 숫자가 콘솔에 보인다.
    until(lambda: (console(edit) or {}).get("골드") == 120)
    page.evaluate("S.gold=333;save()")
    until(lambda: console(edit)["골드"] == 333)
    until(lambda: console(f"players/{uid}/정보")["닉네임"] == page.evaluate("Friends.me().name"))
    # 처음 이름은 코드가 아니라 읽기 좋은 닉네임이다.
    assert not page.evaluate("Friends.me().name").startswith("숲지기") and " " in page.evaluate("Friends.me().name")

    # 켜 둔 게임이 바로 따라오고 저장까지 된다.
    console(edit + "/골드", "PUT", 5000)
    console(edit + "/도토리", "PUT", "77")
    page.wait_for_function("S.gold===5000&&S.nuts===77")
    assert page.locator("nav .badge").first.inner_text().strip() == "5,000"
    until(lambda: console(f"players/{uid}/확인/도토리") == 77 == console(edit + "/도토리"))
    assert json.loads(console(f"villages/{uid}/payload"))["gold"] == 5000

    # 아직 열지 못한 칭호도 번호를 넣으면 열리고 대표 칭호가 된다.
    console(edit + "/칭호", "PUT", 9)
    page.wait_for_function("Awards.equipped()===9")
    until(lambda: console(f"players/{uid}/확인/칭호") == 9)
    assert page.evaluate("S.cast.includes(8)")

    # 골드가 계속 바뀌는 중에도 콘솔에서 고친 값을 옛 값으로 덮지 않는다.
    page.evaluate("window.spin=setInterval(()=>{S.gold+=1;save()},40)")
    for n in (20000, 40000, 60000):
        console(edit + "/골드", "PUT", n)
        page.wait_for_function("n=>S.gold>=n&&S.gold<n+3000", arg=n)
    page.evaluate("clearInterval(spin)")

    # 잘못된 값과 지운 칸은 게임의 값으로 되돌린다.
    gold = page.evaluate("S.gold")
    console(edit + "/골드", "PUT", "많이")
    console(edit + "/비옥한흙", "PUT", 99)
    console(edit + "/쿠키", "DELETE")
    until(lambda: (console(edit)["골드"], console(edit)["비옥한흙"], console(edit).get("쿠키")) == (gold, 0, 0))
    assert page.evaluate("[S.gold,S.up[0]]") == [gold, 0]
    print("켜 둔 게임에 즉시 반영, 저장, 칭호 선물, 동시 변경과 잘못된 값 처리 확인")

    # 게임을 끈 사이 고친 값은 다음 접속에 들어가고 한 번만 적용된다.
    page.wait_for_timeout(5500)
    page.goto("about:blank")
    console(edit + "/골드", "PUT", 9)
    console(edit + "/창고단계", "PUT", 3)
    page.goto(url)
    ready(page)
    page.evaluate(quiet)
    page.wait_for_function("S.gold===9&&Rest.room()===8")
    until(lambda: console(f"players/{uid}/확인/골드") == 9)
    page.evaluate("S.gold=50;save()")
    until(lambda: console(edit)["골드"] == 50)
    page.wait_for_timeout(300)
    page.reload()
    ready(page)
    page.wait_for_timeout(1500)
    assert page.evaluate("S.gold") == 50
    assert not errors, errors
    print("꺼 둔 동안의 수정과 한 번만 적용 확인")
    browser.close()
