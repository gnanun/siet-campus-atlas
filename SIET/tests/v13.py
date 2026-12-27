"""Test fresh dashboard entry, the map, V13 tools and scene options."""
import os,sys,base64
from pathlib import Path
from playwright.sync_api import sync_playwright
url=Path(sys.argv[1]).resolve().as_uri()
errors=[]
with sync_playwright() as engine:
 def start(w,gl=False):
  b=engine.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'),args=['--no-sandbox']+(['--use-angle=swiftshader','--enable-unsafe-swiftshader'] if gl else ['--disable-webgl']))
  p=b.new_page(viewport={'width':w,'height':840})
  p.set_default_timeout(12000)
  p.on('dialog',lambda d:d.accept())
  p.on('pageerror',lambda e:(errors.append(e.stack),print('JS error',e.stack[:400])))
  p.on('console',lambda e:errors.append(e.text[:320]) if e.type=='error' and 'WebGL context' not in e.text else None)
  p.goto(url)
  p.wait_for_selector('#splash13',state='hidden')
  p.wait_for_selector('#campusHome')
  assert p.locator('[data-school]').count()==10
  assert p.evaluate("campusHome.scrollWidth<=campusHome.clientWidth+1")
  if os.getenv('GITHUB_REF_NAME')=='v13-validation':
   print('ATLAS13_SHOT_'+base64.b64encode(p.screenshot(type='jpeg',quality=45)).decode())
  return b,p
 def click(q):p.locator(q).first.evaluate('x=>x.click()')
 def do(k):click('[data-do="'+k+'"]')
 def tab(k):click('#tools');do(k)
 b,p=start(375)
 p.click('[data-school="0"]')
 assert p.locator('[data-locate]').count()==3
 p.click('[data-locate="7"]')
 assert p.input_value('#to')=='7'
 p.click('#panelToggle');assert not p.is_visible('#campusPanel')
 p.click('#panelToggle');assert p.is_visible('#campusPanel')
 p.click('#homeButton');p.click('#exploreCampus')
 print('PASS V13 mobile dashboard and sidebar')
 tab('guide13');p.fill('#question13','Engineering to MBA to Hospital');do('answer13')
 assert p.locator('[data-do="multi13:8-9-3"]').count()==1
 p.fill('#question13','nearby');do('answer13');assert p.locator('#results13 button').count()>=3
 p.set_input_files('#matchPhoto','web/photos/-13.jpg');p.wait_for_selector('#image13 button')
 tab('field13');p.fill('#lat13',str(13.378-200/110635));p.fill('#lon13',str(77.092+760/108320));do('local13')
 assert abs(float(p.input_value('#east13'))-760)<1
 do('geo13')
 tab('learn13');p.fill('#subject13','Networks');do('goalAdd');do('study13:0')
 assert '25 / 100' in p.inner_text('body')
 tab('quest13');do('hunt13');do('askQuiz');assert p.locator('#answers button').count()>=2
 tab('test13');do('run13');p.wait_for_function("document.querySelector('#checks13').innerText.includes('Photos')")
 report=p.inner_text('#checks13');assert report.count('Pass')>=4 and 'Fail' not in report,report
 print('PASS V13 assistant, image, coordinates, study, passport and system checks')
 p.goto(url);p.fill('#homeSearch','Hospital');p.click('[data-school="2"]');p.click('[data-levels="3"]')
 assert p.input_value('#block')=='3'
 click('#advanced13 summary');click('[data-edit="bulk"]')
 assert p.locator('#nodeA option').count()>=5
 with p.expect_download() as f:click('[data-edit="csv"]')
 assert len(f.value.path().read_text().splitlines())>=6
 p.goto(url+'?view=map')
 assert p.is_hidden('#campusHome')
 print('PASS V13 hospital floor studio, CSV and direct map link')
 b.close()
 b,p=start(1280,True)
 p.click('#exploreCampus')
 p.wait_for_selector('body.virtual .placeTag:not([hidden])',timeout=45000)
 tab('scene13')
 for k in ['fog','wind','wild','puddles','progressive','split']:p.check('#'+k)
 p.select_option('#crowd13','8');do('style13')
 p.wait_for_selector('#overview13')
 p.wait_for_timeout(700)
 assert p.is_visible('#viewport')
 b.close()
 assert not errors,errors
 print('PASS V13 desktop, WebGL effects and split map')
