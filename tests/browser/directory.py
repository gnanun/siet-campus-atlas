"""Exercise all visitor selections on the offline Canvas fallback."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json, os, sys
d=json.load(open('explore-campus/maps/outdoor/campus.json'))
items=[p for p in d['places'] if not p.get('restricted') and p['kind'] not in ('road','boundary')]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'),args=['--no-sandbox','--disable-webgl'])
 p=b.new_page(viewport={'width':1280,'height':840},reduced_motion='reduce')
 p.context.set_offline(True)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(Path(sys.argv[1]).resolve().as_uri());p.evaluate("document.getElementById('skipWelcome')?.click()");p.click('#exploreCampus')
 p.wait_for_selector('[data-id]',state='attached')
 assert len(items)==p.locator('[data-id]').count()==28
 total=alts=0
 for start in (32,33):
  for item in items:
   if item['id']==start:continue
   p.click('#findPlace');p.click('#clear')
   p.fill('#query',item['name'])
   p.click('[data-id="%s"]'%item['id'])
   p.select_option('#from',str(start))
   assert p.locator('main h2').inner_text()==item['name']
   assert p.is_visible('#go'),item['name']
   assert p.locator('#steps b').inner_text().split()[0].isdigit()
   total+=1
   if p.locator('[data-path]').count()>1:
    p.click('[data-path="1"]')
    assert p.locator('.selected[data-path]').get_attribute('data-path')=='1'
    alts+=1
  print('PASS start',start,'and every other destination',flush=True)
 assert not errors,errors
 print('PASS',total,'browser journeys from the two official gates and',alts,'alternative selections')
 b.close()
