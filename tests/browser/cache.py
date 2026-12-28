from playwright.sync_api import sync_playwright
from tempfile import TemporaryDirectory
import os,subprocess
with TemporaryDirectory() as tmp,sync_playwright() as pw:
 env=dict(os.environ,STORE=tmp,PORT='18784',GOOGLE_CLIENT_ID='')
 srv=subprocess.Popen(['node','backend/server.mjs'],env=env,stdout=subprocess.PIPE)
 try:
  srv.stdout.readline()
  b=pw.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'),args=['--no-sandbox','--disable-webgl'])
  p=b.new_page(viewport=dict(width=1024,height=768))
  p.set_default_timeout(30000)
  err=[];p.on('pageerror',lambda e:err.append(str(e)))
  p.goto('http://127.0.0.1:18784/');p.evaluate("document.getElementById('skipWelcome')?.click()");p.click('#exploreCampus');p.wait_for_selector('[data-id]',state='attached')
  assert p.evaluate('Promise.race([navigator.serviceWorker.ready.then(()=>true),new Promise(r=>setTimeout(()=>r(false),18000))])')
  p.context.set_offline(True)
  p.reload();p.wait_for_selector('[data-id]',state='attached')
  assert p.locator('[data-id]').count()==28
  assert p.evaluate("Promise.all(Array.from({length:25},(_,i)=>i+1).filter(i=>![11,24].includes(i)).map(i=>fetch('/photos/-'+String(i).padStart(2,'0')+'.jpg').then(r=>r.ok))).then(rs=>rs.every(Boolean))")
  p.goto('http://127.0.0.1:18784/?lite=1')
  p.wait_for_selector('[data-id]',state='attached')
  assert p.locator('[data-id]').count()==28
  print('PASS offline Lite navigation with query string')
  assert not err,err
  print('PASS hosted app offline reload and all 23 cached photo responses')
  b.close()
 finally:srv.terminate();srv.wait()
