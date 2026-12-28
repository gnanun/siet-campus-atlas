import {survey} from './survey.mjs'
const $=q=>document.querySelector(q),status=$('p'),select=$('select'),edit=$('textarea')
function guarded(action){
 return async (...args)=>{try{await action(...args)}catch(err){status.textContent=err.message||'Could not reach server. Retry.'}}
}
async function api(path,b={}){
 let res=await fetch('/api/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)})
 let x=await res.json()
 if(!res.ok){status.textContent=x;throw Error(x)}
 return x
}
$('form').onsubmit=guarded(async e=>{
 e.preventDefault()
 let role=await api('login',{login:$('input').value,password:$('input[type=password]').value})
 await signedIn(role)
})
async function signedIn(role){
 $('#google').hidden=true
 $('form').reset();$('form').hidden=true;$('article').hidden=false;status.textContent='Signed in · '+role
 if(role==='admin')await load()
 await workbench(role)
}
$('#out').onclick=guarded(async()=>{await api('logout');location.reload()})
async function load(){
 let {data,rev,counts,reports,audit}=await api('dashboard')
 $('article > div').hidden=false;select.replaceChildren()
 data.places.forEach((p,i)=>select.add(new Option(p.name,i)))
 select.add(new Option('Routing network · lines, restrictions & closures','net'))
 select.add(new Option('Add facility','add'))
 let {places,...network}=data
 select.onchange=()=>edit.value=JSON.stringify(select.value==='net'?network:select.value==='add'?{id:Math.max(...places.map(p=>p.id))+1,kind:'building',name:'',kn:'',alias:'',description:'',pts:[],photos:[],floors:4,height:12.8}:places[select.value],null,2)
 const refresh=select.onchange;select.onchange=()=>{refresh();survey($('#survey'),data,places[select.value],edit)}
 select.onchange()
 $('#save').onclick=guarded(async()=>{
 let x
 try{x=JSON.parse(edit.value)}catch{status.textContent='Check JSON';return}
 if(!confirm('Publish this revision to all visitors?'))return
 let next=structuredClone(data)
 if(select.value==='net')next={...x,places}
 else if(select.value==='add')next.places.push(x)
 else next.places[select.value]=x
 await api('save',{data:next,rev});status.textContent='Published · reload the map to refresh';await load();await workbench('admin')
 })
 $('pre').textContent=counts.map(x=>(places.find(p=>p.id===x.place)?.name||'Page opens')+' · '+x.total).join('\n')+'\n\n'+audit.map(x=>'Revision '+x.id+' · '+x.created+' UTC').join('\n')
 $('section').replaceChildren()
 for(let r of reports){
 let row=document.createElement('p');row.textContent=(places.find(p=>p.id===r.place)?.name||'General')+' · '+r.message
 if(!r.resolved){let b=document.createElement('button');b.textContent='Resolve';b.onclick=guarded(async()=>{await api('resolve',r);await load();await workbench('admin')});row.append(b)}else row.append(' ✓')
 $('section').append(row)
 }
}
async function googleButton(){
 const cfg=await api('google/start')
 if(!cfg.enabled)return
 const el=$('#google'),script=document.createElement('script')
 script.src='https://accounts.google.com/gsi/client'
 const unavailable=()=>{el.hidden=true;if(!$('form').hidden)status.textContent='Google is unavailable. Use your college login.'}
 script.onload=()=>{
 if($('form').hidden)return
 const id=window.google?.accounts?.id
 if(!id)return unavailable()
 try{
 el.hidden=false
 id.initialize({client_id:cfg.client,nonce:cfg.nonce,auto_select:false,callback:async({credential})=>{
 try{await signedIn(await api('google/login',{credential}))}catch{el.hidden=true;status.textContent+=' · Reload to retry'}
 }})
 id.renderButton(el,{theme:'outline',size:'large'})
 }catch{unavailable()}
 }
 script.onerror=unavailable
 document.head.append(script)
}
guarded(googleButton)()

async function workbench(role){
 if(!['admin','staff','coordinator','principal','hod','security'].includes(role))return
 const ops=await api('manage'),data=await (await fetch('/api/data')).json()
 let root=document.querySelector('#ops')
 if(!root){root=document.createElement('div');root.id='ops';$('article').append(root)}
 root.replaceChildren()
 const node=(el,text='',parent=root)=>{let v=document.createElement(el);v.textContent=text;parent.append(v);return v}
 const act=(label,fn,where)=>node('button',label,where).onclick=guarded(async()=>{await fn();await workbench(role)})
 const picker=(items,where)=>{let l=node('select','',where);for(let [val,name] of items)l.add(new Option(name,val));return l}
 const name=id=>data.places.find(p=>p.id===id)?.name||'Campus'
 if(ops.editor){
 node('h2','Campus communications')
 let kind=picker(['Notice','Event','Announcement','Lost','Found'].map(x=>[x,x])),venue=picker(data.places.filter(p=>!p.restricted&&!['boundary','road'].includes(p.kind)).map(p=>[p.id,p.name]))
 let time=node('input');time.type='datetime-local';time.setAttribute('aria-label','Event date and time')
 let body=node('textarea');body.placeholder='Public message · no personal information';body.maxLength=500
 act('Publish post',()=>api('board',{kind:kind.value,place:+venue.value,body:body.value,whenAt:time.value?new Date(time.value).toISOString():''}))
 for(let r of ops.board){
 let row=node('p',r.kind+' · '+name(r.place)+' · '+r.state+' · '+r.body+' ')
 for(let state of ['Published','Archived'])if(r.state!==state)act(state==='Published'?'Publish':'Archive',()=>api('moderate',{id:r.id,state}),row)
 }
 }
 if(ops.staff){
 node('h2','Maintenance · '+ops.jobs.filter(j=>!j.resolved).length+' open')
 for(let r of ops.jobs){
 let row=node('div','#'+r.id+' · '+name(r.place)+' · '+r.message)
 let owner=node('input','',row);owner.placeholder='Team assigned';owner.value=r.owner||''
 let state=picker(['Open','In progress','Resolved'].map(x=>[x,x]),row);state.value=r.resolved?'Resolved':r.state||'Open'
 act('Update work order',async()=>{await api('job',{id:r.id,state:state.value,owner:owner.value});if(role==='admin')await load()},row)
 }
 }
 if(role==='admin'){
 const {rev,data:d,counts}=await api('dashboard')
 node('h2','Road access · revision '+rev)
 node('p','Choose a segment on the diagram to change its availability. Red segments are closed.')
 const segments=d.lines.flatMap(a=>a.slice(1).map((b,i)=>[a[i],b]))
 const c=node('canvas');c.width=900;c.height=540;c.style='width:100%;height:auto;background:#102438'
 let list=picker(segments.map((l,i)=>[i,'Segment '+i+(d.closed.includes(i)?' · Closed':' · Open')]))
 let ctx=c.getContext('2d')
 function draw(){
 ctx.clearRect(0,0,900,540)
 for(let p of d.places.filter(p=>p.kind==='building')){ctx.fillStyle='#395063';ctx.beginPath();p.pts.forEach(a=>ctx.lineTo(...a));ctx.fill()}
 segments.forEach(([a,b],i)=>{ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.strokeStyle=i===+list.value?'#ffca4e':d.closed.includes(i)?'#ff6861':'#68cad2';ctx.lineWidth=i===+list.value?9:4;ctx.stroke()})
 }
 c.onclick=e=>{
 let box=c.getBoundingClientRect(),x=(e.clientX-box.left)*900/box.width,y=(e.clientY-box.top)*540/box.height
 let min=Infinity
 segments.forEach(([[a,b],[u,v]],i)=>{u-=a;v-=b;let t=Math.min(1,Math.max(0,((x-a)*u+(y-b)*v)/(u*u+v*v))),dist=Math.hypot(x-a-t*u,y-b-t*v);if(dist<min){min=dist;list.value=i}})
 draw()}
 list.onchange=draw;draw()
 let reason=node('input');reason.placeholder='Reason for closure'
 act('Toggle access & publish',async()=>{
 let i=+list.value,shut=!d.closed.includes(i)
 if(shut&&!reason.value.trim())throw Error('Enter a reason')
 if(!confirm((shut?'Close':'Reopen')+' segment '+i+' for everyone?'))return
 let next=structuredClone(d);next.closed=shut?[...d.closed,i]:d.closed.filter(k=>k!==i)
 next.reasons??={};if(shut)next.reasons[i]=reason.value.slice(0,120);else delete next.reasons[i]
 await api('save',{rev,data:next});await load()
 })
 node('h2','Anonymous usage')
 const max=Math.max(1,...counts.map(r=>r.total))
 counts.forEach(r=>{let row=node('div',(r.place===-1?'Page opens':name(r.place))+' · '+r.total+' ');let bar=node('meter','',row);bar.max=max;bar.value=r.total})
 node('h2','Daily snapshots');node('p',ops.backups.join(' · '))
 }
}
