"""전투 장면이 모든 조합에서 끝까지 이어지고, 장면의 체력이 정산 결과와 같으며, 건너뛰어도 안전한지 검사한다."""
import os
import shutil
from playwright.sync_api import sync_playwright
from session import login, ready

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME_PATH") or shutil.which("chromium"))
    errors = []

    def game(w, h, **more):
        page = browser.new_page(viewport=dict(width=w, height=h), **more)
        page.set_default_timeout(9000)
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(os.getenv("GAME_URL", "http://127.0.0.1:3000/"))
        login(page)
        page.click("#forest .flex button:last-child")
        page.evaluate("arrival=work=baker=now()+6e6")
        return page

    p = game(320, 568)
    p.set_viewport_size(dict(width=160, height=300))
    # 화면 시계를 직접 넘겨 5초짜리 장면도 바로 끝까지 돌린다.
    p.evaluate("""()=>{
      window.realFrame=requestAnimationFrame;window.realNow=performance.now.bind(performance)
      let t=realNow();const q=[]
      window.requestAnimationFrame=f=>(q.push(f),q.length);performance.now=()=>t
      window.reel=async(info)=>{
        let done=false,ms=0,seen=[]
        Duel.play(info).then(()=>done=true)
        while(!done&&ms<20000){
          t+=48;ms+=48
          for(const f of q.splice(0))f(t)
          for(let k=0;k<7;k++)await null
          const n=[...document.querySelectorAll('.duel-name span')].map(e=>+e.textContent.split(' / ')[0])
          if(n.length)seen=n
        }
        return {done,ms,seen,open:document.querySelector('#duel').open}}}""")
    wrong, count, longest = [], 0, 0
    # BOSS=0처럼 한 마리만 골라 나눠 돌릴 수 있다.
    for boss in map(int, os.getenv("BOSS", "01234")):
        for weapon in (0, 1, 2, 3, 7, *p.evaluate("['hammer','bow','orb','spear'].map(k=>Raid.gear.findIndex(g=>g.kind===k))")):
            for action in ("attack", "skill", "guard", "heal"):
                for kind in ("일격", "강타", "특수"):
                    ends = [None, "down"] + (["timeout"] if weapon == 0 else [])
                    if action != "heal" and kind == "일격":
                        ends += ["win", "seal"]
                    for end in ends:
                        dealt = 0 if action == "heal" else 120 if end in ("win", "seal") else 37
                        taken = 100 if end == "down" else 0 if end in ("win", "seal") or (action == "skill" and weapon == 2) else 13
                        heal = 11 if action == "heal" or (action == "skill" and weapon == 3) else 0
                        info = dict(i=boss, weapon=weapon, skill="필살기", name="보스", hp=80, max=150, foeHp=120, foeMax=140,
                                    phase=0 if end == "seal" else 1, turn=1 + count % 2, plan=kind, special=kind == "특수",
                                    smash=kind == "강타", action=action, dealt=dealt, heal=heal, taken=taken, end=end)
                        got = p.evaluate("i=>reel(i)", info)
                        count += 1
                        longest = max(longest, got["ms"])
                        want = [max(0, 80 + heal - taken), 120 - dealt]
                        if not got["done"] or got["open"] or got["seen"] != want:
                            wrong.append((boss, weapon, action, kind, end, got, want))
    assert not wrong, (len(wrong), wrong[:4])
    # 48ms씩 넘기므로 실제보다 조금 길게 잰다.
    assert longest < 9000, longest
    p.close()
    print(f"{count}가지 조합이 모두 끝나고 체력이 정산과 같은 것 확인 (가장 긴 장면 {longest / 1000:.1f}초)")

    p = game(844, 390)
    js = p.evaluate
    js("()=>{Raid.acquire(Object.assign(S,{gold:9e4}),0,'buy');save();document.querySelector('.raid-launch').click()}")
    js("document.querySelector('#raid .major').click()")
    p.wait_for_selector(".duel-versus")
    p.wait_for_selector(".duel-vs")
    p.keyboard.press("Escape")
    p.wait_for_selector("#duel", state="hidden")
    assert js("S.raid.run.turn===1") and p.locator("#raid .moves").is_visible()
    # 연달아 눌러도 한 턴만 지나고, 눌러 건너뛰면 다음 턴 화면이 열린다.
    p.locator("#raid .attack").dblclick()
    p.wait_for_selector("#duel[open]")
    assert js("S.raid.run.turn===2")
    p.wait_for_timeout(450)
    assert p.locator("#duel[open]").count()
    p.mouse.click(400, 200)
    p.wait_for_selector("#duel", state="hidden")
    assert p.locator("#raid .round").inner_text().startswith("2 /")
    # 장면 중에 화면을 돌리거나 새로고침해도 이미 끝난 턴을 다시 정산하지 않는다.
    p.locator("#raid .attack").click()
    p.set_viewport_size(dict(width=390, height=844))
    p.wait_for_timeout(300)
    size = js("(()=>{const c=document.querySelector('.duel-cam canvas');return [c.clientWidth,Math.round(c.width/Math.min(1.6,devicePixelRatio))]})()")
    assert size == [390, 390], size
    before = js("S.raid")
    p.reload()
    ready(p)
    assert js("S.raid") == before and not p.locator("#duel[open]").count()
    p.close()

    p = game(390, 844, reduced_motion="reduce")
    p.evaluate("()=>{Raid.acquire(Object.assign(S,{gold:9e4}),0,'buy');document.querySelector('.raid-launch').click();document.querySelector('#raid .major').click();document.querySelector('#raid .attack').click()}")
    assert not p.locator("#duel[open]").count() and p.locator("#raid .round").inner_text().startswith("2 /")
    assert not errors, errors
    browser.close()
print("건너뛰기, 두 번 누르기, 화면 회전, 새로고침, 동작 줄이기 확인")
