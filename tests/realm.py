"""여행 지도의 네 마을: 던전, 야시장, 별점, 온천, 눈썰매를 검사한다."""
import os
import shutil
from pathlib import Path
from playwright.sync_api import sync_playwright
from session import login, ready, road

url = os.getenv("GAME_URL", "http://127.0.0.1:3000/")
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME_PATH") or shutil.which("chromium"))
    page = browser.new_page(viewport=dict(width=390, height=844), reduced_motion="reduce")
    page.set_default_timeout(9000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(url)
    login(page)
    page.click("#forest .flex button:last-child")
    js = page.evaluate
    js("arrival=work=baker=now()+6e6")

    # 어느 층이든 열쇠(또는 층 주인)와 계단까지 길이 이어진다.
    assert js("""()=>{for(let n=0;n<400;n++){const f=1+n%10,{cells,at}=Realm.carve(f),v=new Set([at]),q=[at]
      for(const i of q)for(const j of Realm.near(i))if(cells[j].k!=='rock'&&!v.has(j)){v.add(j);q.push(j)}
      const n1=k=>cells.filter((c,i)=>c.k===k&&v.has(i)).length
      if(v.size!==25||n1('stairs')!==1||n1('chest')!==1||n1('fount')!==1)return false
      if(f%5?n1('key')!==1:cells.filter(c=>c.boss).length!==1)return false}return true}""")
    print("던전 400층의 길과 열쇠 확인")

    road(page, "#to-dungeon")
    page.click(".tale-main")
    assert js("Realm.run().floor") == 1 and page.locator(".cell").count() == 30
    # 손으로 만든 층에서 규칙을 하나씩 확인한다. 시작 칸은 27번이다.
    js("""()=>{const r=Realm.run();r.cells=r.cells.map(()=>({k:''}));r.at=27;r.cells[27].seen=true;r.hp=50;r.gold=100;r.gems=2
      r.cells[22]={k:'foe',id:0,hp:25,max:25,hit:8};r.cells[26]={k:'rock'};r.cells[28]={k:'pile'}
      r.cells[29]={k:'fount'};r.cells[23]={k:'key'};r.cells[24]={k:'stairs'};Realm.show('dungeon')}""")
    assert page.locator(".cell.edge").count() == 3
    page.locator(".cell").nth(22).click()
    assert js("Realm.run().at") == 27 and js("Realm.run().hp") == 50, "밝히기만 하고 싸우지는 않는다"
    js("Realm.step(22,()=>.5)")
    assert js("Realm.run().cells[22].hp") == 15 and js("Realm.run().hp") == 42
    js("Realm.step(22,()=>.5);Realm.step(22,()=>.5)")
    assert js("Realm.run().hp") == 34 and js("Realm.run().gold") == 106, "쓰러뜨린 턴에는 맞지 않는다"
    assert js("Realm.step(26)&&Realm.run().at") == 27 and js("Realm.step(0)") is None
    js("Realm.step(28,()=>0);Realm.step(29)")
    assert js("Realm.run().gold") == 115 and js("Realm.run().hp") == 69
    # 열쇠가 없으면 계단이 잠겨 있다.
    js("Realm.step(24);Realm.show('dungeon')")
    assert page.locator(".cave-tools .green").count() == 0
    before = js("Realm.run()")
    page.reload()
    ready(page)
    js("arrival=work=baker=now()+6e6")
    assert js("Realm.run()") == before, "새로고침해도 같은 자리에서 이어진다"
    js("Realm.step(23);Realm.step(24);Realm.show('dungeon')")
    gold, gems = js("S.gold"), js("S.forest.items.gem||0")
    page.locator(".cave-tools .green").click()
    assert js("Realm.run().floor") == 2 and js("Realm.run().key") is False and js("Realm.run().hp") == 84
    # 살아서 나오면 모두, 중간에 나가거나 쓰러지면 절반만 받는다.
    js("Realm.leave(true)")
    assert js("S.gold") == gold + 115 and js("S.forest.items.gem") == gems + 2 and js("Realm.run()") is None
    js("Realm.descend();Object.assign(Realm.run(),{gold:41,gems:3,hp:1});Realm.run().cells=Realm.run().cells.map((c,i)=>i===22?{k:'foe',id:3,hp:99,max:99,hit:30,seen:true}:c)")
    js("Realm.show('dungeon')")
    page.locator(".cell").nth(22).click()
    assert "쓰러졌어요" in page.locator(".cave-result").inner_text()
    assert js("S.gold") == gold + 135 and js("S.forest.items.gem") == gems + 3
    # 물약은 다쳤을 때만 쓴다.
    js("S.raid.potions=2;Realm.descend()")
    assert js("Realm.drink()") is False
    js("Realm.run().hp=10")
    assert js("Realm.drink()") and js("Realm.run().hp") == 65 and js("S.raid.potions") == 1
    # 열 번째 층을 넘기면 정복 보상을 받는다.
    js("()=>{const r=Realm.run();r.floor=10;r.gold=0;r.key=true;r.cells[r.at].k='stairs';Realm.show('dungeon')}")
    gold = js("S.gold")
    page.locator(".cave-tools .green").click()
    assert js("S.gold") == gold + 500 and "끝까지" in page.locator(".cave-result").inner_text()
    page.keyboard.press("Escape")
    print("던전 전투, 잠긴 계단, 이어 하기, 귀환과 패배 정산 확인")

    # 야시장은 하루 동안 값이 같고 팔고 사는 수에 한도가 있다.
    road(page, "#to-market")
    first = js("Realm.stalls()")
    assert first == js("Realm.stalls()") and len(first["wanted"]) == len(first["offers"]) == 3
    want, offer = first["wanted"][0], first["offers"][0]
    assert want["price"] > js(f"trailValues.{want['k']}")
    js(f"S.forest.items={{ {want['k']}:9 }};S.gold=0;render()")
    for _ in range(6):
        page.locator(".stall-list li").first.locator("button").click()
    assert js("S.gold") == want["price"] * 6 and js(f"S.forest.items.{want['k']}") == 3
    assert page.locator(".stall-list li").first.locator("button").is_disabled()
    assert js(f"Realm.sellTo('{want['k']}')") is False
    js("S.gold=99999;render()")
    n = js(f"(()=>{{let n=0;while(Realm.buyFrom('{offer}'))n++;return n}})()")
    assert 1 <= n <= 3 and js("S.gold") < 99999
    # 산 물건을 되팔아 이익을 남기는 길이 없다.
    assert js("150 >= Math.ceil(trailValues.gem*2) && 95 >= Math.ceil(trailValues.gold*2) && 105/5 >= trailValues.ore*2 && 95/5 >= trailValues.wood*2")
    js(f"villageAccount.offset=864e5")
    assert js("Realm.stalls()") != first and js("Object.keys(S.realm.market.sold).length") == 0
    page.keyboard.press("Escape")

    # 별점은 하루에 한 번이고 결과가 실제 보너스에 반영된다.
    road(page, "#to-fortune")
    page.locator(".star-card").nth(1).click()
    assert page.locator(".star-card.open").count() == 1 and js("Realm.pick(0)") is None
    page.keyboard.press("Escape")

    # 온천은 30분 동안 효과를 주고 네 시간 뒤에 다시 열린다.
    js("S.realm.buffs={}")
    base = js("boost('nut')")
    road(page, "#to-spa")
    page.locator(".bath-list button").first.click()
    assert js("boost('nut')") == base + 15 and js("Realm.soak(1)") is False
    assert "도토리탕" in js("Realm.effects().join()")
    js("S.realm.buffs.spa.end=now()-1;S.realm.spa-=4*36e5;render()")
    assert js("boost('nut')") == base and js("Realm.spaReady()")
    page.keyboard.press("Escape")
    print("야시장 한도와 날짜, 별점 하루 한 번, 온천 효과와 쉬는 시간 확인")

    # 눈썰매: 보상 계산, 조작, 창을 닫으면 멈추는지 본다.
    js("S.realm.sled={best:0,day:''}")
    assert js("Realm.finishSled(10,true).gold") == 120 and js("Realm.finishSled(12,true).gold") == 66
    assert js("Realm.finishSled(30,false).record") is False and js("S.realm.sled.best") == 12
    road(page, "#to-sled")
    page.click(".hill-card button")
    spot = lambda: page.locator(".rider").evaluate("e=>e.style.left")
    page.click(".hill-pads button:first-child")
    assert spot() == "24%"
    page.keyboard.press("ArrowRight")
    page.keyboard.press("ArrowRight")
    assert spot() == "76%"
    box = page.locator(".snow-hill").bounding_box()
    page.mouse.click(box["x"] + 30, box["y"] + 200)
    assert spot() == "50%"
    gold = js("S.gold")
    page.wait_for_timeout(1200)
    page.keyboard.press("Escape")
    page.wait_for_timeout(500)
    assert js("S.gold") == gold and page.locator("#realm[open]").count() == 0
    # 한 줄에 가만히 있어도 끝까지 달리거나 멈추고 결과가 나온다.
    road(page, "#to-sled")
    page.click(".hill-card button")
    page.wait_for_selector(".hill-card:not([hidden])", timeout=45000)
    assert "골드" in page.locator(".hill-card").inner_text()
    page.keyboard.press("Escape")
    print("눈썰매 조작과 보상, 중단, 결과 확인")

    # 모든 화면 크기에서 가로로 넘치지 않는다.
    js("Realm.descend()")
    for width, height in ((320, 568), (390, 844), (844, 390), (1366, 768)):
        page.set_viewport_size(dict(width=width, height=height))
        for mode in ("dungeon", "market", "fortune", "spa", "sled"):
            js(f"Realm.show('{mode}')")
            wide = js("""()=>{const d=document.querySelector('#realm'),r=d.getBoundingClientRect()
              return [d.scrollWidth-d.clientWidth,[...d.querySelectorAll('button,b,small,span')].filter(e=>!e.matches('.cave-hero')&&e.scrollWidth>e.clientWidth+2&&e.clientWidth&&getComputedStyle(e).display!=='inline').map(e=>e.className+e.innerText.slice(0,14))]}""")
            assert wide[0] <= 1 and not wide[1], (width, mode, wide)
            if os.getenv("CAPTURE"):
                page.screenshot(path=Path(os.environ["CAPTURE"]) / f"realm-{mode}-{width}.png")
    # 이상한 저장 값이 있어도 게임이 열린다.
    js("S.realm.run={cells:[],hp:5};save()")
    page.reload()
    ready(page)
    assert js("Realm.run()") is None
    assert not errors, errors
    browser.close()
print("다섯 놀이의 화면 크기 4종과 잘못된 저장 복구 확인")
