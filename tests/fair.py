"""빈 채널을 쓰는 두 기기로 5종 완주를 검증한다."""
import os, shutil
from playwright.sync_api import sync_playwright
from session import login

url=os.getenv('GAME_URL','http://127.0.0.1:3000/')
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME_PATH') or shutil.which('chromium'))
    errors=[]
    def player(width,height):
        page=browser.new_page(viewport=dict(width=width,height=height), reduced_motion='reduce')
        page.set_default_timeout(18000)
        page.on('pageerror',lambda e:(errors.append(str(e)),print(e)))
        page.on('console',lambda e:print(e.text[:140]) if e.type in ('warning','error') else None)
        page.goto(url)
        login(page)
        page.click('#forest .flex button:last-child')
        page.evaluate('arrival=now()+600000')
        page.click('#to-party')
        if width==390:
            page.click('.new-room')
            page.click('.activity-fair')
            page.click('.create-room')
        else:
            page.locator('.enter').filter(has_text='숲속 축제').first.click()
        page.wait_for_selector('.party-seat.mine')
        return page
    a,b=player(390,844),player(940,780)
    def capture(p,name):
        if os.getenv('CAPTURE'):p.screenshot(path='/tmp/f-'+name+'.png')
    try:
        b.click('.ready-up')
        a.click('.start-room:enabled')
        a.wait_for_selector('.member:not(.me)')
        capture(a,'hall')
        capture(b,'desktop')
        for kind in ['kitchen','rail','sail','code','derby']:
            a.click('.card-'+kind)
            assert a.locator('.fair-choice:enabled').count()==0
            b.click('.card-'+kind)
            a.wait_for_selector('.fair-choice:enabled')
            capture(a,kind)
            for i in range(10):
                p=(a,b)[i%2]
                p.wait_for_function("step=>document.querySelector('.stamp-count').textContent===step",arg=f'{i} / 10')
                p.wait_for_selector('.fair-choice:enabled')
                if kind=='kitchen':
                    index=['산딸기','우유','달걀'].index(p.locator('.needed').get_attribute('title'))
                elif kind=='rail':
                    index=p.evaluate("()=>[...document.querySelectorAll('.next-col')].findIndex(t=>t.ariaLabel.endsWith('별'))")
                    assert index>=0
                elif kind=='sail':
                    index=1 if p.locator('.wind.live').inner_text()=='폭' else 0
                elif kind=='code':
                    clue=p.locator('.cipher-message').inner_text().split('〈')[1].split('〉')[0]
                    if i%2:
                        clue=p.locator('.tip-line').inner_text().split(clue+' → ')[1].split()[0]
                    index=p.locator('.fair-choice').all_inner_texts().index(clue)
                else:
                    p.wait_for_function("""()=>{let t=document.querySelector('.catch-track'),s=t.firstChild.getBoundingClientRect(),r=t.getBoundingClientRect();return Math.abs(100*(s.x+s.width/2-r.x)/r.width-parseFloat(t.style.getPropertyValue('--middle')))<5}""")
                    index=0
                p.locator('.fair-choice').nth(index).evaluate('b=>{if(b.disabled)throw Error("disabled");b.click()}')
            for p in (a,b):
                p.wait_for_selector('.fair-outcome')
                assert p.evaluate(f'S.fair.wins.{kind}===1')
                p.click('.fair-back')
            print(kind,'양쪽 보상 확인')
        for p in (a,b):
            assert p.evaluate('S.fair.medal&&S.harbor.stars===6&&S.cookies===3&&S.nuts===10&&S.harbor.cargo[0]===2&&S.raid.shards===1')
            p.click('.exit')
        assert not errors,errors
    except Exception:
        for p in (a,b): print(p.locator('#party').inner_text())
        raise
    finally:
        browser.close()
