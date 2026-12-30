"""Deterministic error sequences for watchPosition and offline UI state."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os,sys
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'),args=['--no-sandbox','--disable-webgl'])
 p=b.new_page(viewport={'width':390,'height':844},reduced_motion='reduce')
 p.set_default_timeout(20000)
 errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('dialog',lambda d:d.accept())
 p.add_init_script("""Object.defineProperty(navigator,'geolocation',{value:{watchPosition(ok,no){window.pushFix=ok;window.pushError=no;return 0},clearWatch(){window.stopCount=(window.stopCount||0)+1}}})
 window.sample=(age,x=760,y=200)=>window.pushFix({coords:{latitude:13.378-y/110635,longitude:77.092+x/108320,accuracy:4},timestamp:Date.now()-age})""")
 p.goto(Path(sys.argv[1]).resolve().as_uri());p.evaluate("document.getElementById('skipWelcome')?.click()");p.click('#exploreCampus');p.wait_for_selector('[data-id]',state='attached')
 (p.is_visible('#query') or p.click('#findPlace'));p.click('[data-id="8"]')
 p.evaluate('pushError({code:2})')
 assert 'unavailable' in p.inner_text('#status')
 p.evaluate('sample(26000)');assert 'Weak' in p.inner_text('#status') and not p.is_visible('#go')
 p.evaluate('''()=>{window.micro=age=>pushFix({coords:{latitude:13.378-200/110635,longitude:77.092+760/108320,accuracy:4},timestamp:(Date.now()-age)*1000})}''')
 for age in [26000,-8000]:
  p.evaluate('age=>micro(age)',age)
  assert 'Weak GPS' in p.inner_text('#status') and not p.is_visible('#go')
 p.evaluate('micro(0)');assert p.is_visible('#go')
 p.evaluate('sample(0)');assert p.is_visible('#go')
 print('PASS microsecond and millisecond fixes, rejecting old and future timestamps')
 p.evaluate('sample(7000,200,850)')
 assert p.is_visible('#go') and 'GPS ±' in p.inner_text('#status')
 print('PASS delayed off-campus reading ignored after fresh outdoor fix')
 p.select_option('#from','32');assert p.evaluate('stopCount')==1
 p.select_option('#from','gps');p.evaluate('sample(35000)');assert not p.is_visible('#go')
 p.evaluate('sample(0)');assert p.is_visible('#go')
 print('PASS unavailable, stale fix rejection, zero watch ID, manual to live recovery')
 p.click('#go')
 assert p.is_visible('#turn')
 p.click('#pauseNav');p.click('#pauseNav')
 assert p.is_hidden('#turn') and p.is_disabled('#repeatTurn') and not p.is_visible('#steps progress'), 'Old turn visible before a new GPS fix'
 p.evaluate('sample(0)')
 assert p.is_visible('#turn') and p.is_enabled('#repeatTurn')
 p.evaluate('pushError({code:3})')
 assert p.is_disabled('#repeatTurn') and not p.is_visible('#steps progress')
 p.evaluate('sample(0)')
 assert p.is_visible('#turn') and p.is_enabled('#repeatTurn')
 print('PASS resume and timeout withhold old directions until fresh GPS')
 p.evaluate('pushError({code:1})')
 assert not p.is_visible('#turn') and p.is_visible('#locate') and p.get_attribute('#gps','aria-pressed')=='false'
 p.click('#locate');p.evaluate('sample(0)')
 assert p.is_visible('#turn')
 p.click('#go')
 p.evaluate('window.dispatchEvent(new PageTransitionEvent("pagehide",{persisted:true}))')
 assert p.get_attribute('#gps','aria-pressed')=='false'
 p.evaluate('window.dispatchEvent(new PageTransitionEvent("pageshow",{persisted:true}));sample(0)')
 assert p.get_attribute('#gps','aria-pressed')=='true' and p.is_visible('#go')
 print('PASS revoked permission, explicit retry, back/forward cache resume')
 for start in ['link0','link1','link2']:
  p.select_option('#from',start);assert p.is_visible('#go')
 assert not p.locator('#to option[value^=link]').count()
 p.select_option('#from','8');assert not p.is_visible('#go')
 p.select_option('#from','32')
 if p.is_visible('.deckTabs'):p.click('.deckTabs [data-section=actions]')
 p.click('#issue summary');assert not p.is_visible('#report');p.click('#saveReport')
 assert 'Please enter' in p.inner_text('#issue output')
 p.fill('#issue textarea','temporary note')
 p.fill('#endpoint','not a URL');assert not p.is_visible('#report')
 assert 'HTTPS' in p.inner_text('#issue output') and p.input_value('#issue textarea')=='temporary note'
 print('PASS manual road ends, identical start/end, validation and retry')
 assert not errors,errors
 b.close()
