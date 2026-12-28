import {available,snap,dist} from './route.mjs'
import {chart} from './desk.mjs'

export function positionDesk({api,$,pref,pages,actions,button,close,show,save,toast}){
 const {s,data,state}=api
 const history=[]
 let tries=0,timer,permission,refresh
 function reset(){clearTimeout(timer);timer=null;tries=0}
 s.cancel16=()=>{reset();history.length=0;delete s.raw16;$('signal16').hidden=true;refresh?.()}
 s.signal16=code=>{
  const badge=$('signal16')
  if(code){badge.hidden=false;badge.textContent='GPS ?';badge.title=code}
  if(!['unavailable','stale','timeout'].includes(code)){clearTimeout(timer);timer=null}
  else if(pref().retry&&state().watch!=null&&!timer&&tries<3){
   timer=setTimeout(()=>{
    timer=null
    if(pref().retry&&state().watch!=null&&state().from==='gps'&&permission?.state!=='denied')$('retryGPS').click()
   },4000*++tries)
  }
  refresh?.()
 }
 s.sample16=(pt,a,time)=>{
  reset()
  const badge=$('signal16')
  badge.hidden=false;badge.textContent='±'+Math.ceil(a)+'m';badge.title=a<=10?'Strong':a<=25?'Fair':'Weak'
  history.push({pt,raw:s.raw16||pt,a,time})
  if(history.length>50)history.shift()
  refresh?.()
 }
 navigator.permissions?.query({name:'geolocation'}).then(p=>{
  permission=p
  p.onchange=()=>{
   if(p.state==='denied'&&state().watch!=null)$('gps').click()
   if(p.state==='granted'&&s.problem16==='denied')toast('Location enabled. Tap GPS to start.')
   refresh?.()
  }
 }).catch(()=>{})
 actions.locate16=()=>{close();api.locate()}
 const advice={outside:'Outside campus. Use a gate as your start.',road:'Move to an outdoor path, or set a manual start.',weak:'Move into an open area away from walls.',stale:'Waiting for a more recent fix.',denied:'Allow Location in browser site settings, then retry.',policy:'Open the campus site directly outside an embedded frame.',insecure:'Open the HTTPS website.',timeout:'Check device location and retry outdoors.',unavailable:'Turn on device location and check battery-saving settings.'}
 pages.gps=['GPS assistant',c=>{
  c.innerHTML='<div class="grid16"><section><h3>1 · Check permissions</h3><p id="permission16"></p><h3>2 · Enable precise location</h3><p>Step outside near a path. Choose Allow when prompted.</p>'+button('locate16','3 · Start GPS','solid16')+button('sandbox','Adjust start / test GPS')+'<p><label><input type="checkbox" id="retry16" '+(pref().retry?'checked':'')+'> Retry temporary signal loss up to three times</label></p></section><section><h3>Last 50 readings · accuracy in metres</h3><canvas id="timeline16" width="640" height="140"></canvas><p id="sample16"></p><canvas id="accuracy16" width="640" height="330"></canvas><small>Orange · raw uncertainty / blue · filtered GPS / green · nearest mapped path. Readings stay in memory.</small></section></div>'
  $('retry16').onchange=e=>{pref().retry=e.target.checked;save();reset();s.signal16(s.problem16)}
  refresh=()=>{
   $('permission16').textContent=(permission?.state||'Check site settings')+' · '+(advice[s.problem16]||(!isSecureContext?'HTTPS required':state().watch!=null?'Tracking enabled':'Ready to check'))+(tries?' · Retry '+tries+'/3':'')
   const plot=$('timeline16').getContext('2d'),m=Math.max(25,...history.map(h=>h.a))
   plot.fillStyle='#edf4f6';plot.fillRect(0,0,640,140)
   plot.font='20px sans-serif'
   const view=chart($('accuracy16'),data)
   history.forEach(({a,raw},i)=>{
    plot.fillStyle=a<=10?'#087261':a<=25?'#315da9':'#b54b18'
    plot.fillRect(12*i+6,134-a/m*105,9,Math.max(2,a/m*105))
    view.dot(raw,'#ef6e2036',Math.max(5,a*view.scale))
   })
   const last=history.at(-1)
   if(!last){$('sample16').textContent='No on-campus fixes yet.';return}
   const hit=snap(last.pt,available(data,'walk',state().strict))
   view.dot(last.pt,'#185ab8',7)
   if(hit.point)view.dot(hit.point,'#007952',4)
   plot.fillText('±'+Math.round(m)+' m',10,24)
   $('sample16').innerHTML='<i class="signal16 '+(last.a<=10?'good':'')+'"></i>'
   $('sample16').append((last.a<=10?'Strong':last.a<=25?'Fair':'Weak')+' · '+new Date(last.time).toLocaleTimeString()+' · ±'+Math.ceil(last.a)+' m · filtering shift '+dist(last.pt,last.raw).toFixed(1)+' m · '+(hit.point?Math.round(hit.d)+' m to path':'no mapped path'))
  }
  refresh();return ()=>{refresh=null}
 }]
 pages.sandbox=['GPS playground',c=>{
  c.innerHTML='<p>Simulation only. Drag the blue marker to a path. Only “Use manual start” changes your trip.</p><canvas id="drag16" width="940" height="520"></canvas><label>Simulated accuracy <input type="range" id="error16" min="1" max="100" value="15"></label><p id="read16" role="status"></p><button id="demo16">Play sample</button><button id="use16" class="solid16">Use manual start</button>'
  const canvas=$('drag16'),road=data.lines.slice().sort((a,b)=>b.length-a.length)[0]
  let pt=s.position||road[0],view,interval,i=0
  function paint(){
   const a=+$('error16').value
   view=chart(canvas,data)
   const hit=snap(pt,available(data,'walk',state().strict))
   view.dot(pt,'#0069fd33',a*view.scale);view.dot(pt,'#035ec4',11)
   if(hit.point)view.dot(hit.point,'#02785d',6)
   $('read16').textContent='±'+a+' m · '+(hit.point?Math.round(hit.d)+' m from nearest path':'No open paths')
  }
  function stop(){clearInterval(interval);interval=null;$('demo16').textContent='Play sample'}
  canvas.key17=(x,y)=>{stop();pt=view.world([x*canvas.width/canvas.clientWidth,y*canvas.height/canvas.clientHeight]);paint()}
  canvas.onpointerdown=e=>{stop();canvas.setPointerCapture(e.pointerId);canvas.onpointermove(e)}
  canvas.onpointermove=e=>{
   if(!canvas.hasPointerCapture(e.pointerId))return
   const r=canvas.getBoundingClientRect()
   pt=view.world([(e.clientX-r.left)*canvas.width/r.width,(e.clientY-r.top)*canvas.height/r.height]);paint()
  }
  $('error16').oninput=paint
  $('demo16').onclick=()=>{if(interval)return stop();$('demo16').textContent='Pause';interval=setInterval(()=>{pt=road[i++%road.length];paint()},650)}
  $('use16').onclick=()=>{stop();if(api.manualPin(pt)){close();toast('Manual start set on a walking path')}else $('read16').textContent='Choose an open path within 20 m, clear of walls.'}
  paint();return ()=>clearInterval(interval)
 }]
}
