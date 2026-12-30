"""에뮬레이터에서 저장 충돌 보호, 방장 재접속, 진행 중인 방 재입장을 검사한다."""
import json
import os
import shutil
from uuid import uuid4
from playwright.sync_api import sync_playwright
from session import login, ready

url = os.getenv("GAME_URL", "http://127.0.0.1:3000/?emulator=1")
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME_PATH") or shutil.which("chromium"))
    errors = []

    def player(email):
        page = browser.new_context(viewport=dict(width=390, height=844)).new_page()
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.set_default_timeout(15000)
        page.goto(url)
        page.wait_for_selector("#google:enabled")
        login(page, email)
        if page.locator("#forest[open]").count():
            page.click("#forest .flex button:last-child")
        page.evaluate("arrival=now()+600000")
        return page

    def saved(page):
        page.wait_for_selector("#account-open[data-state=ready]")

    tag = uuid4().hex[:8]
    a = player(f"a-{tag}@example.test")
    saved(a)
    # 오프라인 기록이 남은 채 다른 기기가 먼저 저장하면 선택할 때까지 두 기록을 모두 지킨다.
    a.context.set_offline(True)
    a.wait_for_selector("#account-open[data-state=offline]")
    a.evaluate("S.gold=777;save()")
    key = a.evaluate("Object.keys(localStorage).find(k=>k.startsWith('village:pending:'))")
    stale = a.evaluate("k=>localStorage[k]", key)
    a.evaluate("villageAccount.paused=true")
    other = player(f"a-{tag}@example.test")
    other.evaluate("S.gold=5000;save()")
    saved(other)
    other.context.close()
    a.context.set_offline(False)
    a.wait_for_selector("#blocked[open]")
    for _ in range(4):
        a.keyboard.press("Escape")
        a.wait_for_timeout(60)
    a.wait_for_selector("#blocked[open]")
    a.evaluate("([k,v])=>localStorage[k]=v", [key, stale])
    a.reload()
    a.wait_for_selector("#blocked[open]")
    assert json.loads(a.evaluate("k=>localStorage[k]", key))["payload"] == json.loads(stale)["payload"]
    with a.expect_download() as file:
        a.click("#backup")
    assert json.load(open(file.value.path()))["gold"] == 777
    a.click("#restore")
    ready(a)
    assert a.evaluate("S.gold") == 5000
    a.evaluate("arrival=now()+600000")
    print("저장 충돌 창 유지, 기기 기록 보존과 내려받기, 서버 기록 불러오기 확인")

    # 혼자 기다리던 방장이 끊겼다 돌아와도 같은 방과 초대 링크를 쓴다.
    a.click("#to-party")
    a.wait_for_selector(".new-room:enabled")
    a.click(".new-room")
    a.click(".activity-dungeon")
    a.click(".create-room")
    a.wait_for_selector(".start-room")
    before = a.locator("#party h2").inner_text()
    b = player(f"b-{tag}@example.test")
    b.click("#to-party")
    row = b.locator(".enter").filter(has_text="수정 던전")
    row.first.wait_for()
    a.context.set_offline(True)
    a.wait_for_selector("#account-open[data-state=offline]")
    row.first.wait_for(state="detached", timeout=90000)
    a.context.set_offline(False)
    row.first.wait_for()
    a.wait_for_selector(".start-room")
    assert a.locator("#party h2").inner_text() == before
    print("방장 재접속 뒤 같은 방 유지 확인")

    # 진행 중 새로고침한 참가자는 자기 자리로 돌아오고, 새 참가자는 들어올 수 없다.
    row.first.click()
    b.click(".ready-up")
    a.click(".start-room:enabled")
    for p in (a, b):
        p.wait_for_selector(".mine-card")
    c = player(f"c-{tag}@example.test")
    c.click("#to-party")
    c.locator(".enter").filter(has_text="수정 던전").first.wait_for()
    assert c.locator(".enter").filter(has_text="수정 던전").first.is_disabled()
    b.reload()
    ready(b)
    b.click("#to-party")
    b.locator(".enter:enabled").filter(has_text="돌아가기").first.click()
    b.wait_for_selector(".mine-card")
    a.wait_for_selector(".walker:not(.self)")
    # 직접 나간 방에는 다시 들어갈 수 없다.
    b.click("#party .exit")
    b.wait_for_selector(".enter:disabled")
    a.click("#party .exit")
    assert not errors, errors
    print("진행 중 재입장, 새 참가자 제한, 직접 퇴장 확인")
    browser.close()
