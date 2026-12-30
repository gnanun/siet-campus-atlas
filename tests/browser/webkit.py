"""WebKit smoke tests for the staged site, its portable copy and simulated failures."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread

class Static(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

with sync_playwright() as pw, ThreadingHTTPServer(('127.0.0.1',0),Static) as server:
    Thread(target=server.serve_forever,daemon=True).start()
    base='http://127.0.0.1:%d/site-dist/'%server.server_port
    browser=pw.webkit.launch(executable_path=pw.webkit.executable_path)
    for device in ['iPhone 13','Desktop Safari']:
        for failure in [False,True]:
            print('Testing',device,'fallback' if failure else 'full')
            p=browser.new_page(**pw.devices[device], reduced_motion='reduce')
            p.set_default_timeout(60000)
            errors=[]
            p.on('pageerror',lambda e:errors.append(str(e)))
            p.on('console',lambda m:print('console',m.text[:180]) if m.type in ['warning','error'] else None)
            p.on('dialog',lambda d:d.accept())
            p.add_init_script("""window.fixes=[];window.cleared=[]
                Object.defineProperty(navigator,'geolocation',{value:{
                  watchPosition(ok,no){return fixes.push({ok,no})-1},
                  clearWatch(i){cleared.push(i)}
                }})
                window.sample=(x=760,y=200)=>fixes[fixes.length-1].ok({timestamp:Date.now(),
                  coords:{latitude:13.378-y/110635,longitude:77.092+x/108320,accuracy:4}})
                window.sleepWake=()=>{
                  const now=Date.now
                  Object.defineProperty(document,'hidden',{configurable:true,value:true})
                  document.dispatchEvent(new Event('visibilitychange'))
                  Date.now=()=>now()+30000
                  delete document.hidden
                  document.dispatchEvent(new Event('visibilitychange'))
                  Date.now=now
                }
            """)
            if failure:
                p.add_init_script("""delete CanvasRenderingContext2D.prototype.roundRect
                  const context=HTMLCanvasElement.prototype.getContext
                  HTMLCanvasElement.prototype.getContext=function(type,...args){
                    if(type==='webgl2')return null
                    return context.call(this,type,...args)
                  }""")
            url=Path('html/SIET-V1.html').resolve().as_uri() if failure else base
            p.goto(url,wait_until='domcontentloaded')
            hit=p.tap if device.startswith('iPhone') else p.click
            p.evaluate('document.getElementById("skipWelcome").click()')
            hit('#exploreCampus')
            if not failure and device.startswith('iPhone'):
                p.wait_for_selector('#plan')
                hit('#view')
            if failure:
                p.wait_for_selector('#basicView')
                assert p.is_visible('#plan') and p.get_attribute('#plan','data-projection')=='relief'
            else:
                p.wait_for_selector('body.virtual #viewport .placeTag:not([hidden])')
                assert p.evaluate("""()=>{
                    const c=document.getElementById('world'),gl=c.getContext('webgl2')
                    return gl && !gl.isContextLost() && gl.drawingBufferWidth*gl.drawingBufferHeight>50000
                        && gl.drawingBufferWidth*gl.drawingBufferHeight<=1400000
                }""")
            print('PASS campus render')
            assert p.input_value('#from')=='gps'
            p.select_option('#to','8')
            p.wait_for_function('fixes.length>0')
            if failure:
                p.evaluate('fixes[0].no({code:1})')
                assert 'denied' in p.inner_text('#status') and p.is_visible('#pickStart')
                hit('#retryGPS')
                p.wait_for_function('fixes.length===2')
                p.evaluate('sample(200,850)')
                assert 'Outside campus' in p.inner_text('#status')
                p.evaluate('sample(520,320)')
                assert 'Same building' in p.inner_text('#status')
                print('PASS denied, retry, off-campus and building position')
            p.evaluate('sample()')
            p.wait_for_selector('#go')
            hit('#go')
            p.wait_for_selector('#turn')
            html=p.inner_text('#turn')
            print('turn',html[:80])
            p.evaluate('sleepWake()')
            n=3 if failure else 2
            assert p.evaluate('n=>fixes.length===n && cleared.length===n-1 && cleared[0]===0',n)
            p.evaluate('sample(761)')
            p.wait_for_selector('#recenter')
            hit('#recenter')
            hit('#basicView' if failure else '#view')
            p.wait_for_selector('#plan')
            assert p.input_value('#to')=='8' and p.is_visible('#turn')
            print('PASS live guidance, background GPS restart, recenter and 2D handoff')
            hit('#go')
            p.select_option('#from','32')
            p.wait_for_selector('#go')
            p.evaluate('sleepWake()')
            assert p.evaluate('n=>fixes.length===n',n)
            hit('#basicView' if failure else '#view')
            p.wait_for_selector('#plan[data-projection=relief]' if failure else 'body.virtual #world')
            assert p.input_value('#to')=='8' and p.input_value('#from')=='32' and p.is_visible('#go')
            if failure:
                p.select_option('#from','gps')
                p.evaluate('sample()')
                hit('#go')
                p.evaluate('sample(437,152);sample(439,159)')
                assert 'Route changed' in p.inner_text('#status')
                p.evaluate('sample(520,300)')
                assert 'Near estimated entrance' in p.inner_text('#status')
                print('PASS rerouting and arrival')
            assert not errors,errors
            print('PASS manual route and 3D handoff')
            p.close()
    browser.close()
    server.shutdown()
