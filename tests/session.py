"""미리보기용 계정 또는 로컬 인증 에뮬레이터에서만 로그인한다."""
from urllib.parse import urlsplit
from uuid import uuid4


def ready(page):
    page.wait_for_selector('main:not([inert])')


def login(page, email=None, wait=True, unlock=True):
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
