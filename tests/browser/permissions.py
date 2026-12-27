"""Permission and map-only fixes. Real Chromium permission states, synthetic positions."""
from pathlib import Path
import os,sys
from playwright.sync_api import sync_playwright,expect
html=Path(sys.argv[1]).resolve()
def geo(x=520,y=320,accuracy=5):
 return dict(latitude=13.378-y/110635,longitude=77.092+x/108320,accuracy=accuracy)
with sync_playwright() as w:
 errors=[]
 def page(url,platform,headers=None,grant=False):
  mobile=platform=='Android'
  ctx=b.new_context(viewport=dict(width=360 if mobile else 1280,height=740 if mobile else 800),is_mobile=mobile,has_touch=mobile,user_agent='Mozilla/5.0 ('+platform+') Chrome/145.0',reduced_motion='reduce',geolocation=geo(),permissions=['geolocation'] if grant else [])
  p=ctx.new_page();p.set_default_timeout(240000)
  p.on('pageerror',lambda e:errors.append(str(e)))
  if url.startswith('http'):
   p.route('**/*',lambda r:r.fulfill(path=html,content_type='text/html',headers=headers or {}))
  p.goto(url);p.evaluate("document.getElementById('skipWelcome')?.click()");p.click('#exploreCampus');p.wait_for_selector('[data-id]',state='attached')
  assert p.is_visible('#gps') and p.locator('#gps').evaluate('el=>el.getBoundingClientRect().bottom<el.parentElement.getBoundingClientRect().bottom+1')
  return ctx,p
 b=w.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'),args=['--no-sandbox','--disable-webgl'])
 for platform,url in [('Android',html.as_uri()),('Windows',html.as_uri()),('Android','https://atlas.example/'),('Windows','http://localhost:8892/')]:
  ctx,p=page(url,platform)
  p.click('#gps');expect(p.locator('#status')).to_contain_text('denied',timeout=12000)
  assert platform in p.inner_text('#gpsDetail') and ('local file' in p.inner_text('#gpsDetail'))==url.startswith('file')
  assert not p.is_visible('#recenter') and p.get_attribute('#gps','aria-pressed')=='false'
  p.click('#others');p.click('#lang');assert p.inner_text('#retryGPS').startswith('ಜಿಪಿಎಸ್');p.click('#others');p.click('#lang')
  ctx.grant_permissions(['geolocation']);p.click('#retryGPS');ctx.set_geolocation(geo())
  expect(p.locator('#status')).to_contain_text('Too far',timeout=12000)
  assert p.is_visible('#recenter') and '±5 m' in p.inner_text('#gpsDetail')
  def dot():
   return p.eval_on_selector('#plan',"""c=>[...c.getContext('2d').getImageData(c.width/2,c.height/2,1,1).data].slice(0,3)""")
  assert dot()==[17,108,239],dot()
  (p.is_visible('#query') or p.click('#findPlace'));p.click('[data-id="8"]');assert not p.is_visible('#go')
  ctx.set_geolocation(geo(760,200,78));expect(p.locator('#status')).to_contain_text('Weak')
  p.click('#recenter');assert dot()==[165,82,0] and not p.is_visible('#go')
  ctx.set_geolocation(geo(760,201,150));expect(p.locator('#recenter')).to_be_hidden()
  ctx.set_geolocation(geo(760,200));p.wait_for_selector('#go');assert not p.is_visible('#gpsHelp')
  p.click('#gps');assert not p.is_visible('#recenter') and not p.is_visible('#go')
  print('PASS',platform,url.split(':')[0],'denied → grant → retry, marker under roof, accuracy limits, route recovery, stop')
  ctx.close()
 for url,headers,message in [('http://atlas.example/',{},'secure page'),('https://atlas.example/',{'Permissions-Policy':'geolocation=()'},'policy')]:
  ctx,p=page(url,'Android',headers,True)
  (p.is_visible('#query') or p.click('#findPlace'));p.click('[data-id="8"]');expect(p.locator('#status')).to_contain_text(message)
  assert p.is_visible('#retryGPS') and p.get_attribute('#gps','aria-pressed')=='false'
  p.select_option('#from','32');assert p.is_visible('#go') and not p.is_visible('#gpsHelp')
  print('PASS',message,'and manual fallback')
  ctx.close()
 b.close()
 b=w.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 ctx,p=page(html.as_uri(),'Android',grant=True)
 p.click('#gps');ctx.set_geolocation(geo());p.wait_for_selector('body.virtual #gpsPin',timeout=100000)
 pin=p.locator('#gpsPin').bounding_box();view=p.locator('#world').bounding_box()
 assert abs(pin['x']+9-view['x']-view['width']/2)<3 and abs(pin['y']+9-view['y']-view['height']/2)<3,(pin,view)
 ctx.set_geolocation(geo(520,321,53));p.wait_for_selector('#gpsPin.estimate')
 p.click('#gps');expect(p.locator('#gpsPin')).to_be_hidden(timeout=20000)
 assert not errors,errors
 print('PASS 3D centered aerial marker, approximate state and stop')
 b.close()
