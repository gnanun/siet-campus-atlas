"""Advance the page's time without waiting for actual GPS."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/chromium'),args=['--no-sandbox','--disable-webgl'])
 p=b.new_page(reduced_motion='reduce',viewport=dict(width=390,height=844))
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.add_init_script("""(()=>{
 const real=Date.now;window.elapsed=0;Date.now=()=>real()+elapsed;
 const native=window.setInterval;window.setInterval=(fn,ms,...args)=>{if(ms===5000)window.expire=fn;return native(fn,ms,...args)}
 Object.defineProperty(navigator,'geolocation',{value:{watchPosition(ok){window.fix=()=>ok({coords:{latitude:13.378-200/110635,longitude:77.092+760/108320,accuracy:5},timestamp:Date.now()});return 1},clearWatch(){}}})})()""")
 p.goto(Path(sys.argv[1]).resolve().as_uri());p.evaluate("document.getElementById('skipWelcome')?.click()");p.click('#exploreCampus');(p.is_visible('#query') or p.click('#findPlace'));p.click('[data-id="8"]');p.evaluate('fix()')
 assert p.is_visible('#go')
 p.evaluate('elapsed=30000;expire()')
 assert 'Last known' in p.inner_text('#status') and p.is_visible('#recenter') and not p.is_visible('#go')
 p.evaluate('elapsed=65000;expire()')
 assert not p.is_visible('#recenter') and not p.is_visible('#go')
 p.evaluate('fix()')
 assert p.is_visible('#recenter') and p.is_visible('#go')
 assert not errors,errors
 print('PASS stationary fix labelled after 25 s, unusable for Start, removed by expiry check after 60 s and recovered on fresh update')
 b.close()
