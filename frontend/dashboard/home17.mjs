import {chart} from '../../explore-campus/navigation/desk.mjs'
import {center,dist} from '../../explore-campus/navigation/route.mjs'
export function home17({api,at,$,actions,pages,options,save,user,guest,button:b,show,close,enter,sel,picker,run,modules,key}){
 const {s,name,places,data,esc,photoURL}=api
 const home=$('campusHome'),hero=$('heroPhoto'),box=document.createElement('section')
 box.id='launch17'
 pages.personal=['My campus',c=>{
  c.append(box)
  box.insertAdjacentHTML('afterend','<div id="homeDiscover"></div>')
  render();s.refreshShortcuts()
  return ()=>box.remove()
 }]
 $('otherMenu').insertAdjacentHTML('afterbegin',b('personal','My campus'))
 const heroSource=hero.src
 const modes={student:['student','floors17','trip','saved'],visitor:['journeys17','doors17','guide','signals17'],parent:['doors17','hostel','near','site']}
 const shortcuts=new Map([...modules,['student','My day'],['floors17','Floor workshop'],['trip','Plan stops'],['saved','My collections'],['guide','Campus tour'],['near','Nearby'],['hostel','Hostels'],['site','Campus services'],['cinema','3D showcase'],['gps','GPS assistant']])
 const action=k=>modules.some(([id])=>id===k)||['saved','cinema','gps'].includes(k)?k:'tool:'+k
 const parts={quick:'Quick actions',day:'Campus photo of the day',map:'Campus preview',recent:'Continue exploring'}
 const order=()=>options().order||['quick','recent','map','day']
 const role=()=>options().role||'visitor'
 const pins=()=>options().shortcuts?.[role()]||modes[role()]
 const updated=()=>{save();render()}
 const rows=a=>a.map(id=>b(action(id),shortcuts.get(id))).join('')
 function render(){
  const o=options(),last=user().history.map(at).find(Boolean)
  if(!box.isConnected)return
  box.dataset.layout=o.layout||'compact'
  box.innerHTML='<div class="row17">'+b('studio17','Map tools','primary16')+b('custom17','Personalise')+b('learn17','Show me around')+b('storage17','Offline & recovery')+'</div><div id="widgets17"></div>'
  const w=$('widgets17')
  for(const id of order()){
   if((o.off||[]).includes(id)||id==='recent'&&!last&&!s.resume17?.())continue
   const item=document.createElement('article')
   item.dataset.widget=id
   item.innerHTML='<div class="row17"><strong>'+parts[id]+'</strong><span draggable="true" aria-hidden="true" title="Drag to reorder">⠿</span></div>'
   if(id==='quick')item.innerHTML+='<div class="row17">'+sel('role17',[['student','Student'],['visitor','Visitor'],['parent','Parent']],role(),'')+rows(pins())+'</div>'
   if(id==='recent')item.innerHTML+='<div class="row17">'+(s.resume17?.()?b('resume17','Resume unfinished trip'):'')+(last?b('go:'+last.id,name(last)):'')+'</div>'
   if(id==='map')item.innerHTML+='<div class="row17">'+picker('quickPlace17',last?.id||8,'')+b('quick17','Directions')+b('split17',o.split?'Hide map':'Show map')+'</div>'+(o.split?'<div class="grid16"><canvas id="mapPreview17" width="680" height="355" tabindex="0" aria-label="Map preview. Use the place selector to choose a place."></canvas><div id="previewInfo17"></div></div>':'')
   if(id==='day'){
    const pool=places.filter(p=>p.photos?.length)
    if(!pool.length)continue
    const photo=pool[Math.floor(Date.now()/86400000)%pool.length]
    item.innerHTML+='<button class="daily17" data-a16="go:'+photo.id+'"><img loading="lazy" src="'+photoURL(photo.photos[0])+'" alt="">'+esc(name(photo))+' ↗</button>'
   }
   w.append(item)
   item.ondragstart=e=>{e.dataTransfer.setData('application/x-widget',id)}
   item.ondragover=e=>{if(e.dataTransfer.types.includes('application/x-widget'))e.preventDefault()}
   item.ondrop=e=>{e.preventDefault();const src=e.dataTransfer.getData('application/x-widget');if(order().includes(src))move(src,order().indexOf(id))}
  }
  if($('role17')){$('role17').setAttribute('aria-label','Dashboard mode');$('role17').onchange=e=>{o.role=e.target.value;updated()}}
  if($('quickPlace17')){
   const select=$('quickPlace17')
   select.setAttribute('aria-label','Quick destination')
   select.onchange=()=>{
    const canvas=$('mapPreview17')
    if(!canvas)return
    const p=at(select.value),v=chart(canvas,data)
    places.forEach(x=>v.dot(center(x),'#166861',4))
    v.dot(center(p),'#c23f26',10)
    canvas.onclick=e=>{
     const q=v.world([e.offsetX*canvas.width/canvas.clientWidth,e.offsetY*canvas.height/canvas.clientHeight])
     select.value=places.slice().sort((a,b)=>dist(q,center(a))-dist(q,center(b)))[0].id;select.onchange()
    }
    $('previewInfo17').innerHTML='<h3>'+esc(name(p))+'</h3><p>'+esc(p.description||p.kind)+'</p>'+b('go:'+p.id,'Explore')+b('doors17:'+p.id,'Compare gates')
   }
   select.onchange()
  }
 }
 function move(src,i){
  const a=order().slice()
  a.splice(a.indexOf(src),1);a.splice(Math.max(0,Math.min(i,a.length)),0,src)
  options().order=a;updated()
 }
 actions.quick17=()=>run('go:'+$('quickPlace17').value)
 actions.split17=()=>{options().split=!options().split;updated()}
 const hotspot=document.createElement('button')
 hotspot.id='hot17';hotspot.type='button';hotspot.setAttribute('aria-label','Explore the place in this photograph');hotspot.textContent='＋'
 hero.after(hotspot)
 const currentPhoto=()=>hero.src===heroSource?at(8):places.find(p=>p.photos?.some(n=>photoURL(n)===hero.src))
 const pin=()=>hotspot.hidden=!currentPhoto()||!$('fly17').hidden
 const mediaObserver=new MutationObserver(pin)
 mediaObserver.observe(hero,{attributes:true,attributeFilter:['src']})
 mediaObserver.observe($('fly17'),{attributes:true,attributeFilter:['hidden']})
 hotspot.onclick=()=>{const p=currentPhoto();if(p)show('pin16',p)}
 for(const card of home.querySelectorAll('[data-school]')){
  const group=card.querySelector('b').textContent
  const p=places.find(p=>p.name===group&&p.photos?.length)
  if(!p)continue
  const preview=()=>card.style.setProperty('--photo17','url("'+photoURL(p.photos[0])+'")')
  if(!api.pack?.scene)preview()
  else for(const type of ['pointerenter','focus'])card.addEventListener(type,preview,{once:true})
 }
 pages.custom17=['Personalise dashboard',c=>{
  const o=options()
  let intro={}
  try{intro=JSON.parse(localStorage.getItem('atlas.welcome17'))||{}}catch{}
  c.innerHTML='<div class="grid16">'+sel('layout17',[['compact','Compact'],['tiles','Two columns'],['focus','Focus']],o.layout||'compact','Layout')+sel('mode17',[['visitor','Visitor'],['parent','Parent'],['student','Student']],role(),'Mode')+sel('skin17',[['lagoon','Lagoon'],['dawn','Sunrise'],['night','Midnight']],intro.skin,'Welcome theme')+sel('time17',[0,3,5,10,15,20].map(n=>[n,n?n+' seconds':'Skip welcome']),intro.seconds??10,'Welcome duration')+'</div><h3>Widgets</h3>'+order().map((id,i)=>'<div class="row17"><label><input data-item17="'+id+'" type="checkbox" '+((o.off||[]).includes(id)?'':'checked')+'> '+parts[id]+'</label>'+b('move17:'+id+'-u','↑')+b('move17:'+id+'-d','↓')+'</div>').join('')+'<h3>Quick actions</h3><div class="tiles16" id="actions17"></div><div class="row17"><button class="solid16" id="save17">Save changes</button>'+b('custom','Name & cards')+b('introPreview17','Preview welcome')+'</div>'
  $('mode17').onchange=()=>{
   const k=$('mode17').value,chosen=o.shortcuts?.[k]||modes[k]
   $('actions17').innerHTML=[...shortcuts].map(([id,title])=>'<label><input type="checkbox" data-short17="'+id+'" '+(chosen.includes(id)?'checked':'')+'> '+title+'</label>').join('')
  }
  $('mode17').onchange()
  const commit=()=>{
   o.layout=$('layout17').value;o.role=$('mode17').value
   o.off=[...c.querySelectorAll('[data-item17]:not(:checked)')].map(el=>el.dataset.item17)
   o.shortcuts??={};o.shortcuts[o.role]=[...c.querySelectorAll('[data-short17]:checked')].map(el=>el.dataset.short17)
   if(!guest())try{localStorage.setItem('atlas.welcome17',JSON.stringify({seconds:+$('time17').value,skin:$('skin17').value}))}catch{}
   updated()
  }
  actions.move17=value=>{commit();const [id,dir]=value.split('-');move(id,order().indexOf(id)+(dir==='u'?-1:1));show('custom17')}
  actions.introPreview17=()=>{
   const splash=$('splash13'),duration=+$('time17').value
   if(!duration)return
   const preview=splash.cloneNode(true)
   preview.hidden=false;preview.dataset.skin=$('skin17').value;preview.style.setProperty('--wait17',duration+'s')
   for(const el of preview.querySelectorAll('[id]'))el.removeAttribute('id')
   preview.removeAttribute('id');preview.className='welcome17'
   c.append(preview)
   const end=()=>preview.remove()
   preview.querySelector('button').onclick=end;preview.querySelector('span').textContent='Preview'
   setTimeout(end,duration*1000)
  }
  $('save17').onclick=()=>{commit();show('personal')}
 }]
 let guide
 actions.learn17=()=>{
  close()
  if(home.hidden){
   const back=new MutationObserver(()=>{
    if(home.hidden)return
    back.disconnect()
    actions.learn17()
   })
   back.observe(home,{attributes:true,attributeFilter:['hidden']})
   $('homeButton').click()
   return
  }
  guide?.()
  const tips=[['.search16','Search places, tools and institution websites.'],['#hot17','Open the place shown in the photograph.'],['#homeControls','Choose your language or personalise the homepage.'],['#schools','Building guides are in preparation. Use Explore campus for outdoor routes.'],['#exploreCampus','Choose your start and destination here.']]
  let i=0,active
  const card=document.createElement('div');card.id='coach17';home.append(card)
  const escKey=e=>{if(e.key==='Escape')guide()}
  guide=()=>{active?.classList.remove('ring17');card.remove();document.removeEventListener('keydown',escKey);guide=null}
  document.addEventListener('keydown',escKey)
  function advance(){
   active?.classList.remove('ring17')
   if(i>=tips.length)return guide()
   const [selector,text]=tips[i++];active=home.querySelector(selector)
   if(!active?.offsetWidth)return advance()
   active.classList.add('ring17');active.scrollIntoView({block:'center'})
   card.innerHTML='<strong>'+i+' / 5</strong> '+text+'<div><button>Next</button><button>End tour</button></div>'
   card.querySelector('button').onclick=advance;card.querySelector('button:last-child').onclick=guide;card.querySelector('button').focus({preventScroll:true})
  }
  advance()
 }
 s.refresh17=render
 new MutationObserver(()=>{if(home.hidden)guide?.();else render()}).observe(home,{attributes:true,attributeFilter:['hidden']})
 render()
}
