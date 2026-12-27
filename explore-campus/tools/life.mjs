import {localStamp,nextEntry} from './planner.mjs'
import {length} from '../navigation/route.mjs'

export function lifeDesk(ctx){
 const {api,$,pages,actions,settings,at,btn,field,sel,picker,note,notice,open,save,user,clean,links}=ctx
 const {places,name,esc,s,monitor}=api
 const stamp=d=>localStamp(d).slice(0,10)
 const today=()=>stamp(new Date())
 const notes=()=>settings().notes??={}
 const hour=()=>new Date().getHours()
 pages.notebook=c=>{
  const id=s.dest?.id>0?s.dest.id:8
  c.innerHTML=picker('myPlace',id,'Place')+'<div id="editNote"></div><h3>My directory</h3>'+
   Object.entries(notes()).filter(([k])=>at(k)).map(([k,r])=>btn('go:'+k,(r.nick||name(at(k)))+' · '+r.tags)).join('')+
   '<h3>Past searches</h3>'+btn('noSearch','Clear searches')+(settings().searches||[]).map((q,i)=>btn('pastQuery:'+i,q)).join('')
  function show(){
   const r=notes()[$('myPlace').value]||{}
   $('editNote').innerHTML=field('nickname12','Nickname',r.nick)+field('tags','Search tags',r.tags)+
    '<label>Notes<textarea id="notepad" maxlength="1000">'+esc(r.text||'')+'</textarea></label>'+btn('writeNote','Save place','primary')+btn('deleteNote','Remove')
  }
  $('myPlace').onchange=show;show()
 }
 actions.writeNote=()=>{
  notes()[$('myPlace').value]={nick:$('nickname12').value.trim(),tags:$('tags').value.trim(),text:$('notepad').value.trim()}
  save();notice('Saved · search using the nickname or tags')
 }
 actions.deleteNote=()=>{delete notes()[$('myPlace').value];save();open('notebook')}
 actions.noSearch=()=>{settings().searches=[];save();open('notebook')}
 actions.pastQuery=i=>{ctx.close();api.searchText(settings().searches[i])}
 const ask=pages.ask
 pages.ask=c=>{
  ask(c)
  const picks=(settings().visits||[]).filter(v=>Math.abs(hour()-new Date(v.time).getHours())<=1)
  const unique=[...new Set(picks.map(v=>v.place))]
  const next=user().schedule.map(x=>({...x,d:nextEntry(x)})).filter(x=>x.d>Date.now()&&x.d-Date.now()<7200000).sort((a,b)=>a.d-b.d)
  const ids=[...new Set([...next.map(x=>x.place),...unique])].filter(at).slice(0,4)
  if(ids.length)c.insertAdjacentHTML('beforeend','<h3>At this time of day</h3>'+ids.map(k=>btn('go:'+k,name(at(k)))).join(''))
  $('askText').setAttribute('list','predict12')
  c.insertAdjacentHTML('beforeend','<datalist id="predict12">'+places.map(p=>'<option value="'+esc(name(p))+'"></option>').join('')+'</datalist>')
 }
 const duration=(a,b)=>{
  if(a===b)return 0
  const path=api.runTrip(a,b).paths[0]
  return path?Math.ceil(length(path)/monitor.pace()):Infinity
 }
 const upcoming=()=>user().schedule.map(x=>({...x,d:nextEntry(x)})).sort((a,b)=>a.d-b.d)
 pages.week=c=>{
  c.innerHTML=btn('student','Edit timetable')+field('weekOf','Plan for',today(),'date')+picker('leave12',api.state().origin?.id||32,'Walking from')+
   '<div id="daily"></div><div id="weekGrid"></div><div id="exams"></div>'
  function render(){
   const date=$('weekOf').value
   if(!date)return
   const anchor=new Date(date+'T00:00'),monday=new Date(anchor)
   monday.setDate(monday.getDate()-(monday.getDay()+6)%7)
   const days=Array.from({length:7},(_,i)=>{const d=new Date(monday);d.setDate(monday.getDate()+i);return d})
   const classes=user().schedule.map(x=>({...x,d:nextEntry(x,monday)})).filter(x=>days.some(d=>stamp(d)===stamp(x.d))).sort((a,b)=>a.d-b.d)
   const times=[...new Set(classes.map(x=>x.time))].sort()
   $('weekGrid').innerHTML='<h3>Week of '+stamp(monday)+'</h3><div class="hscroll"><table><thead><tr><th>Time</th>'+days.map(d=>'<th>'+d.toLocaleDateString(undefined,{weekday:'short',day:'numeric'})+'</th>').join('')+'</tr></thead><tbody>'+
    times.map(time=>'<tr><th>'+esc(time)+'</th>'+days.map(d=>'<td>'+classes.filter(x=>x.time===time&&stamp(x.d)===stamp(d)).map(x=>btn('go:'+x.place,x.title)).join('')+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
   const selected=classes.filter(x=>stamp(x.d)===date)
   let prev=at($('leave12').value),end=date===today()?Date.now():+anchor
   $('daily').innerHTML='<h3>Itinerary</h3>'+(selected.map(x=>{
    const dest=at(x.place),mins=duration(prev,dest),late=Math.ceil((end+mins*60000-x.d)/60000)
    const msg=!isFinite(mins)?'No walking connection':mins+' min walk · '+(date===today()&&x.d<Date.now()?'Past start':late>0?'May be '+late+' min late':'Leave by '+new Date(+x.d-mins*60000).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}))
    const row='<div class="card">'+esc(x.time+' · '+x.title)+note(msg)+btn('pair:'+prev.id+'-'+dest.id,name(prev)+' → '+name(dest))+'</div>'
    prev=dest;end=Math.max(end,+x.d+(x.duration||60)*60000)
    return row
   }).join('')||note('No events on this date.'))
  }
  const exams=()=>{$('exams').innerHTML='<h3>Exam countdowns</h3>'+upcoming().filter(x=>x.type==='Exam'&&x.d>Date.now()).map(x=>{
   const m=Math.ceil((x.d-Date.now())/60000)
   return btn('go:'+x.place,x.title+' · '+Math.floor(m/1440)+'d '+Math.floor(m%1440/60)+'h '+m%60+'m')
  }).join('')}
  $('leave12').onchange=$('weekOf').onchange=render;render();exams()
  const timer=setInterval(exams,30000);clean(()=>clearInterval(timer))
 }
 const tasks=()=>settings().tasks??=[]
 const marks=()=>settings().marks??=[]
 pages.records=c=>{
  let present=marks().filter(x=>x.present).length
  c.innerHTML='<h3>Tasks</h3>'+field('task12','Assignment')+field('due12','Deadline','','datetime-local')+btn('addTask','Add reminder','primary')+
   note('Reminders appear within one hour of the deadline while Atlas is open.')+tasks().map((x,i)=>'<div class="card">'+esc(x.label)+note(new Date(x.due).toLocaleString())+btn('taskDone:'+i,'Done')+'</div>').join('')+
   '<h3>My attendance · '+present+' / '+marks().length+(marks().length?' · '+Math.round(100*present/marks().length)+'%':'')+'</h3>'+field('course','Subject')+field('classDate','Date',today(),'date')+btn('mark:1','Present')+btn('mark:0','Absent')+
   [...new Set(marks().map(x=>x.course))].map(k=>{let list=marks().filter(x=>x.course===k);return note(k+' · '+list.filter(x=>x.present).length+' / '+list.length)}).join('')+
   marks().map((x,i)=>btn('removeMark:'+i,x.date+' · '+x.course+' · '+(x.present?'Present':'Absent')+' ×')).join('')
 }
 actions.mark=k=>{
  const course=$('course').value.trim(),date=$('classDate').value
  if(!course||!date)throw Error('Enter a course and date.')
  marks().unshift({course,date,present:k==='1'});save();open('records')
 }
 actions.removeMark=i=>{marks().splice(+i,1);save();open('records')}
 actions.addTask=()=>{
  const label=$('task12').value.trim(),due=$('due12').value
  if(!label||!due)throw Error('Enter a task and time.')
  tasks().push({label,due});save();open('records');tick()
 }
 actions.taskDone=i=>{tasks().splice(+i,1);save();open('records')}
 pages.focus=c=>{
  c.innerHTML='<output id="clock12" aria-live="off"></output>'+field('minutes12','Study minutes',25,'number')+btn('startClock','Start','primary')+btn('pauseClock','Pause / resume')+btn('stopClock','Reset')+note('Completed sessions · '+(settings().sessions||0))
  tick()
 }
 actions.startClock=()=>{settings().timer={until:Date.now()+60000*Math.max(1,Math.min(240,+$('minutes12').value))};save();tick()}
 actions.pauseClock=()=>{
  const t=settings().timer;if(!t)return
  if(t.until){t.left=Math.max(0,t.until-Date.now());delete t.until}else{t.until=Date.now()+t.left;delete t.left}
  save();tick()
 }
 actions.stopClock=()=>{delete settings().timer;save();tick()}
 function notify(label,tab){
  const bar=$('depart')
  if(!bar.hidden)return false
  bar.hidden=false;bar.querySelector('button').textContent=label
  bar.querySelector('button').onclick=()=>{bar.hidden=true;open(tab)}
  bar.lastElementChild.onclick=()=>bar.hidden=true;return true
 }
 function tick(){
  if(document.hidden)return
  const t=settings().timer,n=t?Math.max(0,Math.ceil((t.left??t.until-Date.now())/1000)):0
  if($('clock12'))$('clock12').textContent=t?Math.floor(n/60)+':'+String(n%60).padStart(2,'0')+(t.left!=null?' · Paused':''):'Ready'
  if(t&&n<=0&&notify('Study session complete','focus')){delete settings().timer;settings().sessions=(settings().sessions||0)+1;save()}
  const due=tasks().find(x=>!x.sent&&new Date(x.due)-Date.now()<=3600000)
  if(due&&notify((new Date(due.due)<Date.now()?'Overdue · ':'Due soon · ')+due.label,'records')){due.sent=true;save()}
 }
 setInterval(tick,1000)
 pages.calendar=c=>{
  c.innerHTML=field('month12','Month',today().slice(0,7),'month')+'<div id="monthGraph"></div>'
  function show(){
   const month=$('month12').value;if(!month)return
   const d=new Date(month+'-01T12:00'),days=new Date(d.getFullYear(),d.getMonth()+1,0).getDate()
   const list=Array.from({length:days},(_,i)=>{
    const key=month+'-'+String(i+1).padStart(2,'0')
    return {key,m:monitorDays()[key]||0,visits:(settings().visits||[]).filter(x=>stamp(new Date(x.time))===key)}
   })
   const max=Math.max(1,...list.map(x=>x.m))
   $('monthGraph').innerHTML='<h3>'+list.reduce((a,x)=>a+x.m,0)+' m walked · '+list.reduce((a,x)=>a+x.visits.length,0)+' visits</h3><div class="month">'+
    ['M','T','W','T','F','S','S'].map(x=>'<b>'+x+'</b>').join('')+list.map(({key,m,visits},i)=>'<button style="'+(i?'':'grid-column:'+((d.getDay()+6)%7+1))+'" data-day="'+i+'">'+(i+1)+'<small>'+visits.length+'×</small><progress value="'+(+m||0)+'" max="'+max+'"></progress></button>').join('')+'</div><div id="dayVisits"></div>'
   $('monthGraph').onclick=e=>{const b=e.target.closest('[data-day]');if(b){const x=list[b.dataset.day];$('dayVisits').innerHTML=note(x.key+' · '+x.m+' m')+x.visits.map(v=>btn('go:'+v.place,name(at(v.place)))).join('')}}
  }
  const monitorDays=()=>user().activity?.days||{}
  $('month12').onchange=show;show()
 }
}
