"""production HTML visitor journeys. Only disposable browser storage."""
import json, os, sys, traceback
from pathlib import Path
from playwright.sync_api import sync_playwright
url=Path(sys.argv[1]).resolve().as_uri()
errors=[]
with sync_playwright() as engine:
 def browser(webgl):
  return engine.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'),args=['--no-sandbox']+(['--use-angle=swiftshader','--enable-unsafe-swiftshader'] if webgl else ['--disable-webgl']))
 def setup(b,w):
  p=b.new_page(viewport={'width':w,'height':840})
  p.set_default_timeout(14000)
  p.on('dialog',lambda d:d.accept())
  p.on('pageerror',lambda e:(errors.append(e.stack),print('JS error',e.stack[:350])))
  p.on('console',lambda e:errors.append(e.text[:300]) if e.type=='error' and 'WebGL context' not in e.text else None)
  p.add_init_script('''Object.defineProperty(navigator,'geolocation',{value:{watchPosition(ok){window.testPosition=ok;return 5},clearWatch(){}}})
  window.emitFix=(x,ago)=>testPosition({coords:{latitude:13.378-200/110635,longitude:77.092+x/108320,accuracy:4},timestamp:Date.now()-ago})''')
  p.goto(url);p.evaluate("document.getElementById('skipWelcome')?.click()");p.click('#exploreCampus');p.wait_for_selector('[data-id]',state='attached')
  return p
 b=browser(False);p=setup(b,390)
 def click(q):p.locator(q).first.evaluate('x=>x.click()')
 def do(k):click('[data-do="'+k+'"]')
 def tab(k):click('#tools');do(k)
 def file(k):
  with p.expect_download() as d:do(k)
  return d.value.path().read_bytes()
 def routes():
  tab('compare');assert p.locator('#ranked .card').count()>=5
  p.select_option('#priority','count');p.fill('#mass12','60');do('rank12')
  assert 'kcal' in p.inner_text('#ranked')
  assert file('pdf12').startswith(b'%PDF-1.4')
  assert b'<trkpt' in file('gpx12')
  do('take12:0');tab('journeys');do('bookmark12')
  assert p.locator('[data-do="useRoute:s0"]').count()
  tab('streets');do('block12');click('[data-do^="allow12:"]')
  tab('trip');do('addStop');p.select_option('#stopTrip','3');do('addStop');do('moveUp:1');do('roundTrip')
  assert p.locator('[data-stop]').count()==3
 def study():
  tab('student')
  p.fill('#subject','exam');p.select_option('#kind','Exam')
  tomorrow=p.evaluate("()=>{const d=new Date(Date.now()+86400000);return new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,16)}")
  p.fill('#when',tomorrow);do('addEvent');tab('week');p.fill('#weekOf',tomorrow[:10])
  assert 'exam' in p.inner_text('#weekGrid') and 'exam' in p.inner_text('#exams')
  tab('records');p.fill('#task12','Project');p.fill('#due12',tomorrow);do('addTask')
  p.fill('#course','Networks');do('mark:1');assert '100%' in p.inner_text('#content')
  tab('calendar');assert p.locator('[data-day]').count()>=28
  tab('focus');do('startClock');do('pauseClock');assert 'Paused' in p.inner_text('#clock12');do('stopClock')
 def plans():
  tab('floors');p.select_option('#block','8')
  def point(x):
   p.locator('#floorMap').evaluate('(c,x)=>{let r=c.getBoundingClientRect();c.dispatchEvent(new PointerEvent("pointerdown",{clientX:r.left+r.width*x,clientY:r.top+r.height/2}))}',x)
  click('#wall12');point(.15);point(.5)
  click('#door12');point(.2)
  p.locator('#draft').evaluate('e=>e.open=true');point(.7);click('#join');click('#version12')
  p.locator('#studio12').evaluate('e=>e.open=true')
  p.fill('#metres12','40');click('#guide12');click('#find')
  assert '20.0 m' in p.inner_text('#walkthrough')
  click('#diff12');assert 'guides' in p.inner_text('#delta12')
  click('#walk12');assert p.locator('#inside12').count()
  click('#anchor12');assert p.locator('#qr').count()
  with p.expect_download() as dl:click('#floorPdf')
  assert dl.value.path().read_bytes().startswith(b'%PDF')
 def personal():
  tab('notebook');p.select_option('#myPlace','8');p.fill('#nickname12','WorkshopXYZ');do('writeNote');do('close')
  (p.is_visible('#query') or p.click('#findPlace'));p.fill('#query','WorkshopXYZ');assert p.locator('[data-id="8"]').count()
  tab('navigator');p.check('#arrows');p.check('#heat');do('navSave')
  tab('device');p.select_option('#vision','purple');do('access12')
  assert json.loads(file('report12'))['version']==1
  tab('identity');backup=file('backup12');assert json.loads(backup)['type']=='SIET-profile' and json.loads(backup)['version']==1
  with p.expect_navigation():p.set_input_files('#restore12',dict(name='profile.json',mimeType='application/json',buffer=backup))
  p.wait_for_selector('[data-id]',state='attached');(p.is_visible('#query') or p.click('#findPlace'));p.fill('#query','WorkshopXYZ');assert p.locator('[data-id="8"]').count()
  assert p.evaluate("!!localStorage.getItem('atlas.active')")
 def navigation():
  click('#clear');click('[data-id="8"]')
  if p.input_value('#from')!='gps':p.select_option('#from','gps')
  p.evaluate('emitFix(760,6000)');p.evaluate('emitFix(754,1000)')
  tab('navigator');do('replay')
  assert int(p.get_attribute('#sample','max'))>=1
  do('trailClear');do('fullNav')
  assert not p.is_visible('aside')
  click('#navExit');assert p.is_visible('aside')
  tab('device');p.check('#thumb');do('access12');do('close')
  for width,height in [(320,568),(390,844),(740,360)]:
   p.set_viewport_size({'width':width,'height':height})
   assert p.evaluate('''()=>{const box=q=>document.querySelector(q).getBoundingClientRect();return box('nav').bottom<=box('aside').top&&box('nav').right<=innerWidth}''')
  p.set_viewport_size({'width':390,'height':844})
  tab('identity')
  p.set_input_files('#restore12',dict(name='broken.json',mimeType='application/json',buffer=b'{}'))
  p.wait_for_function("document.querySelector('#toolStatus').textContent.includes('Unsupported')")
  p.fill('#profile12','New profile')
  with p.expect_navigation():do('create12')
  p.wait_for_selector('[data-id]',state='attached');(p.is_visible('#query') or p.click('#findPlace'));p.fill('#query','WorkshopXYZ');assert not p.locator('[data-id]').count()
  tab('identity')
  with p.expect_navigation():do('switchTo:default')
  p.wait_for_selector('[data-id]',state='attached');(p.is_visible('#query') or p.click('#findPlace'));p.fill('#query','WorkshopXYZ');assert p.locator('[data-id="8"]').count()
  tab('scan');p.fill('#scanText','SIETROOM:8:0:Door%200-01');do('parse')
  assert p.input_value('#block')=='8' and p.input_value('#nodeA')=='0'
 def visuals():
  global p
  p=setup(g,1280);p.set_default_timeout(55000);p.wait_for_selector('body.virtual .placeTag:not([hidden])',timeout=45000)
  tab('explore');p.check('#rain');p.check('#solar');p.check('#cut');p.check('#isolate');do('visual12')
  p.wait_for_timeout(450);tab('explore');do('saveView');do('loadView:0')
  for i in [1,2,0,3,4,5]:
   tab('explore');do('lens:'+str(i));p.wait_for_timeout(170)
  tab('navigator');do('fullNav')
  assert p.locator('#viewport').bounding_box()['x']==0
  click('#navExit')
  tab('explore');assert file('shot').startswith(b'\x89PNG')
 def check(fn):
  try:fn();print('PASS student tools',fn.__name__)
  except Exception as e:
   print('FAIL student tools',fn.__name__,str(e)[:320]);traceback.print_exc();errors.append(fn.__name__)
 for test in [routes,study,plans,personal,navigation]:check(test)
 b.close();g=browser(True);check(visuals);g.close()
 assert not errors,errors
