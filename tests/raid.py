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
    js("Raid.stats=(o=>R=>({...o(R),attack:200,defense:200,max:400}))(Raid.stats);Lair.ready")
    act('.major')
    def turn(pick):
        n=js('Lair.state().round')
        a.wait_for_selector('.la-menu')
        pick()
        a.wait_for_function("n=>Lair.state().stage==='over'||Lair.state().round>n",arg=n)
        for _ in range(60):
            if not js('Lair.busy()'): break
            js('Lair.skip()'); a.wait_for_timeout(100)
    def hit():
        a.click('.m-fight'); a.locator('.la-moves button:enabled').first.click()
    turn(lambda: a.click('.m-guard'))
    turn(hit)
    # 전투는 저장되어 새로고침한 뒤에도 같은 턴에서 이어진다.
    before=js('[Lair.state().round,Lair.state().hp]')
    assert before[0]==3 and before[1]<js('Lair.state().max')
    assert a.locator('.la-aim').count()==0 and a.locator('.la-ward,.la-mark').count()==0
    a.reload()
    ready(a)
    js("Raid.stats=(o=>R=>({...o(R),attack:200,defense:200,max:400}))(Raid.stats);Lair.ready")
    a.keyboard.press('b')
    assert '전투로 돌아가기' in a.inner_text('#raid')
    act('.major')
    assert js('[Lair.state().round,Lair.state().hp]')==before
    # 물러나면 다음에는 처음부터 다시 싸운다.
    a.locator('.la-tools button').first.click(); a.locator('.la-tools button').first.click()
    a.wait_for_selector('#raid[open]')
    assert js('Lair.mine()') is None
    act('.major')
    a.wait_for_selector('#lair[open]')
    assert js('Lair.state().hp===Lair.state().max') and js('S.raid.progress[0].trips')==2
    for i in range(18):
        if js("Lair.state().stage==='over'"): break
        turn(hit)
    assert js("Lair.state().end==='win'&&S.raid.progress[0].wins===1&&S.raid.shards>=1")
    a.wait_for_selector('.la-podium')
    a.click('.la-acts .la-big')
    assert '빙하의 집게발' in a.inner_text('#raid')
    click('.raid-close')
    # 동굴의 층 주인도 같은 화면에서 싸우고, 체력과 보상이 동굴로 이어진다.
    js('''S.realm.run=null;Realm.descend();S.realm.run.floor=4;Realm.descend();
      S.realm.run.cells.forEach(c=>{if(c.k!=='rock')c.seen=true});S.realm.run.hp=90;Realm.show('dungeon');0''')
    js("i=>{const r=S.realm.run,c=r.cells;const b=c.findIndex(x=>x.boss);const n=Realm.near(b).find(j=>c[j].k!=='rock');c[n]={k:'',seen:true};r.at=n;Realm.show('dungeon')}")
    a.locator('.cell.boss').evaluate('e=>{if(e.querySelector(".monster").getBoundingClientRect().width<20)throw Error("그림 없음");e.click()}')
    a.wait_for_selector('#lair[open]')
    assert js('Lair.state().team[0].hp')==90
    for i in range(18):
        if js("Lair.state().stage==='over'"): break
        turn(hit)
        assert js("!S.realm.run.cells.some(c=>c.boss)||S.realm.run.hp===Lair.state().team[0].hp")
    a.click('.la-acts .la-big')
    assert js("S.realm.run.key&&S.realm.run.gems===1&&S.realm.run.gold===100&&S.raid.progress[1].wins===0")
    a.wait_for_function("document.querySelector('#realm').innerText.includes('층 주인을 물리쳤어요')")
    assert not errors,errors
    print('모바일과 PC 배치, 장비, 강화, 새로고침 뒤 이어 싸우기, 한 판에 첫 승리와 2단계 개방, 동굴의 층 주인 확인')
    browser.close()
