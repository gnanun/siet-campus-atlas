"""Check that both clients persist reports and an administrator can resolve them."""
from playwright.sync_api import sync_playwright,expect
from tempfile import TemporaryDirectory
from pathlib import Path
import os,subprocess,secrets,time,json
with TemporaryDirectory() as tmp,sync_playwright() as w:
 env=dict(os.environ,STORE=tmp,FILE_REPORTS='1',PORT='18774',NEW_PASSWORD=secrets.token_hex(15),GOOGLE_CLIENT_ID='')
 subprocess.run(['node','backend/server.mjs','setup'],env=env,check=True)
 target=Path(tmp)/'preview.html';subprocess.run(['node','scripts/standalone.mjs',str(target)],check=True)
 server=subprocess.Popen(['node','backend/server.mjs'],env=env,stdout=subprocess.PIPE)
 try:
  assert b'listening' in server.stdout.readline()
  b=w.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'),args=['--no-sandbox','--disable-webgl'])
  base='http://127.0.0.1:18774'
  p=b.new_page(reduced_motion='reduce');p.set_default_timeout(12000)
  p.on('pageerror',lambda e:print(str(e)))
  p.on('console',lambda m:print(m.text[:350]) if m.type=='error' else None)
  for n,url in enumerate([base,target.as_uri()]):
   p.goto(url);p.click('#exploreCampus');p.wait_for_selector('[data-id]',state='attached');(p.is_visible('#query') or p.click('#findPlace'));p.fill('#query','Medical College');p.click('[data-id="21"]')
   p.click('#others');p.click('#reportMenu')
   if n:p.fill('#endpoint',base)
   p.fill('#issue textarea','test report '+str(n));p.click('#report');p.wait_for_selector('text=Sent for review')
  p.goto(base+'/admin.html')
  p.fill('input:first-child','admin');p.fill('[type=password]',env['NEW_PASSWORD']);p.click('form button')
  expect(p.locator('section button')).to_have_count(2,timeout=20000)
  assert 'test report 1' in p.inner_text('section') and 'test report 0' in p.inner_text('section')
  p.locator('section button').first.click();expect(p.locator('section button')).to_have_count(1,timeout=20000)
  print('PASS web and standalone reports persisted in SQLite and resolved from the admin dashboard')
  b.close()
 finally:server.terminate();server.wait()
