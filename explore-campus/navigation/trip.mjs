import {dist,length,clearLine} from './route.mjs'
import {localStamp} from '../tools/planner.mjs'

export function tripMonitor(s,data){
 let last,until=0,wake,acquiring=false,desired=false,record,api
 const el=id=>document.getElementById(id)
 const get=()=>api?.stats()
 function timer(){
  const out=el('countdown')
  if(!out||!until||s.paused)return
  const left=Math.max(0,Math.ceil((until-Date.now())/1000))
  out.textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0')
 }
 setInterval(timer,1000)
 async function lock(on){
  desired=on
  if(!on||document.hidden){wake?.release().catch(()=>{});wake=null;return}
  if(!navigator.wakeLock||wake||acquiring)return
  acquiring=true
  try{
   const request=await navigator.wakeLock.request('screen')
   if(!desired||document.hidden)await request.release()
   else{wake=request;request.addEventListener('release',()=>{if(wake===request)wake=null})}
  }catch{}finally{acquiring=false}
 }
 document.addEventListener('visibilitychange',()=>lock(desired))
 function observe(point,t,accuracy,walking){
  const log=get()
  if(!log||!walking||s.paused||accuracy>12){last=null;return}
  if(!last){last={point,t,accuracy};return}
  const dt=(t-last.t)/1000,d=dist(point,last.point)
  if(dt<=0)return
  if(dt<2||dt<20&&d<Math.max(3,accuracy,last.accuracy))return
  if(dt<=30&&d/dt>=.45&&d/dt<2.45&&clearLine(last.point,point,data)){
   const day=localStamp(new Date(t)).slice(0,10)
   log.days[day]=Math.round((log.days[day]||0)+d)
   log.pace=log.pace?log.pace*.85+d/dt*9:d/dt*60
   api.persist()
  }
  last={point,t,accuracy}
 }
 function deviation(destination,metres){
  const log=get();if(!log||destination.id<0)return
  log.deviations.unshift({id:destination.id,time:Date.now(),gap:Math.round(metres)})
  log.deviations.length=Math.min(20,log.deviations.length);api.persist()
 }
 function visit(place){
  const log=get()
  if(log&&place.id>0){log.visits[place.id]=(log.visits[place.id]||0)+1;api.persist()}
 }
 function update(rem,total,minutes,moving){
  until=moving?Date.now()+minutes*60000:0
  if(el('completion'))el('completion').textContent=Math.min(100,Math.max(0,Math.floor((total-rem)*100/total)))+'%'
  if(el('remain')){el('remain').max=total;el('remain').value=Math.max(0,rem)}
  timer()
 }
 return {attach:x=>api=x,observe,visit,deviation,update,lock,pace:()=>get()?.pace||78,
 hold(){last=null;until=0;if(el('countdown'))el('countdown').textContent='—'},
 reset(){last=null;until=0;record=null;lock(false)},
 remember(p){if(p)record=[...p]},origin:()=>record,
 get awake(){return !!wake}}
}
