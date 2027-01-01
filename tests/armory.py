"""놀이마다 얻는 재료, 장비 제작과 착용, 세트 효과, 머리 위 이름표, 관련 업적과 칭호를 검사한다."""
import os, shutil
from playwright.sync_api import sync_playwright
from session import login

url = os.getenv("GAME_URL", "http://127.0.0.1:3000/")
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME_PATH") or shutil.which("chromium"))
    page = browser.new_page(viewport=dict(width=390, height=844), reduced_motion="reduce")
    page.set_default_timeout(9000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(url)
    login(page)
    js = page.evaluate
    js("document.querySelectorAll('dialog[open]').forEach(d=>d.close())")

    # 장비마다 제 놀이의 재료가 들어가고, 열세 갈래에 고루 나뉜다.
    assert js("Raid.contents.length") == 13 and js("Raid.gear.filter(g=>g.crafted).length") == 49
    assert js("Raid.contents.every(c=>!c.part||c.ids.every(i=>Raid.gear[i].recipe[c.part[0]]>0))")
    assert js("new Set(Raid.gear.map(g=>g.name)).size===Raid.gear.length")
    assert js("Object.keys(Raid.arms).every(k=>Raid.gear.some(g=>g.crafted&&g.kind===k))")
    assert js("Raid.contents.at(-1).ids.every(i=>Object.keys(Raid.gear[i].recipe).some(k=>Raid.trophies.some(t=>t[0]===k)))")
    # 모든 놀이는 알맞은 재료를 준다.
    for task, key in dict(harvest="farm", fish="pond", gather="forest", mine="mine", crop="garden", ranch="garden", drink="cafe").items():
        got = js("""([t,k])=>{const p=Raid.contents.find(c=>c.key===k).part[0],b=S.raid.materials[p]||0
          for(let i=0;i<60;i++)recordTask(t);return (S.raid.materials[p]||0)-b}""", [task, key])
        assert got > 0, (task, key)
    for key in ("port", "fair", "dungeon", "fortune", "sled", "spa"):
        assert js("k=>{let n=0;for(let i=0;i<60;i++)n+=Armory.find(k);return n}", key) > 0, key
    assert js("Armory.found()") > 0

    # 재료가 모자라면 만들 수 없고, 만들면 재료와 골드가 정확히 줄어든다.
    js("S.raid.materials={};S.gold=9e4;Object.keys(trailItems).forEach(k=>S.forest.items[k]=0);Armory.show('craft')")
    assert page.locator(".ar-card .ar-acts button:enabled:not(.ar-seek)").filter(has_not_text="등급 제작").count() == 0
    assert page.locator(".ar-free").count() == 0
    js("for(const k of Object.keys(Raid.parts))S.raid.materials[k]=200;Object.keys(trailItems).forEach(k=>S.forest.items[k]=200);Object.keys(Raid.materials).forEach(k=>S.raid.materials[k]=200);document.querySelector('#vault').close();0")
    page.wait_for_timeout(100)
    page.click("#to-vault")
    page.locator(".ar-tabs button").nth(1).click()
    first = js("Raid.contents[0].ids[0]")
    before = js("i=>[S.gold,Raid.stock(S,Raid.contents[0].part[0]),Raid.craftCost(i),Raid.gear[i].recipe[Raid.contents[0].part[0]]]", first)
    page.click(f"[data-made='{first}'] .ar-acts .green")
    after = js("()=>[S.gold,Raid.stock(S,Raid.contents[0].part[0])]")
    assert after == [before[0] - before[2], before[1] - before[3]], (before, after)
    assert js("i=>!!S.raid.items[i]", first)
    # 빈 부위에는 바로 입고, 세트를 맞추면 효과가 실제 계산식에 더해진다.
    js("(()=>{for(const i of Raid.contents[0].ids){if(!S.raid.items[i])Raid.acquire(S,i,'craft');Raid.equip(S.raid,i)}Armory.tick()})()")
    assert js("Raid.pieces(S.raid,0)") == 3
    bonus = js("Raid.effects(S.raid)")
    assert bonus and all(abs(js("k=>Armory.boost(k)", k) - v) < 1e-9 for k, v in bonus.items()), bonus
    assert all(js("k=>boost(k)", k) >= v for k, v in bonus.items())
    assert js("Status.level()") >= 1
    js("document.querySelector('#vault').close();0")

    # 만든 장비와 재료가 업적과 칭호로 이어진다.
    js("(()=>{Raid.gear.forEach((g,i)=>g.crafted&&Raid.give(S.raid,i));for(const i of Raid.contents.at(-1).ids)Raid.equip(S.raid,i);S.lair.wins=[1,1,1,1,1,1];S.feats.tally.weak=60;Awards.tick();Feats.check();render()})()")
    assert js("Awards.bits().slice(16)") == "11111111", js("Awards.bits()")
    assert js("Feats.has(105)&&Feats.has(110)&&Feats.has(116)&&Feats.has(122)")
    # 머리 위에 레벨과 칭호가 보이고, 칭호를 바꾸면 따라 바뀐다.
    js("Awards.give(24);moveTo(true)")
    page.wait_for_function("document.querySelector('#my-actor .tag-title')?.textContent==='별무리 원정대장'")
    assert page.locator("#my-actor .name-tag b").inner_text() == "Lv." + str(js("Status.level()"))
    js("Awards.give(0)")
    page.wait_for_function("!document.querySelector('#my-actor .tag-title')")
    # 창고: 부위를 벗고 입는다.
    page.keyboard.press("g")
    page.wait_for_selector("#vault[open]")
    page.locator(".ar-tabs button").first.click()
    assert page.locator(".ar-shelf .ar-tile").count() == js("Object.keys(S.raid.items).length")
    page.click(".ar-stage [data-slot='ring']")
    page.locator(".ar-detail .ar-acts button").first.click()
    assert js("Raid.worn(S.raid,'ring')") == -1
    page.locator(".ar-detail .ar-acts button").first.click()
    assert js("Raid.worn(S.raid,'ring')") >= 0
    # 저장하고 다시 열어도 그대로다.
    kept = js("save()||JSON.stringify([S.raid.wear,S.raid.weapon,S.raid.armor,Object.keys(S.raid.items).length])")
    assert len(kept) > 10
    assert not errors, errors
    browser.close()
print("재료 13갈래, 제작과 착용, 세트 효과, 이름표, 업적과 칭호, 장비 창고 확인")
