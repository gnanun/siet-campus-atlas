"""Exercise the actual staged Pages files under a subpath on loopback."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from tempfile import TemporaryDirectory
from functools import partial
from threading import Thread
import os, shutil

requests=[]
class Static(SimpleHTTPRequestHandler):
    def do_GET(self):
        requests.append(self.path)
        super().do_GET()
    def end_headers(self):
        self.send_header('Cache-Control','public, max-age=600')
        super().end_headers()
    def log_message(self,*args):pass

with TemporaryDirectory() as root, sync_playwright() as pw:
    shutil.copytree('site-dist',Path(root)/'atlas')
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Static,directory=root)) as server:
        Thread(target=server.serve_forever,daemon=True).start()
        try:
            base='http://127.0.0.1:%d/atlas/'%server.server_port
            b=pw.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'),args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
            p=b.new_page(viewport={'width':390,'height':844},reduced_motion='reduce')
            errors=[]
            p.on('pageerror',lambda e:errors.append(str(e)))
            p.set_default_timeout(35000)
            p.goto(base)
            p.wait_for_function('!!navigator.serviceWorker.controller')
            print('First visit',requests,flush=True)
            assert sum(x=='/atlas/' or 'index.html' in x for x in requests)==1
            assert not any('/media/' in x for x in requests)
            p.click('#skipWelcome')
            p.click('#exploreCampus')
            p.wait_for_selector('#plan')
            assert not p.evaluate('!!window.startCampus')
            p.select_option('#from','32')
            p.select_option('#to','8')
            assert p.is_visible('#go')
            p.click('#view')
            p.wait_for_selector('body.virtual #world')
            p.click('#view')
            assert p.is_visible('#go') and p.input_value('#to')=='8'
            print('PASS mobile 2D route, 3D on demand, route retained')
            p.click('#map16 [data-a16=desk]')
            p.locator('[data-a16=health]').first.click()
            p.locator('[data-a16=cacheMedia]').first.click()
            p.wait_for_function("document.querySelector('#mediaStatus').textContent.includes('ready offline')")
            p.context.set_offline(True)
            p.reload()
            p.wait_for_selector('#plan')
            assert p.evaluate("""async()=>{
              const a=window.ATLAS
              for(const url of Object.values(a.photos)){
                const img=new Image();img.src=url;await img.decode()
              }
              const part=await fetch(a.video,{headers:{Range:'bytes=50-99'}})
              return part.status===206&&(await part.arrayBuffer()).byteLength===50
            }""")
            p.click('#view')
            p.wait_for_selector('body.virtual #world')
            assert not errors,errors
            print('PASS offline 3D, 23 decoded photos and ranged video')
            b.close()
        finally:server.shutdown()
