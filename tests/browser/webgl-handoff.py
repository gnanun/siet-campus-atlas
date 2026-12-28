"""Focused desktop handoff using real browser permission callbacks and a software WebGL start."""
import re
from playwright.sync_api import sync_playwright,expect
from tempfile import TemporaryDirectory
import os,subprocess,sys
with TemporaryDirectory() as t,sync_playwright() as pw:
 env=dict(os.environ,STORE=t,PORT='18873',GOOGLE_CLIENT_ID='')
 srv=subprocess.Popen(['node','backend/server.mjs'],env=env,stdout=subprocess.PIPE)
 try:
  assert b'listening' in srv.stdout.readline()
  def geo(x,y):return dict(latitude=13.378-y/110635,longitude=77.092+x/108320,accuracy=5)
  b=pw.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader'])
  ctx=b.new_context(viewport=dict(width=1400,height=850),permissions=['geolocation'],geolocation=geo(760,200),reduced_motion='reduce')
  p=ctx.new_page();p.set_default_timeout(150000)
  errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.on('dialog',lambda d:d.accept())
  p.add_init_script("""const provider=navigator.geolocation,watch=provider.watchPosition.bind(provider)
  window.fixes=[]
  provider.watchPosition=(ok,no,options)=>watch(p=>{fixes.push([Math.round((p.coords.longitude-77.092)*108320),Date.now()-p.timestamp]);ok(p)},e=>{fixes.push(['error',e.code]);no(e)},options)""")
  p.goto('http://127.0.0.1:18873/');p.evaluate("document.getElementById('skipWelcome')?.click()");p.click('#exploreCampus');p.wait_for_selector('body.virtual .placeTag:not([hidden])')
  assert p.evaluate("!!document.querySelector('#world').getContext('webgl2')")
  print('PASS software WebGL app initialized on desktop')
  p.click('#view');p.wait_for_selector('#plan')
  (p.is_visible('#query') or p.click('#findPlace'));p.click('[data-id="8"]');p.select_option('#from','23')
  for mode in ['car','bike','cycle']:
   p.select_option('#mode',mode);p.click('#go');assert 'Park and walk' in p.inner_text('.estimateNote');p.click('#go')
  p.select_option('#mode','walk');p.select_option('#from','gps')
  def fix(x,y):
   n=p.evaluate('fixes.length');ctx.set_geolocation(geo(x,y))
   p.wait_for_function('([n,x])=>fixes.slice(n).some(([p,age])=>p===x&&age>=-5000&&age<=20000)',arg=[n,x],timeout=30000)
   print('browser readings',p.evaluate('fixes.slice(-2)'),p.inner_text('#status'))
  fix(761,200);p.click('#go');assert p.is_visible('#turn')
  previous=p.inner_text('[data-path].selected')
  fix(437,152);fix(439,159);expect(p.locator('#status')).to_have_text(re.compile('^(Route changed|GPS restored)$'))
  assert previous!=p.inner_text('[data-path].selected')
  fix(520,300.6);expect(p.locator('#status')).to_contain_text('Near estimated entrance')
  assert not errors,errors
  print('PASS desktop WebGL to plan transition, 3 vehicle previews, browser location, reroute and arrival with confirmed sample delivery')
  b.close()
 finally:srv.terminate();srv.wait()
