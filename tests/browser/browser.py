"""Integration QA against real Chromium. Temporary account, no external identities."""
import re
from playwright.sync_api import sync_playwright,expect
from tempfile import TemporaryDirectory
from pathlib import Path
import os,subprocess,secrets,time,json
with TemporaryDirectory() as tmp,sync_playwright() as pw:
 env=dict(os.environ,STORE=tmp,FILE_REPORTS='1',PORT=os.getenv('QA_PORT','18765'),NEW_PASSWORD=secrets.token_hex(15),GOOGLE_CLIENT_ID='')
 subprocess.run(['node','backend/server.mjs','setup'],env=env,check=True)
 server=subprocess.Popen(['node','backend/server.mjs'],env=env,stdout=subprocess.PIPE)
 try:
  assert b'listening' in server.stdout.readline()
  b=pw.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader'])
  print('Chromium',b.version,flush=True)
  base='http://127.0.0.1:'+env['PORT']
  def geo(x,y):return dict(latitude=13.378-y/110635,longitude=77.092+x/108320,accuracy=5)
  def shot(name):
   if os.getenv('SHOTS'):p.screenshot(path=os.getenv('SHOTS')+'/'+name+'.png')
  for width,height in [(390,844),(1400,850)]:
   ctx=b.new_context(viewport=dict(width=width,height=height),permissions=['geolocation'],geolocation=geo(760,200),reduced_motion='reduce',is_mobile=width<500,has_touch=width<500)
   p=ctx.new_page();errors=[];external=[];p.on('pageerror',lambda e:(print('JS error',e),errors.append(str(e))));p.set_default_timeout(140000)
   p.on('request',lambda r:external.append(r.url) if r.url.startswith('http') and not r.url.startswith(base) else None)
   p.on('dialog',lambda popup:popup.accept())
   p.goto(base);p.evaluate("document.getElementById('skipWelcome')?.click()");p.click('#exploreCampus');p.wait_for_selector('[data-id]',state='attached');p.wait_for_selector('body.virtual .placeTag:not([hidden])')
   print(width,'load ms',p.evaluate('performance.getEntriesByType("navigation")[0].loadEventEnd'),'heap MB',p.evaluate('performance.memory.usedJSHeapSize/1e6'),flush=True)
   assert p.locator('[data-id]').count()==28
   assert p.evaluate("!!document.querySelector('#world').getContext('webgl2')")
   assert 'Select' in p.inner_text('#status')
   print('loaded',flush=True);shot('aerial'+str(width))
   (p.is_visible('#query') or p.click('#findPlace'));p.click('[data-id="8"]');ctx.set_geolocation(geo(760,200));p.wait_for_selector('#go');assert p.input_value('#from')=='gps'
   assert p.locator('main h2').inner_text()=='Engineering'
   p.click('#foot');p.wait_for_selector('.walking')
   p.keyboard.down('w');p.wait_for_timeout(390);p.keyboard.up('w');shot('ground'+str(width));p.click('#foot')
   (p.is_visible('#query') or p.click('#findPlace'));p.click('#clear');p.fill('#query','engg');(p.is_visible('#query') or p.click('#findPlace'));p.click('[data-id="8"]')
   p.select_option('#from','32');assert p.get_attribute('#gps','aria-pressed')=='false';p.wait_for_selector('#go');assert p.locator('[data-path]').count()==2
   p.click('#go');p.click('#preview')
   assert p.locator('#tour').is_visible()
   boxes=p.evaluate("""()=>['#tour','#worldtools','#pad','nav'].map(s=>document.querySelector(s).getBoundingClientRect().toJSON())""")
   for j in range(1,4):
    a,c=boxes[0],boxes[j]
    assert a['right']<=c['left'] or c['bottom']<=a['top'] or a['bottom']<=c['top'],boxes
   slider=p.locator('#tour input')
   first=p.inner_text('#turn')
   slider.fill('109')
   assert p.inner_text('#turn')=='Left · 143 m',p.inner_text('#turn')
   slider.fill('256')
   assert 'Right' in p.inner_text('#turn') and '35 m' in p.inner_text('#steps'),p.inner_text('#steps')
   slider.fill(slider.get_attribute('max'))
   assert p.inner_text('#turn').endswith('· 0 m')
   slider.fill('0');assert p.inner_text('#turn')==first
   p.click('#tour button:first-child')
   expect(slider).not_to_have_value("0",timeout=20000)
   p.click('#tour button:last-child');assert p.inner_text('#turn')==first
   p.click('#go')
   print('PASS preview forward, rewind, play, endpoint and restore',width,flush=True)
   print('selected',flush=True);p.click('#view');assert p.locator('[data-path]').count()>=1
   assert p.is_visible('#plan');p.click('#view');p.wait_for_selector('body.virtual #world');p.click('#view')
   print('views',flush=True);p.click('#others');p.click('#opts');p.locator('#preferences input').nth(10).uncheck();p.locator('#preferences input').nth(10).check();p.keyboard.press('Escape')
   p.click('#others');p.click('#lang');assert 'ಇಂಜಿ' in p.locator('main h2').inner_text();p.click('#others');p.click('#lang')
   print('settings',flush=True);p.select_option('#from','23');p.click('#go');assert p.is_visible('#turn');p.click('#go')
   p.select_option('#mode','chair');assert p.is_visible('#go');assert 'unverified wheelchair' in p.inner_text('main').lower()
   for mode in ['car','bike','cycle']:
    print(mode,flush=True);p.select_option('#mode',mode)
    assert 'Estimated vehicle access' in p.inner_text('main')
    p.click('#go');assert 'Park and walk' in p.inner_text('.estimateNote');p.click('#go')
   print('PASS modes',width);ctx.set_geolocation(geo(760,200));p.select_option('#mode','walk');p.wait_for_timeout(500);p.select_option('#from','gps')
   print('restarted GPS',p.inner_text('#status'),p.is_visible('#go'),flush=True)
   before=time.monotonic()
   ctx.set_geolocation(geo(760.1,200))
   print('Updated sensor ms',round((time.monotonic()-before)*1000),p.inner_text('#status'),flush=True)
   expect(p.locator('#status')).to_contain_text('GPS ±',timeout=20000)
   expect(p.locator('#go')).to_be_visible(timeout=20000)
   print('usable position',p.inner_text('#status'),flush=True)
   p.click('#go',timeout=18000);assert p.is_visible('#turn')
   previous=p.inner_text('[data-path].selected')
   for pt in [(437,152),(439,159)]:
    ctx.set_geolocation(geo(*pt));p.wait_for_timeout(1200)
   expect(p.locator('#status')).to_have_text(re.compile('^(Route changed|GPS restored)$'),timeout=20000)
   # Chromium can briefly report POSITION_UNAVAILABLE between overrides.
   assert previous!=p.inner_text('[data-path].selected')
   ctx.set_geolocation(geo(520,300.6));p.wait_for_timeout(1400)
   expect(p.locator('#status')).to_contain_text('Near estimated entrance',timeout=20000)
   print('PASS GPS',width);p.click('#others');p.click('#reportMenu');p.fill('#issue textarea','Check entrance');p.click('#report');p.wait_for_selector('text=Sent for review')
   assert not errors,errors
   assert not external,external
   print('PASS WebGL, interaction, vehicle previews, GPS, reporting, zero external requests',width,flush=True)
   p.select_option('#from','32');p.select_option('#to','33');assert p.is_visible('#go')
   p.click('#preview');p.wait_for_selector('#tour');assert p.is_visible('#world')
   p.click('#tour button:last-child')
   ctx.close()
  p=b.new_page();p.set_default_timeout(45000);p.on('pageerror',lambda e:print('Browser error',e));p.on('console',lambda m:print(m.type,m.text[:150]) if m.type=='error' else None);p.goto(base+'/admin.html')
  assert p.request.post(base+'/api/dashboard',data={}).status==403
  assert p.request.post(base+'/api/login',data={'login':'admin','password':'bad'}).status==401
  p.fill('input:first-child','admin');p.fill('[type=password]',env['NEW_PASSWORD']);p.click('form button')
  p.wait_for_selector('section button')
  for left in [1,0]:
   p.locator('section button').first.click()
   expect(p.locator('section button')).to_have_count(left,timeout=20000)
  p.select_option('article > div > select','8');d=json.loads(p.input_value('textarea'));d['description']='Updated';p.fill('textarea',json.dumps(d));p.on('dialog',lambda d:d.accept());p.click('#save')
  p.wait_for_selector('text=Published')
  assert p.request.get(base+'/api/data').json()['places'][8]['description']=='Updated'
  assert p.request.post(base+'/api/save',data={'rev':2,'data':{}}).status==400
  p.click('#out');p.wait_for_selector('form input');assert p.request.post(base+'/api/dashboard',data={}).status==403
  print('PASS report queue, admin edit, denied access, invalid login, malformed update and logout',flush=True)
  p.close();p=b.new_page();p.set_default_timeout(45000);p.on('pageerror',lambda e:print('App error',e));p.goto(base+'/');p.wait_for_selector('[data-id]',state='attached');p.evaluate('navigator.serviceWorker.ready.then(()=>true)');p.context.set_offline(True);p.reload();p.evaluate("document.getElementById('skipWelcome')?.click()");p.evaluate("document.getElementById('skipWelcome')?.click()");p.click('#exploreCampus');p.wait_for_selector('body.virtual .placeTag:not([hidden])')
  assert p.evaluate("Promise.all([1,13,14,18,25].map(n=>fetch('/photos/-'+String(n).padStart(2,'0')+'.jpg').then(r=>r.ok))).then(x=>x.every(Boolean))")
  print('PASS offline PWA map and cached facade and gallery images',flush=True)
  p.close()
  target=Path(tmp)/'atlas.html'
  subprocess.run(['node','scripts/standalone.mjs',str(target)],check=True)
  p=b.new_page();p.set_default_timeout(140000);p.context.set_offline(True);p.goto(target.as_uri());p.evaluate("document.getElementById('skipWelcome')?.click()");p.click('#exploreCampus');p.wait_for_selector('body.virtual .placeTag:not([hidden])');(p.is_visible('#query') or p.click('#findPlace'));p.fill('#query','engineering');p.click('[data-id="8"]');p.click('#foot');p.wait_for_selector('.walking')
  print('PASS local HTML WebGL offline search and ground view',flush=True)
  p.context.set_offline(False);p.click('#foot');p.click('#others');p.click('#reportMenu');p.fill('#endpoint',base);p.fill('#issue textarea','Standalone');p.click('#report');p.wait_for_selector('text=Sent for review')
  print('PASS standalone to local SQLite reporting',flush=True)
  b.close()
 finally:server.terminate();server.wait()
