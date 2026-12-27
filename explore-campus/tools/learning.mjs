import {localStamp,nextEntry} from './planner.mjs'
import {length} from '../navigation/route.mjs'
import {diagramPDF} from '../navigation/field.mjs'

export function attendancePlan(total,present,percent){
 if(!(total>=present&&present>=0&&percent>0&&percent<=100))throw Error('Check attendance values.')
 const need=percent===100?(total===present?0:Infinity):Math.max(0,Math.ceil((percent*total-present*100)/(100-percent)))
 return {need,miss:Math.max(0,Math.floor(present*100/percent-total))}
}
export function learning(ctx){
 const {api,user,pref,actions,pages,at,field,picker,btn,save,open,notice,note,clean,$,download,stops,schematic,diagram}=ctx
 const {places,name,esc,runTrip,monitor}=api
 const day=d=>localStamp(d).slice(0,10),today=()=>day(new Date())
 const p=()=>pref().study??={subjects:[],log:{},target:75}
 const stats=()=>p().log[today()]??={focus:0,tasks:0}
 const score=x=>Math.min(100,Math.round((x?.focus||0)*.8+(x?.tasks||0)*15))
 const suite=()=>user().suite||{}
 const record=()=>suite().marks||[]
 const next=()=>user().schedule.map(x=>({...x,when:nextEntry(x)})).filter(x=>x.when>Date.now()).sort((a,b)=>a.when-b.when)
 const subjects=()=>p().subjects
 function weekReport(){
  return Array.from({length:7},(_,i)=>{let d=new Date();d.setDate(d.getDate()-6+i);let date=day(d),x=p().log[date];return [date,x?.focus||0,x?.tasks||0,score(x)]})
 }
 function timetable(){
  const exams=next().filter(x=>x.type==='Exam')
  const queue=subjects().map(x=>({...x,remain:Math.ceil(Math.max(0,x.total-x.done)/25)}))
  for(const x of exams)queue.push({label:'Revise '+x.title,remain:Math.min(12,Math.max(1,Math.ceil((x.when-Date.now())/86400000))),until:x.when})
  let plan=[],idx=0
  const busy=user().schedule.flatMap(x=>Array.from({length:8},(_,i)=>{
   let d=new Date();d.setDate(d.getDate()+i);d.setHours(0,0,0,0)
   let date=+nextEntry(x,d);return [date,date+(x.duration||60)*60000]
  }))
  for(let i=0;i<8;i++){
   const d=new Date();d.setDate(d.getDate()+i);d.setHours(p().hour??17,0,0,0)
   for(let n=0;n<(p().blocks||3);n++,d.setMinutes(d.getMinutes()+30)){
    const end=+d+1500000
    if(d<Date.now()||busy.some(([a,b])=>+d<b&&end>a))continue
    const eligible=queue.filter(x=>x.remain>0&&(!x.until||+x.until>=end))
    if(!eligible.length)continue
    const x=eligible[idx++%eligible.length];x.remain--;plan.push(note(localStamp(d).replace('T',' · ')+' · '+x.label))
   }
  }
  return plan.join('')||note('Add a study goal or an upcoming exam, then choose available hours.')
 }
 pages.learn13=c=>{
  const x=stats()
  c.innerHTML=btn('week','Timetable')+btn('student','My day')+btn('records','Tasks & attendance')+
   '<h3>Daily score · '+score(x)+' / 100</h3>'+note('0.8 points per study minute and 15 per completed task, up to 100.')+
   '<div class="card"><b id="pom13"></b><div>'+btn('cycle13','Start 25 / 5')+btn('stop13','Stop')+'</div><small>Four focus sessions, then a 15-minute break. Keep this page open.</small></div>'+
   '<h3>Subject goals</h3>'+field('subject13','Subject or goal')+field('goal13','Target minutes',100,'number')+btn('goalAdd','Add goal')+
   subjects().map((g,i)=>'<div class="card">'+esc(g.label)+' · '+(+g.done)+' / '+(+g.total)+' min<progress value="'+(+g.done)+'" max="'+(+g.total)+'"></progress>'+btn('study13:'+i,'Log 25 min')+btn('removeGoal:'+i,'Remove')+'</div>').join('')+
   '<h3>Study and exam plan</h3>'+field('hour13','Preferred hour · 0 to 21',p().hour??17,'number')+field('slots13','Daily sessions · 1 to 5',p().blocks||3,'number')+
   btn('plan13','Generate around classes','primary')+'<div id="sessions">'+timetable()+'</div><h3>Timetable suggestions</h3><div id="advice"></div>'+
   '<h3>Attendance forecast</h3>'+field('percent13','Personal target %',p().target,'number')+btn('percentSave','Calculate')+
   [...new Set(record().map(x=>x.course))].map(course=>{
    const rows=record().filter(x=>x.course===course),a=rows.filter(x=>x.present).length,r=attendancePlan(rows.length,a,p().target)
    return note(course+' · '+Math.round(a/rows.length*100)+'% · '+(r.need?(isFinite(r.need)?'Attend next '+r.need:'Target unreachable this term'):'Can miss '+r.miss)+' · after one absence '+Math.round(a/(rows.length+1)*100)+'%')
   }).join('')+note('Based only on your own records and target.')+
   '<h3>Seven-day report</h3>'+weekReport().map(([d,m,t,r])=>note(d+' · '+m+' min · '+t+' tasks · '+r+'/100')).join('')+btn('reportWeek','Save CSV')
  const classes=next().slice(0,30),tips=[]
  classes.slice(1).forEach((b,i)=>{
   const a=classes[i],gap=Math.floor((b.when-a.when)/60000)-(a.duration||60)
   if(gap>180)return
   const path=runTrip(at(a.place),at(b.place)).paths[0],walk=path?Math.ceil(length(path)/monitor.pace()):Infinity
   if(!isFinite(walk))tips.push('Check the path between '+a.title+' and '+b.title)
   else if(gap<walk)tips.push('Allow '+(walk-gap)+' more minutes between '+a.title+' and '+b.title)
   else if(gap-walk>=30)tips.push('Fit a study block before '+b.title+' · '+(gap-walk)+' min free')
  })
  $('advice').innerHTML=tips.map(note).join('')||note('No changes suggested for upcoming events.')
  tick()
 }
 actions.goalAdd=()=>{
  const label=$('subject13').value.trim();if(!label)throw Error('Enter a subject.')
  subjects().push({label,total:Math.max(1,Math.min(10000,+$('goal13').value||100)),done:0});save();open('learn13')
 }
 actions.study13=i=>{subjects()[i].done+=25;stats().focus+=25;save();open('learn13')}
 actions.removeGoal=i=>{subjects().splice(i,1);save();open('learn13')}
 actions.percentSave=()=>{p().target=Math.max(1,Math.min(100,Math.round(+$('percent13').value)||75));save();open('learn13')}
 actions.plan13=()=>{p().hour=Math.min(21,Math.max(0,Math.floor(+$('hour13').value)));p().blocks=Math.min(5,Math.max(1,Math.floor(+$('slots13').value)));save();$('sessions').innerHTML=timetable()}
 actions.reportWeek=()=>download('Atlas-week.csv','Date,Minutes,Tasks,Score\n'+weekReport().map(x=>x.join(',')).join('\n'),'text/csv')
 const done=actions.taskDone
 actions.taskDone=i=>{if(suite().tasks?.[i])stats().tasks++;done(i)}
 actions.cycle13=()=>{p().cycle={work:true,round:1,until:Date.now()+1500000};save();tick()}
 actions.stop13=()=>{delete p().cycle;save();tick()}
 function tick(){
  const t=p().cycle
  if(t&&t.until<=Date.now()){
   if(t.work){stats().focus+=25;t.work=false;t.until=Date.now()+(t.round===4?15:5)*60000}
   else if(t.round===4)delete p().cycle
   else{t.work=true;t.round++;t.until=Date.now()+1500000}
   save()
  }
  const out=$('pom13'),m=t&&Math.ceil((t.until-Date.now())/1000)
  if(out)out.textContent=t&&p().cycle?(t.work?'Focus':'Break')+' · '+t.round+'/4 · '+Math.floor(m/60)+':'+String(m%60).padStart(2,'0'):'Pomodoro'
 }
 setInterval(tick,1000)
 const visits=()=>user().activity?.visits||{}
 const known=()=>places.filter(x=>visits()[x.id])
 function streak(){
  let d=new Date(),n=0
  while(user().activity?.days?.[day(d)]>0&&n<3650){n++;d.setDate(d.getDate()-1)}
  return n
 }
 const shuffled=list=>{const copy=[...list];for(let i=copy.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]]}return copy}
 const quests=()=>pref().quest??={goal:750,hunt:[],missions:[],correct:0}
 let question
 pages.quest13=c=>{
  const q=quests(),n=known().length,metres=user().activity?.days?.[today()]||0
  const badges=[n>=1&&'First visit',n>=5&&'Explorer',n>=15&&'Pathfinder',n===places.length&&'Campus complete',streak()>=3&&'Three-day streak',q.correct>=5&&'Quiz expert'].filter(Boolean)
  c.innerHTML='<h3>Digital passport · '+n+' / '+places.length+'</h3><progress max="'+places.length+'" value="'+n+'"></progress>'+
   note(badges.join(' · ')||'Confirm a live arrival for your first stamp.')+known().map(x=>btn('go:'+x.id,'✓ '+name(x))).join('')+
   '<h3>Walking challenge</h3>'+note(metres+' m today · '+streak()+' consecutive days')+'<progress max="'+(+q.goal)+'" value="'+(+metres)+'"></progress>'+field('walkGoal','Daily metres',q.goal,'number')+btn('dailyGoal','Set goal')+
   '<h3>Treasure hunt</h3>'+note('Visit the three suggested public landmarks. Check campus access first.')+btn('hunt13','Generate hunt')+
   q.hunt.map(id=>btn('go:'+id,(visits()[id]>(q.before?.[id]||0)?'✓ ':'')+name(at(id)))).join('')+
   '<h3>Virtual orientation</h3>'+[8,21,3,35,4].map(id=>btn('mission13:'+id,(q.missions.includes(id)?'✓ ':'')+'Find '+name(at(id)))).join('')+
   '<h3>Campus quiz · '+(+q.correct)+' correct</h3>'+btn('askQuiz','New question')+'<div id="answers"></div>'+
   '<h3>Most visited</h3>'+known().sort((a,b)=>visits()[b.id]-visits()[a.id]).map((x,i)=>note((i+1)+'. '+name(x)+' · '+visits()[x.id])).join('')+
   btn('award13','Personal certificate PDF')+note('Personal activity only. This is not an official college credential.')
 }
 actions.dailyGoal=()=>{quests().goal=Math.min(50000,Math.max(100,Math.round(+$('walkGoal').value)||750));save();open('quest13')}
 actions.hunt13=()=>{quests().hunt=shuffled([35,27,5,2,6,16,4,32,33]).slice(0,3);quests().before={...visits()};save();open('quest13')}
 actions.mission13=id=>{if(!quests().missions.includes(+id))quests().missions.push(+id);save();actions.go13(id)}
 actions.askQuiz=()=>{
  const k=shuffled(['gate','building','parking','sports','park','fountain'])[0]
  question=shuffled(places.filter(x=>x.kind===k))[0]
  $('answers').innerHTML=note('Which is mapped as '+k+'?')+shuffled([question,...shuffled(places.filter(x=>x.kind!==k)).slice(0,3)]).map(x=>btn('answerQuiz:'+x.id,name(x))).join('')
 }
 actions.answerQuiz=id=>{
  if(!question)return
  if(question.id==id){quests().correct++;save();open('quest13');notice('Correct!')}
  else $('answers').innerHTML=note('Answer · '+name(question))
  question=null
 }
 actions.award13=()=>{
  if(!known().length&&!quests().missions.length)return notice('Complete an orientation mission first.')
  const canvas=document.createElement('canvas');schematic(canvas,[])
  diagramPDF(canvas,'Personal exploration · '+(user().profile||'Campus visitor'),today()+' · '+known().length+' stops · '+quests().missions.length+' virtual visits · Unofficial',download)
 }
}
