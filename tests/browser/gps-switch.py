"""Repeated live/manual switching with the browser's own permission machinery."""
from playwright.sync_api import sync_playwright,expect
from pathlib import Path
import os,sys
def geo(x):
 return dict(latitude=13.378-200/110635,longitude=77.092+x/108320,accuracy=5)
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'),args=['--no-sandbox','--disable-webgl'])
 for size in [(390,844),(1400,850)]:
  ctx=b.new_context(viewport=dict(width=size[0],height=size[1]),reduced_motion='reduce',permissions=['geolocation'],geolocation=geo(760))
  p=ctx.new_page()
  errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto(Path(sys.argv[1]).resolve().as_uri());p.evaluate("document.getElementById('skipWelcome')?.click()");p.click('#exploreCampus');(p.is_visible('#query') or p.click('#findPlace'));p.click('[data-id="8"]')
  p.wait_for_selector('#go')
  for n in range(10):
   p.select_option('#from','32')
   assert p.get_attribute('#gps','aria-pressed')=='false'
   ctx.set_geolocation(geo(760+n*.05))
   p.select_option('#from','gps')
   ctx.set_geolocation(geo(760.1+n*.05))
   expect(p.locator('#status')).to_contain_text('GPS ±5 m',timeout=12000)
   assert p.is_visible('#go') and p.is_visible('#recenter')
  assert not errors,errors
  print('PASS',size,'10 manual → GPS returns using simulated Chromium positions')
  ctx.close()
 b.close()
