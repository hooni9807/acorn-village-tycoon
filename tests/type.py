"""글자가 버튼과 칸 안에 알맞게 들어가는지 잰다.

글꼴의 여백이 아니라 실제로 칠해지는 획의 자리를 재서, 테두리에 닿거나 넘치는 글자,
한쪽으로 치우친 글자, 낱말 가운데서 끊긴 줄, 너무 작거나 흐린 글자, 서로 겹친 글자를 찾는다."""
import json
import os
import shutil
from pathlib import Path
from playwright.sync_api import sync_playwright
from screens import places, screens, shut, sizes, state
from session import login

MEASURE = (Path(__file__).parent / "type.js").read_text()

more = [
    ("길 닫힘", "S.way.open=['farm'];Raid.room(4);document.querySelector('.fd-fetch .green').click();Way.unlock()"),
    ("찾는 중", "Finder.fetch('wood',{title:'새벽검',verb:'제작하러',want:{wood:99,ore:99,gem:99},back:['gear',0]})"),
    ("다 모음", "Finder.fetch('wood',{title:'새벽검',verb:'제작하러',want:{wood:1},back:['gear',0]});Finder.tick()"),
    ("빈손 제작소", "Finder.stop();for(const k in S.forest.items)S.forest.items[k]=0;S.gold=10;S.nuts=S.cookies=0;Raid.room(4)"),
    ("빈손 장비점", "Raid.room(1,{tab:0})"),
    ("빈손 창고", "Armory.show('craft',3)"),
    ("빈손 주문서", "openPage(0)"),
    ("빈손 강화", "openPage(3)"),
    ("빈손 항구", "Port.show(1)"),
] + [(f"빈손 탐험 {i}", f"openTrail({i})") for i in range(1, 11)]

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME_PATH") or shutil.which("chromium"))
    page = browser.new_page(reduced_motion="reduce")
    page.set_default_timeout(9000)
    page.goto(os.getenv("GAME_URL", "http://127.0.0.1:3000/"))
    page.evaluate("document.fonts.ready.then(()=>1)")
    js, found, count = page.evaluate, {}, 0
    js("window.Measure=" + MEASURE)

    def look(width, name):
        global count
        count += 1
        for kind, where, text, detail in js("Measure()"):
            one = found.setdefault((kind, where, text), [detail, []])
            one[1].append(f"{width}·{name}")

    chosen = [sizes[int(i)] for i in os.getenv("SIZE", "0123")]
    for width, height in chosen:
        page.set_viewport_size(dict(width=width, height=height))
        page.wait_for_timeout(100)
        look(width, "로그인")
    login(page)
    page.click("#forest .flex button:last-child")
    for width, height in chosen:
        page.set_viewport_size(dict(width=width, height=height))
        js(state)
        js("Finder.stop()")
        for name, code in screens + more:
            js(shut)
            js("()=>{" + code + "}")
            page.wait_for_timeout(60)
            look(width, name)
        js(shut)
        js("Finder.stop()")
        for name, code in places:
            js("()=>{" + code + "}")
            page.wait_for_timeout(60)
            look(width, name)
        # 함께 노는 방, 대화창, 친구 농장은 차례로 눌러 들어간다.
        go = page.click
        go("#to-party")
        go(".new-room")
        look(width, "방 만들기")
        go(".activity-hunt")
        go(".create-room")
        page.wait_for_selector(".exit")
        look(width, "방 안")
        go(".ch-knob")
        look(width, "방 대화")
        go(".ch-smile")
        look(width, "그림말")
        go(".ch-close")
        go("#party .exit")
        page.wait_for_selector(".new-room")
        js(shut)
        js("Visit.show()")
        page.locator(".vi-farm button:enabled").first.click()
        page.wait_for_selector(".vi-tools")
        look(width, "친구 농장 안")
        for i in range(page.locator(".vi-tools button:enabled").count()):
            page.locator(".vi-tools button:enabled").nth(i).click()
            page.wait_for_timeout(60)
            look(width, f"친구 농장 도구 {i}")
            if page.locator(".ch-close").is_visible():
                go(".ch-close")
        go(".vi-exit")
        js(shut)
    browser.close()
if os.getenv("REPORT"):
    Path(os.environ["REPORT"]).write_text(json.dumps([[*k, *v] for k, v in found.items()], ensure_ascii=False))
for (kind, where, text), (detail, at) in sorted(found.items())[:60]:
    print(kind, where, repr(text), detail, at[0], f"외 {len(at) - 1}" if len(at) > 1 else "")
assert not found, f"{len(found)}곳"
print(f"화면 {count}번에서 글자의 크기, 여백, 줄바꿈, 대비가 알맞은 것 확인")
