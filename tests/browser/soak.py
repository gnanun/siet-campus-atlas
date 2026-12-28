"""Short controlled repetition test. Counts and retained heap are diagnostic."""
import os,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'),args=['--no-sandbox','--disable-webgl'])
 p=b.new_page(viewport={'width':1270,'height':768},reduced_motion='reduce')
 p.set_default_timeout(30000);errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.context.set_offline(True);p.goto(Path(sys.argv[1]).resolve().as_uri());p.click('#exploreCampus');p.wait_for_selector('[data-id]',state='attached')
 session=p.context.new_cdp_session(p)
 def report():
  session.send('HeapProfiler.collectGarbage')
  stats=session.send('Memory.getDOMCounters')
  stats['heapMB']=round(session.send('Runtime.getHeapUsage')['usedSize']/1e6,2)
  print(stats,flush=True)
  return stats
 def loops(n):
  p.evaluate("""n=>{
   for(let i=0;i<n;i++){
    document.querySelector('[data-id="8"]').click()
    const source=document.querySelector('#from')
    source.value="32";source.dispatchEvent(new Event('change'))
    document.querySelector('#go').click()
    if(document.querySelector('#turn').hidden||!document.querySelector('#steps progress'))throw Error('No guidance')
    document.querySelector('#go').click()
    document.querySelector('#endRoute').click()
    if(!document.querySelector('#turn').hidden||document.querySelector('#steps')||document.querySelector('#to').value)throw Error('Route still present')
   }
  }""",n)
 loops(3);before=report()
 for j in range(10):
  loops(10);after=report()
  assert p.locator('[data-id]').count()==28
 assert not errors and after['jsEventListeners']-before['jsEventListeners']<10,(before,after,errors)
 print('PASS 100 repeated choose, preview, stop and clear cycles after warmup')
 b.close()
