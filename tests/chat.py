"""두 명이 채널 방에서 실시간으로 대화한다. 말풍선, 안 읽은 말, 스티커, 가리기, 전투 중 대화와 퇴장을 확인한다."""
import os, shutil
from uuid import uuid4
from playwright.sync_api import sync_playwright
from session import login

url = os.getenv("GAME_URL", "http://127.0.0.1:3000/")
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME_PATH") or shutil.which("chromium"))
    errors, tag = [], uuid4().hex[:8]

    def player(name, w, h):
        p = browser.new_context(viewport=dict(width=w, height=h), reduced_motion="reduce").new_page()
        p.on("pageerror", lambda e: errors.append(str(e)))
        p.set_default_timeout(12000)
        p.goto(url)
        login(p, f"{name}-{tag}@example.test") if "emulator" in url else login(p)
        p.click("#forest .flex button:last-child")
        p.evaluate("arrival=work=baker=now()+6e6;Raid.acquire(S,0,'buy');save()")
        p.click("#to-party")
        p.wait_for_selector(".new-room:enabled")
        return p

    def write(p, text):
        p.fill(".ch-form input", text)
        p.keyboard.press("Enter")

    def heard(p, text):
        p.wait_for_function("t=>document.querySelector('.ch-log').innerText.includes(t)", arg=text)

    a, b = player("a", 390, 844), player("b", 1000, 700)
    a.click(".new-room")
    a.click(".activity-hunt")
    a.click(".create-room")
    a.wait_for_selector(".party-seat.mine")
    # 말할 상대가 오기 전에는 단추가 보이지 않는다.
    assert a.locator(".ch-knob:visible").count() == 0
    b.locator(".enter:enabled").last.click()
    b.wait_for_selector(".party-seat.mine")
    a.wait_for_selector(".ch-knob:visible")

    # 접어 둔 친구에게는 알림이 뜨고, 심한 말과 주소는 가려진다.
    b.click(".ch-knob")
    write(b, "안녕하세요 <b>굵게</b>")
    a.wait_for_selector(".ch-toast")
    assert "<b>굵게</b>" in a.inner_text(".ch-toast") and a.inner_text(".ch-knob .dot") == "1"
    a.click(".ch-knob")
    assert a.locator(".ch-knob:visible").count() == 0
    heard(a, "님이 왔어요")
    write(a, "시발 https://evil.example.com 가요")
    heard(b, "●● (주소) 가요")
    # 방 화면이 다시 그려져도 쓰던 글과 커서가 남는다.
    a.fill(".ch-form input", "쓰는 중")
    b.click(".ready-up")
    a.wait_for_selector(".start-room:enabled")
    assert a.evaluate("document.activeElement.value") == "쓰는 중"
    a.fill(".ch-form input", "")

    # 스티커와 빠른 말
    b.click(".ch-smile")
    b.locator(".ch-stickers button").nth(2).click()
    a.wait_for_selector(".ch-row:not(.mine) .ch-said.ch-sticker svg")
    for i in range(3):
        b.locator(".ch-quick button").nth(i).click()
        heard(a, b.locator(".ch-quick button").nth(i).inner_text())
        b.wait_for_timeout(100)

    # 가린 친구의 말은 보이지 않고, 다시 누르면 보인다.
    a.locator(".ch-person").first.click()
    assert a.locator(".ch-row:not(.mine)").count() == 0
    write(b, "가려진 말")
    heard(b, "가려진 말")
    a.wait_for_timeout(900)
    assert "가려진 말" not in a.inner_text(".ch-log")
    a.locator(".ch-person").first.click()
    heard(a, "가려진 말")
    a.keyboard.press("Escape")
    assert a.locator(".ch-sheet:visible").count() == 0 and a.locator("#party[open]").count() == 1

    # 출발한 뒤에는 광장에서 말한 캐릭터의 머리 위에 말풍선이 뜬다.
    b.click(".ch-close")
    a.click(".start-room:enabled")
    for p in (a, b):
        p.wait_for_selector(".party-modes")
        p.click(".mode-fair")
    b.wait_for_selector(".walker:not(.self)")
    a.click(".talk-open")
    write(a, "여기 봐요")
    b.wait_for_selector(".walker:not(.self) .ch-bubble")
    assert b.inner_text(".walker:not(.self) .ch-bubble") == "여기 봐요"
    a.click(".ch-close")

    # 전투 창 위로 대화창이 따라오고, 말한 영웅에게 말풍선이 뜬다.
    for p in (a, b):
        p.click(".mode-hunt")
    a.click(".boss-camp button")
    a.click(".la-acts .la-big")
    b.wait_for_selector("#lair[open] .la-crew")
    b.click(".la-acts .la-big:enabled")
    for p in (a, b):
        p.wait_for_selector(".la-menu,.la-queue")
        assert p.evaluate("document.querySelector('#chat').parentNode.id") == "lair"
    b.click(".ch-knob")
    write(b, "약점을 노려요")
    a.wait_for_selector(".la-hero:not(.me) .ch-bubble")
    assert a.locator(".ch-toast").count() == 0

    # 모든 창을 닫아도 마을에서 이어지고, 방을 나가면 사라진다.
    for p in (a, b):
        p.evaluate("document.querySelectorAll('dialog[open]').forEach(d=>d.close())")
        p.wait_for_function("document.querySelector('#chat').parentNode===document.body")
    knob = a.locator(".ch-knob")
    box = knob.bounding_box()
    a.mouse.move(box["x"] + 20, box["y"] + 20)
    a.mouse.down()
    a.mouse.move(60, 200, steps=4)
    a.mouse.up()
    assert knob.bounding_box()["x"] < 20 and a.locator(".ch-sheet:visible").count() == 0
    b.evaluate("leaveChannel()")
    b.wait_for_function("!Chat.has('room')")
    knob.click()
    heard(a, "님이 떠났어요")
    a.evaluate("leaveChannel()")
    a.wait_for_function("!Chat.has('room')")
    assert not errors, errors
    print("실시간 대화, 알림과 말풍선, 스티커, 말 가리기, 전투 중 대화, 단추 옮기기와 퇴장 확인")
    browser.close()
