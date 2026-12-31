"""업적 125개의 구성, 자동 달성과 누적 효과, 하나만 적용되는 칭호 효과를 검사한다."""
import os
import shutil
from pathlib import Path
from playwright.sync_api import sync_playwright
from session import login, ready

url = os.getenv("GAME_URL", "http://127.0.0.1:3000/")
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME_PATH") or shutil.which("chromium"))
    page = browser.new_page(viewport=dict(width=390, height=844), reduced_motion="reduce")
    page.set_default_timeout(7000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(url)
    login(page)
    js = page.evaluate
    quiet = "arrival=work=baker=now()+6e6"
    js(quiet)

    def snap(name):
        if os.getenv("CAPTURE"):
            page.screenshot(path=Path(os.environ["CAPTURE"]) / (name + ".png"))

    # 125개이고 이름이 겹치지 않으며, 등급이 높을수록 목표와 효과가 함께 커진다.
    assert js("Feats.total") == 125 and js("new Set(Feats.families.flatMap(f=>f.names)).size") == 125
    assert js("Feats.families.every(f=>f.goals.length===5&&f.goals.every((g,i)=>!i||g>f.goals[i-1]))")
    size = "id=>+Feats.info(id).effect.match(/[\\d.]+/)[0]"
    assert js("Array.from({length:125},(_,i)=>i+1).every(id=>id%5===1||(" + size + ")(id)>(" + size + ")(id-1))")
    assert js("Feats.size()") == 0 and js("Object.keys(Feats.owned()).length") == 0
    # 가장 큰 업적 효과도 칭호 효과보다 작다.
    assert js("Awards.titles.every((_,i)=>Object.entries(Awards.effects(i+1)).every(([k,n])=>k==='charm'||n>1.6))")

    # 달성하면 누르지 않아도 적용되고 서로 겹쳐 쌓인다.
    js("Orchard.stats().harvest=500;Orchard.stats().healthy=20;render()")
    assert js("[1,2,11].every(Feats.has)&&!Feats.has(3)")
    assert abs(js("boost('nut')") - 0.8) < 1e-9
    toast = page.locator(".honor-toast")
    assert "새 칭호" in toast.inner_text()
    page.wait_for_function("document.querySelector('.honor-toast').innerText.includes('업적 달성')")

    # 작은 효과도 반올림으로 사라지지 않는다. 0.8% × 1,000개 = 8개
    nuts = js("(()=>{let n=0;for(let i=0;i<250;i++)n+=boosted(4,'nut');return n})()")
    assert nuts == 1008, nuts

    # 칭호는 하나만 적용된다. 바꾸면 앞의 효과가 사라진다.
    js("S.sold=10;V.happy=V.visits=50;render()")
    base = js("[boost('order'),boost('visit'),charm()]")
    js("Awards.give(9)")
    assert abs(js("boost('order')") - base[0] - 20) < 1e-9
    pay = js("orderPay(4,0)")
    assert pay == round(68 * (1 + js("boost('order')") / 100))
    js("Awards.give(10)")
    assert js("boost('order')") == base[0] and abs(js("boost('visit')") - base[1] - 25) < 1e-9
    assert js("charm()") == base[2] + 10
    # 실제 손님 수입에도 붙는다.
    gained = js("(()=>{V.lots.fill(0);const g=S.gold;let b=0;for(let i=0;i<100;i++){b+=sale().money;ticket()}return[S.gold-g,b]})()")
    assert abs(gained[0] - gained[1] * (1 + js("boost('visit')") / 100)) < 3, gained

    # 성장, 병충해, 굽기, 창고, 항해, 전투 계산에 모두 연결된다.
    js("S.start=now()-1000;Awards.give(0)")
    before = js("[Orchard.duration(Orchard.seeds[0]),Orchard.risk(Orchard.seeds[0]),bakeTime(),Rest.second()]")
    js("for(let i=1;i<=125;i++)Feats.grant(i,true);Raid.acquire(Object.assign(S,{gold:1e6}),1,'buy')")
    after = js("[Orchard.duration(Orchard.seeds[0]),Orchard.risk(Orchard.seeds[0]),bakeTime(),Rest.second()]")
    assert after[0] == round(42 * 0.96, 2) and after[1] < before[1] and after[2] < before[2] and after[3] > before[3]
    stats = js("Raid.stats(S.raid)")
    assert (stats["max"], stats["attack"], stats["defense"]) == (112, 27, 0) and stats["ward"] == js("Math.min(60,boost('guard'))") > 0, stats
    assert js("Feats.owned().every(([k,n])=>n<=(['attack','hp'].includes(k)?16.01:8.01))"), js("Feats.owned()")
    js("for(let i=1;i<=125;i++)Feats.grant(i,false);render()")
    assert js("Feats.has(1)&&!Feats.has(5)")
    print("업적 구성, 자동 달성과 누적, 단일 칭호 효과, 계산식 연결 확인")

    # 화면에서 업적을 살펴보고, 달성은 저장된다.
    js("Orchard.stats().harvest=3100;S.sold=45;S.forest.catch=80;S.raid.progress[0].wins=8;Awards.give(4);render();document.querySelector('#titles').click()")
    page.wait_for_selector("#honors[open]")
    snap("feats-0")
    page.locator(".honor-modes button").nth(1).click()
    assert page.locator(".feat-card").count() == 5 and page.locator(".feat-medal").count() == 25
    assert "가득 찬 곳간" not in page.locator(".feat-card").first.inner_text()
    page.click('[data-feat="2"]')
    card = page.locator(".feat-card").first.inner_text()
    assert "가득 찬 곳간" in card and "적용 중" in card and "+0.4%" in card
    snap("feats-1")
    page.locator(".honor-tabs button").nth(3).click()
    assert "보스 처치" in page.locator("#honors").inner_text()
    for i, (w, h) in enumerate(((320, 568), (844, 390), (1280, 800), (390, 844))):
        page.set_viewport_size(dict(width=w, height=h))
        assert js("[...document.querySelectorAll('#honors .feat-card *')].every(e=>{const a=e.getBoundingClientRect(),b=e.closest('.feat-card').getBoundingClientRect();return a.left>=b.left-1&&a.right<=b.right+1})"), w
        assert js("[...document.querySelectorAll('#honors .grove-body *')].every(e=>e.getBoundingClientRect().right<=document.querySelector('#honors').getBoundingClientRect().right-8)"), w
        snap(f"feats-s{i}")
    page.set_viewport_size(dict(width=390, height=844))
    page.click("#honors .grove-close")
    size = js("Feats.size()")
    js("save()")
    page.wait_for_timeout(200)
    page.reload()
    ready(page)
    js(quiet)
    assert js("Feats.size()") == size and js("Awards.equipped()") == 4
    page.click("#to-status")
    page.locator("#status .feat-chips").scroll_into_view_if_needed()
    assert "칭호 숲의 달인" in page.locator("#status").inner_text()
    snap("feats-2")
    assert not errors, errors
    print("업적 화면, 작은 화면 배치, 저장과 내 정보 표시 확인")
    browser.close()
