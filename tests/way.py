"""모험의 길: 잠긴 장소와 조건 표시, 해금 순서, 우회 차단, 예전 저장 유지, 화면 크기별 겹침을 검사한다."""
import os
import shutil
from pathlib import Path
from playwright.sync_api import sync_playwright
from session import login, ready

url = os.getenv("GAME_URL", "http://127.0.0.1:3000/")
shots = os.getenv("CAPTURE")
order = ["farm", "staff", "album", "tales", "cafe", "port", "crystal", "ember", "moon", "snow", "legend"]
# 앞 단계의 조건을 채운 상태에서 다음 길 하나만 여는 변화
moves = [
    ("staff", "S.orchard.stats.harvest=10"),
    ("album", "S.sold=2"),
    ("tales", "S.orchard.stats.harvest=40"),
    ("cafe", "S.sold=4"),
    ("port", "S.orchard.stats.harvest=90;S.sold=5"),
    ("crystal", "S.orchard.stats.harvest=160;S.harbor.trips[0]=1"),
    ("ember", "S.realm.best=4"),
    ("moon", "S.raid.progress[0].wins=1"),
    ("snow", "S.realm.best=6"),
    ("legend", "S.realm.clears=1;S.raid.progress.forEach(p=>p.wins=1)"),
]
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME_PATH") or shutil.which("chromium"))
    errors = []

    def fresh(**kind):
        page = browser.new_context(**kind).new_page()
        page.set_default_timeout(9000)
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(url)
        login(page, unlock=False)
        page.evaluate("arrival=work=baker=now()+6e6;S.orchard.stats??={};S.orchard.manual=true")
        return page

    page = fresh(viewport=dict(width=390, height=844), reduced_motion="reduce")
    js = page.evaluate
    assert js("S.way.open") == ["farm"] and js("Way.steps.map(s=>s.key)") == order
    assert "직원 사무소" in page.locator("#to-way").inner_text() and "농장 Lv.1 / 2" in page.locator("#to-way").inner_text()

    # 잠긴 장소에는 자물쇠와 조건이 붙고, 새 소식 수에는 들어가지 않는다.
    js("Minimap.show('port')")
    card = page.locator("[data-go=port]")
    assert "농장 Lv.1 / 4" in card.inner_text() and "납품 0 / 5건" in card.inner_text()
    assert card.locator(".way-lock").is_visible() and not page.locator("[data-go=rest] .way-lock").count()
    page.keyboard.press("Escape")
    js("S.tales.last='';render()")
    assert "tales" not in js("[...document.querySelectorAll('#roads .spot:not(.shut)')].map(b=>b.dataset.road)")
    # 어떤 방법으로 눌러도 열리지 않고 무엇을 하면 되는지 알려 준다.
    ways = [("별빛 항구", "document.querySelector('#port-launch').click()"), ("용바위 마을", "document.querySelector('.raid-launch').click()"),
            ("용바위 마을", "document.querySelector('#to-smith').click()"), ("수정골", "document.querySelector('#to-mine').click()"),
            ("수정골", "document.querySelector('#to-dungeon').click()"), ("달빛 마을", "document.querySelector('#to-market').click()"),
            ("눈꽃 마을", "document.querySelector('#to-spa').click()"), ("직원 사무소", "document.querySelector('#to-staff').click()")]
    for name, code in ways:
        js(code)
        assert js("[...document.querySelectorAll('dialog[open]')].map(d=>d.id)") == ["gate"], name
        assert page.locator("#gate h2").inner_text() == name and page.locator("#gate progress").count() >= 1
        page.keyboard.press("Escape")
    for key, name in (("h", "별빛 항구"), ("b", "용바위 마을"), ("d", "마을 장식 공방")):
        page.keyboard.press(key)
        assert page.locator("#gate h2").inner_text() == name
        page.keyboard.press("Escape")
    # 도전 창의 꾸미기 갈래와 채널의 혼자 도전도 같은 조건을 따른다.
    page.click("#to-goals")
    page.locator("#journal .switches button").nth(1).click()
    assert page.locator("#gate h2").inner_text() == "마을 장식 공방"
    js("document.querySelectorAll('dialog[open]').forEach(d=>d.close())")
    page.keyboard.press("6")
    for kind, name in (("dungeon", "수정골"), ("hunt", "용바위 마을")):
        page.click(".solo-" + kind)
        assert page.locator("#gate h2").inner_text() == name
        page.click("#gate .way-close")
    page.keyboard.press("Escape")
    # 할 일이 잠긴 곳에 있으면 그곳을 여는 일부터 안내한다.
    js("Minimap.show('crystal')")
    page.click(".mm-v-crystal .mm-open")
    assert page.locator("#gate .green").inner_text() == "농장으로 가기"
    page.click("#gate .green")
    assert js("!view") and not page.locator("dialog[open]").count()
    print("잠긴 장소 표시와 조건, 단축키와 바로가기 14가지의 우회 차단 확인")

    # 실제 수확으로 농장 레벨이 오르고 첫 길이 열린다.
    js("S.orchard.stats.harvest=8;S.trees[0]=now()-1;delete S.orchard.beds[0].crop;moveTo(false)")
    page.locator(".plot.ready").first.click()
    page.wait_for_selector("#gate.opened")
    assert page.locator("#gate h2").inner_text() == "직원 사무소"
    page.locator("#gate .gate-actions button").first.click()
    # 조건을 하나씩 채우면 정해진 순서대로만 열린다.
    for i, (key, code) in enumerate(moves):
        if key != "staff":
            js(code + ";render()")
            assert page.locator("#gate.opened h2").inner_text() == js(f"Way.steps[{i + 1}].name")
            page.locator("#gate .gate-actions button").first.click()
        assert js("S.way.open") == order[: i + 2], key
        rest = js("[...document.querySelectorAll('#roads .spot.shut')].map(b=>b.dataset.road)")
        assert all(js(f"Way.locked('{r}')") for r in rest)
        js("Way.show()")
        assert page.locator(".way-step.done").count() == i + 2
        assert page.locator(".way-step.now").count() == (0 if key == "legend" else 1)
        assert page.locator(".way-trail path").count() == 5
        page.keyboard.press("Escape")
    assert page.locator("#to-way").is_hidden() and not page.locator("#roads .spot.shut").count()
    # 숫자가 줄어도 연 길은 닫히지 않고, 새로고침해도 그대로다.
    js("S.orchard.stats.harvest=0;S.sold=0;render();save()")
    page.reload()
    ready(page)
    assert js("S.way.open") == order and not page.locator("#gate[open]").count()
    # 내 정보에서 길 지도를 다시 볼 수 있고, 열린 길은 바로 찾아간다.
    page.click("#to-status")
    page.get_by_role("button", name="모험의 길").click()
    page.get_by_role("button", name="눈꽃 마을 가 보기").click()
    assert page.locator("[data-tab=snow]").get_attribute("aria-selected") == "true" and page.locator(".mm-v-snow [data-go=spa]").is_enabled()
    page.keyboard.press("Escape")
    print("열한 단계의 순서, 새 길 알림, 다시 잠기지 않음, 바로 가기 확인")

    # 이 기능이 생기기 전 저장: 다니던 곳은 열려 있고, 안 가 본 곳만 조건이 붙는다.
    js("""()=>{delete S.way;S.harbor.trips=[2,0,0];S.realm.best=2;S.realm.clears=0;S.realm.market=null;S.realm.card='';S.realm.spa=0;S.realm.sled.best=0
      S.raid.items={0:{level:3,pity:0}};S.raid.weapon=0;S.raid.progress.forEach(p=>p.wins=0);S.tales.stamps=0;S.sold=0;save()}""")
    page.reload()
    ready(page)
    assert js("S.way.open") == ["farm", "port", "crystal", "ember"] and not page.locator("#gate[open]").count()
    page.keyboard.press("b")
    assert page.locator("#raid[open]").count()
    js("document.querySelector('#raid').close()")
    # 여러 길이 한꺼번에 열리면 다른 창을 닫은 뒤 하나씩 알린다.
    js("document.querySelector('#to-goals').click();S.sold=2;S.orchard.stats.harvest=40;render()")
    assert not page.locator("#gate[open]").count() and js("S.way.fresh.length") == 3
    page.keyboard.press("Escape")
    for name in ("직원 사무소", "마을 장식 공방", "세계수"):
        page.wait_for_function("n=>document.querySelector('#gate[open] h2')?.innerText===n", arg=name)
        page.locator("#gate .gate-actions button").first.click()
    print("예전 저장의 장소 유지와 여러 알림의 차례 확인")
    page.context.close()

    # 모두 잠긴 첫 화면이 가장 붐빈다. 이름표, 표시줄, 버튼이 서로 겹치지 않아야 한다.
    page = fresh(viewport=dict(width=390, height=844), reduced_motion="reduce")
    js = page.evaluate
    for width, height in ((320, 568), (360, 640), (375, 667), (390, 844), (430, 932), (768, 1024), (844, 390), (1024, 768), (1366, 768), (1920, 1080)):
        page.set_viewport_size(dict(width=width, height=height))
        for n, code in enumerate(["moveTo(false)", "moveTo(true)"]):
            js(code)
            page.wait_for_timeout(120)
            clash = js("""()=>{const box=e=>e.getBoundingClientRect(),hit=(a,b)=>a.left<b.right-3&&b.left<a.right-3&&a.top<b.bottom-3&&b.top<a.bottom-3
              const seen=s=>[...document.querySelectorAll(s)].filter(e=>e.offsetParent)
              const all=seen('#to-way,.quests button,aside button,footer,nav .badge,.tools button,#day,.plot>:last-child,.lot>:last-child')
              const out=[];all.forEach((e,i)=>{const a=box(e);if(a.left<0||a.right>innerWidth+1||a.top<0||a.bottom>innerHeight+1)out.push((e.id||e.innerText)+' 밖')
                for(const o of all.slice(i+1))if(!e.contains(o)&&!o.contains(e)&&hit(a,box(o)))out.push((e.id||e.innerText)+' × '+(o.id||o.innerText))})
              for(const e of seen('#to-way b'))if(e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='inline')out.push(e.innerText+' 넘침')
              return out}""")
            assert not clash, (width, height, n, clash)
        for code in ("Way.show()", "document.querySelector('#gate').close();document.querySelector('#port-launch').click()"):
            js(code)
            wide = js("""()=>{const d=[...document.querySelectorAll('dialog[open]')].at(-1);return [d.scrollWidth-d.clientWidth,
              [...d.querySelectorAll('button,b,small,span')].filter(e=>!e.closest('.way-medal,.way-me,.way-face')&&e.clientWidth&&e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).display!=='inline').map(e=>e.className+e.innerText)]}""")
            assert wide[0] <= 1 and not wide[1], (width, code, wide)
            js("document.querySelectorAll('dialog[open]').forEach(d=>d.close())")
    page.context.close()

    # 움직임을 켠 채로 자물쇠가 풀리는 장면을 본다.
    page = fresh(viewport=dict(width=390, height=844), reduced_motion="no-preference")
    page.evaluate("S.orchard.stats.harvest=10;render()")
    page.wait_for_selector("#gate.opened")
    for i in range(4):
        if shots:
            page.screenshot(path=Path(shots) / f"way-open-{i}.png")
        page.wait_for_timeout(260)
    page.wait_for_function("getComputedStyle(document.querySelector('.opened .way-medal>.way-lock')).visibility==='hidden'")
    page.click("#gate .green")
    assert page.locator("[data-tab=alley]").get_attribute("aria-selected") == "true" and page.locator("[data-go=staff].mm-glow").count()
    assert not errors, errors
    browser.close()
print("화면 크기 10종에서 겹침과 넘침 없음, 자물쇠가 풀리는 장면 확인")
