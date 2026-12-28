"""local interaction, responsive visual checks, offline editions and restore."""
from playwright.sync_api import sync_playwright,expect
from pathlib import Path
import os,sys,re,io
from PIL import Image,ImageChops
url=Path(sys.argv[1]).resolve().as_uri()
errors=[]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/chromium'),args=['--no-sandbox','--disable-webgl'])
 p=b.new_page(viewport=dict(width=390,height=844),reduced_motion='reduce')
 p.set_default_timeout(9500)
 p.on('dialog',lambda d:d.accept())
 p.on('pageerror',lambda e:(print('ERROR',e.stack[:400]),errors.append(e.stack)))
 p.on('console',lambda e:print(e.text[:110]) if e.type=='warning' and 'WebGL' not in e.text else None)
 p.add_init_script("""Object.defineProperty(navigator,'geolocation',{value:{watchPosition(ok,bad){window.pos=ok;return 1},clearWatch(){}}})""")
 p.goto(url)
 p.click('#skipWelcome')
 p.add_style_tag(content="*{backdrop-filter:none!important;scroll-behavior:auto!important;transition:none!important;animation:none!important;caret-color:transparent!important}")
 def do(k):p.click('#atlas16 [data-a16="'+k+'"]')
 def front(k):p.click('#launch17 [data-a16="'+k+'"]')
 def close():p.click('#atlas16 .close16')
 def shortcut(i):p.keyboard.press('Alt+'+str(i))
 def compare(width):
  p.set_viewport_size(dict(width=width,height=850))
  p.evaluate("document.getElementById('campusHome').scrollTo(0,0)")
  p.mouse.move(0,0)
  p.evaluate("document.activeElement.blur();document.fonts.ready")
  p.evaluate("Promise.all([...document.images].filter(i=>i.complete&&i.naturalWidth).map(i=>i.decode().catch(()=>{})))")
  p.wait_for_timeout(450)
  assert p.evaluate("""()=>{const h=document.querySelector('#campusHome'),q=s=>document.querySelector(s).getBoundingClientRect()
  return h.scrollWidth<=h.clientWidth+1 && !h.querySelector('#launch17,#homeDiscover,#widgets17') && h.querySelector('.hero13').nextElementSibling.classList.contains('directoryRow') && q('#exploreCampus').right<=innerWidth && q('#schools').top>q('.hero13').bottom}"""),width
  snap=p.screenshot(animations='disabled')
  if os.getenv('SHOT17'):Path('/tmp/home'+str(width)+'.png').write_bytes(snap)
  return snap
 for width in [320,390,768,1366]:
  before=compare(width);p.click('#homeControls [data-a16=custom]');close()
  if os.getenv('SHOT17'):Path('/tmp/before'+str(width)+'.png').write_bytes(before)
  images=[Image.open(io.BytesIO(shot)).convert('RGB') for shot in [before,compare(width)]]
  diff=ImageChops.difference(*images)
  assert sum(diff.convert('L').point(lambda x:255 if x>3 else 0).histogram()[1:])<width*0.3,('Visual regression after closing homepage settings',width)
 print('PASS dashboard screenshots restored within rendering tolerance at four widths')
 for lang,script in [('kn','[ಅ-೿]'),('hi','[ऀ-ॿ]')]:
  p.select_option('#hl16',lang)
  p.click('#homeControls [data-a16=find]')
  expect(p.locator('#atlasTitle')).to_have_text(re.compile('.*'+script+'.*'))
  assert re.search(script,p.get_attribute('#search16','placeholder'))
  close()
 p.select_option('#hl16','en')
 print('PASS search labels and placeholders in Kannada and Hindi')
 assert 'Campus Atlas V1 ·' in p.title() and 'Campus Atlas V1' in p.inner_text('#siteFooter')
 assert not re.search(r'\bV(?:[2-9]|\d{2,})\b',p.inner_text('#campusHome'))
 p.click('#exploreCampus');p.click('#others')
 assert not re.search(r'\bV\d+\b',p.inner_text('#otherMenu'))
 p.click('#otherMenu [data-a16=personal]')
 p.select_option('#role17','student')
 front('custom17');p.select_option('#layout17','tiles');p.select_option('#time17','5');p.select_option('#skin17','dawn')
 p.click('#save17')
 assert p.get_attribute('#launch17','data-layout')=='tiles'
 front('split17');p.select_option('#quickPlace17','8')
 assert p.is_visible('#mapPreview17')
 front('learn17');p.wait_for_selector('#coach17');p.keyboard.press('Escape')
 p.click('#exploreCampus');shortcut(0);do('compare17')
 for mode in ['wide','quiet','landmarks','short']:
  p.select_option('#weight17',mode)
  assert p.is_visible('#take17')
 p.click('#ruler17')
 for x in (100,150):p.locator('#paths17').click(position=dict(x=x,y=90))
 assert 'straight' in p.inner_text('#readout17')
 p.click('#record17');expect(p.locator('#replay17')).to_be_enabled(timeout=15000);p.click('#replay17')
 p.click('#take17');assert p.input_value('#to')=='8' and p.is_visible('#go')
 print('PASS dashboard modes, guide, split view, weighted walks, ruler and replay')
 shortcut(2);p.click('#append17');p.click('#loop17')
 assert p.locator('[data-stop17]').count()==4
 p.locator('[data-stop17]').first.check()
 link=p.input_value('#url17')
 assert 'walk17=' in link
 do('doors17');assert p.locator('[data-entry17]').count()==2
 close();shortcut(3);do('failure17')
 for f in ['denied','timeout','indoor','drift','outside','weak']:p.select_option('#fault17',f)
 p.click('#recover17');assert 'restored' in p.inner_text('#mockText17')
 close();shortcut(3);do('origin17')
 p.evaluate("pos({coords:{latitude:13.378-264/110635,longitude:77.092+522/108320,accuracy:6},timestamp:Date.now()})")
 shortcut(3);assert '±6' in p.inner_text('#quality17')
 with p.expect_download() as summary:p.click('#export17')
 assert 'latitude' not in summary.value.path().read_text()
 p.select_option('#landmark17','32');p.click('#manual17');assert p.input_value('#to')=='8'
 shortcut(6)
 assert len(p.locator('#atlas16 a').all())==4
 assert all('/SIET-V1' in a.get_attribute('href') and re.search(r'/SIET-V1[.-]',a.get_attribute('href')) for a in p.locator('#atlas16 a').all())
 assert 'Earlier release' not in p.inner_text('#atlas16')
 p.check('#autoResume17');close()
 p.reload();expect(p.locator('#to')).to_have_value('8')
 expect(p.locator('#resume17')).to_have_count(1)
 shortcut(6);do('forget17')
 expect(p.locator('#resume17, #atlas16 [data-a16=resume17]')).to_have_count(0)
 close()
 print('PASS loops, shared itinerary, checklists, GPS simulation, start switch and refresh recovery')
 shortcut(4);p.click('#animate17');assert p.input_value('#explode17')=='15'
 p.check('[data-detail17=wire]');do('sun17')
 p.locator('#sunTime17').evaluate("e=>{e.value=45;e.dispatchEvent(new Event('input',{bubbles:true}))}")
 assert 'horizon' in p.inner_text('#shadow17')
 close();shortcut(5)
 p.click('#work16 summary');p.click('#create16')
 p.locator('#work17').evaluate("e=>e.open=true")
 def act(k):p.click('[data-floor17="'+k+'"]')
 act('all');act('group');p.select_option('#shape17','L');act('shape')
 act('mirror');act('number');act('matrix');assert p.locator('#output17 th').count()>=4
 p.click('[data-piece17=Desk]')
 with p.expect_download() as image:act('svg')
 assert '<svg' in image.value.path().read_text() and 'A-0-01' in image.value.path().read_text()
 print('PASS exploded model, night shadow, multi-selection, mirroring, matrix, furniture and SVG')
 p.goto(url+'#'+link.split('#')[1])
 p.wait_for_selector('#url17')
 assert p.locator('[data-stop17]').count()==4
 for edition in ['lite','gallery','model']:
  p.goto(Path('site-dist/SIET-V1-'+edition+'.html').resolve().as_uri())
  p.evaluate("document.getElementById('skipWelcome').click()")
  p.click('#exploreCampus')
  p.select_option('#from','32');p.select_option('#to','8')
  assert p.is_visible('#go')
  if edition!='model':assert not p.evaluate('!!window.startCampus')
  if edition!='gallery':assert p.evaluate('Object.keys(window.ATLAS.photos).length')==0
 assert not errors,errors
 print('PASS shared stop links, three standalone editions and manual routing')
 b.close()
