"""Reproduce manual/live handoff with browser permissions on hosted 2D desktop and mobile."""
import re
from playwright.sync_api import sync_playwright,expect
from tempfile import TemporaryDirectory
import os,subprocess,secrets
with TemporaryDirectory() as tmp,sync_playwright() as pw:
 env=dict(os.environ,STORE=tmp,PORT='18819',NEW_PASSWORD=secrets.token_hex(15),GOOGLE_CLIENT_ID='qa.invalid')
 subprocess.run(['node','backend/server.mjs','setup'],env=env,check=True)
 server=subprocess.Popen(['node','backend/server.mjs'],env=env,stdout=subprocess.PIPE)
 try:
  assert b'listening' in server.stdout.readline()
  b=pw.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'),args=['--no-sandbox','--disable-webgl'])
  base='http://127.0.0.1:'+env['PORT']
  def geo(x,y):return dict(latitude=13.378-y/110635,longitude=77.092+x/108320,accuracy=5)
  for width,height in [(1400,850),(390,844)]:
   ctx=b.new_context(viewport=dict(width=width,height=height),permissions=['geolocation'],geolocation=geo(760,200),reduced_motion='reduce',is_mobile=width<500,has_touch=width<500)
   p=ctx.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.set_default_timeout(20000)
   p.on('dialog',lambda popup:popup.accept())
   p.goto(base);p.evaluate("document.getElementById('skipWelcome')?.click()");p.click('#exploreCampus');p.wait_for_selector('[data-id]',state='attached')
   (p.is_visible('#query') or p.click('#findPlace'));p.click('[data-id="8"]');p.select_option('#from','23')
   for mode in ['car','bike','cycle']:
    p.select_option('#mode',mode);p.click('#go');assert 'Park and walk' in p.inner_text('.estimateNote'),p.inner_text('.estimateNote');p.click('#go')
   p.select_option('#mode','walk');p.select_option('#from','gps');ctx.set_geolocation(geo(760.1,200))
   expect(p.locator('#status')).to_contain_text('GPS ±',timeout=20000)
   p.click('#go');assert p.is_visible('#turn')
   previous=p.inner_text('[data-path].selected')
   ctx.set_geolocation(geo(437,152));p.wait_for_timeout(1200)
   ctx.set_geolocation(geo(439,159));p.wait_for_timeout(1200)
   expect(p.locator('#status')).to_have_text(re.compile('^(Route changed|GPS restored)$'),timeout=20000)
   # Chromium can briefly report POSITION_UNAVAILABLE between overrides.
   assert previous!=p.inner_text('[data-path].selected')
   ctx.set_geolocation(geo(520,300.6));p.wait_for_timeout(1400)
   expect(p.locator('#status')).to_contain_text('Near estimated entrance',timeout=20000)
   p.click('#others');p.click('#reportMenu');p.fill('#issue textarea','Check entrance');p.click('#report');p.wait_for_selector('text=Sent for review')
   assert not errors,errors
   print('PASS 2D hosted Chromium position updates, manual modes, return to GPS, off-route recalculation, arrival and reporting',width)
   ctx.close()
  p=b.new_page();p.set_default_timeout(30000)
  # Simulate a loaded but unavailable Google SDK, without contacting Google.
  p.route('https://accounts.google.com/gsi/client',lambda route:route.fulfill(status=200,content_type='text/javascript',body='/* unavailable */'))
  p.goto(base+'/admin.html')
  expect(p.locator('p').first).to_contain_text('Use your college login')
  print('PASS fallback when the optional Google SDK is unavailable')
  p.fill('form input:first-child','admin');p.fill('[type=password]',env['NEW_PASSWORD']);p.click('form button')
  p.wait_for_selector('section button')
  for left in [1,0]:
   p.locator('section button').first.click()
   expect(p.locator('section button')).to_have_count(left,timeout=20000)
  p.select_option('article > div:first-of-type > select','8')
  import json
  d=json.loads(p.input_value('#survey + textarea'));d['description']='Updated'
  p.fill('#survey + textarea',json.dumps(d));p.on('dialog',lambda d:d.accept());p.click('#save')
  p.wait_for_selector('text=Published')
  assert p.request.get(base+'/api/data').json()['places'][8]['description']=='Updated'
  assert p.request.post(base+'/api/save',data={'rev':2,'data':{}}).status==400
  p.click('#out');p.wait_for_selector('form input');assert p.request.post(base+'/api/dashboard',data={}).status==403
  print('PASS report queue, admin edit, denied access, malformed update and logout')
  b.close()
 finally:server.terminate();server.wait()
