"""V15 navigation, layout, privacy, search, GPS and dashboard regression tests."""
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
import os,sys
url=Path(sys.argv[1]).resolve().as_uri()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'),args=['--no-sandbox','--disable-webgl'])
 errors=[]
 p=b.new_page(viewport=dict(width=390,height=844),reduced_motion='reduce',has_touch=True)
 p.set_default_timeout(20000)
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.add_init_script("""Object.defineProperty(navigator,'geolocation',{value:{watchPosition(ok,bad){window.loc=ok;window.reject=bad;return 1},clearWatch(){}}})""")
 p.goto(url)
 p.wait_for_function("document.getElementById('heroPhoto').naturalWidth===1120")
 p.evaluate("document.getElementById('skipWelcome')?.click()");p.click('#exploreCampus')
 p.go_back();p.wait_for_selector('#campusHome')
 p.go_forward();p.wait_for_selector('#routeBar')
 p.click('#homeButton');p.wait_for_selector('#campusHome')
 p.click('[data-school="0"]')
 assert 'Engineering' in p.inner_text('#guideTitle')
 p.click('#guideMap');p.wait_for_selector('#from')
 p.go_back();p.wait_for_selector('#campusHome')
 for notice in ('privacy','cookies','access'):
  p.click('[data-policy="'+notice+'"]')
  assert p.is_visible('#policies [data-notice="'+notice+'"]')
  p.keyboard.press('Escape')
 assert p.locator('#siteFooter a[href^="https:"]').count()==8
 assert p.locator('meta[property="og:image"]').get_attribute("content").endswith('campus-preview.jpg')
 assert p.locator('meta[name=description]').count()==1
 p.click('#findEngineering');assert p.input_value('#to')=='8'
 p.evaluate('reject({code:1})')
 assert p.is_visible('#pickStart')
 assert p.locator('.routeSummary').evaluate('e=>e.getBoundingClientRect().bottom<innerHeight')
 p.click('#helpGPS');p.wait_for_selector('#gpsAdvice');p.keyboard.press('Escape')
 p.click('#pickStart');p.select_option('#manualFrom','32')
 assert p.input_value('#from')=='32' and p.is_visible('#go') and p.is_hidden('#gpsHelp')
 p.select_option('#from','gps')
 p.evaluate("loc({coords:{latitude:13.6,longitude:77.4,accuracy:4},timestamp:Date.now()})")
 assert p.is_visible('#pickStart') and 'Outside' in p.inner_text('#status')
 p.select_option('#from','32')
 p.click('#findPlace')
 for term in ['library','central library','ಗ್ರಂಥಾಲಯ']:
  p.fill('#query',term);assert p.is_visible('#hits [data-id="8"]')
  assert 'unverified' in p.inner_text('.libraryNote')
 p.click('#hits [data-id="8"]')
 p.click('#others');p.click('#lang')
 expect(p.locator('#others')).to_contain_text('ಇನ್ನಷ್ಟು')
 expect(p.locator('#sheetToggle')).to_have_text('ಕುಗ್ಗಿಸಿ')
 p.click('#sheetToggle');expect(p.locator('#sheetToggle')).to_have_text('ಮಾರ್ಗದ ವಿವರಗಳು')
 p.click('#sheetToggle');p.click('#others');p.click('#lang')
 print('PASS history, dashboard, policies, library routing, off-campus and denied GPS fallback, Kannada')
 for width,height in [(320,568),(390,844),(768,1024),(1100,690),(1280,720),(1440,900),(1905,900)]:
  p.set_viewport_size(dict(width=width,height=height))
  p.select_option('#to','8')
  for phase in ['before','started']:
   if phase=='started':p.click('#go')
   checks=p.evaluate("""()=>{
    const results=[]
    const deck=document.querySelector('.previewDeck')
    const tabs=[...document.querySelectorAll('.deckTabs button')].filter(b=>b.offsetWidth)
    const verify=()=>{
     const box=document.querySelector('#tripContent')
     results.push([deck.dataset.section,box.scrollHeight-box.clientHeight,box.scrollWidth-box.clientWidth])
    }
    if(tabs.length){for(const b of tabs){b.click();verify()}tabs[0].click()}
    else verify()
    return results
   }""")
   assert all(h<=1 and w<=1 for _,h,w in checks),(width,phase,checks)
  p.click('#go')
 print('PASS route preview and active manual trip fit without scrolling at seven viewport sizes')
 p.select_option('#to','12')
 if p.is_visible('.turnPages button'):
  p.locator('.turnPages button').last.click()
  assert p.locator('.turnPages ol').get_attribute('start')=='4'
  p.locator('.turnPages button').first.click()
  assert p.locator('.turnPages ol').get_attribute('start')=='1'
 assert not errors,errors
 p.close()
 n=b.new_page(java_script_enabled=False)
 n.goto(url);assert 'Enable JavaScript' in n.inner_text('body') and n.is_visible('noscript a')
 print('PASS script-disabled fallback')
 b.close()
