import {atlas16} from './atlas16.mjs'
import {portal} from '../../frontend/dashboard/portal.mjs'
import {nextTools} from './next.mjs'
import {addSuite} from './suite.mjs'
import {vaultPrefix} from '../navigation/field.mjs'
import {extendTools} from './extras.mjs'
import {nextEntry,clashes,orderStops,routeCommand,closeNames} from './planner.mjs'
import {center,dist,edges,approach,length,gps,journey} from '../navigation/route.mjs'
import {floorEditor} from '../maps/indoor/floors.mjs'

export function campusTools(api){
 const {data,places,s,esc,name,options,post,pack,map,state,choose}=api
 const $=q=>document.querySelector(q),hub=$('#hub'),at=id=>places.find(p=>p.id==id)
 let cleanup=()=>{},user,guest=false,group=[],base='32',tripIndex=0,share,shareTimer
 const key=vaultPrefix()+'atlas.ten.'+(pack?'local':location.host),fresh=()=>({favs:[],history:[],schedule:[],board:[],receipts:[],prefs:{}})
 const read=()=>{try{return {...fresh(),...JSON.parse(localStorage.getItem(key))}}catch{return fresh()}}
 user=read()
 function save(){if(guest)return;try{localStorage.setItem(key,JSON.stringify(user))}catch{notice('Browser storage blocked. Changes last until reload.')}}
 const L=(en,kn,hi)=>state().kn?kn:state().hi?hi:en
 const links={place:['Place & QR','ಸ್ಥಳ ಮತ್ತು ಕ್ಯೂಆರ್','स्थान और QR'],near:['Nearby','ಹತ್ತಿರ','आसपास'],ask:['Classic search','ಪ್ರಶ್ನೆ ಕೇಳಿ','एटलस से पूछें'],trip:['Plan stops','ಪ್ರಯಾಣ','यात्रा योजना'],drive:['Parking','ಪಾರ್ಕಿಂಗ್','पार्किंग'],guide:['Campus tour','ಪರಿಸರ ಪ್ರವಾಸ','परिसर भ्रमण'],scan:['Scan QR','ಸ್ಕ್ಯಾನ್ ಮಾಡಿ','QR स्कैन'],ar:['Camera guide','ಕ್ಯಾಮೆರಾ','कैमरा'],student:['My day','ನನ್ನ ದಿನ','मेरा दिन'],saved:['Saved places','ಉಳಿಸಿದ ಸ್ಥಳ','सहेजे स्थान'],hostel:['Hostels','ವಸತಿ ನಿಲಯ','छात्रावास'],floors:['Floor studio','ಮಹಡಿಗಳು','मंज़िलें'],board:['Notice board','ಸೂಚನೆಗಳು','सूचनाएँ'],safety:['Safety & help','ಸಹಾಯ','सहायता'],location:['Share location','ಸ್ಥಳ ಹಂಚಿಕೆ','स्थान साझा करें'],look:['Map & language','ನಕ್ಷೆ ಮತ್ತು ಭಾಷೆ','मानचित्र और भाषा'],sim:['Route simulator','ಮಾರ್ಗ ಮಾದರಿ','मार्ग मॉडल'],site:['Campus services','ಸೇವೆಗಳು','सेवाएँ']}
 Object.assign(links,{signals:['GPS & trips','ಜಿಪಿಎಸ್ ಮತ್ತು ಪ್ರಯಾಣ','GPS और यात्रा'],display:['3D controls','3D ನಿಯಂತ್ರಣ','3D नियंत्रण'],shareRoute:['Share route','ಮಾರ್ಗ ಹಂಚಿ','मार्ग साझा करें'],backup:['App & backup','ಆ್ಯಪ್ ಮತ್ತು ನಕಲು','ऐप और बैकअप'],pinMap:['Drop a pin','ಗುರುತು ಇರಿಸಿ','पिन लगाएँ'],insights:['My activity','ನನ್ನ ಚಟುವಟಿಕೆ','मेरी गतिविधि']})
 const title=id=>L(...links[id])
 const icons=['⌖','◎','?','⇢','P','◈','▦','◉','◷','☆','⌂','▤','☷','+','↗','◐','▷','≡','◌','◫','↗','⇩','⊕','◴']
 const btn=(action,text,cl='')=>'<button type="button" class="'+cl+'" data-do="'+esc(action)+'">'+esc(text)+'</button>'
 const list=(items,extra=()=>'',prefix='go')=>items.length?items.map(p=>btn(prefix+':'+p.id,name(p)+extra(p),'item')).join(''):'<p>No places yet.</p>'
 const sel=(id,items,value,label='')=>'<label>'+esc(label)+'<select id="'+id+'">'+options(items,value)+'</select></label>'
 const picker=(id,value,label='',items=places)=>sel(id,items.map(p=>[p.id,name(p)]),value,label)
 const field=(id,ph,value='',type='text')=>'<label>'+esc(ph)+'<input type="'+type+'" id="'+id+'" maxlength="120" value="'+esc(value)+'"></label>'
 const note=t=>'<p>'+esc(t)+'</p>'
 const target=()=>s.dest?.id>0?s.dest:at(8)||places[0],point=p=>approach(p,edges(data.lines)).point
 const freshPoint=()=>s.position&&Date.now()-state().lastFix<25000&&s.accuracy<=25?s.position:null
 const hosted=!pack
 const off=()=>note('This copy runs locally. Connect to the full campus server to share updates with other visitors.')
 async function call(path,body={}){
  if(!hosted)throw Error('Open the server edition to use this tool.')
  const r=await post(path,body),obj=await r.json()
  if(!r.ok)throw Error(typeof obj==='string'?obj:'Try again later')
  return obj
 }
 function notice(x){let el=$('#toolStatus');if(el)el.textContent=x}
 function cleanupNow(){cleanup();cleanup=()=>{}}
 function close(){cleanupNow();hub.close()}
 hub.onclose=()=>{if(!hub.open)cleanupNow()}
 const download=(filename,value,type='application/json')=>{
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([value],{type}));a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }
 const actions={}
 function open(tab='home'){
 if(api.pack?.scene&&['display','explore','scene13'].includes(tab))api.loadScene(true)
 s.dismiss?.();hub.classList.toggle('library',tab==='home')
 cleanupNow()
 hub.innerHTML='<div class="hubTop">'+(tab==='home'?'<small>SIET &nbsp; / &nbsp; V1</small>':btn('back','‹ '+L('Tools','ಸಾಧನ','साधन')))+btn('close','×','dismiss')+'</div><h2>'+(tab==='home'?L('Campus tools','ಪರಿಸರ ಸಾಧನಗಳು','परिसर साधन'):title(tab))+'</h2><div id="content"></div><output role="status" id="toolStatus"></output>'
 if(!hub.open)hub.showModal()
 hub.scrollTop=0
 hub.setAttribute('aria-label',hub.querySelector('h2').textContent)
 hub.querySelector('.dismiss').setAttribute('aria-label',L('Close','ಮುಚ್ಚಿ','बंद करें'))
 const content=$('#content')
 if(tab==='home'){
 content.innerHTML='<input id="toolSearch" type="search" placeholder="Find a tool" aria-label="Find a tool"><div id="toolMatches" hidden></div><div id="toolGroups"><div class="stack">'+btn('place',s.dest?name(s.dest)+' · QR ↗':L('Find a destination','ಸ್ಥಳ ಹುಡುಕಿ','स्थान खोजें'),'selected')+btn('look',L('Display & language','ಭಾಷೆ','भाषा'))+'</div>'+
 next.home()+suite.home()+[0,8,14].map((start,i)=>'<h3>'+[L('Explore','ಅನ್ವೇಷಿಸಿ','खोजें'),L('Campus life','ವಿದ್ಯಾರ್ಥಿ ಜೀವನ','छात्र जीवन'),L('Utilities','ಸೌಲಭ್ಯಗಳು','सुविधाएँ')][i]+'</h3><div class="tiles">'+Object.keys(links).slice(start,[8,14,24][i]).map((id,j)=>'<button data-do="'+id+'"><i>'+icons[start+j]+'</i>'+title(id)+'</button>').join('')+'</div>').join('')+
 note((guest?'Guest · ':user.profile?user.profile+' · ':'')+(hosted?'Campus server':'Standalone')+' · '+places.length+' places · '+data.closed.length+' road closures')+'</div>'
 $('#toolSearch').oninput=e=>{
  const q=e.target.value.trim().toLowerCase(),results=$('#toolMatches')
  results.hidden=!q;$('#toolGroups').hidden=!!q
  const hits=Object.keys(links).filter(k=>links[k].some(n=>n.toLowerCase().includes(q)))
  results.innerHTML=hits.map(k=>btn(k,title(k),'item')).join('')||note(api.t('No results'))
 }
 }else Promise.resolve(pages[tab](content)).catch(e=>notice(e.message))
 }
 $('#tools').onclick=()=>open()
 hub.onclick=async e=>{
 let b=e.target.closest('[data-do]');if(!b)return
 let [act,arg]=b.dataset.do.split(':')
 try{
 if(links[act])return open(act)
 if(act==='close')return close()
 if(act==='back')return open()
 if(act==='go'&&$('#askText'))suite.searched($('#askText').value)
 if(act==='go'){close();return choose(at(arg))}
 await actions[act]?.(arg,b)
 }catch(err){notice(err.message||'Unavailable. Try again.')}
 }
 const pages={}
 function apply(){
 let pref=user.prefs
 document.body.dataset.theme=pref.theme||'light'
 document.body.dataset.map=pref.palette||'classic'
 s.land=({forest:'#30664a',coast:'#416981',sand:'#897354'})[pref.palette]
 s.night=pref.sky==='night'||(pref.sky==='auto'&&[0,1,2,3,4,5,18,19,20,21,22,23].includes(new Date().getHours()))
 s.sky=pref.sky
 if(['sunrise','sunset'].includes(pref.sky)||pref.sky==='auto'&&new Date().getHours()===18)s.night=false
 for(const k of ['traffic','motion','fade','noRoof','stayAwake','autoZoom'])s[k]=pref[k]??['motion','autoZoom'].includes(k)
 document.body.classList.toggle('night',s.night)
 for(let k of ['smooth','buzz','eco','landmarks'])s[k]=!!pref[k]
 suite.update();s.parkPin=user.pin?.xy||null
 map.draw()
 }
 pages.look=c=>{
 let p=user.prefs
 c.innerHTML=sel('locale',[['en','English'],['kn','ಕನ್ನಡ'],['hi','हिन्दी']],state().kn?'kn':state().hi?'hi':'en','Language')+
 [['theme',['light','dark'],'Interface'],['palette',['classic','forest','coast','sand'],'Map colours'],['sky',['day','sunrise','sunset','night','auto'],'Daylight']].map(([k,arr,label])=>sel(k,arr.map(x=>[x,x]),p[k],label)).join('')+
 [['smooth','Reduce small GPS jumps'],['buzz','Vibrate before turns'],['landmarks','Name landmarks at turns'],['eco','Battery saver · lower rendering and next GPS request precision']].map(([k,label])=>'<label><input type="checkbox" id="'+k+'" '+(p[k]?'checked':'')+'> '+label+'</label>').join('')+
 btn('apply','Apply settings','primary')+'<h3>Online layers</h3>'+note('Only campus coordinates are requested. These services need internet access.')+btn('sat',s.satellite||loadingTiles?'Hide satellite':'Satellite · Esri')+btn('weather','Load campus weather')+btn('clearFx','Clear effects')+'<div id="wx"></div>'
 }
 actions.apply=()=>{
 for(let k of ['theme','palette','sky'])user.prefs[k]=$('#'+k).value
 for(let k of ['smooth','buzz','eco','landmarks'])user.prefs[k]=$('#'+k).checked
 save();apply();api.language($('#locale').value);open('look');notice('Saved')
 }
 let weatherRequest=0,loadingTiles=null
 actions.weather=async()=>{
  const request=++weatherRequest
  try{
   const r=await fetch('https://api.open-meteo.com/v1/forecast?latitude=13.376&longitude=77.096&current=temperature_2m,precipitation,cloud_cover',{signal:AbortSignal.timeout(10000)})
   if(!r.ok)throw Error('Weather unavailable')
   const a=(await r.json()).current
   if(request!==weatherRequest)return
   if(![a?.temperature_2m,a?.precipitation,a?.cloud_cover].every(Number.isFinite))throw Error('Missing weather data')
   s.cloudy=a.cloud_cover>60
   const fx=$('#weatherFx')
   fx.hidden=false;fx.className=a.precipitation>0?'rain':s.cloudy?'overcast':'sunny'
   fx.textContent='Open-Meteo · '+a.temperature_2m+'°C · '+a.precipitation+' mm'
   notice(fx.textContent);map.draw()
  }catch(error){if(request===weatherRequest)throw error}
 }
 actions.clearFx=()=>{weatherRequest++;$('#weatherFx').hidden=true;s.cloudy=false;map.draw();notice('Weather effects off')}
 actions.sat=()=>{
 if(s.satellite||loadingTiles){
  loadingTiles?.cancel();s.satellite=null;$('#credits')?.remove();map.draw();return open('look')
 }
 const n=2**17,tx=lon=>(lon+180)/360*n,ty=lat=>(1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)/2*n
 const origin=[tx(77.092),ty(13.378)],kx=tx(77.092+1/108320)-origin[0],ky=ty(13.378-1/110635)-origin[1]
 const tiles=[]
 for(let x=Math.floor(origin[0]);x<=Math.floor(origin[0]+kx*855);x++)for(let y=Math.floor(origin[1]);y<=Math.floor(origin[1]+ky*550);y++){
 let img=new Image()
 tiles.push({img,x,y})
 }
 const paint=(ctx,proj)=>{
 for(let {img,x,y} of tiles)if(img.naturalWidth){
 let start=[(x-origin[0])/kx,(y-origin[1])/ky],a=proj(start),b=proj([start[0]+1/kx,start[1]]),d=proj([start[0],start[1]+1/ky])
 ctx.save();ctx.transform(b[0]-a[0],b[1]-a[1],d[0]-a[0],d[1]-a[1],...a);ctx.drawImage(img,0,0,1.002,1.002);ctx.restore()
 }}
 // Keep the complete road plan visible until every tile is ready.
 $('#credits')?.remove()
 const link=document.createElement('a')
 link.id='credits';link.setAttribute('role','status')
 link.textContent='Loading satellite imagery…'
 document.body.append(link)
 close();api.view(false);map.draw()
 let remaining=tiles.length
 const cancel=()=>{
  clearTimeout(timer)
  for(const {img} of tiles)img.onload=img.onerror=null
  loadingTiles=null
 }
 const finish=success=>{
  if(loadingTiles?.cancel!==cancel)return
  cancel()
  if(success){
   s.satellite=paint
   link.removeAttribute('role')
   link.textContent='Imagery © Esri, Maxar, Earthstar Geographics & GIS community'
   link.href='https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9'
   link.target='_blank';link.rel='noopener'
  }else{
   link.textContent='Imagery unavailable · using plan'
   setTimeout(()=>link.remove(),6500)
  }
  map.draw()
 }
 const timer=setTimeout(()=>finish(false),12000)
 loadingTiles={cancel}
 for(const {img,x,y} of tiles){
  img.onload=()=>{if(--remaining===0)finish(true)}
  img.onerror=()=>finish(false)
  img.src='https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/17/'+y+'/'+x
 }
 }
 const code=p=>hosted?location.origin+'/#place='+p.id:'SIET:'+p.id
 function qr(p){
 let q=new window.AtlasQR(-1,1);q.addData(typeof p==='string'?p:code(p));q.make()
 const size=q.getModuleCount(),canvas=$('#qr'),ctx=canvas.getContext('2d')
 canvas.width=canvas.height=(size+8)*8
 ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.fillStyle='#081828'
 for(let i=0;i<size;i++)for(let j=0;j<size;j++)if(q.isDark(i,j))ctx.fillRect((4+j)*8,(4+i)*8,8,8)
 }
 async function shareText(text){
 if(navigator.share)await navigator.share({text})
 else if(navigator.clipboard){await navigator.clipboard.writeText(text);notice('Copied')}
 else notice(text)
 }
 let selected
 function placeCard(c,p){
 selected=p
 let photos=p.photos.map(n=>'<button data-do="photo:'+Number(n)+'"><img alt="'+esc(name(p))+'" src="'+esc(api.photoURL(n))+'"></button>').join('')
 c.innerHTML=picker('placePick',p.id)+note(p.description||p.kind)+
 '<div class="stack">'+btn('go:'+p.id,'Directions','selected')+btn('star',user.favs.includes(p.id)?'★ Saved':'☆ Save')+btn('anchor','Start here')+(p.kind==='building'?btn('floors','Floors'):'')+'</div><div class="gallery">'+photos+'</div>'+
 '<div class="pair"><canvas id="qr" aria-label="Destination QR"></canvas><div>'+note(code(p))+btn('sharePlace','Share')+btn('downloadQR','Save QR')+'</div></div>'+
 note(hosted?'Visitors need access to this server.':'The code works in Tools › Scan QR. The shared map link opens the estimated outdoor approach.')
 $('#placePick').onchange=e=>placeCard(c,at(e.target.value));qr(p)
 }
 pages.place=c=>placeCard(c,target())
 actions.anchor=()=>{close();api.startAt(selected)}
 actions.downloadQR=()=>{let a=document.createElement('a');a.href=$('#qr').toDataURL();a.download='SIET-'+selected.id+'.png';a.click()}
 actions.photo=n=>{let v=$('#viewer');v.querySelector('img').src=api.photoURL(n);v.querySelector('p').textContent=name(selected);v.showModal()}
 actions.star=()=>{user.favs=user.favs.includes(selected.id)?user.favs.filter(i=>i!==selected.id):[...user.favs,selected.id];save();placeCard($('#content'),selected)}
 actions.sharePlace=()=>shareText(name(selected)+' · '+code(selected)+(hosted?'':' https://maps.google.com/?q='+gps(point(selected)).join(',')))
 pages.saved=c=>c.innerHTML='<h3>Favourites</h3>'+list(user.favs.map(at).filter(Boolean))+'<h3>Recent</h3>'+list(user.history.map(at).filter(Boolean))+btn('clearHistory','Clear history')
 actions.clearHistory=()=>{user.history=[];save();open('saved')}
 pages.hostel=c=>c.innerHTML=note('Check entry restrictions before visiting.')+list(places.filter(p=>/hostel|mess|quarters|^obh|^nbh/i.test(p.name)))
 actions.gpsOn=()=>{close();api.locate()}
 function suggest(text){
 const words=text.toLowerCase().replace(/[?.,!]/g,' ').split(/\s+/).filter(x=>x.length>1&&!['how','do','i','the','where','is','can','find','near','take','me','to','please','show','go','from','get','कहाँ','है','ಎಲ್ಲಿ'].includes(x))
 const rank=p=>{
 let tags=[p.name,p.kn,p.hindi,p.alias,p.kind,p.description,...(p.gates||[]).map(g=>g.label)].join(' ').toLowerCase()
 return words.reduce((w,k)=>w+(p.name.toLowerCase().includes(k)?5:tags.includes(k)?2:0),0)
 }
 return places.map(p=>[p,rank(p)]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).slice(0,6).map(x=>x[0])
 }
 pages.ask=c=>{
 c.innerHTML=field('askText','Find a place or ask “Where is the canteen?”')+btn('mic','Voice search')+btn('answer','Find')+'<div id="matches"></div>'+note('Answers use the campus directory. Your browser may send speech to its voice service.')
 $('#askText').oninput=actions.answer
 $('#askText').onkeydown=e=>{if(e.key==='Enter')actions.answer()}
 }
 actions.answer=()=>{
 let text=$('#askText').value,items=[...new Set([...suite.lookup(text),...suggest(text)])]
 const cmd=text.trim().toLowerCase()
 const command={'my location':'gpsOn','ನನ್ನ ಸ್ಥಳ':'gpsOn','मेरा स्थान':'gpsOn','my routes':'journeys','मेरे मार्ग':'journeys','ನನ್ನ ಮಾರ್ಗಗಳು':'journeys','nearby':'near','ಹತ್ತಿರ':'near','आसपास':'near'}
 if(Object.hasOwn(command,cmd)){$('#matches').innerHTML=btn(command[cmd],text,'primary');return}
 const find=q=>places.find(p=>[p.name,p.kn,p.hindi].some(n=>n?.toLowerCase()===q.trim().toLowerCase()))||suggest(q)[0]||closeNames(places,q)[0]
 const asked=routeCommand(text,find)
 if(asked){$('#matches').innerHTML=btn('pair:'+asked[0].id+'-'+asked[1].id,name(asked[0])+' → '+name(asked[1]),'primary');return}
 if(!items.length)items=closeNames(places,text)
 let p=items[0]
 let from=state().origin,answer=''
 if(p){
 answer=name(p)+' · '+(p.description||p.kind)
 if(from&&from.id!==p.id){let path=api.runTrip(from,p).paths[0];if(path)answer+=' · about '+Math.round(length(path))+' m on foot, '+Math.ceil(length(path)/78)+' min'}
 }
 $('#matches').innerHTML=p?note(answer)+list(items):note('Try a campus name, hostel, parking, sport or hospital.')
 }
 actions.pair=arg=>{const [a,b]=arg.split('-').map(at);close();api.manual(a,b)}
 actions.mic=()=>{
 let Voice=window.SpeechRecognition||window.webkitSpeechRecognition
 if(!Voice)throw Error('Voice search unavailable in this browser. Type a place instead.')
 let v=new Voice();v.lang=document.documentElement.lang+'-IN';v.onresult=e=>{if($('#askText')){$('#askText').value=e.results[0][0].transcript;suite.searched($('#askText').value);actions.answer();notice('')}}
 v.onerror=e=>notice('Voice unavailable · '+e.error);v.start();notice('Listening…');cleanup=()=>v.abort()
 }
 function schematic(canvas,paths,marker){
 const ctx=canvas.getContext('2d');canvas.width=890;canvas.height=530
 const line=(pts,col,w,fill=false)=>{ctx.beginPath();pts.forEach(p=>ctx.lineTo(...p));ctx.lineWidth=w;ctx.strokeStyle=ctx.fillStyle=col;fill?ctx.fill():ctx.stroke()}
 for(let p of data.places)if(['boundary','building','sports'].includes(p.kind))line(p.pts,p.kind==='boundary'?'#18453f':'#678890',1,true)
 for(let l of data.lines)line(l,'#9eb8bd',4)
 for(let [i,path] of paths.entries()){line(path,i%2?'#ffcc61':'#38f2da',7);for(let q of [path[0],path.at(-1)]){ctx.beginPath();ctx.arc(...q,8,0,7);ctx.fillStyle='#fff';ctx.fill()}}
 if(marker){ctx.beginPath();ctx.arc(...marker,11,0,7);ctx.fillStyle='#ffb33c';ctx.fill()}
 }
 const diagram='<canvas id="scheme" aria-label="Campus route diagram"></canvas>'
 pages.trip=c=>{
 let a=at(base),total=0,paths=[],html='',ok=group.length>0
 for(let [i,id] of group.entries()){
 let b=at(id),path=api.runTrip(a,b).paths[0]
 if(path){paths.push(path);total+=length(path)}else ok=false
 html+='<div draggable="true" data-stop="'+i+'" class="stack">'+btn('moveUp:'+i,'↑')+btn('moveDown:'+i,'↓')+btn('stage:'+i,(i+1)+'. '+name(b)+' · '+(path?Math.round(length(path))+' m':'No route'))+btn('drop:'+i,'Remove')+'</div>'
 a=b
 }
 c.innerHTML=picker('startTrip',base,'Walking from')+picker('stopTrip',target().id,'Next stop')+btn('addStop','Add stop')+btn('resetTrip','Clear')+(group.length>1?btn('optimise','Optimise stops'):'')+diagram+html+(ok?note(Math.round(total)+' m · '+Math.ceil(total/78)+' min on foot · select a leg for directions')+btn('stage:0','Open first leg','primary'):'')
 $('#startTrip').onchange=e=>{base=e.target.value;open('trip')}
 schematic($('#scheme'),paths)
 if(group.length)c.insertAdjacentHTML('beforeend',btn('roundTrip','Return to first place'))
 for(const b of c.querySelectorAll('[data-stop]')){
  b.ondragstart=e=>e.dataTransfer.setData('text/plain','stop'+b.dataset.stop)
  b.ondragover=e=>e.preventDefault()
  b.ondrop=e=>{e.preventDefault();const k=e.dataTransfer.getData('text/plain').match(/^stop(\d+)$/);if(k)moveStop(+k[1],+b.dataset.stop)}
 }
 }
 function moveStop(i,j){if(group[i]!=null&&group[j]!=null){group.splice(j,0,...group.splice(i,1));$('#legBar')?.remove();open('trip')}}
 actions.moveUp=i=>moveStop(+i,+i-1)
 actions.moveDown=i=>moveStop(+i,+i+1)
 actions.roundTrip=()=>{if(group.length>=12)throw Error('Up to 12 stops');if(group.at(-1)!=base)group.push(+base);open('trip')}
 actions.addStop=()=>{let n=+$('#stopTrip').value;if(n===(group.at(-1)??+base))throw Error('Select a different stop');if(group.length>=12)throw Error('Up to 12 stops');group.push(n);open('trip')}
 actions.optimise=async()=>{
  const ids=[+base,...group],cost=[]
  for(const a of ids){
   if(!$('#startTrip'))return
   notice('Optimising… '+(cost.length+1)+' / '+ids.length)
   cost.push(ids.map(b=>{if(a===b)return 0;const path=api.runTrip(at(a),at(b)).paths[0];return path?length(path):Infinity}))
   await new Promise(resolve=>{setTimeout(resolve,0)})
  }
  if(ids.join()!==[+base,...group].join()||!$('#startTrip'))return
  group=orderStops(group,cost);$('#legBar')?.remove();open('trip');notice('Shortest stop order')
 }
 actions.drop=i=>{$('#legBar')?.remove();group.splice(+i,1);open('trip')}
 actions.resetTrip=()=>{$('#legBar')?.remove();group=[];open('trip')}
 actions.stage=i=>{tripIndex=+i;close();api.manual(at(group[tripIndex-1]??base),at(group[i]));tripBar()}
 function tripBar(){
 $('#legBar')?.remove()
 if(!group.length)return
 let bar=document.createElement('div');bar.id='legBar'
 bar.innerHTML=btn('route','Leg '+(tripIndex+1)+' / '+group.length)+(tripIndex<group.length-1?btn('next','Next →'):'')+btn('end','End')
 $('#tripContent').insertBefore(bar,$('main'));bar.onclick=e=>{
 let a=e.target.dataset.do
 if(a==='route')open('trip')
 if(a==='next')actions.stage(tripIndex+1)
 if(a==='end')bar.remove()
 }
 }
 pages.guide=c=>{
 c.innerHTML=note('Walk between landmarks, explore each stop and use Ground preview for a moving view. These are modelled scenes.')+btn('tour:0','Engineering orientation','primary')+btn('tour:1','Medical orientation','primary')+list(places.filter(p=>p.kind==='gate'||p.kind==='fountain'))
 }
 actions.tour=i=>{$('#legBar')?.remove();base=i==='0'?'32':'33';group=(i==='0'?[35,8,5,6,27]:[3,21,13,15]).filter(at);open('trip')}
 pages.sim=c=>{
 c.innerHTML=picker('simA',32,'Start')+picker('simB',target().id,'Destination')+sel('simMode',['walk','car','bike','cycle'].map(x=>[x,x]),'walk','Travel mode')+field('pace','Speed on foot · km/h',4.7,'number')+diagram+'<label>Trip progress<input type="range" min="0" max="100" value="0" id="slider"></label><div id="model"></div>'+btn('playSim','Play / pause')+note('Simulated progress only. GPS stays unchanged.')
 let timer
 cleanup=()=>clearInterval(timer)
 function update(){
 let a=at($('#simA').value),b=at($('#simB').value),mode=$('#simMode').value
 let r=journey(data,a,b,state().strict,mode),l=r.legs?.[0],path=r.paths[0],out=$('#model')
 if(!path||length(path)<1){schematic($('#scheme'),[]);out.textContent='Choose two connected places';$('#slider').oninput=null;return}
 const render=()=>{
 let left=length(path)*Number($('#slider').value)/100,step=path[0],speed=Math.min(15,Math.max(1,+$('#pace').value||4.7)),m=0
 for(let [a,b] of edges([path])){
 let n=dist(a,b);if(left<=n){step=a.map((v,i)=>v+(b[i]-v)*left/(n||1));break}left-=n;step=b
 }
 let drive=l?length(l.drive):0
 m=(length(path)-drive)*.06/speed+drive/(mode==='cycle'?150:210)
 schematic($('#scheme'),[path],step)
 out.textContent=Math.round(length(path))+' m · '+m.toFixed(1)+' min · '+$('#slider').value+'%'+(l?.walk.length?' · includes parking and walk':'')
 }
 $('#slider').oninput=render;render()
 }
 c.querySelectorAll('select,#pace').forEach(el=>el.onchange=update)
 actions.playSim=()=>{if(timer){clearInterval(timer);timer=null;return}let x=$('#slider');if(+x.value===100)x.value=0;timer=setInterval(()=>{x.value=+x.value+1;x.oninput?.();if(+x.value===100){clearInterval(timer);timer=null}},100)}
 update()
 }
 pages.drive=c=>{
 let pin=user.pin,xy=pin?.xy,pt=freshPoint()
 c.innerHTML=btn('go:4','Campus parking')+btn('parkHere','Save my GPS position')+btn('gpsOn','Enable GPS')+(pin?diagram+note('Parked · '+new Date(pin.date).toLocaleString()+' · ±'+pin.accuracy+' m'+(pt?' · '+Math.round(dist(xy,pt))+' m straight line':''))+btn('findCar','Show pin on map')+btn('eraseCar','Remove pin'):'')+note('The yellow pin is stored on this device until removed. Check parking permissions.')
 if(pin)schematic($('#scheme'),[],xy)
 }
 actions.parkHere=()=>{if(!freshPoint())throw Error('A recent campus GPS reading within ±25 m is needed.');user.pin={xy:freshPoint(),date:Date.now(),accuracy:Math.ceil(s.accuracy)};save();apply();open('drive')}
 actions.findCar=()=>{close();api.view(false);map.fit([user.pin.xy,...(freshPoint()?[freshPoint()]:[])])}
 actions.eraseCar=()=>{delete user.pin;save();apply();open('drive')}
 const day=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']
 pages.student=c=>{
 let now=new Date()
 const agenda=user.schedule.map((x,i)=>{
 let d=nextEntry(x,now)
 return {...x,d,i}
 }).sort((a,b)=>a.d-b.d)
 const conflicts=clashes(user.schedule)
 let next=agenda.find(x=>x.d>=now&&x.type==='Class')
 c.innerHTML=field('nickname','Display name',user.profile)+btn('profile','Save profile')+btn('guest',guest?'Leave guest mode':'Use as guest')+note(guest?'Temporary session. Leaving discards guest entries.':'Saved on this device. Guest mode hides your personal lists.')+
 (next?btn('go:'+next.place,'Next class · '+next.title+' → '+name(at(next.place)),'primary'):'')+
 agenda.map(x=>'<div class="card">'+(conflicts.has(x.i)?'<strong class="warn">Schedule conflict</strong><br>':'')+esc(x.type+' · '+x.title)+'<br>'+esc((x.repeat?day[x.day]+' · ':'')+x.d.toLocaleString())+'<br>'+btn('go:'+x.place,name(at(x.place)))+btn('removeEvent:'+x.i,'Remove')+'</div>').join('')+
 '<h3>Add to schedule</h3>'+sel('kind',['Class','Exam','Event'].map(x=>[x,x]),'Class')+field('subject','Title')+field('when','Local date and time','','datetime-local')+picker('venue',target().id,'Venue')+field('duration','Duration in minutes',60,'number')+'<label><input id="repeat" type="checkbox"> Repeat weekly</label>'+btn('addEvent','Save to timetable','primary')
 }
 actions.profile=()=>{user.profile=$('#nickname').value.trim();save();open('student')}
 actions.guest=()=>{if(share||pendingShare)throw Error('Stop location sharing first');connection=null;guest=!guest;user=guest?fresh():read();suite.clear();next.clear();group=[];$('#legBar')?.remove();api.guest();apply();s.refresh16?.();open('student')}
 actions.addEvent=()=>{
 let date=$('#when').value,title=$('#subject').value.trim(),d=new Date(date)
 if(!title||!Number.isFinite(+d))throw Error('Enter a title and valid time')
 user.schedule.push({duration:Math.max(1,Math.min(1440,Math.round(+$("#duration").value)||60)),date,title,day:d.getDay(),time:date.slice(11),type:$('#kind').value,place:+$('#venue').value,repeat:$('#repeat').checked})
 save();open('student')
 }
 actions.removeEvent=i=>{user.schedule.splice(+i,1);save();open('student')}
 const pub=p=>'<div class="card"><small>'+esc(p.kind)+(p.whenAt?' · '+esc(new Date(p.whenAt).toLocaleString()):'')+'</small><p>'+esc(p.body)+'</p>'+btn('go:'+p.place,'→ '+name(at(p.place)))+'</div>'
 pages.board=async c=>{
 c.innerHTML=sel('postType',['Lost','Found',...(hosted?[]:['Event','Notice','Announcement'])].map(x=>[x,x]))+picker('postVenue',target().id)+field('postBody','Message · avoid personal details')+(hosted?'':field('localTime','Event date, if applicable','','datetime-local'))+btn('sendBoard',hosted?'Submit for moderation':'Save local post')+note(hosted?'Approved posts become public.':'These entries stay on this device.')+'<div id="posts"></div>'
 let items=hosted?(await call('news')).board:user.board
 c.querySelector('#posts').innerHTML=items.length?items.filter(r=>at(r.place)).map((r,i)=>pub(r)+(hosted?'':btn('eraseBoard:'+i,'Remove'))).join(''):note('No notices yet.')
 }
 actions.eraseBoard=i=>{user.board.splice(+i,1);save();open('board')}
 actions.sendBoard=async()=>{
 let b={body:$('#postBody').value.trim(),place:+$('#postVenue').value,kind:$('#postType').value,whenAt:$('#localTime')?.value||''}
 if(!b.body)throw Error('Add a message')
 if(hosted){let r=await call('board',b);notice('Post #'+r.id+' · '+r.state);$('#postBody').value=''}
 else{user.board.unshift(b);save();open('board')}
 }
 pages.safety=c=>{
 c.innerHTML=field('contact','Trusted contact number',user.contact,'tel')+btn('contactSave','Save contact')+(user.contact?'<div class="stack"><a class="item" href="tel:'+esc(user.contact)+'">Open dialler</a>'+btn('sos','Share SOS message')+'</div>':'')+note('You choose the recipient and confirm sending. No emergency service is contacted automatically.')+btn('go:3','Hospital')+
 '<h3>Report a hazard</h3>'+picker('issuePlace',target().id)+field('issueBody','Obstruction or hazard')+btn('hazard',hosted?'Submit hazard':'Save hazard report')+user.receipts.map((r,i)=>btn('track:'+i,'Check issue #'+r.id)).join('')
 }
 actions.contactSave=()=>{let n=$('#contact').value.replace(/[ -]/g,'');if(n&&!/^\+?\d{3,15}$/.test(n))throw Error('Check number');user.contact=n;save();open('safety')}
 actions.sos=()=>{let xy=freshPoint();return shareText('I need help at SIET.'+(xy?' My approximate location (±'+Math.round(s.accuracy)+' m) https://maps.google.com/?q='+gps(xy).join(','):' GPS unavailable.'))}
 actions.hazard=async()=>{
 let text=$('#issueBody').value.trim();if(!text)throw Error('Describe the problem')
 let b={text:'Hazard · '+text,id:+$('#issuePlace').value}
 if(hosted){let r=await call('report',b);receipt(r);open('safety');notice('Report #'+r.id+' submitted')}
 else{download('SIET-hazard.json',JSON.stringify(b));notice('Saved locally. No message sent.')}
 }
 function receipt(r){if(r.tracking&&hosted){user.receipts.unshift(r);save()}}
 actions.track=async i=>notice((await call('receipt',{tracking:user.receipts[i].tracking}))?.state||'No record')
 pages.site=async c=>{
 c.innerHTML=note('SIET · Tumakuru · map record '+(data._rev||'embedded'))+data.closed.map(i=>note('Closed · segment '+i+' · '+(data.reasons?.[i]||'Check signs'))).join('')+(hosted?'<a href="/admin.html">Staff sign-in ↗</a>':off())+note('Two perimeter gates. Access points are estimated. No evacuation guidance.')
 if(hosted){
 let news=await call('news');c.append(document.createTextNode(news.site))
 for(let item of news.campuses){let a=document.createElement('a');a.textContent=item.name;a.href=item.url;a.className='item';c.append(a)}
 }
 }
 pages.location=c=>{
 c.innerHTML=btn('once','Share current GPS once')+btn('gpsOn','Enable GPS')+note('A shared location can be forwarded. Live updates require a recent campus GPS fix, this tab open and the same campus server.')+(hosted?(share?btn('sendURL','Share live link')+btn('revoke','Stop sharing')+note('Expires '+new Date(share.until).toLocaleTimeString()):btn('beacon','Start 15-minute sharing')):off())+(s.peer?btn('hidePeer','Remove shared pin'):'')
 }
 actions.once=()=>{if(!freshPoint())throw Error('No fresh GPS fix');return shareText('SIET · ±'+Math.ceil(s.accuracy)+' m https://maps.google.com/?q='+gps(freshPoint()).join(','))}
 let peerTimer,peerGeneration=0,pendingShare
 function clearPeer(){peerGeneration++;clearInterval(peerTimer);if(s.peer){s.peer=null;map.draw()}}
 actions.hidePeer=()=>{clearPeer();history.replaceState(null,'',location.pathname);open('location')}
 function clearShare(){pendingShare=null;clearInterval(shareTimer);share=null;$('#liveBadge')?.remove()}
 actions.revoke=async()=>{let old=share;clearShare();open('location');if(old)await call('beacon',{...old,action:'stop'})}
 actions.beacon=async()=>{
 if(share||pendingShare)return
 if(!freshPoint())throw Error('Enable GPS and wait for a fresh campus fix.')
 if(!isSecureContext)throw Error('Open the campus server over HTTPS.');if(!confirm(api.t('Share your approximate campus location with anyone who has the link for up to 15 minutes?')))return
 const token={}
 pendingShare=token
 cleanup=()=>{if(pendingShare===token)pendingShare=null}
 let session
 try{
  session=await call('beacon',{action:'start'})
  if(pendingShare!==token||!freshPoint()){
   await call('beacon',{...session,action:'stop'})
   if(pendingShare===token)notice('Sharing cancelled. Check GPS.')
   return
  }
 }finally{if(pendingShare===token)pendingShare=null}
 share=session
 let sending=false
 const update=async()=>{
 if(share!==session)return
 if(session.until<=Date.now())return clearShare()
 const point=freshPoint()
 if(!point||sending)return
 sending=true
 try{await call('beacon',{...session,point,action:'push'})}finally{sending=false}
 }
 const badge=document.createElement('button');badge.id='liveBadge';badge.textContent='Sharing GPS · Manage';badge.onclick=()=>open('location');$('aside').prepend(badge)
 shareTimer=setInterval(()=>update().catch(()=>notice('Offline · sharing paused')),8000)
 open('location');await update()
 }
 actions.sendURL=()=>{
 if(!share||share.until<=Date.now()){clearShare();open('location');return}
 return shareText(location.origin+'/#live='+share.code)
 }
 addEventListener('pagehide',()=>{if(share){fetch('/api/beacon',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({...share,action:'stop'})}).catch(()=>{})}clearShare();cleanupNow()})
 function decode(raw){
 const room=String(raw).match(/^SIETROOM:(\d+):(\d+):(.+)$/)
 if(room&&at(room[1])?.kind==='building'){connection={id:+room[1],start:+room[2],anchor:decodeURIComponent(room[3])};open('floors');connection=null;return}
 if(extras.routeHash(String(raw).split('#').at(-1)))return
 let match=String(raw).trim().match(/^(?:SIET:|(?:https?:\/\/[^\s#]+)?#place=)?(\d+)$/i)
 let p=match&&at(match[1]);if(!p)throw Error('Unknown campus code')
 selected=p;cleanupNow()
 $('#content').innerHTML='<h3>'+esc(name(p))+'</h3>'+note('Confirm that this sign matches your location. This sets a manual start.')+btn('anchor','I am here','primary')+btn('go:'+p.id,'Use as destination')
 }
 pages.scan=c=>c.innerHTML=field('scanText','Place code or link, e.g. SIET:8')+btn('parse','Check code')+btn('camera','Scan with camera')+'<video muted playsinline></video>'
 actions.parse=()=>decode($('#scanText').value)
 async function camera(scan){
 if(scan&&!window.BarcodeDetector)throw Error('Camera decoding unavailable. Use your phone scanner and paste the code.')
 if(!navigator.mediaDevices)throw Error('Camera access requires a supported secure browser.')
 const video=hub.querySelector('video')
 if(!video?.isConnected||!hub.open)return false
 cleanupNow()
 let timer,stream,dead=false
 const stop=()=>{
  dead=true;clearTimeout(timer)
  stream?.getTracks().forEach(t=>t.stop())
  if(stream&&video.srcObject===stream)video.srcObject=null
 }
 cleanup=stop
 try{
 stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}})
 if(dead||!video.isConnected||!hub.open){stop();return false}
 video.srcObject=stream;await video.play()
 if(dead||!video.isConnected||!hub.open){stop();return false}
 if(scan){
 const reader=new BarcodeDetector({formats:['qr_code']})
 const next=async()=>{if(dead)return;try{const [r]=await reader.detect(video);if(r&&!dead)return decode(r.rawValue)}catch(e){if(!dead)notice(e.message)}if(!dead)timer=setTimeout(next,300)}
 next()
 }
 return true
 }catch(error){
  const cancelled=dead
  stop()
  if(!cancelled)throw error
  return false
 }
 }
 actions.camera=()=>camera(true)
 pages.ar=c=>{
 c.innerHTML=picker('arDest',target().id)+btn('arStart','Open camera')+btn('gpsOn','Enable GPS')+'<div id="lens"><video muted playsinline></video><b id="direction"></b></div>'+note('Experimental bearing to the selected entrance. It can point through walls. Follow the mapped path. Use outdoors while stationary.')
 }
 actions.arStart=async()=>{
 if(!freshPoint())throw Error('Wait for a recent GPS fix before opening the camera.')
 const video=hub.querySelector('video')
 if(window.DeviceOrientationEvent?.requestPermission)await DeviceOrientationEvent.requestPermission()
 if(!video?.isConnected||!hub.open||!await camera(false))return
 let heading,timer
 const on=e=>{if(Number.isFinite(e.webkitCompassHeading))heading=e.webkitCompassHeading;else if(e.absolute&&Number.isFinite(e.alpha))heading=360-e.alpha}
 for(let k of ['deviceorientationabsolute','deviceorientation'])addEventListener(k,on)
 const update=()=>{
 let pos=freshPoint(),label=$('#direction');if(!label)return
 if(!pos){label.textContent='Waiting for GPS';return}
 let q=point(at($('#arDest').value)),bearing=(360+Math.atan2(q[0]-pos[0],pos[1]-q[1])*180/Math.PI)%360
 let delta=(bearing-(heading||0)+540)%360-180
 label.innerHTML=(heading==null?'Compass unavailable · bearing '+Math.round(bearing)+'°':'<span style="display:inline-block;transform:rotate('+delta+'deg)">↑</span> '+(Math.abs(delta)<12?'Ahead':delta>0?'Right':'Left'))+' · '+Math.round(dist(pos,q))+' m direct'
 }
 update();timer=setInterval(update,500)
 let stop=cleanup;cleanup=()=>{stop();clearInterval(timer);for(let k of ['deviceorientationabsolute','deviceorientation'])removeEventListener(k,on)}
 }
 let connection
 pages.floors=c=>floorEditor(c,{buildings:places.filter(p=>p.kind==='building'),place:connection?.id||(selected||s.dest)?.id,name,esc,options,notice,hosted,call,download,guest,key,qr,connection,reduced:s.reduced,t:api.t,route:(b,door)=>{
  close();connection=door
  if(door)b.gateIndex=door.gate
  choose(b)
 }})
 function landmark(pt){
 let p=places.slice().sort((a,b)=>dist(center(a),pt)-dist(center(b),pt))[0]
 return dist(center(p),pt)<46?' · '+name(p):''
 }
 async function hash(){
 clearPeer()
 if(extras.routeHash(location.hash.slice(1)))return
 let q=new URLSearchParams(location.hash.slice(1))
 if(q.has('place')&&at(q.get('place')))choose(at(q.get('place')))
 if(q.has('live')&&hosted){
 const generation=peerGeneration
 let first=true,busy=false
 async function update(){
 if(busy||generation!==peerGeneration)return
 busy=true
 let r
 try{r=await call('beacon',{action:'read',code:q.get('live')})}finally{busy=false}
 if(generation!==peerGeneration)return
 if(!r||!r.point||Date.now()-r.at>30000){
 s.peer=null;map.draw();if(!r)clearInterval(peerTimer)
 if(first){open('location');notice('Shared location expired or waiting for a fresh position.')}
 return
 }
 s.peer=r.point;if(first){api.view(false);map.fit([r.point]);first=false}map.draw()
 }
 peerTimer=setInterval(()=>update().catch(()=>{if(generation===peerGeneration){s.peer=null;map.draw()}}),8000);await update()
 }
 }
 function launch(){
 apply();portal(ctx);atlas16(ctx);hash().catch(()=>{});addEventListener('hashchange',()=>hash().catch(()=>{}))
 if(!hosted)return
 const rev=$('#revision')
 let seen=false
 setInterval(async()=>{
 if(document.hidden||!navigator.onLine||seen)return
 try{
 if(await call('version')===data._rev)return
 seen=true;rev.hidden=false;rev.textContent='Map changed · reload';rev.onclick=()=>location.reload()
 if(state().active||s.dest)api.onUpdate()
 if(!s.dest&&!hub.open&&!$('#query').value&&!document.querySelector('dialog[open],details[open]')&&!share&&state().watch==null)location.reload()
 }catch{}
 },20000)
 }
 const ctx={api,pages,actions,at,btn,field,sel,picker,list,note,notice,download,open,close,qr,shareText,apply,freshPoint,point,schematic,diagram,user:()=>user,guest:()=>guest,save,clean:fn=>{cleanup=fn},links,key,floors:b=>{connection=null;selected=b;open("floors")},stops:ids=>{base=String(ids[0]);group=ids.slice(1);open("trip")},sharing:()=>!!share}
 const extras=extendTools(ctx),suite=addSuite(ctx),next=nextTools(ctx)
 return {next,suite,open,launch,landmark,receipt,door:()=>connection,clearDoor:()=>connection=null,stats:extras.stats,persist:save,recent:p=>{selected=p;const counts=extras.stats().picks;counts[p.id]=(counts[p.id]||0)+1;user.history=[p.id,...user.history.filter(i=>i!==p.id)].slice(0,10);save()}}
}
