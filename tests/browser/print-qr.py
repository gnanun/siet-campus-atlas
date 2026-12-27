from playwright.sync_api import sync_playwright
from pathlib import Path
import os,re,json
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/chromium'),args=['--no-sandbox','--disable-webgl'])
 p=b.new_page()
 p.context.set_offline(True)
 p.goto(Path('docs/SIET-QR-Sheet.html').resolve().as_uri())
 assert p.locator('section').count()==7
 places=json.loads(Path('explore-campus/maps/outdoor/campus.json').read_text())['places']
 expected={'SIET:'+str(x['id']) for x in places if not x.get('restricted') and x['kind'] not in ('road','boundary')}
 assert set(p.locator('article b').all_text_contents())==expected
 assert p.locator('svg path').count()==28
 pdf=p.pdf(prefer_css_page_size=True)
 n=len(re.findall(br'/Type\s*/Page\b',pdf))
 print('Chromium print preview',n,'pages')
 assert n==7
 print('PASS all 28 visible place IDs match the campus data and print on seven A4 pages. Physical decoding untested.')
 b.close()
