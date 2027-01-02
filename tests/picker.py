"""휴대폰과 컴퓨터에서 목록이 게임의 고르기 창으로 열리고, 고른 값이 그대로 반영되는지 검사한다."""
import os
import shutil
from playwright.sync_api import sync_playwright
from screens import state
from session import login

url = os.getenv("GAME_URL", "http://127.0.0.1:3000/")
shut = "document.querySelectorAll('dialog[open]').forEach(d=>d.close())"
places = [
    ("Raid.room(2)", "#raid .market-select", 0), ("Raid.room(4)", "#raid .market-select", 0), ("Store.show(3)", "#store .market-select", 0),
    ("Armory.show('bag')", ".iv-tools select", 1), ("Armory.show('craft')", "#vault .ar-jump", 0), ("Armory.ascend(9,3)", "#vault .ar-jump", 0), ("Kitchen.show()", ".meal-toolbar select", 0),
]
AUDIT = """()=>{
  const P=document.querySelector('#picker'), r=e=>e.getBoundingClientRect(), head=r(P.querySelector('.pk-head')), out=[]
  for(const s of ['.pk-find','.pk-tabs','.pk-list']){const e=P.querySelector(s);if(e&&r(e).top<head.bottom-1)out.push(s+' 가림')}
  for(const b of P.querySelectorAll('.pk-item'))for(const c of b.querySelectorAll('.pk-text,.pk-art'))
    if(r(c).top<r(b).top||r(c).bottom>r(b).bottom||r(c).right>r(b).right)out.push(b.textContent)
  const on=P.querySelector('.pk-item[aria-pressed=true]')
  if(on&&(r(on).top<r(P.querySelector('.pk-list')).top-1||r(on).bottom>innerHeight))out.push('고른 항목이 안 보임')
  return out.slice(0,5)
}"""
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME_PATH") or shutil.which("chromium"))
    errors = []
    for width, touch in ((320, True), (412, True), (1200, False)):
        page = browser.new_context(viewport=dict(width=width, height=860), has_touch=touch, is_mobile=touch, reduced_motion="reduce").new_page()
        page.set_default_timeout(8000)
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(url)
        login(page)
        page.evaluate(state)
        page.evaluate("()=>{Finder.stop();S.gold=9e6;Raid.gear.forEach((g,i)=>{if(i%3)S.raid.items[i]={level:i,miss:0}})}")
        press = (lambda e: e.tap()) if touch else (lambda e: e.click())
        for code, where, k in places:
            page.evaluate(shut)
            page.evaluate("()=>{" + code + "}")
            press(page.locator(where).nth(k))
            page.wait_for_selector("#picker[open]")
            bad = page.evaluate(AUDIT)
            assert not bad, (width, where, bad)
            other = page.locator(".pk-item:enabled[aria-pressed=false]").first
            value = other.get_attribute("data-value")
            press(other)
            page.wait_for_selector("#picker", state="hidden")
            assert page.locator(where).nth(k).input_value() == value, (width, where)
        # 찾기와 분류, 창 바깥을 눌러 닫기
        page.evaluate(shut)
        page.evaluate("Raid.room(2)")
        press(page.locator("#raid .market-select"))
        page.locator(".pk-find").fill("없는이름")
        assert page.locator(".pk-none").is_visible()
        page.locator(".pk-find").fill("")
        press(page.locator(".pk-tabs button").nth(1))
        assert page.locator(".pk-item").count() == int(page.locator(".pk-tabs small").nth(1).inner_text())
        page.mouse.click(width / 2, 6)
        page.wait_for_selector("#picker", state="hidden")
        if touch:
            # 화면을 넘기던 손가락으로는 열리지 않는다.
            box = page.locator("#raid .market-select").bounding_box()
            cdp = page.context.new_cdp_session(page)
            x, y = box["x"] + 20, box["y"] + 10
            for kind, at in (("touchStart", y), ("touchMove", y + 60), ("touchEnd", None)):
                cdp.send("Input.dispatchTouchEvent", dict(type=kind, touchPoints=[] if at is None else [dict(x=x, y=at)]))
            page.wait_for_timeout(100)
            assert page.locator("#picker").is_hidden()
        else:
            page.locator("#raid .market-select").focus()
            page.keyboard.press("Space")
            page.keyboard.press("ArrowDown")
            page.keyboard.press("Enter")
            page.wait_for_selector("#picker", state="hidden")
            page.locator("#raid .market-select").focus()
            page.keyboard.press("Enter")
            page.keyboard.press("Escape")
            page.wait_for_selector("#picker", state="hidden")
            assert page.locator("#raid").is_visible()
        print(width, "통과")
    assert not errors, errors
