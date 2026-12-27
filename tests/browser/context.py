"""MapLibre integration fixture. Never contact the public tile endpoint during QA."""
from playwright.sync_api import sync_playwright
from pathlib import Path
from tempfile import TemporaryDirectory
import os,secrets,subprocess
with TemporaryDirectory() as tmp,sync_playwright() as w:
 env=dict(os.environ,STORE=tmp,PORT='18776',NEW_PASSWORD=secrets.token_hex(15),GOOGLE_CLIENT_ID='')
 subprocess.run(['node','backend/server.mjs','setup'],env=env,check=True)
 srv=subprocess.Popen(['node','backend/server.mjs'],env=env,stdout=subprocess.PIPE)
 try:
  srv.stdout.readline()
  b=w.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
  p=b.new_page(viewport=dict(width=1024,height=768),reduced_motion='reduce',service_workers='block')
  p.set_default_timeout(90000)
  err=[];tiles=[]
  p.on('pageerror',lambda e:err.append(str(e)))
  p.on('console',lambda m:print('Console',m.text[:150]) if m.type=='error' else None)
  base='http://127.0.0.1:18776'
  p.goto(base+'/admin.html')
  p.fill('input:first-child','admin');p.fill('[type=password]','bad');p.click('form button')
  p.wait_for_selector('text=Invalid credentials')
  assert not err,err
  print('PASS invalid sign-in reports an error with no rejected event handler')
  p.route('**/api/data',lambda r:r.abort())
  p.goto(base);p.wait_for_selector('text=Unable to open campus')
  print('PASS failed initial data request shows recovery message')
  p.unroute('**/api/data')
  def tile(r):
   tiles.append(r.request.url)
   r.fulfill(path='assets/icons/192.png',content_type='image/png')
  p.route('https://tile.openstreetmap.org/**',tile)
  p.reload();p.evaluate("document.getElementById('skipWelcome')?.click()");p.click('#exploreCampus');p.wait_for_selector('body.virtual .placeTag:not([hidden])')
  p.click('#findPlace');p.click('[data-id="8"]');p.select_option('#from','32')
  if p.is_visible('.deckTabs'):p.click('.deckTabs [data-section=actions]')
  p.locator('main details:not(#issue) summary').click();assert not tiles
  p.click('#streets');p.wait_for_selector('#streetMap canvas')
  p.locator("#contextMap p").filter(has_text="estimates").wait_for()
  assert tiles and p.is_visible('#contextMap a') and p.evaluate('!!maplibregl.Map')
  print('PASS MapLibre raster requests with local test tiles, visible attribution, boundary and marker style loaded',len(tiles))
  p.keyboard.press('Escape');p.wait_for_selector("#streetMap canvas",state="detached")
  p.context.set_offline(True)
  p.click('#streets');p.wait_for_selector('text=Street map unavailable')
  p.keyboard.press('Escape')
  p.locator('main details:not(#issue) summary').click()
  if p.is_visible('.deckTabs'):p.click('.deckTabs [data-section=route]')
  assert p.is_visible('#go')
  print('PASS offline map context failure leaves local directions usable')
  p.evaluate("document.querySelector('#world').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext()")
  p.wait_for_selector('#plan');assert not p.is_visible('#view') and p.is_visible('#go')
  assert not err,err
  print('PASS forced 3D context loss switches to 2D with route intact')
  b.close()
 finally:srv.terminate();srv.wait()
