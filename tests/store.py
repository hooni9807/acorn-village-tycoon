"""전투 상점의 구매와 강화소를 검사한다. 산 물건의 수와 골드, 화면 자리 유지, 큰 골드 표시를 본다."""
import os
import shutil
from playwright.sync_api import sync_playwright
from session import login, ready

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME_PATH") or shutil.which("chromium"))
    page = browser.new_page(viewport=dict(width=390, height=844), reduced_motion="reduce")
    page.set_default_timeout(9000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(os.getenv("GAME_URL", "http://127.0.0.1:3000/"))
    login(page)
    js, click = page.evaluate, page.click
    js("arrival=work=baker=now()+6e6;S.gold=3000;S.raid.potions=0;S.raid.shards=0;render()")
    tab = lambda n: click(f".mk-nav button:nth-child({n})")

    # 물약과 강화 도구: 산 만큼만 늘고, 값만큼만 줄고, 모자라면 살 수 없다.
    click("#to-store")
    assert page.locator(".mk-ware").count() == 3
    click("[data-ware=potion] .green")
    assert js("[S.raid.potions,S.gold].join()") == "1,2905" and "샀어요" in page.inner_text("#store [role=status]")
    click("[data-ware=tonic] .green")
    assert js("[S.raid.materials.tonic,S.gold].join()") == "1,2685" and "보유 1" in page.inner_text("[data-ware=tonic]")
    click("[data-ware=dew] .mk-pack")
    assert js("[S.raid.materials.dew,S.gold].join()") == "10,1245"
    tab(2)
    assert page.locator("[data-ware=stone] .mk-pack").is_disabled() and page.locator("[data-ware=shard] .green").is_enabled()
    click("[data-ware=stone] .green")
    click("[data-ware=shard] .green")
    assert js("[S.raid.materials.stone,S.raid.shards,S.gold].join()") == "1,1,215"
    assert not page.locator("[data-ware] button:enabled").count()
    # 골드가 모이면 창을 닫지 않아도 단추가 살아난다.
    js("S.gold=400000;render()")
    page.wait_for_selector("[data-ware=stone] .mk-pack:enabled")

    # 장비는 사는 즉시 입는다.
    tab(3)
    assert page.locator(".mk-gear").count() == 7
    click("[data-ware=gear0] .green")
    assert js("S.raid.weapon===0&&S.gold") == 400000 - js("Raid.gear[0].price")
    assert page.locator("[data-ware=gear0] button").inner_text() == "착용 중"

    # 세트: 효과와 모은 수를 보고, 가진 장비를 한 번에 입는다. 보스의 재료는 팔지 않는다.
    js("Raid.contents.forEach(c=>c.ids.slice(0,2).forEach(i=>Raid.give(S.raid,i)))")
    tab(4)
    total = js("Raid.contents.length")
    assert page.locator(".mk-rail button").count() == total
    for k in range(total):
        page.locator(".mk-rail button").nth(k).click()
        c = js("k=>{const c=Raid.contents[k];return [c.set,c.ids.length,c.steps.length,!!c.part]}", k)
        assert page.inner_text(".mk-set h3") == c[0] + " 세트"
        assert page.locator(".mk-pieces button").count() == c[1] and page.locator(".mk-steps li").count() == c[2]
        assert bool(page.locator(".mk-part").count()) == c[3]
    page.locator(".mk-rail button").first.click()
    stayed = js("(()=>{const b=document.querySelector('.mk-body');b.scrollTop=60;return b.scrollTop})()")
    click(".mk-acts .green")
    assert js("Raid.pieces(S.raid,0)") == 2 and page.locator(".mk-steps li.on").count() == 1
    assert js("document.querySelector('.mk-body').scrollTop") == stayed
    part = js("Raid.contents[0].part[0]")
    had = js("k=>[Raid.stock(S,k),S.gold]", part)
    click(".mk-part .green")
    assert js("k=>[Raid.stock(S,k),S.gold]", part) == [had[0] + 3, had[1] - js("k=>Raid.price(k,3)", part)]
    click(".mk-pieces button")
    assert page.locator("#raid[open]").count() and not page.locator("#store[open]").count()
    js("document.querySelector('#raid').close()")
    page.reload()
    ready(page)
    assert js("[S.raid.materials.stone,S.raid.materials.dew,S.raid.materials.tonic].join()") == "1,10,1"
    print("물약, 강화 도구, 장비, 세트 재료 구매와 저장 확인")

    # 강화소: 강화를 눌러도 보던 자리가 그대로이고, 결과가 버튼 바로 위에 뜬다.
    js("S.gold=400000;S.raid.materials.stone=9;S.raid.shards=9;Raid.random=()=>0;Raid.room(2)")
    kinds = js("Object.keys(S.raid.items).map(i=>Raid.gear[i].slot)")
    assert {"weapon", "armor"} <= set(kinds) and len(set(kinds)) > 2, kinds
    for width, height in ((390, 844), (320, 568), (844, 390)):
        page.set_viewport_size(dict(width=width, height=height))
        page.locator("#raid .major").scroll_into_view_if_needed()
        spots = "()=>{const b=document.querySelector('#raid .major').getBoundingClientRect();return b.top}"
        for n in range(3):
            page.locator("#raid .major").scroll_into_view_if_needed()
            top = js(spots)
            click("#raid .major")
            page.wait_for_selector(".forge-said")
            # 처음 결과가 끼어들 때 말고는 버튼이 제자리에 있고, 언제나 화면 안에 보인다.
            now = js(spots)
            assert 0 <= now < height, (width, n, top, now)
            assert not n or abs(now - top) < 40, (width, n, top, now)
    # 무기, 방어구, 장신구 어느 것이든 강화되고 능력치가 오른다.
    done = js("""()=>{const R=S.raid,out=[];for(const i in R.items){const it=R.items[i];it.level=0;Raid.equip(R,+i);const a=JSON.stringify(Armory.numbers(+i,0))
      Raid.enhance(S,+i,false,()=>0.5);out.push(it.level===1&&JSON.stringify(Armory.numbers(+i,1))!==a)}return out}""")
    assert all(done), done
    print("강화 뒤 화면 자리 유지, 모든 종류의 장비 강화 확인")

    # 골드가 아주 많아도 내 마을 기록과 상점의 숫자가 칸 안에 들어간다.
    js("document.querySelectorAll('dialog[open]').forEach(d=>d.close());S.gold=9007199254740991;render()")
    for width, height in ((320, 568), (390, 844), (844, 390)):
        page.set_viewport_size(dict(width=width, height=height))
        for code, box, text in (("document.querySelector('#account-open').click()", "#player-facts>:first-child", "#player-facts>:first-child>*"),
                                ("Store.show(0)", "#store", ".mk-money")):
            js(code)
            wrong = js("""([box,text])=>{const b=document.querySelector(box).getBoundingClientRect()
              return [...document.querySelectorAll(text)].filter(e=>{const r=e.getBoundingClientRect(),g=document.createRange();g.selectNodeContents(e);const t=g.getBoundingClientRect()
                return r.left<b.left-1||r.right>b.right+1||t.right>b.right+1||e.scrollWidth>e.clientWidth+1}).map(e=>e.innerText)}""", [box, text])
            assert not wrong, (width, code, wrong)
            js("document.querySelectorAll('dialog[open]').forEach(d=>d.close())")
    assert not errors, errors
    browser.close()
print("가장 큰 골드에서도 숫자가 칸 안에 들어감 확인")
