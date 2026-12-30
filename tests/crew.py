"""네 명이 협동 토벌에 나서 인원 보너스, 자리를 비운 친구 대신 이어 치기, 공동 보상을 확인한다."""
import os, shutil
from playwright.sync_api import sync_playwright
from session import login

url = os.getenv("GAME_URL", "http://127.0.0.1:3000/")
shots = os.getenv("CAPTURE")
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME_PATH") or shutil.which("chromium"))
    errors = []
    def player(w, h):
        p = browser.new_context(viewport={"width": w, "height": h}, reduced_motion="reduce").new_page()
        p.on("pageerror", lambda e: errors.append(str(e)))
        p.set_default_timeout(20000)
        p.goto(url)
        login(p)
        p.click("#forest .flex button:last-child")
        p.evaluate("arrival=now()+600000;Raid.acquire(S,0,'buy');save();render()")
        p.click("#to-party")
        p.wait_for_selector(".new-room:enabled")
        return p
    team = [player(390, 844), player(880, 710), player(390, 700), player(360, 640)]
    host, second, *rest = team
    host.click(".new-room")
    host.click(".activity-hunt")
    host.click(".create-room")
    host.wait_for_selector(".party-seat.mine")
    assert "2명 협동" in host.locator(".crew-bonus").inner_text()
    for i, p in enumerate(team[1:]):
        p.locator(".enter:enabled").filter(has_text="협동 토벌").first.click()
        p.click(".ready-up")
        host.wait_for_function("n=>document.querySelectorAll('.party-seat:not(.vacant)').length===n", arg=i + 2)
    host.wait_for_selector(".start-room:enabled")
    text = host.locator(".crew-bonus").inner_text()
    assert "4명 협동" in text and "팀 체력 25" in text and "공격 +2" in text, text
    if shots: host.screenshot(path=shots + "/crew-wait.png")
    before = [p.evaluate("S.gold") for p in team]
    host.click(".start-room")
    for p in team:
        p.wait_for_selector(".strike:enabled")
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
        assert "25 / 25" in p.locator(".team-meter").nth(1).inner_text()
    host.click(".strike")
    second.wait_for_function("document.querySelector('.forecast').textContent.startsWith('2턴')")
    assert "6 / 10" in second.locator(".team-meter").first.inner_text()
    # 아무도 이어받지 않으면 8초 뒤 방금 친 사람이 다시 칠 수 있다.
    assert host.locator(".strike").is_disabled()
    host.wait_for_selector(".strike:enabled")
    assert "이어서 싸울 수 있어요" in host.locator("#party").inner_text()
    if shots: host.screenshot(path=shots + "/crew-battle.png")
    host.click(".strike")
    second.wait_for_function("document.querySelector('.forecast').textContent.startsWith('3턴')")
    second.click(".guard:enabled")
    # 한 번도 치지 않은 친구까지 모두 보상을 받는다.
    for p, gold in zip(team, before):
        p.wait_for_function("S.teamWins===1 && S.raid.shards===1")
        assert p.evaluate("S.gold") == gold + 80
        assert "2단계" in p.locator(".foe-label").inner_text()
        assert "25 / 25" in p.locator(".team-meter").nth(1).inner_text()
    # 두 명이 나가도 함께 출발한 인원의 보너스는 그대로다.
    for p in rest:
        p.click("#party .exit")
        p.wait_for_selector(".new-room")
    host.wait_for_function("document.querySelectorAll('.member').length===2")
    assert "25 / 25" in host.locator(".team-meter").nth(1).inner_text()
    for p in (host, second):
        p.click("#party .exit")
        p.wait_for_selector(".new-room")
    assert not errors, errors
    print("인원 보너스 표시, 이어 치기, 미행동자 포함 공동 보상, 중도 퇴장 뒤 보너스 유지 확인")
