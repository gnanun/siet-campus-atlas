import {vaultPrefix} from '../../explore-campus/navigation/field.mjs'
import release from '../../config/release.json' with {type:'json'}
export function profileDesk(ctx){
 const {api,$,pages,actions,at,btn,field,sel,check,note,notice,download,open,settings,store,guest,save,key,names,events,battery}=ctx
 const {s,places,data,esc}=api
 const prefix=vaultPrefix(),root=key.slice(prefix.length),prefs=api.settingsKey.slice(prefix.length)
 const profiles=()=>JSON.parse(localStorage.getItem('atlas.people')||'{}')
 const switchTo=id=>{localStorage.setItem('atlas.active',id);location.reload()}
 const guard=()=>{if(guest()||api.state().active||ctx.sharing())throw Error('Leave guest mode and end guidance and sharing first.')}
 function create(label,contents){
  guard()
  if(!label.trim())throw Error('Enter a name.')
  const all=profiles(),id=String(Date.now()),written=[]
  all[id]=label.slice(0,80)
  try{
   for(const [suffix,body] of Object.entries(contents)){
    const k='atlas.'+id+'.'+suffix
    localStorage.setItem(k,JSON.stringify(body));written.push(k)
   }
   localStorage.setItem('atlas.people',JSON.stringify(all))
  }catch(e){written.forEach(k=>localStorage.removeItem(k));throw e}
  switchTo(id)
 }
 pages.identity=c=>{
  const all=profiles(),o=settings()
  c.innerHTML=note('Current profile · '+(all[localStorage.getItem('atlas.active')]||'Default'))+note('Profiles separate local lists on this browser. Anyone using the browser can switch profiles.')+
   btn('switchTo:default','Default')+Object.entries(all).map(([id,label])=>btn('switchTo:'+id,label)).join('')+field('profile12','New profile name')+btn('create12','Create & switch')+
   '<h3>Transfer this profile</h3>'+note('Private JSON includes contact, parking pin, activity, schedule and saved plans. Keep it private. Import adds a separate profile. Temporary reference images and live GPS samples are excluded.')+
   btn('backup12','Export this profile')+'<label>Import a trusted backup<input id="restore12" type="file" accept=".json"></label>'+
   '<h3>Dashboard shortcuts</h3>'+Object.entries(names).map(([k,l])=>check('tile'+k,l[0],!o.tiles||o.tiles.includes(k))).join('')+btn('layout12','Save shortcuts','primary')+
   '<h3>All campus tools</h3>'+Object.entries(names).map(([k,l])=>btn(k,l[0])).join('')
  $('restore12').onchange=async e=>{
   try{
    const f=e.target.files[0]
    if(!f||f.size>6000000)throw Error('Choose a profile under 6 MB.')
    const item=JSON.parse(await f.text(),(k,v)=>{
     if(['__proto__','prototype','constructor'].includes(k)||typeof v==='number'&&!isFinite(v))throw Error('Invalid data')
     return v
    })
    const x=item.profile,extra=x?.suite||{}
    const invalid=()=>{throw Error('Unsupported or incomplete profile.')}
    if(!['SIET-profile','SIET-12'].includes(item.type)||!x?.prefs||![x.favs,x.history,x.board,x.schedule,x.receipts].every(Array.isArray))invalid()
    if([...x.favs,...x.history,...x.schedule.map(a=>a.place),...(extra.visits||[]).map(a=>a.place)].some(id=>!at(id)))invalid()
    if(x.contact&&!/^\+?\d{3,15}$/.test(x.contact))invalid()
    if(x.schedule.some(a=>!isFinite(+new Date(a.date))||!/^\d\d:\d\d$/.test(a.time)||!Number.isInteger(a.day)||a.day<0||a.day>6||!['Class','Exam','Event'].includes(a.type)))invalid()
    for(const k of ['routes','recent','visits','avoid','tasks','marks','views','searches','tiles'])if(extra[k]!=null&&!Array.isArray(extra[k]))invalid()
    for(const r of [...extra.routes||[],...extra.recent||[]])if(!at(r.a)||!at(r.b)||!['walk','car','chair','bike','cycle'].includes(r.mode))invalid()
    if(extra.views?.some(v=>![v.eye,v.target].every(p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite))))invalid()
    if(extra.avoid?.some(x=>!Number.isInteger(x.id)||x.id<0||x.id>=data.lines.reduce((n,p)=>n+p.length-1,0)))invalid()
    if(x.pin&&(!Array.isArray(x.pin.xy)||!x.pin.xy.every(Number.isFinite)||x.pin.xy.length!==2))invalid()
    if(x.activity&&(!x.activity.days||!x.activity.visits||!x.activity.picks||!Array.isArray(x.activity.deviations)))invalid()
    if(x.folders?.some(f=>!Array.isArray(f.ids)))invalid()
    const values={[root]:x,[prefs]:item.settings||{}}
    for(const [id,body] of Object.entries(item.plans||{})){
     if(at(id)?.kind!=='building'||!Array.isArray(body.nodes)||!Array.isArray(body.links))invalid()
     values[root+'.floor.'+id]=body
     if(Array.isArray(item.versions?.[id]))values[root+'.floor.'+id+'.versions']=item.versions[id]
    }
    if(confirm('Open this backup as a new local profile?'))create('Imported '+new Date().toLocaleString(),values)
   }catch(err){notice(err.message)}
  }
 }
 actions.layout12=()=>{settings().tiles=Object.keys(names).filter(k=>$('tile'+k).checked);save();open()}
 actions.create12=()=>create($('profile12').value,{})
 actions.switchTo=id=>{guard();if(id==='default'||Object.hasOwn(profiles(),id))switchTo(id==='default'?'':id)}
 actions.backup12=()=>{
  guard();save()
  const plans={},versions={}
  for(const p of places.filter(x=>x.kind==='building')){
   const k=key+'.floor.'+p.id
   if(localStorage.getItem(k)){
    plans[p.id]=JSON.parse(localStorage.getItem(k))
    versions[p.id]=JSON.parse(localStorage.getItem(k+'.versions')||'[]')
   }
  }
  download('SIET-profile.json',JSON.stringify({type:'SIET-profile',version:release.version,profile:ctx.user(),settings:JSON.parse(localStorage.getItem(api.settingsKey)||'{}'),plans,versions}))
 }
 const diagnostic=()=>({version:release.version,online:navigator.onLine,secure:isSecureContext,webGL:!!api.twin(),gpsAPI:!!navigator.geolocation,screenWake:!!navigator.wakeLock,storage:canStore(),places:places.length,photos:document.querySelectorAll('#preferences img').length||new Set(places.flatMap(p=>p.photos)).size,offline:s.offlineStatus||'Unknown',battery:battery()?Math.round(100*battery().level)+'%':'Unavailable',errors:events})
 function canStore(){try{localStorage.setItem('atlas.check','1');localStorage.removeItem('atlas.check');return true}catch{return false}}
 pages.device=c=>{
  const o=settings()
  c.innerHTML=sel('vision',[['','Default'],['orange','Blue and vermilion'],['purple','Purple and gold']],o.vision||'','Colour vision · 2D routes')+
   check('thumb','One-handed controls on phones',o.thumb)+check('autoBattery','Battery saver below 20% when supported',o.autoBattery)+btn('access12','Apply','primary')+
   '<h3>Diagnostics</h3><div class="card">'+Object.entries(diagnostic()).map(([k,v])=>note(k+' · '+(k==='errors'?v.length:v))).join('')+'</div>'+btn('report12','Export diagnostics')+note('No coordinates, contact or schedule in the report.')
 }
 actions.access12=()=>{Object.assign(settings(),{vision:$('vision').value,thumb:$('thumb').checked,autoBattery:$('autoBattery').checked});store();notice('Saved')}
 actions.report12=()=>download('SIET-diagnostics.json',JSON.stringify(diagnostic(),null,2))
}
