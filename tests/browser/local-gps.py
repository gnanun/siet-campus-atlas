"""Test both localhost launchers with Chromium, including issue recovery."""
from pathlib import Path
import os,shutil,subprocess,sys,tempfile
from urllib.request import urlopen
from urllib.error import HTTPError
from playwright.sync_api import sync_playwright,expect
with tempfile.TemporaryDirectory() as tmp,sync_playwright() as w:
 for item in Path('.').glob('Start-GPS.*'):
  shutil.copy(item,tmp)
 html=Path(sys.argv[1])
 shutil.copy(html,Path(tmp)/'index.html')
 b=w.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'),args=['--no-sandbox','--disable-webgl'])
 for exe,script in [(sys.executable,'Start-GPS.py'),('node','Start-GPS.cjs')]:
  url='http://127.0.0.1:8765/'
  proc=subprocess.Popen([exe,script],cwd=tmp,stdout=subprocess.PIPE,text=True)
  try:
   assert url in proc.stdout.readline()
   with urlopen(url) as response:
    assert response.read()==html.read_bytes()
   try: urlopen(url+'Start-GPS.py')
   except HTTPError as e: assert e.code==404
   else: raise AssertionError('Unexpected file served')
   c=b.new_context(permissions=[],viewport=dict(width=390,height=844),reduced_motion='reduce')
   p=c.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
   p.goto(url);p.evaluate("document.getElementById('skipWelcome')?.click()");p.click('#exploreCampus');p.wait_for_selector('[data-id]',state='attached')
   assert p.evaluate('isSecureContext')
   (p.is_visible('#query') or p.click('#findPlace'));p.click('[data-id="8"]')
   expect(p.locator('#status')).to_contain_text('denied')
   c.grant_permissions(['geolocation'])
   c.set_geolocation(dict(latitude=13.378-200/110635,longitude=77.092+760/108320,accuracy=5))
   p.click('#retryGPS');p.wait_for_selector('#go')
   assert p.is_visible('#recenter') and not p.is_visible('#turn')
   assert p.input_value('#to')=='8' and p.input_value('#from')=='gps'
   p.click('#gps')
   assert not p.is_visible('#recenter') and not errors,errors
   c.close()
   print('PASS',script,'loopback, single file, browser denial, grant, route and GPS stop')
  finally:
   proc.terminate();proc.wait()
 b.close()
