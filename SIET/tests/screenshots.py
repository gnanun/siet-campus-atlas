from playwright.sync_api import sync_playwright
from pathlib import Path
import os,sys
out=Path(sys.argv[2] if len(sys.argv)>2 else 'screenshots')
out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 p=b.new_page(viewport={'width':1440,'height':900},reduced_motion='reduce',timezone_id='Asia/Kolkata')
 p.set_default_timeout(180000)
 p.on('pageerror',lambda e:print('ERROR',e,flush=True))
 p.context.set_offline(True)
 p.goto(Path(sys.argv[1]).resolve().as_uri());p.click('#exploreCampus');p.wait_for_selector('body.virtual .placeTag:not([hidden])')
 print('Chromium',b.version,flush=True)
 def shot(name):
  p.wait_for_timeout(360)
  p.evaluate('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true))))')
  p.screenshot(path=out/(name+'.png'))
  print(name,p.inner_text('#turn') if p.is_visible('#turn') else '',flush=True)
 def select(i):
  (p.is_visible('#query') or p.click('#findPlace'));p.click('#clear')
  (p.is_visible('#query') or p.click('#findPlace'));p.click('[data-id="'+str(i)+'"]')
 def drag(dx,dy):
  p.mouse.move(865,490);p.mouse.down();p.mouse.move(865+dx,490+dy);p.mouse.up()
 def distance(m):
  p.locator('#tour input').fill(str(m))
 shot('Aerial')
 select(8);p.select_option('#from','32');p.click('#foot');shot('Fountain')
 p.click('#foot');shot('Academic')
 p.click('#minus');shot('Campus')
 drag(82,-43);p.click('#plus');p.click('#plus');p.click('#plus');shot('Oblique')
 p.click('#go');p.click('#preview');distance(35);shot('Road')
 distance(109);shot('Junction')
 distance(256);shot('Walk')
 p.click('#tour button:last-child');p.click('#go')
 select(3);p.click('#foot');shot('Hospital')
 p.click('#foot');select(10);p.click('#foot');shot('Hostel')
 p.click('#foot');select(32);p.select_option('#from','33');p.click('#foot');shot('Gate')
 b.close()
