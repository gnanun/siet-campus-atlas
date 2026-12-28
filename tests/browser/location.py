"""Browser tests with scripted GPS samples and no GPU dependency."""
import os,tempfile,subprocess,json
from playwright.sync_api import sync_playwright
from pathlib import Path
with tempfile.TemporaryDirectory() as tmp,sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'),args=['--no-sandbox','--disable-webgl'])
 p=b.new_page(viewport=dict(width=390,height=844),has_touch=True,is_mobile=True,reduced_motion='reduce')
 p.on('dialog',lambda dialog:dialog.accept())
 errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 p.set_default_timeout(12000)
 p.add_init_script("""Object.defineProperty(navigator,"geolocation",{value:{watchPosition(ok,no){window.fix=ok;window.fail=no;return 1},clearWatch(){window.cleared=true}}})""")
 html=Path(tmp)/'siet.html'
 subprocess.run(['node','scripts/standalone.mjs',str(html)],check=True)
 p.goto(html.as_uri());p.click('#exploreCampus');p.wait_for_selector('[data-id]',state='attached')
 def fix(x,y,acc=4):
  p.evaluate("([x,y,acc])=>fix({coords:{latitude:13.378-y/110635,longitude:77.092+x/108320,accuracy:acc},timestamp:Date.now()})",[x,y,acc])
 def status(s):
  actual=p.inner_text('#status')
  assert s in actual,(s,actual)
 p.tap('#findPlace');p.tap('[data-id="8"]');assert p.is_visible('#plan') and not p.is_visible('#view')
 p.evaluate('fail({code:1})');status('denied')
 p.select_option('#from','32');assert p.is_visible('#go')
 p.select_option('#from','gps');fix(760,200,78);status('Weak GPS')
 p.evaluate('fail({code:3})');status('timed out')
 fix(200,850);status('Outside campus')
 fix(520,320);status('Same building');assert not p.is_visible('#go') and not p.locator('[data-path]').count()
 p.locator('#query').focus()
 fix(760,200);status('GPS ±')
 assert p.locator('[data-path]').count()==2
 p.click('#go');assert p.is_visible('#turn')
 fix(437,152);fix(439,159);status('Route changed')
 fix(520,300,14);assert p.is_visible('#turn')
 fix(520,300);status('Near estimated entrance')
 print('PASS 2D fallback, permission denial, live recovery, weak fixes, timeout, obstacles, reroute and arrival')
 d=json.load(open('explore-campus/maps/outdoor/campus.json'))
 for item in d['places']:
  for idx,g in enumerate(item.get('gates',[])):
   p.evaluate("id=>{document.querySelector('#clear').click();document.querySelector('[data-id=\"'+id+'\"]').click()}",item['id'])
   fix(760,200)
   p.select_option('#gate',str(idx))
   p.locator('#go').evaluate('el=>el.click()')
   fix(*g['path'][-1]);status('Near estimated entrance')
 print('PASS 30 simulated GPS arrivals, including every secondary door')
 (p.is_visible('#query') or p.click('#findPlace'));p.click('#clear');p.fill('#query','engg');(p.is_visible('#query') or p.click('#findPlace'));p.click('[data-id="8"]')
 fix(760,200);p.select_option('#gate','0');p.select_option('#mode','car');p.click('#go')
 fix(*d['places'][4]['gates'][0]['path'][-1]);status('Parking reached')
 fix(520,300);status('Near estimated entrance')
 p.click('#gps');assert p.evaluate('cleared');status('GPS off')
 (p.is_visible('#query') or p.click('#findPlace'));p.click('#clear');p.select_option('#category','gate');assert p.locator('[data-id]').count()==2
 p.fill('#query','medical college');p.keyboard.press('Enter')
 assert p.locator('#gate option').count()==3
 p.tap('[data-photo="14"]');assert p.locator('#viewer img').evaluate('async el=>{await el.decode();return el.naturalWidth>0}')
 p.keyboard.press('Escape');assert not errors,errors
 print('PASS vehicle handoff, stop tracking, category, keyboard search, and embedded gallery on mobile')
 b.close()
