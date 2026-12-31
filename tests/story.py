"""마을 이야기: 프롤로그 재생과 건너뛰기, 초보자 퀘스트의 순서와 보상, 길 잠금, 예전 마을, 결말, 화면 크기를 검사한다."""
import os
import shutil
from pathlib import Path
from playwright.sync_api import sync_playwright
from session import login, ready

# 나눠 돌릴 때: PART=play(움직임), quest(퀘스트), size(화면 크기). SIZE로 크기를 고른다.
part = os.getenv("PART", "play quest size").split()
url = os.getenv("GAME_URL", "http://127.0.0.1:3000/")
MEASURE = (Path(__file__).parent / "type.js").read_text()
order = ["farm", "bake", "staff", "album", "trail", "tales", "cafe", "port", "crystal", "ember", "moon", "snow"]
# 장마다 목표를 채우는 변화. 앞의 값은 길을 여는 조건이다.
done = {
    "bake": "S.feats.tally.bake=2;S.sold=2",
    "staff": "S.village.staff[0]=true;S.skill.lv.seed=1",
    "album": "S.album.deposits[0].nuts=1",
    "trail": "S.feats.tally.gather=1;S.feats.tally.fish=1;S.feats.tally.mine=3;S.orchard.stats.harvest=40",
    "tales": "S.tales.stamps=1;S.sold=5",
    "cafe": "S.cafe.served=2;S.orchard.stats.harvest=90",
    "port": "S.harbor.trips[0]=1;S.orchard.stats.harvest=160",
    "crystal": "S.realm.best=4",
    "ember": "S.raid.items[0]={level:0,pity:0};S.raid.progress[0].wins=1",
    "moon": "S.realm.market={day:'x',sold:{gem:1},bought:{}};S.realm.card='x';S.realm.best=6",
    "snow": "S.realm.sled.best=3;S.realm.spa=1",
}
# 장을 마치면 열리는 길
opens = dict(farm="staff", staff="album", trail="tales", tales="cafe", cafe="port", port="crystal", crystal="ember", ember="moon", moon="snow")

shut = "document.querySelectorAll('dialog[open]').forEach(d=>d.close())"

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME_PATH") or shutil.which("chromium"))
    errors = []

    def fresh(**kind):
        page = browser.new_context(**kind).new_page()
        page.set_default_timeout(9000)
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(url)
        login(page, unlock=False, story=True)
        return page

    phone = dict(width=390, height=844)
    if "play" in part:
        # 움직이는 화면: 새 마을은 프롤로그로 시작하고, 글이 끝나면 저절로 다음 장면으로 넘어간다.
        page = fresh(viewport=phone, reduced_motion="no-preference")
        js = page.evaluate
        assert js("[document.querySelector('#movie').open,window.lessonActive,S.story.seen,S.story.vet]") == [True, True, False, False]
        page.wait_for_selector("[data-shot='1']")
        page.click(".mv-stage")
        for i in range(2, 7):
            while js("+[...document.querySelectorAll('.mv-shot')].at(-1).dataset.shot") < i:
                page.click(".mv-next")
        page.wait_for_function("document.querySelectorAll('.mv-shot').length===1")
        assert "별빛을 찾아서" in page.locator(".mv-title").inner_text() and page.locator(".mv-skip").is_hidden()
        page.click(".mv-next")
        if not js("S.story.seen"):
            page.click(".mv-next")
        page.wait_for_selector("#story.talk .tk-line")
        assert js("S.story.seen&&!window.lessonActive&&!document.querySelector('#movie').open")
        print("프롤로그 일곱 장면, 자동 넘김과 직접 넘김 확인")
        page.context.close()

    if "quest" in part:
        page = fresh(viewport=phone, reduced_motion="reduce")
        js = page.evaluate
        page.keyboard.press("Escape")
        page.wait_for_selector("#story.talk")
        assert js("S.story.seen")
        page.reload()
        ready(page)
        # 새로고침해도 프롤로그는 다시 나오지 않고, 듣지 않은 이야기부터 이어진다.
        page.wait_for_selector("#story.talk")
        assert not js("document.querySelector('#movie').open")
        for _ in range(3):
            page.click(".tk-row .green")
        page.wait_for_selector("#story.book .now .bk-goals")
        assert js("S.story.met") == "farm" and page.locator(".bk-goals li").count() == 4
        js("arrival=work=baker=now()+6e6")

        # 첫 장은 실제 버튼으로 한다: 심고, 거두고, 팔아서 100골드를 번다.
        page.locator(".bk-goals button").first.click()
        assert js("!view") and "도토리나무 심기" in page.locator("#to-way").inner_text()
        js("S.trees[1]=now()-1;Orchard.data().manual=true;render()")
        for i in (0, 1):
            page.locator(".plot").nth(i).click()
        for i in (2, 3):
            assert js(f"Orchard.plant({i},0)")
            js(f"S.trees[{i}]=now()-1;render()")
            page.locator(".plot").nth(i).click()
        assert js("S.orchard.stats.sow===2&&S.orchard.stats.harvest>=10&&Way.level()===2")
        # 농장 레벨을 채워도 이야기를 마치기 전에는 다음 길이 열리지 않는다.
        assert js("S.way.open") == ["farm"]
        page.click("#to-way")
        page.get_by_role("button", name="시장에 도토리 팔기 하러 가기").click()
        page.locator("#book .row button").first.click()
        page.keyboard.press("Escape")
        if js("S.story.earned") < 100:
            js("S.gold+=100-S.story.earned;render()")
        page.wait_for_selector("#story.talk")
        gold, nuts = js("[S.gold,S.nuts]")
        page.click(".tk-row .quiet")
        page.wait_for_selector("#story.prize")
        assert js("[S.gold,S.nuts]") == [gold + 60, nuts + 4] and js("S.story.done") == ["farm"]
        # 보상 화면을 닫지 않고 새로고침해도 보상은 한 번만 받는다.
        page.reload()
        ready(page)
        page.wait_for_selector("#gate.opened")
        assert js("S.gold") == gold + 60 and page.locator("#gate h2").inner_text() == "직원 사무소"
        js("arrival=work=baker=now()+6e6;Orchard.data().manual=true;S.orchard.working=false")
        print("첫 장의 네 목표, 길 잠금, 보상 한 번 지급 확인")

        # 나머지 장도 정해진 순서로만 이어지고, 마칠 때마다 다음 길이 열린다.
        for i, key in enumerate(order[1:], 1):
            js(shut)
            page.wait_for_function("k=>{document.querySelector('#gate[open]')&&document.querySelector('#gate').close();return S.story.met===k||document.querySelector('#story.talk[open]')}", arg=key)
            if js("S.story.met") != key:
                page.click(".tk-row .quiet")
            assert js("S.story.met") == key
            js(shut)
            after = opens.get(key)
            js(done[key] + ";render()")
            assert not after or after not in js("S.way.open"), key
            page.wait_for_function("()=>{document.querySelector('#gate[open]')&&document.querySelector('#gate').close();return document.querySelector('#story.talk[open]')}")
            page.click(".tk-row .quiet")
            page.wait_for_selector("#story.prize")
            assert js("S.story.done") == order[: i + 1]
            assert not after or after in js("S.way.open"), key
        js(shut)
        assert js("S.story.end") is False and "legend" not in js("S.way.open")
        print("열두 장의 순서와 해금 연결 확인")

        # 던전 정복과 다섯 보스를 마치면 결말이 저절로 나온다.
        gold = js("S.gold")
        js("S.realm.clears=1;S.raid.progress.forEach(p=>p.wins=1);render()")
        page.wait_for_selector("#gate.opened")
        page.locator("#gate .gate-actions button").first.click()
        page.wait_for_selector("#movie[open]")
        for _ in range(3):
            page.click(".mv-next")
        assert js("S.story.end") and js("S.gold") == gold + 3000
        page.wait_for_timeout(900)
        assert not js("document.querySelector('#movie').open")
        js("Story.show()")
        page.locator(".bk-list > li:last-child button").click()
        page.click(".mv-skip")
        assert js("S.gold") == gold + 3000
        print("공주를 구하는 결말과 한 번뿐인 선물 확인")

        # 예전부터 하던 마을: 프롤로그만 한 번 보여 주고 길을 잠그지 않는다.
        js("delete S.story;delete S.way;S.sold=2;S.orchard.stats.harvest=10;save()")
        page.reload()
        ready(page)
        page.wait_for_selector("#movie[open], #rest[open]")
        js("document.querySelector('#rest').close()")
        page.wait_for_selector("#movie[open]")
        page.click(".mv-skip")
        page.wait_for_selector("#story.book")
        assert js("S.story.vet&&Way.steps.every(s=>s.needs.every(n=>n[4]!=='story'))")
        js(shut)
        page.wait_for_timeout(900)
        assert not page.locator("#story[open]").count()
        page.click("#to-status")
        page.get_by_role("button", name="마을 이야기", exact=True).click()
        assert page.locator("#story .now").count() == 1
        print("예전 마을은 잠그지 않고 내 정보에서 이야기 열기 확인")
        page.context.close()

    if "size" in part:
        # 화면 크기마다 글자와 버튼이 넘치거나 겹치지 않아야 한다.
        page = fresh(viewport=phone, reduced_motion="reduce")
        js = page.evaluate
        js("window.Measure=" + MEASURE)
        js("document.querySelector('.mv-skip').click()")
        bad = []

        def look(name):
            page.wait_for_timeout(90)
            size = page.viewport_size
            top = js("""()=>{const d=[...document.querySelectorAll('dialog[open]')].at(-1);if(!d)return [];const out=d.scrollWidth>d.clientWidth+1?['가로 넘침']:[]
              const box=e=>e.getBoundingClientRect(),hit=(a,b)=>a.left<b.right-2&&b.left<a.right-2&&a.top<b.bottom-2&&b.top<a.bottom-2
              const L=[...d.querySelectorAll('.mv-say,.mv-title,.mv-skip,.mv-words,.mv-line,.mv-next')].filter(e=>e.offsetParent!==null&&!e.hidden)
              L.forEach((a,i)=>{const r=box(a);if(r.left<-1||r.right>innerWidth+1||r.top<-1||r.bottom>innerHeight+1)out.push(a.className+' 밖')
                for(const b of L.slice(i+1))if(!a.contains(b)&&!b.contains(a)&&hit(r,box(b)))out.push(a.className+' × '+b.className)});return out}""")
            bad.extend((size["width"], name, x) for x in top + [m for m in js("Measure()") if ".plot" not in m[1]])

        sizes = ((320, 568), (360, 640), (390, 844), (768, 1024), (844, 390), (1366, 768))
        for width, height in [sizes[int(i)] for i in os.getenv("SIZE", "012345")]:
            page.set_viewport_size(dict(width=width, height=height))
            for part, n in (("Story.play()", 7), ("Story.finale()", 3)):
                js(shut)
                js(part + ";0")
                for i in range(n):
                    look(f"{part} {i}")
                    if i < n - 1:
                        page.click(".mv-next")
                js("document.querySelector('.mv-skip').click()")
            js("S.story.done=[];S.story.met='farm';Story.show()")
            look("이야기책")
            for i, key in enumerate(order):
                js(shut)
                js("([k,i])=>{S.story.done=Story.chapters.slice(0,i).map(c=>c.key);S.story.met='';Way.steps.forEach(s=>S.way.open.includes(s.key)||S.way.open.push(s.key));S.way.fresh=[];Story.show()}", [key, i])
                look(f"책 {key}")
                page.locator("#story .now .bk-acts button").click()
                for k in range(3):
                    look(f"대화 {key} {k}")
                    if k < 2:
                        page.click(".tk-row .green")
            js(shut)
            for k in range(3):
                js(f"S.story.done=Story.chapters.slice(0,{k * 4}).map(c=>c.key);S.story.met=Story.chapters[{k * 4}].key;S.story.peak=[];render()")
                for go in ("moveTo(false)", "Roads.enter()"):
                    js(go)
                    look(f"표시줄 {k} {go}")
        assert not bad, bad[:40]
        print("화면 크기에서 장면, 대화, 이야기책의 넘침과 겹침 없음")
    assert not errors, errors
    browser.close()
