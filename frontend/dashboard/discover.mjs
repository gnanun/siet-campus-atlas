import {campusGroups} from './portal.mjs'
import {center,dist} from '../../explore-campus/navigation/route.mjs'

export function discover({api,at,user,links,button:b,actions,pages,show,close,pref,save,$,search,tools}){
 const {s,places,name,photoURL,esc,languageCode}=api
 const home=$('campusHome'),hero=$('heroPhoto'),original=hero.src
 const pool=[null,...(api.pack?.edition&&!Object.keys(api.pack.photos).length?[]:Array.from({length:25},(_,i)=>i+1).filter(i=>i!==11&&i!==24))]
 const label=n=>n===null?'Engineering entrance':places.filter(p=>p.photos?.includes(n)).map(name).join(' · ')||'Campus photograph '+n
 const pic=n=>n===null?original:photoURL(n)
 let slide=0,grouped=false
 const byName=(a,b)=>name(a).localeCompare(name(b))
 const groups=campusGroups.map(([title,hint,ids])=>({title,hint,items:ids.map(at).filter(Boolean)}))
 const sites=[...$('siteFooter').querySelectorAll('a[href^="https:"]')].map(a=>[a.innerText.replace(/↗.*/,'').trim(),a.href])
 function favourite(id){
  const u=user(),n=Number(id)
  u.favs=u.favs.includes(n)?u.favs.filter(x=>x!==n):[...u.favs,n]
  save();shortcuts()
 }
 const mini=items=>items.filter(Boolean).slice(0,5).map(p=>b('go:'+p.id,name(p))).join('')
 function shortcuts(){
  const u=user(),p=pref()
  $('homeDiscover').innerHTML='<div class="quick16">'+b('engineering','Engineering ↗','primary16')+b('find','Directory')+b('stats','Campus at a glance')+b('intro','First visit?')+b('whats','New in V16')+'</div>'+
   (u.favs.length?'<div class="quick16"><b>Favourites</b>'+mini(u.favs.map(at))+'</div>':'')+
   (u.history.length?'<div class="quick16"><b>Recent</b>'+mini(u.history.map(at))+'</div>':'')
  const hr=new Date().getHours(),greeting=hr<12?'Good morning':hr<17?'Good afternoon':'Good evening'
  home.querySelector('.hero13 small').textContent=p.nickname?greeting+', '+p.nickname:'TUMAKURU  /  CAMPUS ATLAS'
  home.dataset.mode=p.dark?'night':'day'
  $('hl16').value=languageCode()
  $('homeMode').textContent=p.dark?'☀':'☾'
  $('homeMode').title=p.dark?'Light theme':'Dark theme'
  for(const card of home.querySelectorAll('[data-school]')){
   const i=+card.dataset.school
   card.hidden=!!p.hidden?.includes(i)
   card.style.order=p.first===i?'-1':'0'
  }
 }
 $('homeControls').innerHTML='<button data-a16="find" class="search16" aria-label="Search campus">⌕ <span>Search campus & tools</span></button><select aria-label="Dashboard language" id="hl16"><option value="en">EN</option><option value="kn">ಕನ್ನಡ</option><option value="hi">हिन्दी</option></select><button id="homeMode" aria-label="Toggle dashboard theme"></button><button data-a16="custom" aria-label="Customise dashboard">⚙</button>'
 $('homeMode').onclick=()=>{pref().dark=!pref().dark;save();shortcuts()}
 $('hl16').onchange=e=>{api.language(e.target.value);shortcuts()}
 hero.insertAdjacentHTML('afterend','<section class="slide16"><button data-a16="prev" aria-label="Previous photo">‹</button><button data-a16="gallery" id="slideNum">1 / '+pool.length+'</button><button data-a16="next" aria-label="Next photo">›</button></section>')
 if(pool.length===1)hero.parentElement.querySelector('.slide16').hidden=true
 function set(i){
  slide=(i+pool.length)%pool.length;hero.src=pic(pool[slide]);hero.alt=label(pool[slide])
  hero.classList.toggle('archive',slide!==0)
  $('slideNum').textContent=(slide+1)+' / '+pool.length
 }
 actions.prev=()=>set(slide-1);actions.next=()=>set(slide+1)
 pages.gallery=['Campus photographs',c=>{
  const display=()=>{
   c.innerHTML='<img class="lightbox16" alt="'+esc(label(pool[slide]))+'" src="'+pic(pool[slide])+'"><div class="quick16"><button id="prev16">←</button><b>'+(slide+1)+' / '+pool.length+' · '+esc(label(pool[slide]))+'</b><button id="next16">→</button><button id="full16">Full screen</button></div>'
   $('prev16').onclick=()=>{actions.prev();display()}
   $('next16').onclick=()=>{actions.next();display()}
   $('full16').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else c.classList.contains('expanded16')?c.classList.remove('expanded16'):c.requestFullscreen?c.requestFullscreen().catch(()=>c.classList.add('expanded16')):c.classList.add('expanded16')}
  }
  const key=e=>{if(e.key==='ArrowRight')$('next16').click();if(e.key==='ArrowLeft')$('prev16').click()}
  display();document.addEventListener('keydown',key)
  return ()=>document.removeEventListener('keydown',key)
 }]
 pages.custom=['Your dashboard',c=>{
  const p=pref()
  c.innerHTML='<label>Greeting name<input maxlength="28" id="nickname16" value="'+esc(p.nickname||'')+'"></label><label>First card<select id="first16">'+groups.map((g,i)=>'<option value="'+i+'" '+(p.first===i?'selected':'')+'>'+esc(g.title)+'</option>').join('')+'</select></label><div class="grid16">'+groups.map((g,i)=>'<label><input type="checkbox" value="'+i+'" '+(!p.hidden?.includes(i)?'checked':'')+'> '+esc(g.title)+'</label>').join('')+'</div><button class="solid16" id="saveHome">Save dashboard</button>'
  $('saveHome').onclick=()=>{p.nickname=$('nickname16').value.trim();p.first=+$('first16').value;p.hidden=[...c.querySelectorAll('input:not(:checked)[type=checkbox]')].map(e=>+e.value);save();shortcuts();close()}
 }]
 pages.intro=['Your first visit',c=>{
  const tips=[['Choose your starting point','Allow location outdoors or choose Engineering Entrance or Medical Entrance in From.'],['Pick a destination','Search by name, use the directory or tap a building. Approaches are estimated.'],['Preview your trip','Compare the routes, step through turns and check access before you leave.']]
  let i=0
  function page(){c.innerHTML='<p>Step '+(i+1)+' of 3</p><h3>'+tips[i][0]+'</h3><p>'+tips[i][1]+'</p><button class="solid16" id="tutorialNext">'+(i===2?'Explore campus':'Next →')+'</button>'
   $('tutorialNext').onclick=()=>{if(++i===3){close();s.reveal()}else page()}}
  page()
 }]
 pages.whats=['New in V16',c=>{c.innerHTML='<p>Explore the campus in photos, browse the building directory, save journeys in collections and rehearse turns. The GPS assistant can check permissions before you travel.</p><div class="quick16">'+b('find','Search the campus')+b('gallery','Photo gallery')+b('intro','Take a tour')+'</div>'}]
 pages.stats=['Campus at a glance',c=>{
  const buckets=[['Destinations',places],['Buildings',places.filter(p=>p.kind==='building')],['Gates',places.filter(p=>p.kind==='gate')],['Saved',user().favs.map(at).filter(Boolean)]]
  c.innerHTML='<div class="metrics16">'+buckets.map(([k,v],i)=>'<button data-bucket="'+i+'">'+k+'<b>'+v.length+'</b></button>').join('')+'</div><div id="bucket16"></div>'
  const view=i=>$('bucket16').innerHTML=mini(buckets[i][1])+(buckets[i][1].length>5?b('find','Full directory'):'')||'No saved places yet'
  c.onclick=e=>{const node=e.target.closest('[data-bucket]');if(node)view(+node.dataset.bucket)}
  view(1)
 }]
 pages.engineering=['Engineering · SIET',c=>{
  c.innerHTML='<img class="wide16" src="'+original+'" alt="SIET entrance"><div class="quick16">'+mini([8,7,9,32].map(at))+b('engWalk','Gate to Engineering')+b('tool:floors','Floor studio')+'</div><p>Library directions end at the Engineering building. The room is unverified.</p>'+sites.slice(0,2).map(([label,url])=>'<a class="link16" href="'+url+'" rel="noreferrer" target="_blank">'+esc(label)+' ↗</a>').join('')
 }]
 actions.engWalk=()=>{close();s.reveal();api.manual(at(32),at(8))}
 const mark=(text,q)=>{
  const i=text.toLocaleLowerCase().indexOf(q)
  return !q||i<0?esc(text):esc(text.slice(0,i))+'<mark>'+esc(text.slice(i,i+q.length))+'</mark>'+esc(text.slice(i+q.length))
 }
 function clusters(list){
  const out=[]
  for(const p of list){
   const g=out.find(x=>dist(x.point,center(p))<80)
   if(g)g.items.push(p);else out.push({point:center(p),items:[p]})
  }
  return out
 }
 pages.find=['Search campus',c=>{
  c.innerHTML='<input id="search16" type="search" placeholder="Places, tools or websites" aria-label="Search campus and tools"><div class="quick16" id="searchModes"><button data-group="az">A–Z</button><button data-group="groups">Institution</button><button data-group="map">Map</button><button data-group="tools">Tools</button><button data-group="sites">Websites</button></div><div id="results16"></div>'
  let mode=grouped?'groups':'az'
  function refresh(){
   const input=$('search16'),q=input.value.trim().toLowerCase(),result=$('results16')
   const list=search(places,q).sort(byName)
   const row=p=>{
    const n=p.photos?.[0]
    return '<div class="result16"><button data-a16="go:'+p.id+'">'+(n?'<img loading="lazy" alt="" src="'+photoURL(n)+'">':'<span>'+esc(name(p)[0])+'</span>')+'<span>'+mark(name(p),q)+'</span></button><button data-fav="'+p.id+'" aria-label="Favourite '+esc(name(p))+'" aria-pressed="'+user().favs.includes(p.id)+'">'+(user().favs.includes(p.id)?'★':'☆')+'</button></div>'
   }
   const section=(label,html)=>html?'<h3>'+esc(label)+'</h3>'+html:''
   const toolList=Object.entries(links).filter(([k,v])=>v.some(n=>String(n).toLowerCase().includes(q))).map(([k,v])=>b('tool:'+k,v[languageCode()==='kn'?1:languageCode()==='hi'?2:0])).join('')+Object.entries(pages).filter(([k,[v]])=>!['find','pin16','compare','blend17','parking17'].includes(k)&&(v.toLowerCase().includes(q)||api.t(v).toLowerCase().includes(q))).map(([k,[v]])=>b(k,v)).join('')
   const web=sites.filter(([n,url])=>(n+' '+url).toLowerCase().includes(q)).map(([n,url])=>'<a class="link16" href="'+url+'" target="_blank" rel="noreferrer">'+mark(n,q)+' ↗</a>').join('')
   let html=''
   if(mode==='az'){
    if(!q)html+=section('Recent',mini(user().history.map(at)))
    if(!q)html+='<div class="letters16">'+[...new Set(list.map(p=>name(p)[0].toUpperCase()))].map(l=>'<button data-letter16="'+list.findIndex(p=>name(p)[0].toUpperCase()===l)+'">'+esc(l)+'</button>').join('')+'</div>'
    html+=section('A–Z · '+list.length,list.map(row).join(''))
    if(q)html+=section('Tools',toolList)+section('Official websites',web)
   }else if(mode==='groups')html=groups.map(g=>section(g.title,g.items.filter(p=>list.includes(p)||g.title.toLowerCase().includes(q)).map(row).join(''))).join('')
   else if(mode==='tools')html=toolList
   else if(mode==='sites')html=web+(q?section('Search within an institution · opens Google',sites.filter(([,url],i)=>i!==1).map(([n,url])=>'<a class="link16" target="_blank" rel="noreferrer" href="https://www.google.com/search?q='+encodeURIComponent('site:'+new URL(url).hostname.replace(/^www\./,'')+' '+q)+'">'+esc(n)+' ↗</a>').join('')):'')
   else{
    const bins=clusters(list)
    html='<div class="cluster16"><svg viewBox="0 0 840 500" preserveAspectRatio="none">'+api.data.lines.map(line=>'<polyline fill="none" stroke="#629b91" stroke-width="5" points="'+line.join(' ')+'"/>').join('')+'</svg>'+bins.map((g,i)=>'<button data-bin="'+i+'" aria-label="'+esc(g.items.map(name).join(', '))+'" style="left:'+g.point[0]/8.4+'%;top:'+g.point[1]/5+'%">'+g.items.length+'</button>').join('')+'</div><div id="bin16">Select a group to see its places.</div>'
    result.onclick=e=>{if(e.target.dataset.bin)$('bin16').innerHTML=bins[+e.target.dataset.bin].items.map(row).join('')}
   }
   result.innerHTML=html||'<p>No matches. Try a short name.</p>'
   for(const el of c.querySelectorAll('[data-group]'))el.setAttribute('aria-pressed',el.dataset.group===mode)
  }
  c.onclick=e=>{
   if(e.target.dataset.letter16)c.querySelectorAll('.result16')[+e.target.dataset.letter16]?.scrollIntoView({block:'start'})
   if(e.target.dataset.group){mode=e.target.dataset.group;grouped=mode==='groups';refresh()}
   if(e.target.dataset.fav){favourite(e.target.dataset.fav);refresh()}
  }
  $('search16').oninput=refresh;refresh();$('search16').focus()
 }]
 shortcuts()
 new MutationObserver(()=>{if(!home.hidden)shortcuts()}).observe(home,{attributes:true,attributeFilter:['hidden']})
}
