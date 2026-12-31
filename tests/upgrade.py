"""실제 버튼으로 새 기능과 기존 저장 정보의 호환성을 확인한다."""
import os
import shutil
from pathlib import Path
from playwright.sync_api import sync_playwright
from session import login, ready, road

url = os.getenv('GAME_URL', 'http://127.0.0.1:3000/')
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv('CHROME_PATH') or shutil.which('chromium'))
    page = browser.new_page(viewport={'width': 390, 'height': 844}, reduced_motion='reduce')
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    # 새로고침으로 브라우저가 취소한 요청은 실패로 보지 않는다.
    page.on('requestfailed', lambda req: req.failure == 'net::ERR_ABORTED' or errors.append(f'{req.failure} {req.url}'))
    page.set_default_timeout(4500)
    page.goto(url)
    login(page)
    js = page.evaluate

    def click(selector, n=0):
        page.locator(selector).nth(n).click()

    def escape():
        page.keyboard.press('Escape')

    def reload():
        page.reload()
        ready(page)
        js('arrival=now()+600000')

    js('arrival=now()+600000')
    assert js('S.gold===120 && !S.forest.learned')
    click('.tools button')
    click('#sound-switch')
    page.keyboard.press('Escape')
    click('#to-goals')
    click('.challenge button')
    click('.plot')
    assert js('S.album.jobs[0].value===4 && S.nuts===6')
    click('#to-goals')
    click('.claim')
    assert js('S.album.claimed===1 && S.gold===140')
    assert not page.locator('.claim').count()
    escape()
    reload()
    assert js('S.album.claimed===1 && S.gold===140 && !sound')
    js('S.nuts=15;render()')
    click('#to-business'); click('#business .tasks button', 0)
    for n in range(3):
        click('#book .row button')
    assert js('S.gold===440 && S.sold===3 && !S.nuts && S.album.jobs[2].value===1')
    escape()
    print('도전 이동과 보상, 효과음 저장, 세 번째 납품 보너스 확인')

    js('S.nuts=2;render()')
    road(page, '#to-album')
    click('.materials button')
    assert js('S.nuts===0 && S.album.deposits[0].nuts===2 && !S.album.decor[0]')
    reload()
    assert js('S.album.deposits[0].nuts===2 && !S.nuts')
    js('''() => {
      S.nuts=3;S.cookies=2
      Object.assign(S.forest.items,{wood:8,berry:2,ore:3,gem:2,gold:3,corn:2})
      render()
    }''')
    road(page, '#to-album')
    for i in range(9):
        click('.materials button.green')
    assert js('S.album.decor.every(Boolean) && S.nuts===1 && S.cookies===0')
    assert js('S.forest.items.gold===0 && S.forest.items.wood===0 && S.gold===440')
    reload()
    assert js('harvestCount()===5 && orders()[0].p===129 && charm()===34')
    print('재료 분할 기부, 금광석과 골드 구분, 장식별 영구 보너스 확인')

    click('#balloon')
    assert js('S.album.giftDay===day() && S.forest.items.berry===2 && S.gold===450')
    reload()
    assert not page.locator('#balloon').is_visible()
    click('#to-business'); click('#business .tasks button', 2)
    before = js('S.gold')
    click('#book .row button', 2)
    assert js('S.album.tradeDay===day()') and js('S.gold') < before
    assert page.locator('#book .row button').nth(2).is_disabled()
    reload()
    js('S.start-=90000;render()')
    assert page.locator('#balloon').is_visible()
    click('#to-business'); click('#business .tasks button', 2)
    assert page.locator('#book .row button').nth(2).is_enabled()
    escape()
    print('선물과 이동 상점의 중복 수령 방지, 다음 날 갱신 확인')

    click('#lots .empty')
    click('#book .row button',3)
    assert js('V.lots[2]===4 && charm()===50')
    click('#lots button',2)
    click('#book .row button')
    click('#lots button',5)
    assert js('V.lots[5]===4 && V.lots[2]===0')
    js('''() => {
      V.staff=[true,true,false];work=1;baker=1
      S.trees[0]=1;S.oven=1;S.batch=2
      S.album.jobs[0]={id:0,value:0};S.album.jobs[1]={id:3,value:0}
      operate()
    }''')
    assert js('S.album.jobs[0].value===4 && S.album.jobs[1].value===2')
    js('S.album.claimed=4;save()')
    before = js('S.gold')
    page.keyboard.press('q')
    click('.claim')
    assert js('S.gold')==before+100
    print('건설과 이전, 직원 수확과 제빵, 도전 다섯 번 보너스 확인')
    assert not errors, errors
    browser.close()
