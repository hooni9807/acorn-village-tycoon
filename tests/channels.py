"""독립된 브라우저 저장소로 두 명이 같은 채널에 접속한다. 시연 서버 또는 로컬 에뮬레이터에서 실행한다."""
import os, shutil
from playwright.sync_api import sync_playwright
from session import login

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
            p.click('.activity-tree')
            p.click('.create-room')
        else: p.locator('.enter').nth(i).click()
        p.wait_for_selector('.party-seat.mine')
    def wait(p,condition):
        p.wait_for_function(condition)
    def equip(p):
        p.evaluate("Raid.acquire(S,0,'buy');save();render()")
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
        b.locator('#wardrobe .avatar').nth(2).click()
        b.click('.apply')
        join(b,0)
        b.click('.ready-up')
        a.click('.start-room:enabled')
        b.click(".mode-tree")
        b.wait_for_selector(".member:not(.me) .member-title")
        a.wait_for_selector('.member:not(.me)')
        if os.getenv('CAPTURE'): a.screenshot(path='/tmp/party.png')
        a.click('.mode-town')
        a.wait_for_selector('.building')
        assert a.locator('.building').first.inner_text()=='직판장'
        b.evaluate('V.lots[0]=5')
        wait(a,"document.querySelector('.building').innerText==='전망대'")
        if os.getenv('CAPTURE'): a.screenshot(path='/tmp/visit.png')
        a.click('.mode-farm')
        if os.getenv('CAPTURE'): a.screenshot(path='/tmp/farm.png')
        a.locator('.field').nth(0).click()
        wait(b,'S.nuts===6 && S.trees[0]===0')
        wait(a,'S.gold===125 && S.nuts===2')
        a.locator('.field').nth(0).click()
        wait(b,'S.trees[0]>now()')
        t=b.evaluate('S.trees[0]')
        wait(a,'S.gold===130')
        a.locator('.field').nth(0).click()
        wait(b,f'S.trees[0]==={t-5000}')
        wait(a,'S.gold===135')
        wait(a,"document.querySelector('.field').disabled && document.querySelector('.field').textContent.includes('급수 완료')")
        assert b.evaluate('S.gold===120')
        print('채널 격리, 방문 중 건물 변경, 수확·심기·물 주기와 보상 확인')
        a.click('.mode-tree')
        for i in range(8):
            p=[a,b][i%2]
            wait(p,f"document.querySelectorAll('.tree-progress .lit').length==={i}")
            p.click('.cooperate:enabled')
            wait(p,f"document.querySelectorAll('.tree-progress .lit').length==={i+1}")
            assert p.locator('.cooperate').is_disabled()
        for p in [a,b]:
            wait(p,'S.teamHarvests===1')
            p.click('.mode-hunt')
            assert not p.locator('.strike').count()
            equip(p)
        a.wait_for_selector('.strike:enabled')
        if os.getenv('CAPTURE'): a.screenshot(path='/tmp/coop.png')
        stage=int(a.locator('.foe-label').inner_text()[0])
        hp=10+(stage-1)*4
        assert '2명 협동' in a.locator('.crew-bonus').inner_text() and '15 / 15' in a.locator('.team-meter').nth(1).inner_text()
        i=0
        while hp>0:
            p=[a,b][i%2]
            wait(p,f"document.querySelector('.forecast').textContent.startsWith('{i+1}턴')")
            guard=(i+1)%3==0
            hp-=2 if guard else 4 if i and i%3==0 else 3
            p.click('.guard:enabled' if guard else '.strike:enabled')
            wait(p, f"document.querySelector('.forecast').textContent.startsWith('{i+2}턴')" if hp>0 else "S.teamWins===1")
            i+=1
        for p in [a,b]:
            wait(p,'S.teamWins===1 && S.raid.shards===1')
            assert f'{stage%5+1}단계' in p.locator('.foe-label').inner_text()
        assert a.evaluate('S.gold')==155+(stage-1)*40 and b.evaluate('S.gold')==140+(stage-1)*40
        a.click('.collapse')
        a.click('#to-farm')
        b.click('.mode-tree')
        wait(b,"document.querySelector('.member:not(.me) small').innerText==='농장'")
        a.click('#to-party')
        a.click('#party .exit')
        b.wait_for_selector('.member:not(.me)',state='detached')
        b.click('#party .exit')
        b.wait_for_selector('.new-room')
        assert not errors,errors
        print('별나무 교대, 무기 조건, 방어 연계, 협동 토벌과 다음 단계, 접속 상태 및 퇴장 확인')
    except Exception:
        for p in [a,b]: print(p.locator('#party').text_content())
        raise
    finally:
        browser.close()
