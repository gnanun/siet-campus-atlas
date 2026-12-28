import {learning} from './learning.mjs'
import {outdoor} from '../navigation/outdoor.mjs'
import {dist,edges,approach,checkGates,journey,center} from '../navigation/route.mjs'
import {closeNames} from './planner.mjs'
import {campusGroups} from '../../frontend/dashboard/portal.mjs'
export function soundKey(s){
 return String(s).toLowerCase().replace(/ph/g,'f').replace(/[cq]/g,'k').replace(/z/g,'s').replace(/sh/g,'s').replace(/([a-z])\1+/g,'$1').replace(/[aeiouyh\W]/g,'')
}
export function directoryMatch(places,text){
 const clean=s=>String(s||'').normalize('NFKC').trim().toLowerCase()
 const q=clean(text).replace(/^(where is |how to reach |go to |take me to |show |find |ನನ್ನ |मुझे )/,'').replace(/[?.!]/g,'').trim()
 if(!q)return []
 const words=q.split(/\s+/).filter(w=>!['the','to','from','college','ಗೆ','ಎಲ್ಲಿ','कहाँ','है','तक','में'].includes(w))
 const fuzzy=closeNames(places,q)
 return places.map(p=>{
  const fields=[p.name,p.kn,p.hindi,p.alias].map(clean)
  const key=soundKey(q)
  const exact=fields.includes(q)
  let count=words.filter(w=>fields.some(n=>n.includes(w))).length
  let score=exact?100:fields.some(n=>n.startsWith(q))?95:fields.some(n=>n.includes(q))?88:words.length&&count===words.length?84:fuzzy.includes(p)?77:key.length>=3&&fields.some(n=>n.split(' ').some(t=>soundKey(t)===key))?70:0
  return {p,score}
 }).filter(x=>x.score).sort((a,b)=>b.score-a.score)
}
export function nextTools(ctx){
 const {api,user,pages,actions,links,save,open,close,notice,btn,field,picker,note,sel,schematic,download,at,clean}=ctx
 const {s,places,data,esc,name,photoURL,map,state}=api
 const $=id=>document.getElementById(id),pref=()=>user().v13??={}
 const check=(k,l,v)=>'<label><input type="checkbox" id="'+k+'" '+(v?'checked':'')+'> '+l+'</label>'
 const sub={...ctx,$,pref,check}
 const names={guide13:'Ask Atlas',field13:'GPS & checkpoints',scene13:'Scene studio',learn13:'Study planner',quest13:'Campus passport',test13:'System checks'}
 for(const [k,v] of Object.entries(names))links[k]=[v,v,v]
 const controls=outdoor(sub)
 learning(sub)
 const home=()=>'<h3>Quick tools</h3><div class="v13tiles">'+Object.entries(names).map(([k,v])=>btn(k,v)).join('')+'</div>'
 let last=null,conversation=[],recorder,pathFrame
 const point=p=>approach(p,edges(data.lines)).point
 const shortcuts=()=>pref().shortcuts??=[]
 actions.go13=id=>{close();api.choose(at(id))}
 function paintConversation(){
  $('history13').innerHTML=conversation.slice(-4).map(([question,reply])=>'<div class="card"><b>'+esc(question)+'</b>'+note(reply)+'</div>').join('')
 }
 function answer(){
  const query=$('question13').value.trim(),lower=query.toLowerCase()
  const box=$('results13');if(!query)return
  box.innerHTML=''
  const parts=query.replace(/^from\s+/i,'').split(/\s+(?:to|then|via|next|and then|ನಂತರ|से|फिर)\s+|→|,|\/|>/i).map(x=>x.trim()).filter(Boolean)
  const match=t=>at(shortcuts().find(x=>x.label===t.toLowerCase())?.id)||directoryMatch(places,t)[0]?.p
  let reply=''
  const seq=parts.map(match)
  if(parts.length>1&&seq.every(Boolean)){
   const ids=seq.map(p=>p.id)
   reply=seq.map(name).join(' → ');box.innerHTML=btn('multi13:'+ids.join('-'),'Plan these stops','primary');last=seq.at(-1)
  }else if(last&&/^(how far|directions|near it|what is near|nearby|show it|photos|what about it|where is it|distance)/.test(lower)){
   const a=state().origin||at(32)
   if(lower.includes('near')){
    const list=places.filter(p=>p!==last).sort((a,b)=>dist(point(a),point(last))-dist(point(b),point(last))).slice(0,4)
    reply='Near '+name(last)+' by straight-line distance';box.innerHTML=list.map(p=>btn('go13:'+p.id,name(p))).join('')
   }else{
    const path=api.runTrip(a,last).paths[0]
    const metres=path&&edges([path]).reduce((sum,[a,b])=>sum+dist(a,b),0)
    reply=name(last)+' · '+(path?Math.round(metres)+' m walking from '+(a.id?name(a):'current start'):'Select a connected start')
    box.innerHTML=btn('go13:'+last.id,'Open '+name(last))+(lower.includes('photo')?last.photos.map(n=>'<img width="140" alt="Campus" src="'+esc(photoURL(n))+'">').join(''):'')
   }
  }else{
   const results=directoryMatch(places,query),origin=state().origin||at(32),pos=Array.isArray(origin)?origin:point(origin)
   if(seq[0]&&!results.some(x=>x.p===seq[0]))results.unshift({p:seq[0],score:100})
   results.forEach(x=>x.distance=dist(point(x.p),pos))
   if($('sort13').value==='distance')results.sort((a,b)=>a.distance-b.distance)
   last=results[0]?.p||last
   reply=results.length?name(results[0].p)+' · '+(results[0].p.description||results[0].p.kind)+' · straight-line distances from '+(origin.id?name(origin):'current start'):'Try “Engineering to Hospital”, “Canteen” or “Nearby” after selecting a place.'
   box.innerHTML=results.slice(0,8).map(x=>btn('go13:'+x.p.id,name(x.p)+' · '+Math.round(x.distance)+' m · '+x.score+'/100 match','item')).join('')
  }
  conversation.push([query,reply]);conversation=conversation.slice(-8);paintConversation()
 }
 actions.multi13=arg=>{const ids=arg.split('-').map(Number);if(ids.length>13)throw Error('Up to 12 stops.');ctx.stops(ids)}
 pages.guide13=c=>{
  c.innerHTML=note('Offline directory assistant · Ask about a place, then try “How far?”, “Nearby” or a sequence like “Engineering to MBA to Hospital”.')+
   '<div id="history13"></div>'+field('question13','Place or route')+sel('sort13',[['rank','Relevance'],['distance','Distance']],'rank')+
   btn('answer13','Ask','primary')+btn('voice13','Speak')+btn('ask','Classic search')+'<div id="results13"></div>'+
   '<h3>Photo match</h3>'+note('Local visual similarity against campus photos. Check suggested matches. No image is uploaded.')+
   '<input type="file" accept="image/*" id="matchPhoto"><div id="image13"></div>'+
   '<h3>Voice shortcuts</h3>'+field('phrase13','Phrase')+picker('speechPlace',8)+btn('phraseSave','Save shortcut')+
   shortcuts().map((x,i)=>btn('deletePhrase:'+i,x.label+' ×')).join('')+note('Speech support varies. Your browser may send voice to its recognition service.')
  paintConversation();$('question13').onkeydown=e=>{if(e.key==='Enter')answer()};$('sort13').onchange=answer
  $('matchPhoto').onchange=async e=>{
   const out=$('image13');out.textContent='Comparing images…'
   try{
    const f=e.target.files[0];if(!f||f.size>10000000)throw Error('Choose an image under 10 MB.')
    const canvas=document.createElement('canvas');canvas.width=canvas.height=16
    const pen=canvas.getContext('2d',{willReadFrequently:true})
    const vector=img=>{pen.clearRect(0,0,16,16);pen.drawImage(img,0,0,16,16);return pen.getImageData(0,0,16,16).data}
    const probe=await createImageBitmap(f),vec=vector(probe);probe.close()
    const scored=[]
    for(let n=1;n<=25&&out.isConnected;n++)if(n!==11&&n!==24){
     const img=new Image();img.src=photoURL(n);await img.decode()
     const pixels=vector(img)
     scored.push({n,cost:pixels.reduce((sum,v,i)=>sum+(v-vec[i])**2,0)})
    }
    out.innerHTML=scored.sort((a,b)=>a.cost-b.cost).slice(0,4).map(({n})=>'<div class="card"><img width="110" src="'+esc(photoURL(n))+'" alt="Reference '+n+'">'+(places.filter(p=>p.photos.includes(n)).map(p=>btn('go13:'+p.id,name(p))).join('')||'Unlabelled reference '+n)+'</div>').join('')
   }catch(e){out.textContent=e.message}
  }
 }
 actions.answer13=answer
 actions.phraseSave=()=>{
  const label=$('phrase13').value.toLowerCase().trim();if(!label)return
  shortcuts().unshift({label,id:+$('speechPlace').value});save();open('guide13')
 }
 actions.deletePhrase=i=>{shortcuts().splice(+i,1);save();open('guide13')}
 actions.voice13=()=>{
  const Voice=window.SpeechRecognition||window.webkitSpeechRecognition
  if(!Voice)throw Error('Type a request. Voice unavailable.')
  const v=new Voice();v.lang=api.languageCode()+'-IN'
  v.onresult=e=>{if($('question13')){$('question13').value=e.results[0][0].transcript;answer()}}
  v.onerror=()=>notice('Voice input unavailable');v.start();clean(()=>v.abort())
 }
 function three(){const t=api.twin();if(!t)throw Error('WebGL unavailable. Explore the 2D campus instead.');return t}
 const lens=()=>pref().frames??=[]
 pages.scene13=c=>{
  const o=pref()
  c.innerHTML=btn('explore','Camera modes')+btn('display','Simulation settings')+
   sel('season13',['Evergreen','Dry','Monsoon','Autumn'].map(x=>[x,x]),o.season||'Evergreen','Foliage')+
   sel('crowd13',[[0,'Off'],[2,'Quiet'],[4,'Normal'],[8,'Busy']],o.crowd??4,'Simulated walkers')+
   check('fog','Layered ground fog',o.fog)+check('wind','Gusts and moving cloud shadows',o.wind)+check('wild','Birds and butterflies',o.wild)+check('puddles','Reflective puddles',o.puddles)+
   check('progressive','Load distant building detail progressively',o.progressive)+check('split','2D and 3D side by side',o.split)+
   '<label>Field of view<input type="range" min="30" max="90" id="fov13" value="'+(+o.fov||47)+'"></label>'+
   btn('style13','Apply in 3D','primary')+btn('mini13','Miniature campus')+btn('photo13','Photo mode')+
   '<h3>Camera timeline</h3>'+note(lens().length+' views. Frame a shot, save it, then move the camera and save another. Use aerial views.')+
   btn('frame13','Add view')+btn('resetFrames','Clear views')+btn('tour13','Play timeline')+btn('capture13','Export silent tour video')
 }
 const expand=()=>{
  const t=three();close();s.reveal?.();if(!state().view3)api.view(true);t.resize();return t
 }
 actions.style13=()=>{
  three();const o=pref()
  for(const k of ['fog','wind','wild','puddles','progressive','split'])o[k]=$(k).checked
  o.season=$('season13').value;o.crowd=+$('crowd13').value;o.fov=+$('fov13').value
  if(o.crowd){user().prefs.traffic=true;s.traffic=true}
  save();controls.update();expand();syncSplit();map.draw()
 }
 actions.mini13=()=>{const t=expand();t.lens(4,at(8));s.miniature=true;map.draw()}
 actions.photo13=()=>{
  const t=expand();document.body.classList.add('photo13')
  const bar=document.createElement('div');bar.id='photoBar'
  bar.innerHTML='<input type="range" aria-label="Lens" min="30" max="90" value="'+(pref().fov||47)+'"><button>Save PNG</button><button>Done</button>'
  document.body.append(bar);t.resize()
  bar.querySelector('input').oninput=e=>{pref().fov=+e.target.value;map.draw()}
  bar.querySelector('button').onclick=()=>t.snapshot()
  bar.lastChild.onclick=()=>{bar.remove();document.body.classList.remove('photo13');save();t.resize()}
 }
 actions.frame13=()=>{const v=three().bookmark();if(v.ground||lens().length>=24)throw Error('Use aerial views, up to 24.');lens().push(v);save();open('scene13')}
 actions.resetFrames=()=>{pref().frames=[];save();open('scene13')}
 function play(capture){
  if(lens().length<2)throw Error('Save at least two views.')
  if(capture&&(!window.MediaRecorder||!$('world').captureStream))throw Error('Video export is unavailable in this browser.')
  if(recorder)throw Error('Finish recording first.')
  const t=expand(),frames=lens().slice()
  cancelAnimationFrame(pathFrame)
  let track
  if(capture){
   const stream=$('world').captureStream(24),chunks=[]
   track=stream.getVideoTracks()[0]
   const release=()=>{stream.getTracks().forEach(track=>track.stop());recorder=null}
   try{
    const current=recorder=new MediaRecorder(stream)
    current.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
    const failed=()=>{if(!document.querySelector('dialog[open]')&&!document.body.classList.contains('atHome')){open('scene13');notice('Video recording failed. Try again with the 3D view open.')}}
    current.onerror=()=>{current.onstop=null;release();failed()}
    current.onstop=()=>{
     const type=current.mimeType||'video/webm'
     release()
     const video=new Blob(chunks,{type})
     if(video.size>500)download('SIET-tour.'+(type.includes('mp4')?'mp4':'webm'),video,type)
     else failed()
    }
    current.start()
   }catch(error){release();throw error}
  }
  // Start on the first rendered frame. Software WebGL can take seconds to resume.
  let start,draws=0
  function draw(time){
   start??=time
   const u=Math.min(capture?draws++/3:Infinity,Math.max(0,(time-start)/3000)),i=Math.min(Math.floor(u),frames.length-2),d=Math.min(1,u-i),k=d*d*(3-2*d)
   const mix=key=>frames[i][key].map((x,j)=>x+(frames[i+1][key][j]-x)*k)
   t.recall({target:mix('target'),eye:mix('eye')})
   track?.requestFrame?.()
   if(d<1&&state().view3&&!document.body.classList.contains('atHome'))pathFrame=requestAnimationFrame(draw)
   else if(recorder?.state==='recording'){
    // recall() marks the scene dirty. Allow the renderer to draw the final pose.
    const current=recorder
    pathFrame=requestAnimationFrame(()=>setTimeout(()=>{if(current.state==='recording')current.stop()},150))
   }
  }
  pathFrame=requestAnimationFrame(draw)
 }
 actions.tour13=()=>play(false);actions.capture13=()=>play(true)
 const mini=document.createElement('canvas');mini.id='overview13';mini.hidden=true;mini.setAttribute('aria-label','Select a place on the overview map')
 document.body.append(mini)
 function syncSplit(){
  const split=!!pref().split&&state().view3&&!document.body.matches('.atHome,.photo13')
  if(split!==document.body.classList.contains('split13')){
   document.body.classList.toggle('split13',split);api.twin()?.resize()
  }
  mini.hidden=!split&&!s.miniature
  if(!mini.hidden)schematic(mini,s.path?[s.path]:[],s.position)
 }
 mini.onclick=e=>{
  const r=mini.getBoundingClientRect(),q=[890*(e.clientX-r.left)/r.width,530*(e.clientY-r.top)/r.height]
  const p=places.slice().sort((a,b)=>dist(center(a),q)-dist(center(b),q))[0]
  s.miniature=false;syncSplit();api.choose(p)
 }
 setInterval(()=>{syncSplit();if(!state().active||s.paused)$('hud13').hidden=true},650)
 pages.test13=c=>{
  c.innerHTML=check('reader','Screen-reader guidance mode',pref().reader)+btn('readerSave','Apply')+btn('device','Device diagnostics')+btn('run13','Run self-tests','primary')+btn('bench13','Benchmark 3D')+note('Offline integrity checks the installed web page against its build digest. Downloaded files use embedded asset checks.')+'<div id="checks13" aria-live="polite"></div>'
 }
 actions.readerSave=()=>{pref().reader=$('reader').checked;controls.update();save();notice('Saved')}
 actions.run13=async()=>{
  const box=$('checks13');box.textContent='Checking…'
  const rows=[]
  const test=async(label,fn)=>{try{rows.push([label,await fn()?'Pass':'Fail'])}catch{rows.push([label,'Fail'])}}
  await test('Two entrances',()=>places.filter(x=>x.kind==='gate').length===2&&checkGates(data))
  await test('Directory coverage',()=>places.every(p=>campusGroups.some(x=>x[2].includes(p.id))))
  await test('Walk to Engineering',()=>journey(data,at(32),at(8)).paths.length)
  await test('Photos',async()=>{
   for(let i=1;i<=25;i++)if(![11,24].includes(i)){const img=new Image();img.src=photoURL(i);await img.decode()}
   return true
  })
  if(window.caches&&navigator.serviceWorker?.controller&&api.pack){
   await test('Offline page integrity',async()=>{
    const root=new URL('./',location.href).href,prefix='siet-pages:'+root+':'
    const key=(await caches.keys()).find(x=>x.startsWith(prefix))
    if(!key)return false
    const res=await (await caches.open(key)).match(root+'index.html')
    const h=await crypto.subtle.digest('SHA-256',await res.arrayBuffer())
    return Array.from(new Uint8Array(h),n=>n.toString(16).padStart(2,'0')).join('')===key.slice(prefix.length)
   })
  }else rows.push(['Installed site cache','Unavailable'])
  box.innerHTML=rows.map(([k,v])=>note(k+' · '+v)).join('')
 }
 actions.bench13=()=>{
  const t=expand();t.benchmark(fps=>{
   pref().quality=fps<16?.65:fps<26?.82:1;save();t.resize();map.draw()
   open('test13');notice(fps+' rendered frames/s · '+Math.round(pref().quality*100)+'% scale limit')
  })
 }
 return {...controls,home,clear:()=>{controls.forget();controls.update();last=null;conversation=[];s.miniature=false}}
}
