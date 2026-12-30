"""미리보기용 계정 또는 로컬 인증 에뮬레이터에서만 로그인한다."""
from urllib.parse import urlsplit
from uuid import uuid4


def ready(page):
    page.wait_for_selector('main:not([inert])')


def login(page, email=None, wait=True):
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
