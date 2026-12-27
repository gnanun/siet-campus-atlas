"""Offline visitor controls, layouts, simulated GPS and exact destination links."""
from playwright.sync_api import sync_playwright
import os,sys,json
from pathlib import Path
data=json.load(open('explore-campus/maps/outdoor/campus.json'))
places=[p for p in data['places'] if not p.get('restricted') and p['kind'] not in ('road','boundary')]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'),args=['--no-sandbox','--disable-webgl'])
 p=b.new_page(viewport=dict(width=390,height=844),reduced_motion='reduce')
 p.set_default_timeout(30000)
 err=[]
 p.on('pageerror',lambda e:err.append(str(e)))
 p.on('dialog',lambda e:e.accept())
 p.add_init_script("""Object.defineProperty(navigator,'geolocation',{value:{watchPosition(ok,no){window.fix=ok;window.badFix=no;return 22},clearWatch(){window.cleared=true}}})""")
 p.context.set_offline(True)
 p.goto(Path(sys.argv[1]).resolve().as_uri());p.evaluate("document.getElementById('skipWelcome')?.click()");p.click('#exploreCampus');p.wait_for_selector('[data-id]',state='attached')
 p.click('#findPlace')
 for cat in sorted(set(x['kind'] for x in places)):
  p.select_option('#category',cat)
  assert set(p.locator('[data-id]').evaluate_all('els=>els.map(el=>+el.dataset.id)'))==set(x['id'] for x in places if x['kind']==cat)
 p.click('#clear')
 for query in ['road','%_unknown_student_!','unidentified buildings']:
  p.fill('#query',query);assert p.locator('[data-id]').count()==0 and 'No results' in p.inner_text('#hits')
 print('PASS six category sets, roads, invalid and restricted search')
 p.fill('#query','engg');p.keyboard.press('Enter')
 assert p.input_value('#from')=='gps'
 def fix(x=760,y=200):
  p.evaluate('([x,y])=>fix({coords:{latitude:13.378-y/110635,longitude:77.092+x/108320,accuracy:4},timestamp:Date.now()})',[x,y])
 fix()
 assert p.is_visible('#recenter')
 before=p.locator('#scale').evaluate('e=>e.textContent')
 p.click('#recenter')
 assert before!=p.locator('#scale').evaluate('e=>e.textContent')
 p.select_option('#from','32')
 assert p.evaluate("cleared") and p.get_attribute('#gps','aria-pressed')=='false'
 fix()
 assert p.inner_text('#status')=='Manual preview' and not p.is_visible('#recenter')
 print('PASS GPS default, recenter, watch release, delayed callback rejection')
 p.click('.deckTabs [data-section=actions]');p.click('#issue summary');p.fill('textarea','test <a> & "report"');p.click('#others');p.click('#lang')
 assert p.is_visible('textarea') and p.input_value('textarea')=='test <a> & "report"'
 p.click('#others');p.click('#lang');p.click('#issue summary')
 p.locator('main details:not(#issue) summary').click()
 href=p.locator('a[href*="google.com/maps"]').get_attribute('href')
 assert 'basemap=satellite' in href and 'center=13.375' in href and 'openstreetmap.org' in p.locator('a[href*="openstreetmap.org"]').last.get_attribute('href')
 p.select_option('#to','3');assert p.input_value('textarea')==''
 p.click('.deckTabs [data-section=actions]');p.click('#use');p.click('[data-id="8"]');assert p.input_value('#from')=='3'
 p.select_option('#from','32')
 print('PASS per-place report drafts, language switch, use as start, satellite and OSM targets')
 for s in ['#reset','#minus','#plus','#rotate','#compass']:p.click(s)
 p.click('#others');p.click('#opts');checks=p.locator('#preferences input')
 assert checks.count()==17
 for i in range(17):
  el=checks.nth(i)
  if i==5:
   assert el.is_disabled() and p.is_visible('#surveyLimit') and p.locator('#go').count()==1
   continue
  old=el.is_checked();el.set_checked(not old);assert el.is_checked()!=old
  el.set_checked(old)
 p.locator('#settings form button').click()
 print('PASS plan controls, 6 settings and 11 layers off/on, strict mode')
 p.click('#go');assert p.inner_text('#go')=='Stop'
 p.click('#preview');p.locator('#walk input').fill('109')
 assert '182 m' in p.inner_text('#steps b')
 for action in ('left','right','lower','higher','reset'):p.click('[data-action='+action+']')
 p.keyboard.press('Escape');p.wait_for_function("document.querySelector('#steps b').innerText.includes('291 m')")
 p.click('#go')
 print('PASS Canvas preview slider, five camera actions, close, restore and stop')
 p.click('#endRoute');p.click('#others');p.click('#opts')
 for n in range(23):
  item=p.locator('#preferences [data-photo]').nth(n)
  item.click();assert p.locator('#viewer img').evaluate('async i=>{await i.decode();return i.naturalWidth>0}')
  p.locator('#viewer form button').click()
 p.keyboard.press('Escape')
 print('PASS all 23 full size photos')
 for width,height in [(320,568),(360,740),(390,844),(740,360),(768,1024),(1024,768),(1440,900)]:
  p.set_viewport_size(dict(width=width,height=height))
  p.evaluate("new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))))")
  checks=p.evaluate("""()=>{
   const rect=s=>document.querySelector(s).getBoundingClientRect()
   const hit=(i,j)=>{let a=rect(i),b=rect(j);return a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom}
   return [hit('header','aside'),hit('header','nav'),hit('nav','aside'),rect('header').right>innerWidth,rect('aside').bottom>innerHeight,rect('nav').right>innerWidth]
  }""")
  assert not any(checks),(width,checks)
 print('PASS 7 viewport layouts: main controls stay separate')
 assert not err,err
 print('PASS no uncaught visitor exceptions')
 b.close()
