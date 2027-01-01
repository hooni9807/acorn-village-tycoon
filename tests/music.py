# 장소, 날씨, 전투의 고비마다 배경음악이 바뀌는지 본다.
import os
import sys

from playwright.sync_api import sync_playwright

from session import login

url = os.environ.get("GAME_URL", "http://127.0.0.1:3099/")
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get("CHROME_PATH"))
    page = browser.new_page(viewport=dict(width=390, height=844))
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(url)
    login(page)
    page.evaluate("arrival=now()+6e6;S.story&&(S.story.seen=true)")

    def plays(key, why):
        try:
            page.wait_for_function("k=>Music.playing()===k", arg=key, timeout=6000)
        except Exception:
            sys.exit(f"{why}: {key} 대신 {page.evaluate('Music.playing()')}")

    shut = "document.querySelectorAll('dialog[open]').forEach(d=>d.close())"
    page.mouse.click(200, 430)
    # 날씨와 계절. render가 다시 쓰지 않도록 값을 계산하는 쪽을 바꾼다.
    page.evaluate("()=>{const t=document.body.classList.toggle;document.body.classList.toggle=function(k,on){return t.call(this,k,k==='rain'?!!window.wet:on)};window.wet=false;render()}")
    plays("town", "맑은 마을")
    page.evaluate("wet=true;render()")
    plays("rain", "비 오는 마을")
    page.evaluate("wet=false;render();moveTo(false)")
    plays("farm", "농장")
    page.evaluate("moveTo(true);document.body.dataset.season='3'")
    plays("snow", "겨울 마을")
    page.evaluate("document.body.dataset.season='0'")
    for key, go in dict(shop="Store.show()", cafe="Cafe.show?.()||document.querySelector('#to-cafe').click()", forge="Armory.show('craft')", harbor="document.querySelector('#port-launch').click()", tree="document.querySelector('#to-tales').click()", night="document.querySelector('#to-rest').click()", camp="Lair.show(0)").items():
        page.evaluate(shut)
        page.evaluate("()=>{" + go + "}")
        plays(key, go)
    for mode, key in dict(market="market", fortune="fortune", spa="spa", sled="sled", dungeon="cave").items():
        page.evaluate(shut)
        page.evaluate("m=>Realm.show(m)", mode)
        plays(key, mode)
    # 창을 닫으면 마을 곡이 듣던 구절부터 돌아온다.
    page.evaluate(shut)
    plays("town", "돌아온 마을")
    # 친구 창처럼 곡이 따로 없는 창에서는 듣던 곡을 잇는다.
    page.evaluate("Friends.open()")
    page.wait_for_timeout(500)
    plays("town", "친구 창")
    page.evaluate(shut)
    # 혼자 하는 보스전: 시작, 체력이 적을 때, 승리
    page.evaluate("()=>{S.gold=1e6;const i=Raid.gear.findIndex(g=>g.crafted&&g.kind==='hammer');Raid.give(S.raid,i);Raid.equip(S.raid,i);Lair.show(0)}")
    page.click(".la-solo")
    page.wait_for_selector(".la-field")
    plays("battle", "보스전")
    page.evaluate("document.querySelector('.la-foe').classList.add('angry')")
    plays("crisis", "보스의 위기")
    page.evaluate("document.querySelector('.la-page,.la-field').insertAdjacentHTML('beforeend','<section class=\"la-show win\"></section>')")
    plays("victory", "승리")
    page.evaluate("document.querySelector('.la-show').className='la-show lose'")
    plays("defeat", "패배")
    # 소리 설정은 지금 곡의 이름을 보여 주고, 끄면 멈춘다.
    page.evaluate(shut)
    plays("town", "전투 뒤")
    page.evaluate("mute.click()")
    assert "도토리 마을" in page.locator(".sound-now").inner_text()
    page.click("#music-switch")
    plays("", "끈 뒤")
    assert not errors, errors
    print("장소, 날씨, 전투 상황별 배경음악 전환 통과")
    browser.close()
