"""Count default framebuffer triangles per rendered frame in Chromium."""
from playwright.sync_api import sync_playwright
import os,sys
from pathlib import Path
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 p=b.new_page(viewport=dict(width=1440,height=900),reduced_motion='reduce')
 p.set_default_timeout(180000)
 p.add_init_script("""(()=>{
  let api=WebGL2RenderingContext.prototype,screen=true
  for(let key of ['bindFramebuffer','clear','drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){
   const original=api[key]
   api[key]=function(...a){
    if(key==='bindFramebuffer'&&a[0]!==this.READ_FRAMEBUFFER)screen=!a[1]
    if(key==='clear'&&screen&&a[0]&this.COLOR_BUFFER_BIT)window.frame={draws:0,triangles:0}
    if(window.frame&&screen&&key.startsWith('draw')&&a[0]===this.TRIANGLES){
     frame.draws++;frame.triangles+=a[key.includes('Elements')?1:2]*(key.includes('Instanced')?a.at(-1):1)/3
    }
    return original.apply(this,a)
   }
  }
 })()""")
 p.on("console",lambda msg:print(msg.text[:450]) if msg.type in ("warning","error") and "GPU stall" not in msg.text else None)
 p.context.set_offline(True)
 p.goto(Path(sys.argv[1]).resolve().as_uri());p.click('#exploreCampus');p.wait_for_selector('body.virtual .placeTag:not([hidden])')
 def sample(name):
  p.evaluate('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))))')
  print(name,p.evaluate('window.frame'),flush=True)
 sample('Campus')
 (p.is_visible('#query') or p.click('#findPlace'));p.click('[data-id="8"]');p.select_option('#from','32');p.click('#foot');p.wait_for_selector('.walking')
 sample('Engineering ground')
 b.close()
