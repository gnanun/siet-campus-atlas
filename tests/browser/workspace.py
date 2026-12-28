"""first visit, phone interactions, simulated location and local floor drafts."""
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
import os,sys
url=Path(sys.argv[1]).resolve().as_uri()
errors=[]
with sync_playwright() as engine:
 b=engine.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/chromium'),args=['--no-sandbox','--disable-webgl'])
 p=b.new_page(viewport=dict(width=390,height=844),has_touch=True,reduced_motion='reduce')
 p.on('pageerror',lambda e:(errors.append(e.stack),print('ERROR',e.stack[:300])))
 p.on('console',lambda m:print('Warning',m.text[:150]) if m.type=='warning' and 'WebGL' not in m.text else None)
 p.on('dialog',lambda d:d.accept())
 p.set_default_timeout(16000)
 p.add_init_script("""Object.defineProperty(navigator,'geolocation',{value:{watchPosition(ok,bad){window.fixed=ok;window.fail=bad;return 7},clearWatch(){}}})""")
 p.goto(url)
 assert p.is_visible('#skipWelcome') and not p.evaluate('!!window.startCampus')
 p.wait_for_selector('#splash13',state='hidden')
 assert p.evaluate('performance.now()')>=9900
 assert not p.evaluate('!!window.startCampus')
 p.click('#homeMode')
 assert p.get_attribute('#campusHome','data-mode')=='night'
 p.click('[data-a16=next]');p.click('#slideNum')
 prev=p.get_attribute('.lightbox16','src')
 p.keyboard.press('ArrowRight')
 assert p.get_attribute('.lightbox16','src')!=prev and ' / 24' not in p.inner_text('#view16')
 def close():p.click('.close16')
 def do(k):p.click('#view16 [data-a16="'+k+'"]')
 def menu(k):p.click('#others');p.click('#otherMenu [data-a16="'+k+'"]')
 close()
 p.click('[data-a16=custom]');p.fill('#nickname16','Visitor');p.click('#saveHome')
 assert 'Visitor' in p.inner_text('.hero13 small')
 p.click('.search16');p.fill('#search16','engineer')
 assert p.locator('#results16 mark').count()>0
 p.click('[data-fav="8"]');p.fill('#search16','')
 assert p.locator('.result16').count()==28
 p.locator('[data-letter16]').last.click()
 p.click('[data-group=sites]');p.fill('#search16','admission')
 assert p.locator('#results16 a[href^="https://www.google.com/search"]').count()==7
 p.fill('#search16','')
 for k in ['groups','sites','tools','map']:p.click('[data-group='+k+']')
 p.locator('[data-bin]').first.click()
 assert p.locator('#bin16 .result16').count()
 close();p.reload()
 assert p.is_hidden('#splash13') and not p.locator('#campusHome #homeDiscover').count()
 p.click('#exploreCampus');assert p.is_visible('#map16')
 menu('personal')
 assert p.is_visible('#homeDiscover [data-a16="go:8"]')
 close()
 print('PASS ten-second welcome, lazy 3D, carousel, dashboard, favourites, directory, clusters')
 p.click('#map16 [data-a16=route]');p.click('#plan16')
 assert p.locator('#approach16 button').count()==2
 p.locator('#approach16 button').last.click()
 assert p.input_value('#gate')=='1'
 p.locator('#approach16 button').first.click()
 p.select_option('#speed16','4');p.click('#playBtn16')
 p.wait_for_function("Number(document.getElementById('slider16').value)>1")
 p.click('#checkpoint16')
 assert p.locator('#marks16 button').count()==1
 p.locator('.steps16 button').last.click()
 assert '0 m' in p.inner_text('#clock16')
 with p.expect_download() as dl:p.click('#gif16')
 gif=dl.value.path().read_bytes()
 assert gif[:3]==b'GIF' and gif.count(b'\x21\xf9\x04')>=32
 p.fill('#collection16','Visits');p.click('#saveTrip16')
 assert 'Visits' in p.inner_text('#view16')
 close()
 p.set_viewport_size(dict(width=820,height=380))
 assert p.evaluate("""()=>{let r=id=>document.querySelector(id).getBoundingClientRect()
 return r('#plan').right<=r('#campusPanel').left && r('#plan').height>250 && r('nav').right<r('#campusPanel').left}""")
 p.set_viewport_size(dict(width=390,height=844))
 menu('desk');do('range')
 assert p.locator('#near16 button').count()>0
 close();menu('view');p.select_option('#colors16','blue')
 p.check('[data-switch=left]');p.check('[data-switch=dual]');close()
 assert p.locator('nav').first.bounding_box()['x']<50
 assert 'Engineering' in p.inner_text('#to')
 print('PASS route playback, turns, checkpoint, animated GIF, collection, walking range, display')
 menu('gps');do('sandbox');p.click('#demo16');p.click('#demo16')
 assert not p.evaluate('!!window.fixed')
 close();menu('gps');do('locate16')
 p.evaluate("fixed({coords:{latitude:13.378-264/110635,longitude:77.092+522/108320,accuracy:5},timestamp:Date.now()})")
 menu('gps')
 assert '±5 m' in p.inner_text('#sample16')
 do('sandbox');p.click('#use16')
 assert p.input_value('#from')=='-1'
 menu('cinema');p.check('[data-effect=border]');p.select_option('#quality16','0.85')
 assert p.is_visible('#model16')
 close();menu('desk');do('health')
 assert p.input_value('#to')=='8' and 'Portable' in p.inner_text('#cacheText16')
 print('PASS isolated simulator, GPS samples, manual road snap, scene settings and diagnostics')
 p.set_viewport_size(dict(width=1280,height=840))
 p.click('#atlas16 .back16');do('tool:floors')
 p.click('#work16 summary');p.select_option('#layout16','2');p.click('#create16')
 p.fill('#w16','85');p.click('#dims16')
 assert p.input_value('#w16')=='85'
 p.click('#version16');p.click('#stairs16')
 assert 'Unreachable from entrances · 1' in p.inner_text('#work16')
 p.click('[data-version16="0"]')
 assert 'Unreachable from entrances · 0' in p.inner_text('#work16')
 assert not errors,errors
 print('PASS floor templates, dimensions, stairs, graph checks and snapshot restore')
 b.close()

 # Exercise the static Pages build with an isolated localhost origin.
 if Path('site-dist/offline.js').exists():
  from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
  from threading import Thread
  class Handler(SimpleHTTPRequestHandler):
   def __init__(self,*args,**kwargs):super().__init__(*args,directory='site-dist',**kwargs)
   def log_message(self,*args):pass
  with ThreadingHTTPServer(('127.0.0.1',0),Handler) as server:
   Thread(target=server.serve_forever,daemon=True).start()
   try:
    b=engine.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/chromium'),args=['--no-sandbox','--disable-webgl'])
    p=b.new_page(viewport=dict(width=390,height=844))
    p.on('pageerror',lambda e:errors.append(e.stack))
    p.add_init_script("""window.progress16=[];navigator.serviceWorker.addEventListener('message',e=>progress16.push(e.data.atlasProgress))""")
    p.goto('http://127.0.0.1:'+str(server.server_port)+'/')
    p.wait_for_function('progress16.includes(100)',timeout=18000)
    assert p.evaluate('progress16.includes(5) && progress16.includes(70)')
    p.wait_for_function('!!navigator.serviceWorker.controller')
    if p.is_visible('#skipWelcome'):p.click('#skipWelcome')
    p.context.set_offline(True)
    p.reload()
    p.click('#exploreCampus')
    p.click('#map16 [data-a16=desk]');do('health')
    expect(p.locator('#cacheText16')).to_contain_text('4 of 4')
    close();p.select_option('#from','32');p.select_option('#to','8')
    assert p.is_visible('#go') and not errors,errors
    print('PASS static deployment download progress, offline reload and route')
    b.close()
   finally:server.shutdown()

