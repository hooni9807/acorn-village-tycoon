"""별빛 항구 비용, 진행도, 게임 중 저장과 축제를 임시 브라우저에서 확인한다."""
import os
import shutil
from pathlib import Path
from playwright.sync_api import sync_playwright
from session import login, ready, road

default_url = 'http://127.0.0.1:3000/'
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv('CHROME_PATH') or shutil.which('chromium'))
    page = browser.new_page(viewport={'width':390, 'height':844})
    errors = []
    page.on('pageerror',lambda err: errors.append(str(err)))
    # 새로고침으로 브라우저가 취소한 요청은 실패로 보지 않는다.
    page.on('requestfailed', lambda req: req.failure == 'net::ERR_ABORTED' or errors.append(f'{req.failure} {req.url}'))
    page.goto(os.getenv('GAME_URL',default_url))
    login(page)
    page.set_default_timeout(8000)
    js=page.evaluate

    def click(selector,i=0):
        page.locator(selector).nth(i).click()

    def tab(i):
        click('.port-tabs button',i)

    def reload():
        page.reload()
        ready(page)
        js('arrival=now()+600000')
        page.keyboard.press('h')

    def cards(selector, index):
        page.locator(selector).nth(index).evaluate('el=>{ if(el.disabled) throw Error(el.ariaLabel);el.click() }')

    click('#forest .flex button',1)
    js('arrival=now()+600000')
    road(page, '#port-launch')
    assert page.locator('.depart:enabled').count()==0
    js('S.gold=200000;S.cookies=4;render()')
    click('.port-options button')
    click('.depart')
    assert js('S.harbor.voyages[0].qty===5 && S.cookies===2 && S.gold===199500')
    reload()
    assert js('S.harbor.voyages[0].qty===5 && S.cookies===2')
    js('S.harbor.voyages[0].end=now()-1;render()')
    click('.unload')
    assert js('S.harbor.cargo[0]===5 && S.harbor.trips[0]===1 && S.gold===199500')
    assert not page.locator('.unload').count()
    click('.buy-ship')
    click('.buy-ship')
    assert not page.locator('.buy-ship').count()
    click('.depart',1)
    click('.rush')
    assert js('S.harbor.trips[1]===1 && S.harbor.ships===3 && S.harbor.cargo[1]===3')
    for i in range(3):
        click('.depart:enabled')
    assert js('S.harbor.voyages.every(Boolean)')
    for i in range(3):
        click('.rush')
    assert js('S.harbor.cargo.join()==="8,6,3" && S.gold + S.harbor.spent===200000')
    print('출항 비용, 쿠키 보급, 일반·즉시 귀항, 세 척 동시 운항 확인')

    tab(1)
    click('.adopt')
    assert js('S.harbor.companion===0 && S.harbor.cargo[0]===5')
    js('S.forest.items.fish=2')
    tab(0)
    tab(1)
    click('.feed')
    assert js('S.forest.items.fish===1 && S.harbor.stars===1 && S.harbor.pets[0].love===1')
    reload()
    tab(1)
    assert page.locator('.feed').first.is_disabled()
    click('.port-close')
    js('openTrail(1)')
    assert js("document.querySelector('#target').style.width==='36%'")
    page.keyboard.press('Escape')
    page.keyboard.press('h')
    print('동물 초대와 동행 효과, 먹이 중복 지급 방지 확인')

    tab(2)
    before=js('S.gold')
    click('.play-cards')
    deck=js('S.harbor.game.cards')
    cards('.port-deck button',0)
    reload()
    tab(2)
    assert js('S.harbor.game.cards')==deck and js('S.harbor.game.open[0]===0')
    cards('.port-deck button',deck.index(deck[0],1))
    for item in set(deck)-{deck[0]}:
        for index,face in enumerate(deck):
            if face==item:
                cards('.port-deck button',index)
    page.wait_for_function('!S.harbor.game')
    assert js('S.harbor.stars===6 && S.harbor.best[0]===6') and js('S.gold')==before
    reload()
    tab(2)
    click('.play-cards',1)
    assert js('S.gold')==before-360
    second=js('S.harbor.game.cards.findIndex(x=>x!==S.harbor.game.cards[0])')
    cards('.port-deck button',0)
    cards('.port-deck button',second)
    page.wait_for_function('S.harbor.game.open.length===0')
    assert js('S.harbor.game.turns===1 && S.harbor.game.matched.length===0')
    print('카드 게임 저장, 무료 입장, 이중 보상 방지, 오답 및 유료 입장 확인')

    js('Object.assign(S.harbor,{cargo:[100,100,100],stars:60});render()')
    tab(3)
    before=js('S.gold')
    for i in range(5):
        click('.build-light')
    assert js('S.gold')==before-64500
    assert js('S.harbor.beacon===5 && S.harbor.stars===16 && S.harbor.cargo.join()==="67,74,81"')
    click('.night-mode')
    click('.show',1)
    page.wait_for_selector('.night-show',state='attached')
    assert js('S.harbor.shows===1 && S.forest.bond.every(x=>x===6) && S.gold + S.harbor.spent===200000')
    reload()
    assert js('S.harbor.moon && main.classList.contains("moon") && S.harbor.sponsored===6000')
    print('등대 5단계 비용과 화물 소비, 불꽃 축제, 호감도, 달빛 모드 저장 확인')
    assert not errors,errors
    browser.close()
