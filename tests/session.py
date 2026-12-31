"""미리보기용 계정 또는 로컬 인증 에뮬레이터에서만 로그인한다."""
from urllib.parse import urlsplit
from uuid import uuid4


def ready(page):
    page.wait_for_selector('main:not([inert])')


def login(page, email=None, wait=True, unlock=True, story=False):
    if urlsplit(page.url).hostname not in ('127.0.0.1', 'localhost'):
        raise ValueError('로컬 테스트 주소만 사용하세요.')
    if 'emulator=1' in page.url:
        email = email or f'player-{uuid4().hex[:12]}@example.test'
        with page.expect_popup() as event:
            page.click('#google:enabled')
        handler = event.value
        handler.wait_for_selector('button:visible')
        handler.wait_for_load_state('networkidle')
        if handler.get_by_text(email, exact=True).count():
            handler.get_by_text(email, exact=True).first.click()
        else:
            handler.get_by_text('Add new account').click()
            handler.fill('#email-input', email)
            handler.fill('#display-name-input', '숲지기')
            handler.click('#sign-in')
    else:
        page.click('#trial')
    if wait:
        ready(page)
        if not story:
            # 프롤로그와 초보자 퀘스트는 tests/story.py에서 따로 본다.
            page.evaluate('Story.free()')
        if unlock:
            # 모험의 길은 tests/way.py에서 따로 본다. 다른 검사는 모든 장소를 연 채로 시작한다.
            page.evaluate('Way.unlock()')


def road(page, selector):
    """갈림길 지도를 열어 장소로 이동하고, 도착한 뒤 원래 지도로 돌아온다."""
    page.evaluate("""s=>{Roads.enter();const all=[...document.querySelectorAll('.spots')]
      Roads.show(all.indexOf(document.querySelector(s).closest('.spots')))}""", selector)
    page.click(selector)
    if not page.evaluate("Paint.still.matches"):
        page.locator('.journey').click(position=dict(x=20, y=20))
        page.wait_for_selector('.journey', state='detached')
    page.evaluate("moveTo(view)")


# 싸움이 끝났거나, 내가 고를 수 있거나, 쓰러져 있어서 고를 수 없는 때
READY = "Lair.state().stage==='over'||(!Lair.busy()&&(document.querySelector('.la-menu')||!(Lair.state().team[window.fightSeat]?.hp>0)))"


def seat(page):
    page.wait_for_selector(".la-life.me")
    page.evaluate("()=>{const k=[...document.querySelectorAll('.la-life')].findIndex(e=>e.classList.contains('me'));window.fightSeat=Object.keys(Lair.state().team)[k]}")


def fight(team, turns=20):
    """채널에 모인 친구들이 자리 순서대로 첫 번째로 쓸 수 있는 기술을 골라 전투를 치른다."""
    for p in team:
        seat(p)
    for n in range(1, turns):
        for p in team:
            p.wait_for_function(READY, timeout=60000)
            if p.evaluate("Lair.state().stage") == "over":
                return
            if p.locator(".la-menu").count():
                p.click(".m-fight")
                k = p.evaluate("""()=>{const l=[...document.querySelectorAll('.la-moves button')].slice(0,3)
                  const i=l.findIndex(b=>!b.disabled&&!b.textContent.includes('막혀'));return Math.max(0,i)}""")
                p.locator(".la-moves button").nth(k).click()
