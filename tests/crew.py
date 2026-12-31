"""네 명이 협동 토벌에 나서 턴제 전투, 자리를 비운 친구 건너뛰기, 중도 퇴장, 공동 보상을 확인한다."""
import os, shutil
from playwright.sync_api import sync_playwright
from session import fight, login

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
        p.evaluate("arrival=now()+600000;Raid.acquire(S,0,'buy');Raid.stats=(o=>R=>({...o(R),attack:160,defense:200,max:400}))(Raid.stats);save();render()")
        p.click("#to-party")
        p.wait_for_selector(".new-room:enabled")
        return p
    team = [player(390, 844), player(880, 710), player(390, 700), player(360, 640)]
    host, second, *rest = team
    host.click(".new-room")
    host.click(".activity-hunt")
    host.click(".create-room")
    host.wait_for_selector(".party-seat.mine")
    for i, p in enumerate(team[1:]):
        p.locator(".enter:enabled").filter(has_text="협동 토벌").first.click()
        p.click(".ready-up")
        host.wait_for_function("n=>document.querySelectorAll('.party-seat:not(.vacant)').length===n", arg=i + 2)
    host.wait_for_selector(".start-room:enabled")
    if shots: host.screenshot(path=shots + "/crew-wait.png")
    before = [p.evaluate("S.gold") for p in team]
    host.click(".start-room")
    host.click(".boss-camp button:enabled")
    host.click(".la-acts .la-big")
    for p in team[1:]:
        p.wait_for_selector("#lair[open] .la-crew")
        p.click(".la-acts .la-big:enabled")
    for p in team:
        p.wait_for_selector(".la-menu,.la-wait")
        assert p.evaluate("Object.keys(Lair.state().team).length===4&&Lair.state().boss===6&&!Lair.state().solo")
        assert p.locator(".la-hero").count() == 4
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
    if shots: host.screenshot(path=shots + "/crew-battle.png")
    fight(team[:3], 2)
    # 고르지 않는 친구는 시간이 지나면 건너뛴다. 두 명이 나가도 전투는 이어진다.
    for p in rest:
        p.evaluate("document.querySelector('#lair').close()")
        p.click("#party .exit")
        p.wait_for_selector(".new-room")
    host.wait_for_function("Lair.state().round>=2", timeout=45000)
    n = host.evaluate("Lair.state().round")
    for k in range(n, n + 18):
        for p in (host, second):
            p.wait_for_function(f"Lair.state().stage==='over'||(Lair.state().round>={k}&&!Lair.busy()&&document.querySelector('.la-menu,.la-wait'))", timeout=45000)
        if host.evaluate("Lair.state().stage") == "over": break
        for p in (host, second):
            if p.locator(".la-menu").count():
                p.click(".m-fight")
                p.locator(".la-moves button:enabled").first.click()
    for p, gold in ((host, before[0]), (second, before[1])):
        p.wait_for_function("S.teamWins===1&&S.lair.guard[0]===1")
        assert p.evaluate("S.gold") == gold + 80 and p.evaluate("S.raid.shards") >= 1
        p.wait_for_selector(".la-podium")
        p.evaluate("document.querySelector('#lair').close()")
        p.click("#party .exit")
        p.wait_for_selector(".new-room")
    assert not errors, errors
    print("네 명 턴제 전투, 자리를 비운 친구 건너뛰기, 중도 퇴장 뒤 이어 싸우기, 공동 보상 확인")
