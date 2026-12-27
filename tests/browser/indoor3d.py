from playwright.sync_api import sync_playwright,expect
import os,json,sys
from pathlib import Path
data=json.load(open('explore-campus/maps/outdoor/campus.json'))
url=Path(sys.argv[1]).resolve().as_uri()
with sync_playwright() as w:
 for webgl in [True]:
  b=w.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'),args=['--no-sandbox']+(['--enable-unsafe-swiftshader','--use-angle=swiftshader'] if webgl else ['--disable-webgl']))
  p=b.new_page(viewport={'width':390,'height':844},reduced_motion='reduce',has_touch=True,is_mobile=True)
  p.context.set_offline(True);errors=[]
  p.set_default_timeout(240000)
  p.on('pageerror',lambda e:(errors.append(str(e)),print('ERR',str(e))));p.on('dialog',lambda d:d.accept())
  p.add_init_script("""window.watches=0; Object.defineProperty(navigator,'geolocation',{value:{watchPosition(ok,no){window.fix=ok;window.fail=no;setInterval(()=>{if(window.lastGPS)placeGPS(...window.lastGPS)},4000);return ++watches},clearWatch(){window.cleared=true}}})
  window.placeGPS=(x,y,a=5)=>{window.lastGPS=[x,y,a];fix({coords:{latitude:13.378-y/110635,longitude:77.092+x/108320,accuracy:a},timestamp:Date.now()})}""")
  p.on('console',lambda m:print(m.type,m.text[:160]) if m.type=='error' else None);p.goto(url);p.evaluate("document.getElementById('skipWelcome')?.click()");p.click('#exploreCampus');print('Opened');p.wait_for_selector('[data-id]',state='attached')
  if webgl:print('Loaded');p.wait_for_selector('body.virtual .placeTag:not([hidden])')
  def put(x=520,y=320,acc=5):
   p.evaluate('pos=>placeGPS(...pos)',[x,y,acc])
  if webgl:
   p.click('#gps');put();(p.is_visible('#query') or p.click('#findPlace'));p.click('[data-id="5"]')
  else:
   (p.is_visible('#query') or p.click('#findPlace'));p.click('[data-id="5"]');put()
  assert p.is_visible('#exitBox') and p.input_value('#exitChoice')=='8-0'
  assert p.input_value('#from')=='gps' and p.get_attribute('#gps','aria-pressed')=='true'
  assert p.locator('[data-path]').count()==2 and not p.is_visible('#go')
  assert '219 m' in p.inner_text('#exitBox') and 'Arrival' not in p.inner_text('#steps')
  print('PASS Engineering to Canteen indoor start',webgl,p.inner_text('#status'),flush=True)
  if webgl:
   p.wait_for_selector('#gpsPin')
   p.evaluate('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))))')
  p.screenshot(path='/tmp/indoor'+str(webgl)+'.png')
  p.select_option('#exitChoice','8-1')
  assert '187 m' in p.inner_text('#exitBox')
  put(519,319,48)
  assert p.input_value('#exitChoice')=='8-1' and p.is_visible('#preview') and not p.is_visible('#go')
  p.click('[data-path="1"]');assert '532 m' in p.inner_text('#exitBox')
  p.click('#others');p.click('#lang');assert 'ಇಂಜಿ' in p.inner_text('#exitChoice');p.click('#others');p.click('#lang')
  p.select_option('#to','8');assert 'Same building' in p.inner_text('#status') and not p.locator('[data-path]').count()
  p.select_option('#to','5');assert p.is_visible('#preview')
  p.evaluate('window.lastGPS=null;fail({code:3})')
  assert not p.is_visible('#recenter') and p.is_visible('#preview') and 'Waiting' in p.inner_text('#status')
  put();assert p.is_visible('#recenter')
  put(520,300);assert p.is_visible('#go') and not p.is_visible('#exitBox') and not p.is_visible('#turn')
  assert p.evaluate('watches')==1 and p.evaluate('!window.cleared')
  print('PASS exit change, alternatives, Kannada, weak reading, same building, timeout, fresh path handoff',webgl,flush=True)
  if not webgl:
   put();p.click('#others');p.click('#opts');assert p.locator('#preferences input').nth(5).is_disabled() and p.is_visible('#surveyLimit')
   p.keyboard.press('Escape')
   assert p.locator('[data-path]').count()
   for mode in ['car','bike','cycle','chair','walk']:
    p.select_option('#mode',mode)
    assert p.is_visible('#preview') and p.input_value('#from')=='gps' and not p.is_visible('#go')
   p.click('#preview');p.wait_for_selector('#walk');p.keyboard.press('Escape')
   put(760,200);p.click('#go');assert p.is_visible('#turn')
   put();assert p.is_visible('#turn') and not p.is_visible('#exitBox')
   put(760,200);p.click('#go');put()
   assert p.is_visible('#exitBox')
   p.evaluate('fail({code:1})');assert not p.is_visible('#exitBox') and not p.is_visible('#recenter') and not p.locator('[data-path]').count()
   p.click('#retryGPS');put();assert p.is_visible('#exitBox')
   p.select_option('#from','32');assert p.is_visible('#go') and not p.is_visible('#recenter') and not p.is_visible('#exitBox')
   p.select_option('#from','gps');put()
   print('PASS strict setting, 5 modes, ground preview, active trip, revocation, retry and manual origin')
   points=p.evaluate("""()=>ATLAS.data.places.filter(p=>p.kind==='building'&&!p.restricted).map(p=>[p.id,...[0,1].map(k=>p.pts.reduce((s,v)=>s+v[k]/p.pts.length,0))])""")
   for id,x,y in points:
    p.select_option('#to','32');put(x,y)
    assert p.input_value('#exitChoice').startswith(str(id)+'-'),(id,x,y,p.input_value('#exitChoice'))
    assert p.is_visible('#preview') and not p.is_visible('#go')
   print('PASS 19 named buildings to Engineering Entrance')
  p.click('#gps')
  assert not p.is_visible('#exitBox') and not p.is_visible('#recenter') and not p.locator('[data-path]').count()
  assert not errors,errors
  b.close()
