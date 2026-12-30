"""독립 브라우저의 구글 로그인과 이어하기를 로컬 에뮬레이터에서 확인한다."""
from playwright.sync_api import sync_playwright
from session import login, ready
from uuid import uuid4
import json
import os
import shutil

url = os.getenv('GAME_URL','http://127.0.0.1:3000/?emulator=1')
first = f'a-{uuid4().hex[:8]}@example.test'
second = f'b-{uuid4().hex[:8]}@example.test'
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.getenv('CHROME_PATH') or shutil.which('chromium'))
    errors = []
    def new():
        p = b.new_page(viewport={'width':390,'height':844}, reduced_motion='reduce')
        p.on('pageerror',lambda e: errors.append(str(e)))
        p.on('console',lambda e:print(e.text[:100]) if e.type=='error' else None)
        p.set_default_timeout(24000)
        p.goto(url)
        p.wait_for_selector('#google:enabled')
        assert p.evaluate("typeof S==='undefined' && document.querySelector('main').hidden")
        return p
    def saved(p):
        p.wait_for_selector('#account-open[data-state=ready]')
    def logout(p):
        p.click('#account-open')
        p.click('#logout')
        p.wait_for_selector('#google:enabled')
    def gold(p,n):
        p.evaluate(f'S.gold={n};save();render()')
        saved(p)
    a=new()
    legacy=dict(start=1700000000000,gold=750,nuts=15,cookies=2,trees=[1,0,0,0,-1,-1],up=[0,0,0],oven=0,orders=[0,0,0],sold=0)
    a.evaluate('data=>localStorage.tycoon=data',json.dumps(legacy))
    login(a,first,False)
    a.wait_for_selector('#choose-save[open]')
    assert first in a.locator('#destination').inner_text()
    a.click('#import-save')
    ready(a)
    a.click('#forest .flex button:last-child')
    a.evaluate('arrival=now()+600000')
    saved(a)
    assert a.evaluate('S.gold===750 && !localStorage.tycoon')
    a.context.set_offline(True)
    a.wait_for_selector('#account-open[data-state=offline]')
    a.evaluate('S.gold=873;save();render()')
    a.context.set_offline(False)
    saved(a)
    print('네트워크 복구 후 미저장 변경 동기화 확인')
    print('로그인 전 게임 차단, 기존 마을 이전과 자동 저장 확인')
    c=new()
    login(c,first)
    c.evaluate('arrival=now()+600000')
    assert c.evaluate('S.gold===873 && S.nuts===15 && S.forest.intro')
    gold(c,1920)
    a.evaluate('S.gold=1;save()')
    a.wait_for_selector('#blocked[open]')
    a.click('#restore')
    ready(a)
    a.evaluate('arrival=now()+600000')
    assert a.evaluate('S.gold===1920')
    print('다른 기기에서 이어하기, 동시 변경 시 오래된 저장 거부 확인')
    logout(a)
    login(a,second)
    a.click('#forest .flex button:last-child')
    a.evaluate('arrival=now()+600000')
    assert a.evaluate('S.gold===120 && S.nuts===2')
    gold(a,991)
    logout(a)
    login(a,first)
    assert a.evaluate('S.gold===1920')
    assert not errors,errors
    print('로그아웃, 다른 계정 격리 및 재로그인 복구 확인')
    b.close()
