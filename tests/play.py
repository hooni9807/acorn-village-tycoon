"""별도 브라우저에서 연습 보상과 숲길 활동의 저장 및 진행을 검사한다."""
from playwright.sync_api import sync_playwright
from session import login, ready
import os, shutil

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv("CHROME_PATH") or shutil.which("chromium"))
    page = browser.new_page(viewport={"width":390,"height":844})
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(os.getenv("GAME_URL", "http://127.0.0.1:3000/"))
    login(page)
    page.set_default_timeout(10000)
    js = page.evaluate
    def click(selector):
        page.locator(selector).first.evaluate('el=>{if(el.disabled)throw Error(el.innerText);el.click()}')
    def area(n):
        if not js("document.querySelector('#forest').open"):
            click('#to-forest')
        elif not page.locator('.calendar').count():
            click('#forest .bar button')
        click(f'#forest .cards button:nth-child({n})')
    def lesson():
        click('#forest .cta')
        for i in range(3):
            click('.practice')
        click('#forest .green')
    assert not js("document.querySelector('#forest').open") and js('S.forest.intro')
    click('#to-forest'); click('#forest .quiet')
    lesson()
    assert js("S.gold===188 && S.forest.learned")
    click('#forest .flex button:last-child')
    click('#forest .quiet')
    before = js("S.gold")
    lesson()
    assert js("S.gold") == before
    click('#forest .cta')
    page.reload()
    ready(page)
    assert not js("document.querySelector('#forest').open")
    print('첫 방문, 연습 보상과 재시작 확인')
    js('arrival=Date.now()+600000')
    area(3)
    click('.gather')
    assert js('S.forest.items.wood>=2')
    area(4)
    click('#forest .line button')
    js('S.forest.beds[0].end=1')
    area(3); area(4)
    click('#forest .line button')
    assert js('S.forest.items.carrot>=2')
    area(2)
    i = js('S.forest.rocks.findIndex(r=>r.k==="step")')
    click(f'.stones button:nth-child({i+1})')
    click('#forest .flex button')
    assert js('S.forest.depth===2')
    area(1)
    click('#forest .cta')
    js('''()=>new Promise(resolve=>{function check(){
    const x=document.querySelector('#cursor').getBoundingClientRect().x+4
    const rect=document.querySelector('#target').getBoundingClientRect()
    if(x>rect.x+3&&x<rect.right-3){document.querySelector('#forest .cta').click();resolve(true)}
    else requestAnimationFrame(check)
    }requestAnimationFrame(check)})''')
    assert js('S.forest.catch===2')
    print('채집, 수확, 동굴 이동과 낚시 확인')
    js('Object.assign(S.forest.items,{herb:5,berry:10,gem:8,milk:1,ore:20,wood:30,gold:10,corn:3,pumpkin:1,moon:1,fish:1})')
    area(5)
    click('#forest .line button')
    click('#forest .line button')
    js('S.forest.animals[0]=1')
    area(4);area(5)
    click('#forest .line button')
    assert js("S.forest.items.egg===4")
    area(6)
    for i in range(3):
        click('#forest .line:nth-of-type('+str(i+1)+') button')
    assert js('S.forest.tools[0]===1 && S.forest.cooked===2')
    area(7)
    for i in range(3):
        click(f'#forest .line:nth-of-type({i+1}) button')
        click(f'#forest .line:nth-of-type({i+1}) button:last-child')
    assert js("S.forest.bond.every(x=>x===4)")
    area(8)
    js('S.forest.items.pie=1')
    area(7);area(8)
    for i in range(4):
        page.locator('#forest .line button').nth(i).evaluate('el=>{if(el.disabled)throw Error(el.innerText);el.click()}')
    assert js("S.forest.rebuilt===3 && S.forest.festival===1")
    area(9)
    before=js("S.gold")
    click('#forest .line button:enabled')
    assert js('S.gold')>before
    js('Object.assign(S.forest.items,{fish:2,berry:2})')
    click('#forest .bar button')
    click('#forest .flex button:last-child')
    click('#forest .line button')
    assert js('S.forest.deliveries===1')
    assert page.locator('#forest .line button').first.is_disabled()
    click('#forest .line button:enabled')
    assert js('S.forest.badges.length===1')
    page.reload()
    ready(page)
    assert js('S.forest.rebuilt===3 && S.forest.depth===2')
    print('목장, 공방, 호감도, 회관, 계절 축제와 판매 확인')
    assert not errors,errors
    # 실행 중에 기록을 지우므로 새로고침 직전의 칭호 타이머 오류는 세지 않는다.
    js('S.gold=765;delete S.forest;save()')
    page.reload()
    errors.clear()
    ready(page)
    assert js('S.gold===765 && S.forest.intro')
    page.reload()
    ready(page)
    assert not js("document.querySelector('#forest').open")
    assert not errors,errors
    print('기존 저장 데이터 유지 및 건너뛰기 확인')
    browser.close()
