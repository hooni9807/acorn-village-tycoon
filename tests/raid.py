"""조작, 자동 저장 및 좁은 화면 표시를 빈 브라우저에서 검증한다."""
import os
import shutil
from playwright.sync_api import sync_playwright
from session import login, ready, road

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv('CHROME_PATH') or shutil.which('chromium'))
    a = browser.new_page(viewport={'width':390,'height':844})
    errors=[]
    a.on('pageerror',lambda e: errors.append(str(e)))
    a.goto(os.getenv('GAME_URL','http://127.0.0.1:3000/'))
    login(a)
    a.set_default_timeout(16000)
    js=a.evaluate
    def click(selector):
        a.locator(selector).first.click()
    def act(selector):
        a.locator('#raid '+selector).first.evaluate("el=>{if(el.disabled)throw Error(el.innerText);el.click()}")
    click('#forest .flex button:last-child')
    js('arrival=now()+600000;S.gold=20000;render()')
    for w,h in [(320,640),(390,844),(820,1100),(1366,768),(844,390)]:
        a.set_viewport_size({'width':w,'height':h})
        assert js("""()=>{Roads.enter();Roads.show(6)
        const b=document.querySelector('.raid-launch').getBoundingClientRect()
        const d=document.querySelector('aside').getBoundingClientRect()
        moveTo(true)
        return (b.right<=d.left || b.top>=d.bottom) && b.right<=innerWidth && b.bottom<innerHeight && b.top>0}"""),(w,h)
    a.set_viewport_size({'width':390,'height':844})
    road(a, '.raid-launch')
    click('.major')
    click('#raid .options button')
    assert js('S.gold===19880 && S.raid.weapon===0')
    act('.filters button:last-child')
    act('.gear-card:nth-of-type(3) .options button:enabled')
    act('.raid-nav button:nth-child(3)')
    act('.major')
    assert js('S.raid.items[0].level===1')
    act('.raid-nav button:first-child')
    act('.major')
    act('.guard')
    before=js('S.raid')
    a.reload()
    ready(a)
    a.keyboard.press('b')
    assert js('S.raid')==before
    click('#raid .skill')
    for i in range(20):
        if not js('!!S.raid.run'):
            break
        act('.attack')
    assert js("S.raid.last.result==='seal'&&!S.raid.progress[0].wins")
    act('.major')
    act('.major')
    assert js('S.raid.run.turn===1')
    for i in range(8):
        if not js('!!S.raid.run'):
            break
        act('.skill' if js('S.raid.run.focus>=2') else '.attack')
    assert js("S.raid.last.result==='win'&&S.raid.shards===1")
    act('.major')
    assert '빙하의 집게발' in a.inner_text('#raid')
    click('.raid-close')
    assert not errors,errors
    print('모바일과 PC 배치, 장비, 강화, 새로고침 후 턴 복구, 첫 승리와 2단계 개방 확인')
    browser.close()
