"""Offline and interactive flows served below the GitHub Pages subpath."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from tempfile import TemporaryDirectory
from functools import partial
from threading import Thread
import shutil, os, json, traceback
def check(name,fn):
 try:fn();print('PASS',name,flush=True)
 except Exception as e:
  print('FAIL',name,e,flush=True);traceback.print_exc();failures.append(name)
class Static(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
failures=[]
with TemporaryDirectory() as root,sync_playwright() as engine:
 shutil.copytree('site-dist',Path(root)/'siet-campus-atlas')
 server=ThreadingHTTPServer(('127.0.0.1',0),partial(Static,directory=root))
 Thread(target=server.serve_forever,daemon=True).start()
 url='http://127.0.0.1:%s/siet-campus-atlas/'%server.server_port
 b=engine.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'),args=['--no-sandbox','--disable-webgl'])
 ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
 p=ctx.new_page();p.set_default_timeout(18000)
 errors=[]
 def observe(p):
  p.on('pageerror',lambda err:(errors.append(str(err)),print('JS error',err,flush=True)))
  p.on('dialog',lambda d:d.accept())
 observe(p)
 p.add_init_script("""Object.defineProperty(navigator,'geolocation',{value:{watchPosition(ok,no){window.fix=ok;window.fail=no;return 1},clearWatch(){}}})
 window.gpsAt=(x,y,accuracy=4)=>fix({coords:{latitude:13.378-y/110635,longitude:77.092+x/108320,accuracy},timestamp:Date.now()})""")
 def reset():
  p.goto(url);p.evaluate("document.getElementById('skipWelcome')?.click()");p.click('#exploreCampus');p.reload();p.wait_for_selector('[data-id]',state='attached');p.evaluate('localStorage.clear()');p.reload();p.wait_for_selector('[data-id]',state='attached')
 def click(q):p.locator(q).first.evaluate('b=>b.click()')
 def do(k):click('[data-do="'+k+'"]')
 def tab(k):click('#tools');do(k)
 def search():
  reset();(p.is_visible('#query') or p.click('#findPlace'));p.fill('#query','enginering');assert p.locator('[data-id="8"]').count()
  tab('ask');p.fill('#askText','from Engineering to Hospital');do('pair:8-3')
  assert p.input_value('#from')=='8' and p.input_value('#to')=='3'
  click('#reverse');assert p.input_value('#from')=='3'
  click('#sendRoute');href=p.get_attribute('#routeLink','href')
  assert '#route=3,8,walk' in href
  assert p.evaluate("document.querySelector('#qr').width>80")
  assert href.startswith(url);do('close');p.goto(href);p.reload();p.wait_for_selector('#from')
  assert p.input_value('#from')=='3' and p.input_value('#to')=='8'
  tab('near');p.select_option('#walkingLimit','10');p.select_option('#kindFilter','gate')
  p.wait_for_selector('#nearList button',timeout=30000)
  assert 'min' in p.inner_text('#nearList')
  p.select_option('#distanceType','direct')
  p.wait_for_selector('#nearList button')
  assert p.is_disabled('#walkingLimit') and 'min' not in p.inner_text('#nearList')
  do('close')
  for i in range(5):tab('near');do('close')
 def nav():
  reset();click('[data-id="8"]');p.evaluate('gpsAt(760,200)');click('#go')
  assert '%' in p.inner_text('#completion')
  click('#pauseNav');p.evaluate('gpsAt(761,200)');assert 'Paused' in p.inner_text('#status')
  click('#pauseNav');p.evaluate('gpsAt(760,200)');p.evaluate('fail({code:3})')
  p.evaluate('gpsAt(761,200)');p.wait_for_selector('#pauseNav')
  assert p.is_visible('#remain')
  tab('signals');assert 'Good' in p.inner_text('#signalReadout');do('close')
  click('#arrived');tab('insights');assert '1 / 28' in p.inner_text('#hub');do('close')
  click('#returnStart');assert p.input_value('#to')=='-1'
 def floor():
  reset();tab('floors');p.select_option('#block','8')
  def point(x):
   p.locator('#floorMap').evaluate('(c,x)=>{const r=c.getBoundingClientRect();c.dispatchEvent(new PointerEvent("pointerdown",{clientX:r.left+r.width*x,clientY:r.top+r.height/2}))}',x)
  p.select_option('#nodeType','Entrance');point(.2);point(.5)
  assert 'R0-01' in p.inner_text('#nodeB')
  click('#join');click('#undo');click('#redo');click('#connectivity');assert 'All points connected' in p.inner_text('#toolStatus')
  click('#find');click('#animatePath');p.wait_for_timeout(150)
  click('#copyFloor');assert p.locator('#nodeB option').count()==4
  click('#toggle3');p.wait_for_selector('#level3d')
  click('#toggle3');click('#lower');click('#drawCorridor');point(.3);point(.75)
  assert p.locator('#nodeB option').count()==6
  p.set_input_files('#floorImage','assets/icons/192.png');p.wait_for_timeout(250)
  p.select_option('#nodeB','1');click('#linkDoor');click('#indoorStep')
  assert 'R0-01' in p.inner_text('#walkthrough')
 def planner():
  reset();tab('trip');do('addStop');p.select_option('#stopTrip','3');do('addStop');do('optimise')
  p.wait_for_function("document.getElementById('toolStatus').textContent.includes('Shortest')")
  tab('saved');p.fill('#folderName','Morning');do('makeFolder');do('folderAdd:0')
  assert 'Morning · 1' in p.inner_text('#content')
  tab('student')
  for title in ['One','Two']:
   p.fill('#subject',title);p.fill('#when','2027-06-11T10:30');do('addEvent')
  assert 'Schedule conflict' in p.inner_text('#content')
  with p.expect_download() as f:do('ics')
  assert f.value.path().read_text().count('BEGIN:VEVENT')==2
  tab('backup')
  with p.expect_download() as f:do('exportPrefs')
  assert json.loads(f.value.path().read_text())['format']=='SIET-settings-1'
 def profiles():
  reset();tab('look')
  for lang in ['kn','hi','en']:
   p.select_option('#locale',lang);do('apply')
   p.wait_for_function("lang=>document.documentElement.lang===lang",arg=lang)
   assert p.input_value('#locale')==lang
  do('close');tab('backup')
  with p.expect_download() as f:do('exportPrefs')
  profile=json.loads(f.value.path().read_text())
  profile['display'].update(dict(contrast=True,hi=True))
  with p.expect_navigation():
   p.set_input_files('#restorePrefs',{'name':'prefs.json','mimeType':'application/json','buffer':json.dumps(profile).encode()})
  p.wait_for_selector('html[lang="hi"] body.contrast #from')
  reset();tab('student')
  date=p.evaluate("()=>{const d=new Date(Date.now()+300000);return new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,16)}")
  p.fill('#subject','Lab');p.fill('#when',date);do('addEvent')
  with p.expect_download() as f:do('ics')
  calendar=f.value.path().read_bytes()
  reset();tab('student')
  p.set_input_files('#calendarFile',{'name':'lab.ics','mimeType':'text/calendar','buffer':calendar})
  p.wait_for_function("document.querySelector('#toolStatus').textContent.includes('Imported 1')")
  p.check('#remind');p.fill('#buffer','15');do('reminders')
  p.wait_for_selector('#depart:not([hidden])')
  assert 'Lab' in p.inner_text('#depart')
 def offline():
  reset();p.wait_for_function('!!navigator.serviceWorker.controller')
  assert p.locator('link[rel=manifest]').count()==1
  ctx.set_offline(True)
  try:
   p.reload();p.wait_for_selector('[data-id]',state='attached')
   assert p.locator('[data-id]').count()==28
  finally:ctx.set_offline(False)
  worker=Path(root)/'siet-campus-atlas/offline.js'
  worker.write_text(worker.read_text()+'\n// Simulate the next release')
  p.evaluate('async()=>{await (await navigator.serviceWorker.ready).update()}')
  p.wait_for_selector('#revision:not([hidden])',timeout=20000)
  with p.expect_navigation():click('#revision')
  p.wait_for_selector('[data-id]',state='attached')
  assert p.locator('[data-id]').count()==28
 def visual():
  browser=engine.chromium.launch(executable_path=os.environ['CHROME'],args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
  q=browser.new_page(viewport={'width':1060,'height':700});observe(q)
  q.on('console',lambda msg:print(msg.text[:300]) if msg.type in ['error','warning'] else None)
  q.set_default_timeout(45000);q.goto(url);q.evaluate("document.getElementById('skipWelcome')?.click()");q.click('#exploreCampus')
  q.wait_for_selector('body.virtual .placeTag:not([hidden])')
  def hit(selector):q.locator(selector).first.evaluate('el=>el.click()')
  hit('#tools');hit('[data-do=display]');hit('#traffic');hit('#noRoof');hit('#fade');hit('[data-do=visual]')
  hit('#tools');hit('[data-do=display]');hit('[data-do=panorama]')
  q.wait_for_timeout(1000);assert q.is_visible('#world')
  hit('#reset');hit('#view');assert q.is_visible('#plan');browser.close()
 for fn in [search,nav,floor,planner,profiles,offline,visual]:check(fn.__name__,fn)
 print('Browser failures',failures,errors,flush=True)
 b.close();server.shutdown()
 assert not failures and not errors
