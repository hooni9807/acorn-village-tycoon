"""황금 스킬트리: 찍는 순서와 비용, 실제 효과, 자동화 여섯 가지, 저장, 화면 크기를 확인한다."""
import os
import shutil

from playwright.sync_api import sync_playwright

from session import login, ready

url = os.getenv("GAME_URL", "http://127.0.0.1:3000/")
OVERLAP = """()=>{const v=document.querySelector('.sk-view').getBoundingClientRect(),out=[]
  const all=[...document.querySelectorAll('.sk-node')].map(b=>({n:b.dataset.node,s:b.querySelector('.sk-sign').getBoundingClientRect(),d:b.querySelector('.sk-disc').getBoundingClientRect()}))
  for(const a of all){if(a.s.left<v.left||a.s.right>v.right)out.push(a.n+' 밖')
    for(const b of all)if(a!==b)for(const r of [b.s,b.d])if(a.s.left<r.right-1&&a.s.right>r.left+1&&a.s.top<r.bottom-1&&a.s.bottom>r.top+1)out.push(a.n+' '+b.n)}
  const c=document.querySelector('.sk-card'),p=document.querySelector('#skill')
  if(c.scrollWidth>c.clientWidth+1)out.push('설명 넘침')
  if(p.scrollHeight>p.clientHeight+1)out.push('창 넘침')
  if(document.querySelector('.sk-view').clientHeight<140)out.push('나무가 안 보임')
  const w=document.querySelector('.sk-buy,.sk-switch')?.getBoundingClientRect(),q=p.getBoundingClientRect()
  if(w&&w.bottom>q.bottom+1&&c.scrollHeight<=c.clientHeight+1)out.push('버튼이 밖')
  return out}"""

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
    js("arrival=work=baker=now()+9e9;Raid&&(S.gold=29);render()")

    # 순서와 비용
    assert js("Skill.buy('seed')") == 0 and js("Skill.buy('nut')") == 0
    page.keyboard.press("k")
    assert page.locator(".sk-buy").is_disabled()
    js("S.gold=30;render()")
    page.click(".sk-buy")
    assert js("[S.gold,Skill.level('seed')]") == [0, 1]
    page.click("[data-node='reap']")
    assert "흥정" not in page.locator(".sk-card").inner_text() and page.locator(".sk-want").count() == 2
    js("S.gold=1e9;render()")
    assert js("Skill.buy('reap',0)") == 0, "조건 없이 자동화를 열 수 없다"
    page.click("[data-node='grow']")
    before = js("[S.gold,Skill.price(Skill.nodes[1]),Skill.price(Skill.nodes[1],1)]")
    page.click(".sk-pick button:nth-of-type(2)")
    page.click(".sk-buy")
    assert js("Skill.level('grow')") == 10 and js("S.gold") < before[0] - before[1] - before[2]
    assert "최고 단계" in page.locator(".sk-card").inner_text()
    js("S.gold=Skill.price(Skill.nodes[2])+Skill.price(Skill.nodes[2],1)")
    assert js("Skill.buy('nut',0)") == 2 and js("S.gold") == 0
    assert js("Skill.nodes.every(n=>{for(let i=1;i<n.max;i++)if(Skill.price(n,i)<=Skill.price(n,i-1))return false;return true})")
    print("찍는 순서, 묶음 구매, 골드 계산 확인")

    # 효과가 실제 계산식에 들어간다.
    base = js("""()=>{const old={...S.skill.lv},r=[];const m=()=>[Orchard.duration(Orchard.seeds[0]),bakeTime(),batchMax(),orderPay(5,1),salePay(100,1),charm(),Rest.flow().each]
      S.gold=1e9;r.push(m());for(const id of ['nut','bake','batch','visit','order'])Skill.buy(id,0);r.push(m());return r}""")
    a, b = base
    assert b[1] < a[1] and b[2] == a[2] + 5 and b[3] > a[3] and b[6] > a[6], base
    # 자동화 한 가지씩
    # 1초마다 도는 자동화를 멈춰 두고 step()으로 한 번씩만 돌린다.
    js("()=>{window.lessonActive=true;window.step=()=>{window.lessonActive=false;Skill.run();window.lessonActive=true}}")
    js("document.querySelector('#skill').close()")
    js("S.trees=[1,1,now()+9e6,0,-1,-1];S.nuts=0;S.oven=0;Orchard.data().manual=false;Skill.buy('reap')")
    js("step()")
    assert js("S.nuts") > 0 and js("S.trees.slice(0,4).every(t=>t>now())"), "모든 밭을 거두고 다시 심는다"
    js("()=>{S.skill.off.reap=true;S.trees[0]=1;step()}")
    assert js("S.trees[0]") == 1, "끄면 멈춘다"
    js("()=>{delete S.skill.off.reap;S.trees[0]=0;Orchard.data().manual=true;step()}")
    assert js("S.trees[0]") == 0, "자동 심기를 끈 밭은 비워 둔다"
    js("()=>{Orchard.data().manual=false;Skill.buy('risk',0);Skill.buy('tend');S.skill.seed=2;step()}")
    assert js("S.orchard.beds[0].crop.id") == 2
    js("()=>{const c=S.orchard.beds[0].crop;c.start=now()-9e4;S.trees[0]=now()+1e4;c.hit=true;c.protect=''}")
    gold = js("S.gold")
    assert js("Orchard.inspect(0).sick")
    js("step()")
    assert not js("Orchard.inspect(0).sick") and js("S.gold") == gold
    js("()=>{S.trees=S.trees.map(()=>now()+9e6);Skill.buy('oven');S.cookies=0;S.nuts=0;S.batch=3;S.oven=1;step()}")
    assert js("S.cookies") == 6 and js("S.oven") == 0
    js("()=>{S.nuts=40;step()}")
    assert js("S.batch") == js("batchMax()") and js("S.oven") > 0
    js("()=>{S.gold=1e9;S.nuts=30;S.cookies=9;S.sold=2;Skill.buy('ship')}")
    was = js("[S.gold,S.sold]")
    js("step()")
    assert js("S.sold") == was[1] + 1 and js("S.gold") > was[0] + 45
    js("step()")
    assert js("S.sold") == was[1] + 1, "주문은 3초에 하나씩 보낸다"
    js("()=>{Skill.buy('market',0);Skill.buy('sell');S.skill.off.ship=true;S.skill.keep=30;S.nuts=130;S.cookies=39}")
    was = js("[S.gold,salePay(100,1)]")
    js("step()")
    assert js("[S.nuts,S.cookies,S.gold]") == [30, 39, was[0] + was[1]]
    # 자동화가 켜져 있으면 모리와 보리는 같은 일을 겹쳐 하지 않는다.
    js("()=>{V.staff=[true,true,true];S.trees[0]=1;S.oven=1;work=baker=0;S.nuts=0;window.lessonActive=false;operate();window.lessonActive=true}")
    assert js("S.trees[0]") == 1 and js("S.oven") == 1
    js("window.lessonActive=false")
    print("효율, 자동 수확·돌봄·화덕·납품·판매와 끄기 확인")

    # 쉬는 동안의 골드
    js("()=>{for(const id of ['charm','night'])Skill.buy(id,0);S.skill.off={reap:true,oven:true,ship:true,sell:true};S.gold=0;arrival=now()+9e9;S.rest.nuts=S.rest.time=0;S.rest.at=now()-3600e3}")
    page.wait_for_selector("#rest[open]")
    assert js("S.rest.gold") > 100 and "골드" in page.locator(".rest-take").inner_text()
    kept = js("Math.floor(S.rest.gold)")
    page.click(".rest-take")
    assert js("S.gold") == kept and js("S.rest.gold") == 0
    js("document.querySelector('#rest').close()")

    # 저장을 다시 불러오고, 망가진 값은 바로잡는다.
    js("()=>{S.skill.lv.nut=999;S.skill.lv.visit='x';S.skill.lv.none=3;S.skill.seed=9;S.skill.keep=-5;save()}")
    page.wait_for_timeout(1800)
    page.reload()
    ready(page)
    assert js("[Skill.level('nut'),Skill.level('visit'),S.skill.seed,S.skill.keep,Skill.has('reap')]") == [20, 0, 0, 30, True]
    print("쉬는 동안의 골드, 저장과 복구 확인")

    # 화면
    js("()=>{Skill.nodes.forEach(n=>S.skill.lv[n.id]=n.id==='crown'?3:Math.min(n.max,6));S.skill.off={reap:true,oven:true,ship:true,sell:true};S.gold=123456789;S.rest.at=now();document.querySelectorAll('dialog[open]').forEach(d=>d.close())}")
    page.click("#to-business")
    page.click("#open-skill")
    for w, h in [(320, 568), (360, 640), (375, 667), (390, 844), (430, 932), (568, 320), (667, 375), (844, 390), (768, 1024), (1280, 800)]:
        page.set_viewport_size(dict(width=w, height=h))
        page.wait_for_timeout(120)
        for node in ("sell", "tend", "seed", "crown"):
            js(f"Skill.show('{node}')")
            bad = js(OVERLAP)
            assert not bad, (w, h, node, bad)
    # 자동화가 열리는 장면
    page.emulate_media(reduced_motion="no-preference")
    page.set_viewport_size(dict(width=390, height=844))
    js("()=>{delete S.skill.lv.sell;S.skill.lv.order=20;S.gold=1e6;Skill.show('sell')}")
    page.click(".sk-buy")
    page.wait_for_selector(".sk-fest")
    page.keyboard.press("Enter")
    page.wait_for_selector(".sk-fest", state="detached")
    assert js("Skill.has('sell')")
    page.click(".sk-switch")
    assert js("Skill.on('sell')") is False
    page.keyboard.press("Escape")
    assert not js("document.querySelector('#skill').open")
    # 떠오르는 숫자는 그 밭 위에 뜨고, 밭의 이름표를 건드리지 않는다.
    js("()=>{moveTo(false);S.skill.off={};S.trees=[1,1,1,1,1,1];Skill.run()}")
    pops = js("""()=>[...document.querySelectorAll('.sk-pop.nut')].map((e,i)=>{const p=plots[i].getBoundingClientRect(),x=parseFloat(e.style.left),y=parseFloat(e.style.top)
      return e.parentElement===document.body&&x>p.left&&x<p.right&&y>p.top&&y<p.bottom})""")
    assert pops == [True] * 6, pops
    assert js("plots.every(p=>/초$/.test(p.lastChild.textContent)&&!p.querySelector('.sk-pop'))")
    page.wait_for_function("!document.querySelector('.sk-pop')")
    assert not errors, errors
    print("화면 크기 10종에서 겹침과 넘침 없음, 자동화 장면과 단축키 확인")
    browser.close()
