"""Controlled delayed responses. Never fetch real tiles or share a position."""
from pathlib import Path
import os, sys
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'),
                                 args=['--no-sandbox','--disable-webgl'])
    p = browser.new_page(viewport={'width':390,'height':844}, reduced_motion='reduce')
    p.set_default_timeout(12000)
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    pending = []
    p.route('https://api.open-meteo.com/**', lambda r: pending.append(r))
    p.route('https://server.arcgisonline.com/**', lambda r:r.abort())
    p.goto(Path(sys.argv[1]).resolve().as_uri())
    p.evaluate("document.getElementById('skipWelcome')?.click()")
    p.click('#exploreCampus')
    p.select_option('#from','32')
    p.select_option('#to','8')
    p.wait_for_selector('#go')
    def tool(key):
        p.locator('[data-do="'+key+'"]').first.evaluate('e=>e.click()')
    def appearance():
        p.click('#others')
        p.click('#tools')
        tool('look')
    appearance()
    with p.expect_request('https://api.open-meteo.com/**'):
        tool('weather')
    tool('clearFx')
    assert len(pending)==1
    with p.expect_request_finished(lambda req: 'api.open-meteo.com' in req.url):
        pending.pop().fulfill(json={'current':{'temperature_2m':22,'cloud_cover':96,'precipitation':4}},
                             headers={'access-control-allow-origin':'*'})
    p.evaluate("new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))))")
    assert p.is_hidden('#weatherFx'), 'An old request restored weather after Clear effects'
    print('PASS clearing weather ignores delayed responses')
    tool('sat')
    p.wait_for_selector('#credits:has-text("unavailable")')
    assert p.is_visible('#go')
    print('PASS unavailable satellite tiles restore local directions')
    # Return all except one tile. The local road layer must remain usable.
    p.unroute('https://server.arcgisonline.com/**')
    requests = []
    def partial(r):
        requests.append(r.request.url)
        if len(requests)==1: r.abort()
        else: r.fulfill(path='assets/icons/192.png',content_type='image/png')
    p.route('https://server.arcgisonline.com/**',partial)
    appearance()
    tool('sat')
    p.wait_for_selector('#credits:has-text("unavailable")')
    assert len(requests)>1 and p.is_visible('#go')
    print('PASS partial satellite failure restores complete local map')
    p.unroute('https://server.arcgisonline.com/**')
    p.route('https://server.arcgisonline.com/**',lambda r:r.fulfill(path='assets/icons/192.png',content_type='image/png'))
    appearance()
    tool('sat')
    p.wait_for_selector('#credits:has-text("Esri")')
    appearance()
    tool('sat')
    tool('close')
    assert not p.locator('#credits').count() and p.is_visible('#go')
    p.click('#go')
    assert p.is_visible('#turn') and not errors, errors
    print('PASS imagery retry, toggle off and start route')
    browser.close()
