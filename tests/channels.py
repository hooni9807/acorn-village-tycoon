"""독립된 브라우저 저장소로 두 명이 같은 채널에 접속한다. 시연 서버 또는 로컬 에뮬레이터에서 실행한다."""
import os, shutil
from playwright.sync_api import sync_playwright
from session import fight, login

url = os.getenv("GAME_URL", "http://127.0.0.1:3000/")
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME_PATH') or shutil.which('chromium'))
    errors=[]
    def player(w,h):
        p=browser.new_page(viewport={'width':w,'height':h}, reduced_motion='reduce')
        p.on('pageerror', lambda e: (errors.append(str(e)),print('error',e)))
        p.on('console', lambda e: print(e.text[:150]) if e.type in ['error','warning'] else None)
        p.set_default_timeout(22000)
        p.goto(url)
        login(p)
        p.click('#forest .flex button:last-child')
        p.evaluate("arrival=now()+600000")
        p.click('#to-farm')
        assert p.locator('#to-farm').get_attribute('aria-current')=='location'
        p.click('#to-town')
        if os.getenv('CAPTURE'): p.screenshot(path=f'/tmp/map{w}.png')
        p.click('#to-party')
        p.wait_for_selector('.new-room:enabled')
        if os.getenv('CAPTURE'): p.screenshot(path=f'/tmp/lobby{w}.png')
        return p
    a,b=player(390,844),player(880,710)
    def join(p,i):
        if i < 0:
            p.click('.new-room')
            p.click('.activity-hunt')
            p.click('.create-room')
        else: p.locator('.enter').nth(i).click()
        p.wait_for_selector('.party-seat.mine')
    def wait(p,condition):
        p.wait_for_function(condition)
    def equip(p):
        p.evaluate("Raid.acquire(S,0,'buy');Raid.stats=(o=>R=>({...o(R),attack:200,defense:200,max:400}))(Raid.stats);save();render()")
    try:
        a.evaluate('Orchard.stats().harvest=2;Orchard.data().honor=1;render()')
        join(a,-1)
        assert a.locator('.start-room').is_disabled()
        join(b,-1)
        assert b.locator('.party-seat:not(.vacant)').count()==1
        b.click('#party .exit')
        b.wait_for_selector('.enter')
        b.click('.customize')
        b.evaluate('S.cast=[2]')
        b.click("[data-cast='2']")
        b.click('.apply')
        for p in (a,b): equip(p)
        join(b,0)
        b.click('.ready-up')
        a.click('.start-room:enabled')
        wait(a,"document.querySelectorAll('.party-modes button').length===4")
        b.wait_for_selector(".member:not(.me) .member-title")
        a.wait_for_selector('.member:not(.me)')
        if os.getenv('CAPTURE'): a.screenshot(path='/tmp/party.png')
        # 친구 동물을 누르면 그 친구의 농장으로 가고, 방에는 그대로 남는다.
        a.locator('.member:not(.me)').click()
        a.wait_for_selector('#visit[open]')
        b.wait_for_function("document.querySelector('.member:not(.me)')")
        a.keyboard.press('Escape')
        a.click('#to-party')
        for p in (a,b): p.click('.mode-hunt')
        a.wait_for_selector('.boss-camp button:enabled')
        if os.getenv('CAPTURE'): a.screenshot(path='/tmp/coop.png')
        assert '협동 토벌' in a.locator('.boss-camp').inner_text()
        before=a.evaluate('S.gold')
        assert before==b.evaluate('S.gold')
        a.click('.boss-camp button')
        assert a.locator('.la-list button').count()==5
        a.click('.la-acts .la-big')
        b.wait_for_selector('#lair[open] .la-crew')
        b.click('.la-acts .la-big:enabled')
        fight((a,b))
        for p in [a,b]:
            wait(p,'S.teamWins===1 && S.lair.guard[0]===1')
            assert p.evaluate('S.raid.shards')>=1 and p.evaluate('S.raid.progress[0].wins')==0
            p.wait_for_selector('.la-podium',timeout=40000)
            assert p.evaluate('Lair.unlocked(7)') and not p.evaluate('Lair.unlocked(8)')
            p.click('.la-head .grove-close')
        assert a.evaluate('S.gold')==b.evaluate('S.gold')==before+80
        a.click('.collapse')
        a.click('#to-farm')
        b.click('.mode-fair')
        wait(b,"document.querySelector('.member:not(.me) small').innerText==='농장'")
        a.click('#to-party')
        a.click('#party .exit')
        b.wait_for_selector('.member:not(.me)',state='detached')
        b.click('#party .exit')
        b.wait_for_selector('.new-room')
        assert not errors,errors
        print('농장 방문 연결, 무기 조건, 협동 토벌의 턴제 전투와 다음 단계, 접속 상태 및 퇴장 확인')
    except Exception:
        for p in [a,b]: print(p.locator('#party').text_content())
        raise
    finally:
        browser.close()
