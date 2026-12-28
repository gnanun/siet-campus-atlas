"""Test fresh dashboard entry, the map, tools and scene options."""
import os,sys,base64
from pathlib import Path
from playwright.sync_api import sync_playwright
url=Path(sys.argv[1]).resolve().as_uri()
errors=[]
with sync_playwright() as engine:
 def start(w,gl=False):
  b=engine.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'),args=['--no-sandbox']+(['--use-angle=swiftshader','--enable-unsafe-swiftshader'] if gl else ['--disable-webgl']))
  p=b.new_page(viewport={'width':w,'height':840})
  p.set_default_timeout(45000 if gl else 19000)
  p.on('dialog',lambda d:d.accept())
  p.on('pageerror',lambda e:(errors.append(e.stack),print('JS error',e.stack[:400])))
  p.on('console',lambda e:errors.append(e.text[:320]) if e.type=='error' and 'WebGL context' not in e.text else None)
  p.add_init_script("""Object.defineProperty(navigator,'geolocation',{value:{watchPosition(ok){window.testPosition=ok;return 5},clearWatch(){}}})
  window.emitFix=(x,ago)=>testPosition({coords:{latitude:13.378-200/110635,longitude:77.092+x/108320,accuracy:4},timestamp:Date.now()-ago})""")
  p.on("console",lambda e: print("Browser",e.text[:300]) if e.type in ["warning","error"] and "WebGL" not in e.text else None)
  p.goto(url)
  p.evaluate("document.getElementById('skipWelcome')?.click()")
  p.wait_for_selector('#splash13',state='hidden')
  p.wait_for_selector('#campusHome')
  p.wait_for_function("document.querySelector('.crest').naturalWidth>0 && document.querySelector('.welcomeBrand').naturalWidth>0")
  assert p.locator('[data-school]').count()==10
  assert p.evaluate("campusHome.scrollWidth<=campusHome.clientWidth+1")
  if os.getenv('ATLAS_CAPTURE'):
   print('ATLAS13_SHOT_'+base64.b64encode(p.screenshot(type='jpeg',quality=45)).decode())
  return b,p
 def click(q):p.locator(q).first.evaluate('x=>x.click()')
 def do(k):click('[data-do="'+k+'"]')
 def tab(k):click('#tools');do(k)
 b,p=start(375)
 assert p.locator('#schools button[aria-haspopup="dialog"]').count()==10
 for card in p.locator('[data-school]').all():
  assert 'Coming soon' in card.inner_text() and card.is_enabled()
  card.hover();card.click();assert p.is_visible('#guideSoon');p.keyboard.press('Escape');assert p.is_visible('#campusHome') and p.is_hidden('#hub')
 def shot():
  if os.getenv('ATLAS_CAPTURE'):
   print('ATLAS13_SHOT_'+base64.b64encode(p.screenshot(type='jpeg',quality=40)).decode())
 p.evaluate("document.getElementById('skipWelcome')?.click()");p.click('#exploreCampus')
 assert p.input_value('#from')=='gps' and p.input_value('#to')==''
 assert p.is_hidden('#directory') and p.is_hidden('#otherMenu')
 shot()
 p.select_option('#from','32');p.select_option('#mode','cycle');p.select_option('#to','7')
 assert p.input_value('#to')=='7' and p.input_value('#mode')=='cycle'
 p.click('#findPlace');p.fill('#query','hospital');p.keyboard.press('Escape')
 assert p.input_value('#to')=='7'
 p.click('#sheetToggle');assert not p.is_visible('#tripContent')
 p.click('#sheetToggle');assert p.is_visible('#tripContent')
 shot();p.click('#endRoute');p.select_option('#from','gps');p.select_option('#mode','walk')
 p.click('#homeButton');p.evaluate("document.getElementById('skipWelcome')?.click()");p.click('#exploreCampus')
 p.click('#others');p.click('#tools');p.fill('#toolSearch','floor')
 assert p.is_visible('#toolMatches [data-do="floors"]')
 do('close')
 print('PASS building dialogs, navbar, search, minimised trip and More menu')
 tab('guide13');p.fill('#question13','Engineering to MBA to Hospital');do('answer13')
 assert p.locator('[data-do="multi13:8-9-3"]').count()==1
 p.fill('#question13','nearby');do('answer13');assert p.locator('#results13 button').count()>=3
 p.set_input_files('#matchPhoto','explore-campus/assets/images/-13.jpg');p.wait_for_selector('#image13 button')
 tab('field13');p.fill('#lat13',str(13.378-200/110635));p.fill('#lon13',str(77.092+760/108320));do('local13')
 assert abs(float(p.input_value('#east13'))-760)<1
 do('geo13')
 for key in ['assist','adaptive','record','boundary','proximity']:p.check('#'+key)
 do('apply13');do('add13');do('close')
 if p.get_attribute('#gps','aria-pressed')!='true':click('#gps')
 p.evaluate('emitFix(760,2400);emitFix(762,100)')
 tab('field13');assert '2 fixes' in p.inner_text('#content')
 with p.expect_download() as track:do('trackOut')
 gpx=track.value.path().read_bytes()
 assert gpx.count(b'<trkpt')==2
 do('clear13')
 p.set_input_files('#importTrack',dict(name='test.gpx',mimeType='application/gpx+xml',buffer=gpx))
 p.wait_for_function("document.querySelector('#toolStatus').innerText.includes('points loaded')")
 do('rewind13');assert p.locator('#returns button').count()==1
 do('clear13');assert '0 fixes' in p.inner_text('#content')
 print('PASS simulated GPS, GPX export, import, return points and clear')
 tab('learn13');p.fill('#subject13','Networks');do('goalAdd');do('study13:0')
 assert '25 / 100' in p.inner_text('body')
 do('cycle13');assert 'Focus' in p.inner_text('#pom13');do('stop13')
 with p.expect_download() as week:do('reportWeek')
 assert len(week.value.path().read_text().splitlines())==8
 tab('quest13');do('hunt13');do('askQuiz');assert p.locator('#answers button').count()>=2
 tab('test13');do('run13');p.wait_for_function("document.querySelector('#checks13').innerText.includes('Photos')")
 report=p.inner_text('#checks13');assert report.count('Pass')>=4 and 'Fail' not in report,report
 print('PASS assistant, image, coordinates, study, passport and system checks')
 p.goto(url);p.evaluate("document.getElementById('skipWelcome')?.click()");p.click('#exploreCampus');p.select_option('#to','3');p.click('#others');p.click('#tools');p.fill('#toolSearch','floor');p.click('#toolMatches [data-do="floors"]')
 assert p.input_value('#block')=='3'
 click('#advanced13 summary');click('[data-edit="bulk"]')
 assert p.locator('#nodeA option').count()>=5
 with p.expect_download() as f:click('[data-edit="csv"]')
 assert len(f.value.path().read_text().splitlines())>=6
 p.goto(url+'?view=map')
 assert p.is_hidden('#campusHome')
 print('PASS hospital floor studio, CSV and direct map link')
 b.close()
 b,p=start(1280,True)
 p.evaluate("document.getElementById('skipWelcome')?.click()");p.click('#exploreCampus')
 p.wait_for_selector('body.virtual .placeTag:not([hidden])',timeout=45000)
 shot();p.click('#others');shot();p.click('#tools');shot();do('close')
 assert p.inner_text('#view')=='3D'
 assert p.evaluate('''()=>{const styles=q=>getComputedStyle(document.querySelector(q));return styles('#view').color!==styles('#view').backgroundColor && document.querySelector('.monogram').naturalWidth>0 && styles('#homeButton').backgroundColor==='rgba(0, 0, 0, 0)'}''')
 p.click('#view');assert p.is_visible('#plan') and p.inner_text('#view')=='2D'
 p.click('#view');assert p.is_visible('#viewport') and p.inner_text('#view')=='3D'
 p.select_option('#from','32');p.select_option('#to','8');p.wait_for_timeout(1700);shot()
 p.click('#others');p.click('#otherMenu [data-a16="cinema"]')
 p.select_option('#place16','8')
 p.check('[data-effect="border"]')
 p.click('[data-a16="scene16:compare"]')
 p.wait_for_function("document.querySelectorAll('.pair16').length===2 && [...document.querySelectorAll('.pair16')].every(i=>i.naturalWidth>0)")
 p.click('#atlas16 .close16')
 print('PASS WebGL photo comparison')
 p.keyboard.press('Alt+4')
 p.select_option('#build17','8')
 p.click('#blend17')
 p.wait_for_selector('#mix17')
 p.locator('#mix17').evaluate("e=>{e.value='75';e.dispatchEvent(new Event('input'))}")
 assert p.locator('.blend17').evaluate("e=>e.style.getPropertyValue('--pct')")=='75%'
 p.click('#atlas16 .close16')
 p.keyboard.press('Alt+4')
 p.locator('#focus17').evaluate("e=>{e.value='80';e.dispatchEvent(new Event('input',{bubbles:true}))}")
 p.check('[data-detail17=wire]')
 p.click('#open3d17')
 p.evaluate('new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(1))))')
 assert p.is_visible('#viewport') and not errors,errors
 print('PASS WebGL model reveal, wireframe and lens rendering')
 tab('scene13')
 do('frame13');do('frame13')
 with p.expect_download(timeout=60000) as event:do('capture13')
 export=event.value
 assert export.suggested_filename in ('SIET-tour.webm','SIET-tour.mp4')
 video=export.path().read_bytes()
 assert len(video)>500 and (video.startswith(bytes.fromhex('1a45dfa3')) or video[4:8]==b'ftyp')
 assert p.evaluate("""url=>new Promise(resolve=>{
   const v=document.createElement('video')
   v.onloadeddata=()=>resolve(v.videoWidth>0&&v.videoHeight>0)
   v.onerror=()=>resolve(false)
   setTimeout(()=>resolve(false),15000)
   v.muted=true;v.preload='auto';v.src=url
  })""",'data:video/'+export.suggested_filename.split('.')[-1]+';base64,'+base64.b64encode(video).decode()), 'Browser could not decode the exported video'
 print('PASS 3D tour recorded, downloaded and decoded',len(video))
 tab('scene13')
 for k in ['fog','wind','wild','puddles','progressive','split']:p.check('#'+k)
 p.select_option('#crowd13','8');do('style13')
 p.wait_for_selector('#overview13')
 p.wait_for_timeout(700)
 assert p.is_visible('#viewport')
 b.close()
 assert not errors,errors
 print('PASS desktop, WebGL effects and split map')
