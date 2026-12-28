"""Home media and touch layout checks on a portable release."""
import os,sys
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
url=Path(sys.argv[1]).resolve().as_uri()
with sync_playwright() as engine:
 b=engine.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'),args=['--no-sandbox','--disable-webgl'])
 p=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
 p.set_default_timeout(14500)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(url)
 p.click('#skipWelcome')
 assert p.inner_text('.footBrand strong')=='Shridevi Group of Institutions'
 assert not p.inner_text('.slide16').strip()
 p.wait_for_function("heroPhoto.getAnimations().some(a=>a.playState==='running')")
 first=p.get_attribute('#heroPhoto','src')
 p.wait_for_function("document.getElementById('heroPhoto').src!=="+repr(first))
 p.click('[data-a16=next]')
 p.wait_for_function('!fly17.hidden && !fly17.paused && fly17.currentTime>.1')
 assert p.evaluate('fly17.muted && fly17.playsInline && fly17.videoWidth>0')
 p.click('#autoSlide')
 p.wait_for_function('fly17.paused')
 p.click('[data-a16=prev]')
 assert p.is_hidden('#fly17')
 p.click('#slideNum')
 assert p.is_visible('.lightbox16') and '/ 24' not in p.inner_text('#view16')
 p.keyboard.press('Escape')
 p.click('[data-a16=prev]')
 assert p.get_attribute('#heroPhoto','src')==first
 p.click('#autoSlide')
 p.click('[data-a16=next]')
 p.click('[data-a16=next]')
 p.wait_for_function("fly17.currentTime>.1")
 p.wait_for_selector('#fly17',state='hidden')
 print('PASS group footer, count-free gallery, animation, auto advance, muted 3D video, pause and arrows')
 p.click('#exploreCampus')
 for route in (False,True):
  if route:
   p.select_option('#from','32')
   p.select_option('#to','8')
  for width,height in [(320,568),(360,640),(390,844),(568,320),(640,360),(760,375),(812,375),(962,432)]:
   p.set_viewport_size({'width':width,'height':height})
   p.evaluate("new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(1)))))")
   issues=p.evaluate("""()=>{
    const bad=[]
    for(const id of ['routeBar','mapButtons','map16','tripHead']){
     const box=document.getElementById(id),r=box.getBoundingClientRect()
     if(!r.width)continue
     if(box.scrollWidth>box.clientWidth+1||box.scrollHeight>box.clientHeight+1)bad.push(id)
     for(const el of box.querySelectorAll('button,select')){
      const a=el.getBoundingClientRect()
      if(!a.width)continue
      if(a.left<0||a.right>innerWidth+1||a.top<r.top-1||a.bottom>r.bottom+1||
       !el.contains(document.elementFromPoint(a.left+a.width/2,a.top+a.height/2)))bad.push(el.id||el.innerText)
     }
    }
    return bad
   }""")
   assert not issues,(width,height,route,issues)
   p.tap('#others')
   assert p.is_visible('#otherMenu')
   p.tap('#others')
   p.tap('#findPlace')
   p.tap('#dismissPlaces')
 assert not errors,errors
 print('PASS touch controls before and during routing at eight sizes, with search and More')
 b.close()
