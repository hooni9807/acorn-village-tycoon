"""보스 원정: 혼자 하는 원정, 두 명의 원정, 전투 장면과 보상을 확인한다. 시연 서버와 에뮬레이터 어디서나 돌아간다."""
import os, shutil
from playwright.sync_api import sync_playwright
from session import READY, login, ready, seat

url = os.getenv("GAME_URL", "http://127.0.0.1:3000/")
shots = os.getenv("CAPTURE")
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME_PATH") or shutil.which("chromium"))
    errors = []

    def player(w, h, motion="reduce"):
        page = browser.new_page(viewport=dict(width=w, height=h), reduced_motion=motion)
        page.on("pageerror", lambda e: errors.append((e.stack or str(e))[:400]))
        page.set_default_timeout(25000)
        page.goto(url)
        login(page)
        page.evaluate("document.querySelectorAll('dialog[open]').forEach(d=>d.close())")
        page.evaluate("""()=>{S.raid.potions=4;S.gold=5000
          const pick=k=>Raid.gear.findIndex(g=>g.crafted&&g.kind===k);
          for(const i of [pick('hammer'),pick('spear'),pick('bow')]) Raid.give(S.raid,i);Raid.equip(S.raid,pick('spear'))
          dispatchEvent(new Event('outfit'));save();render()}""")
        page.evaluate("Lair.ready")
        return page

    # 혼자서도 갖춘 만큼 끝까지 싸워 이길 수 있다.
    solo = player(390, 844)
    solo.evaluate("S.raid.materials.tonic=1;S.raid.materials.dew=1;Lair.show(0)")
    assert "혼자서도" in solo.locator(".la-head").inner_text()
    assert solo.evaluate("Lair.unlocked(1)") is False
    gold = solo.evaluate("S.gold")
    solo.evaluate("window.realStats=Raid.stats;Raid.stats=R=>({...realStats(R),attack:42,defense:60,max:420});0")
    solo.click(".la-solo")
    solo.wait_for_selector(".la-menu")
    solo.click(".m-fight")
    assert solo.locator(".la-moves button").count() == 4
    solo.click(".la-back")
    solo.click(".m-bag")
    # 가방에는 세 가지 물약이 모두 있고, 쓰면 하나씩 줄어든다.
    assert solo.locator(".la-pouch button:enabled").count() == 3
    solo.locator(".la-pouch button").nth(1).click()
    solo.wait_for_function("Lair.state().round===2")
    assert solo.evaluate("[S.raid.potions,S.raid.materials.tonic,S.raid.materials.dew].join()") == "4,0,1"
    # 뒤로 가기나 Esc를 잘못 눌러도 전투가 닫히지 않고 쉴지 먼저 묻는다.
    solo.wait_for_selector(".la-menu")
    solo.keyboard.press("Escape")
    solo.wait_for_selector(".la-pause")
    assert solo.locator("#lair[open]").count()
    solo.get_by_role("button", name="계속 싸우기").click()
    assert not solo.locator(".la-pause").count()
    # 한 번 눌러서는 포기하지 않는다. 저장하고 나가면 마을에 이어 하기 단추가 뜬다.
    solo.click(".la-exit")
    solo.click(".la-giveup")
    assert solo.evaluate("Lair.state().stage") != "over"
    solo.get_by_role("button", name="저장하고 나가기").click()
    assert not solo.locator("#lair[open]").count()
    solo.evaluate("render()")
    solo.wait_for_selector("#turn-call.waiting")
    solo.reload()
    ready(solo)
    solo.evaluate("window.realStats=Raid.stats;Raid.stats=R=>({...realStats(R),attack:42,defense:60,max:420});Lair.ready")
    solo.click("#turn-call.waiting")
    solo.wait_for_selector(".la-menu")
    assert solo.evaluate("Lair.state().round") == 2
    for n in range(80):
        solo.wait_for_function("Lair.state().stage==='over'||(!Lair.busy()&&document.querySelector('.la-menu'))")
        if solo.evaluate("Lair.state().stage") == "over":
            break
        solo.click(".m-fight")
        solo.locator(".la-moves button:enabled").first.click()
        solo.wait_for_timeout(30)
    solo.wait_for_selector(".la-rank")
    assert solo.evaluate("Lair.state().round") > 12, "폭주하던 12턴을 넘겨도 끝까지 싸운다"
    assert solo.evaluate("Lair.state().end") == "win" and solo.evaluate("S.lair.wins[0]") == 1
    assert solo.evaluate("S.gold") > gold and solo.evaluate("S.lair.paid.length") == 1
    solo.evaluate("render()")
    assert not solo.locator("#turn-call").count()
    solo.close()

    # 두 명: 방을 만들어 원정을 열면 친구 화면에도 뜨고, 이기면 둘 다 재료를 받는다.
    a, b = player(390, 844, "no-preference" if shots else "reduce"), player(1100, 760)
    for p in (a, b):
        p.evaluate("Raid.stats=(o=>R=>({...o(R),attack:400,defense:200,max:900}))(Raid.stats);0")
        p.click("#to-party")
        p.wait_for_selector(".new-room:enabled")
    a.click(".new-room")
    a.click(".activity-boss")
    a.click(".create-room")
    a.wait_for_selector(".party-seat.mine")
    b.locator(".enter").first.click()
    b.click(".ready-up")
    a.click(".start-room:enabled")
    a.wait_for_selector(".boss-camp button:enabled")
    assert a.locator(".party-modes button").count() == 4
    # 친구 머리 위에도 레벨이 보인다.
    a.click(".mode-dungeon")
    a.wait_for_function("document.querySelectorAll('#party .name-tag').length===2")
    a.click(".mode-boss")
    a.click(".boss-camp button")
    a.click(".la-acts .la-big")
    b.wait_for_selector("#lair[open] .la-crew")
    b.click(".la-acts .la-big:enabled")
    for p in (a, b):
        p.wait_for_selector(".la-turns li.now", timeout=30000)
        assert p.locator(".la-hero").count() == 2 and p.locator(".la-hero .name-tag").count() == 2
    if shots:
        a.screenshot(path=f"{shots}/lair-two.png")
        b.screenshot(path=f"{shots}/lair-wide.png")
    # 자리 순서대로 한 사람씩 고르고, 누구 차례인지 얼굴 줄과 명령 칸, 캐릭터에 함께 보인다.
    now = "document.querySelector('.la-turns li.now b').textContent"
    a.wait_for_selector(".la-menu")
    b.wait_for_selector(".la-queue")
    assert a.evaluate(now) == "내 차례" and a.locator("#lair").get_attribute("data-turn") == "me"
    assert b.evaluate(now) == "토리 1 차례" and b.locator("#lair").get_attribute("data-turn") == "pal"
    assert not b.locator(".la-menu").count() and "바로 다음이 내 차례" in b.locator(".la-queue").inner_text()
    assert b.locator(".la-hero.now .la-flag").inner_text() == "고르는 중"
    a.wait_for_function("/^(1\\d|20)초$/.test(document.querySelector('.la-turns li.now em').textContent)")
    a.click(".m-guard")
    a.wait_for_selector(".la-queue")
    assert a.evaluate("[Lair.state().round,Lair.state().turn].join()") == "1,1"
    assert a.locator(".la-turns li.done").count() == 1 and a.locator(".la-hero.guarding").count() == 1
    # 창을 접어 두면 내 차례를 알리는 단추가 뜨고, 누르면 전투로 돌아온다.
    a.wait_for_function("Lair.state().turn==='1'")
    b.wait_for_selector(".la-menu")
    b.evaluate("document.querySelectorAll('dialog[open]').forEach(d=>d.close())")
    b.click("#turn-call")
    b.click(".m-cheer")
    assert not b.locator("#turn-call").count()
    b.click(".la-aim button")
    # 모두 마치면 보스가 때리고 다시 첫 사람의 차례가 된다.
    b.wait_for_function("Lair.state().round===2&&Lair.state().turn==='0'")
    assert b.evaluate("Lair.state().log.map(e=>e.who).slice(0,3).join()") == "0,1,b"
    for p in (a, b):
        seat(p)
    for n in range(2, 25):
        done = False
        for p in (a, b):
            p.wait_for_function(READY, timeout=60000)
            if p.evaluate("Lair.state().stage") == "over":
                done = True
                break
            if p.locator(".la-menu").count():
                p.click(".m-fight")
                # 막힌 갈래와 다 쓴 기술을 피해 첫 번째로 되는 기술을 쓴다.
                k = p.evaluate("""()=>{const l=[...document.querySelectorAll('.la-moves button')].slice(0,3)
                  const i=l.findIndex(b=>!b.disabled&&!b.textContent.includes('막혀'));return Math.max(0,i)}""")
                p.locator(".la-moves button").nth(k).click()
        if done:
            break
    for p in (a, b):
        p.wait_for_function("Lair.state().stage==='over'")
        assert p.evaluate("Lair.state().end") == "win", p.evaluate("JSON.stringify([Lair.state().hp,Lair.state().round])")
        p.wait_for_function("S.lair.wins[0]===1")
        assert p.evaluate("S.raid.materials[Raid.trophies[0][0]]") == 5
        assert p.evaluate("Lair.unlocked(1)")
        p.wait_for_selector(".la-podium", timeout=40000)
    # 다시 열어도 보상은 한 번뿐이다.
    held = a.evaluate("[S.gold,S.lair.paid.length].join()")
    a.keyboard.press("Escape")
    a.evaluate("Lair.show()")
    a.wait_for_timeout(700)
    assert a.evaluate("[S.gold,S.lair.paid.length].join()") == held
    for p in (a, b):
        p.keyboard.press("Escape")
        assert not p.locator("#lair[open]").count()
    assert not errors, errors
    print("혼자 끝까지 이기기, 쉬기와 이어 하기, 물약 세 가지, 두 명 원정, 차례로 고르기와 내 차례 알림, 공동 승리 보상과 다음 보스 해금 확인")
    browser.close()
