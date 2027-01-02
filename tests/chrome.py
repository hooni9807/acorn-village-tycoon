# 배포 주소를 흉내 내 브라우저마다 크롬 안내가 맞게 뜨는지 본다. 실제 서버에는 연결하지 않는다.
import mimetypes, os, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).parent.parent / 'public'
HOME = 'https://acorn-village-tycoon-9807.web.app/'
AND = 'Mozilla/5.0 (Linux; Android 14; SM-S921N%s) AppleWebKit/537.36 (KHTML, like Gecko) %sChrome/130.0.0.0 Mobile Safari/537.36%s'
IOS = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) %s'
WIN = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36%s'
CASES = [
    ('안드로이드 크롬', AND % ('', '', ''), ['Chromium', 'Google Chrome'], None),
    ('예전 안드로이드 크롬', AND % ('', '', ''), None, None),
    ('아이폰 크롬', IOS % 'CriOS/130.0.0.0 Mobile/15E148 Safari/604.1', None, None),
    ('윈도우 크롬', WIN % '', ['Chromium', 'Google Chrome'], None),
    ('안드로이드 카카오톡', AND % ('; wv', 'Version/4.0 ', ' KAKAOTALK/11.0'), ['Chromium', 'Android WebView'], 'intent:'),
    ('삼성 인터넷', AND % ('', 'SamsungBrowser/27.0 ', ''), ['Chromium', 'Samsung Internet'], 'intent:'),
    ('아이폰 사파리', IOS % 'Version/18.0 Mobile/15E148 Safari/604.1', None, 'googlechromes:'),
    ('아이폰 카카오톡', IOS % 'Mobile/15E148 KAKAOTALK 11.0', None, 'googlechromes:'),
    ('윈도우 엣지', WIN % ' Edg/130.0.0.0', ['Chromium', 'Microsoft Edge'], ''),
    ('네이버 웨일', WIN % ' Whale/4.0', ['Chromium', 'Whale'], ''),
    ('파이어폭스', 'Mozilla/5.0 (Windows NT 10.0; rv:130.0) Gecko/20100101 Firefox/130.0', None, ''),
]

def serve(route):
    name = route.request.url.split('?')[0].replace(HOME, '') or 'index.html'
    file = ROOT / name
    if not route.request.url.startswith(HOME) or not file.is_file():
        return route.abort()
    if name == 'realtime.js':
        return route.fulfill(content_type='text/javascript', body='export const accounts = async () => ({ login: async () => {} })')
    route.fulfill(content_type=mimetypes.guess_type(name)[0] or 'text/javascript', body=file.read_bytes())

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get('CHROME_PATH') or None)
    for name, ua, brands, jump in CASES:
        phone = 'Mobile' in ua
        context = browser.new_context(user_agent=ua, viewport=dict(width=390, height=844) if phone else dict(width=1280, height=800))
        listed = 'undefined' if brands is None else '{brands:%s.map(brand=>({brand,version:"130"}))}' % brands
        context.add_init_script("Object.defineProperty(navigator,'userAgentData',{get:()=>%s})" % listed)
        page = context.new_page()
        page.set_default_timeout(8000)
        went, errors = [], []
        page.on('pageerror', lambda e: errors.append(str(e)))
        cdp = context.new_cdp_session(page)
        cdp.send('Page.enable')
        cdp.on('Page.frameRequestedNavigation', lambda e: went.append(e['url']))
        context.route('**/*', serve)
        page.goto(HOME + '?from=talk')
        page.wait_for_timeout(300)
        gate = page.locator('.chrome-gate')
        if jump is None:
            assert gate.count() == 0, name
            page.wait_for_function("!document.querySelector('#google').disabled")
        else:
            assert gate.is_visible() and page.locator('#google').count() == 0, name
            assert page.locator('.chrome-address input').input_value() == HOME + '?from=talk'
            outside = lambda: [u for u in went if not u.startswith('http')]
            if jump:
                assert outside() and outside()[0].startswith(jump + '//acorn-village-tycoon-9807.web.app/?from=talk'), (name, went)
                before = len(outside())
                page.reload()
                page.wait_for_timeout(300)
                assert len(outside()) > before, '들어올 때마다 넘긴다'
                page.wait_for_selector('.chrome-gate.stuck')
                if 'KAKAO' in ua:
                    assert outside()[-1].startswith('kakaotalk://web/openExternal?url=https%3A'), went
                before = len(outside())
                page.evaluate("document.querySelector('#welcome').click()")
                page.wait_for_timeout(100)
                assert outside()[before:] and outside()[-1].startswith(jump), '아무 곳이나 눌러도 넘긴다'
            else:
                assert not outside()
            # 저장하지 못한 기록이 있으면 먼저 올릴 수 있다.
            page.evaluate("localStorage.setItem('village:pending:x','{}')")
            page.reload()
            page.wait_for_selector('.chrome-gate.stuck')
            # 시험용 브라우저는 다른 앱으로 이동을 시도한 뒤 마우스를 받지 않아, 그때만 직접 누른다.
            page.locator('.chrome-here').evaluate('b => b.click()') if jump else page.locator('.chrome-here').click()
            page.wait_for_function("document.querySelector('#google')?.disabled === false")
            page.evaluate("localStorage.clear()")
            page.reload()
            if jump:
                page.screenshot(path=sys.argv[1] + '/going.png') if len(sys.argv) > 1 else None
            page.wait_for_selector('.chrome-gate.stuck')
            assert gate.is_visible(), name
            box = gate.bounding_box()
            for part in page.locator('.chrome-gate > *, .chrome-rest > *').all():
                inner = part.bounding_box()
                assert inner['x'] >= box['x'] and inner['x'] + inner['width'] <= box['x'] + box['width'], name
            assert box['x'] >= 0 and box['x'] + box['width'] <= page.viewport_size['width']
        if len(sys.argv) > 1 and name in ('안드로이드 카카오톡', '윈도우 엣지'):
            page.screenshot(path=f"{sys.argv[1]}/gate-{'phone' if phone else 'desk'}.png")
        assert not errors, (name, errors)
        print('통과 ·', name)
        context.close()
