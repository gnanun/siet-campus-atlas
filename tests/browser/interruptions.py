"""Delayed permission prompts and interrupted location sharing on loopback."""
from playwright.sync_api import sync_playwright
from tempfile import TemporaryDirectory
import os, subprocess

with TemporaryDirectory() as tmp, sync_playwright() as pw:
    env=dict(os.environ,STORE=tmp,HOST='127.0.0.1',PORT='18886',GOOGLE_CLIENT_ID='')
    server=subprocess.Popen(['node','backend/server.mjs'],env=env,stdout=subprocess.PIPE)
    try:
        assert b'listening' in server.stdout.readline()
        b=pw.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'),args=['--no-sandbox','--disable-webgl'])
        p=b.new_page(service_workers='block',permissions=['geolocation'],geolocation=dict(
            latitude=13.378-200/110635,longitude=77.092+760/108320,accuracy=4))
        p.set_default_timeout(15000)
        errors=[]
        p.on('pageerror',lambda err:errors.append(str(err)))
        p.on('dialog',lambda dialog:dialog.accept())
        p.add_init_script("""(()=>{
          window.streams=[];window.events=[];window.waiting=[]
          const timers=new Set(),set=window.setInterval,clear=window.clearInterval
          window.setInterval=(f,n,...args)=>{const id=set(f,n,...args);if(n===500)timers.add(id);return id}
          window.clearInterval=id=>{timers.delete(id);clear(id)}
          window.arCount=()=>timers.size
          Object.defineProperty(navigator,'mediaDevices',{value:{getUserMedia:()=>new Promise(done=>{
            const canvas=document.createElement('canvas')
            const stream=canvas.captureStream(5);streams.push(stream)
            window.releaseCamera=()=>done(stream)
          })}})
          const request=window.fetch
          window.fetch=(url,opts)=>{
            if(!String(url).endsWith('/api/beacon'))return request(url,opts)
            const body=JSON.parse(opts.body)
            events.push(body.action)
            if(body.action==='read')return new Promise(done=>window.releasePin=()=>done(Response.json({
               point:[760,200],at:Date.now()})))
            if(body.action==='start')return new Promise(done=>waiting.push(()=>done(Response.json({
               code:'sample',secret:'test',until:Date.now()+900000}))))
            return Promise.resolve(Response.json(true))
          }
        })()""")
        p.goto('http://127.0.0.1:18886/#place=8')
        p.wait_for_selector('#go')
        def click(q):
            p.locator(q).first.evaluate('e=>e.click()')
        def do(action):
            click('[data-do="'+action+'"]')
        def panel(key):
            click('#tools')
            do(key)
        def settle():
            p.evaluate('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))))')
        baseline=p.evaluate('arCount()')
        panel('ar')
        do('arStart')
        p.wait_for_function('streams.length===1')
        do('close')
        settle()
        p.evaluate('releaseCamera()')
        settle()
        assert p.evaluate("streams[0].getTracks().every(t=>t.readyState==='ended')")
        if p.evaluate('arCount()')!=baseline: errors.append('AR timer after close')
        panel('ar')
        p.evaluate("()=>{HTMLMediaElement.prototype.play=()=>Promise.reject(Error('Test playback unavailable'))}")
        do('arStart')
        p.wait_for_function('streams.length===2')
        settle()
        p.evaluate('releaseCamera()')
        settle()
        if not p.evaluate("streams[1].getTracks().every(t=>t.readyState==='ended')"): errors.append('Camera still active after playback failure')
        do('close')
        print('Camera cancellation and player rejection checked')
        panel('location')
        p.evaluate("""()=>{const start=document.querySelector('[data-do=beacon]');start.click();start.click()}""")
        p.wait_for_function('waiting.length>0')
        if p.evaluate('waiting.length')!=1:errors.append('Duplicate sharing requests')
        p.evaluate("window.dispatchEvent(new Event('pagehide'));waiting.forEach(done=>done())")
        settle()
        state=p.evaluate('events')
        if 'push' in state or 'stop' not in state or p.locator('#liveBadge').count():
            errors.append('Pending share started after page exit')
        do('close')
        p.evaluate("location.hash='live=sample'")
        p.wait_for_function("events.includes('read')")
        p.evaluate("location.hash='place=8'")
        settle()
        p.evaluate('releasePin()')
        settle()
        panel('location')
        if p.locator('[data-do=hidePeer]').count():errors.append('Late position restored after leaving shared link')
        assert not errors,errors
        print('PASS cancelled camera, failed playback, repeated share tap, page exit during share setup and late position')
        b.close()
    finally:
        server.terminate()
        server.wait()
