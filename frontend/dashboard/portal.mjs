import {campusGroups} from '../../institutions/catalog.mjs'
import {toolbar} from '../../explore-campus/components/toolbar.mjs'
export {campusGroups}

export function portal({api,open}){
 const {s,map}=api
 const $=id=>document.getElementById(id)
 const home=$('campusHome')
 $('schools').innerHTML=campusGroups.map(([title,hint,,path],i)=>
  '<button class="school" type="button" data-school="'+i+'" aria-haspopup="dialog" aria-controls="guideSoon"><i><svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" aria-hidden="true"><path d="'+path+'"/></svg></i><span><b>'+title+'</b><small>'+hint+'</small></span><span class="soon">Coming soon</span></button>'
 ).join('')
 const pop=toolbar(api,open)
 const controls=document.querySelectorAll('body > header,body > aside,body > footer,body > nav,#plan,#viewport,#otherMenu,#directory')
 function change(visible){
  pop()
  home.hidden=!visible
  document.body.classList.toggle('atHome',visible)
  for(const e of controls)e.inert=visible
  if(visible){home.scrollTop=0;home.focus({preventScroll:true})}
  else{
   api.loadScene()
   $('routeBar').focus({preventScroll:true})
   api.twin()?.resize();map.draw()
  }
  try{sessionStorage.setItem('atlasSurface',visible?'home':'map')}catch{}
 }
 const mark=(surface,add=false,url=location.href)=>{
  try{history[add?'pushState':'replaceState']({...history.state,atlas:surface},'',url)}catch{}
 }
 function enter(){
  if(!home.hidden){mark('map',true,'#campus');change(false)}
  else pop()
 }
 s.reveal=enter
 $('homeButton').onclick=()=>{
  if(history.state?.atlas==='map')history.back()
  else {mark('home');change(true)}
 }
 $('exploreCampus').onclick=enter
 $('findEngineering').onclick=()=>{enter();api.choose(api.places.find(p=>p.id===8))}
 const guide=$('guideSoon')
 $('schools').onclick=e=>{
  const card=e.target.closest('[data-school]')
  if(!card)return
  const [title,hint]=campusGroups[Number(card.dataset.school)]
  $('guideTitle').textContent=title+' · Coming soon'
  $('guideText').textContent=hint+'. This guide is in preparation. You can already find outdoor routes on the campus map.'
  guide.showModal()
 }
 $('guideMap').onclick=()=>{guide.close();enter()}
 $('guideBack').onclick=()=>guide.close()
 const policies=$('policies')
 for(const trigger of document.querySelectorAll('[data-policy]'))trigger.onclick=()=>{
  $('policyTitle').textContent=trigger.textContent
  for(const part of policies.querySelectorAll('[data-notice]'))part.hidden=part.dataset.notice!==trigger.dataset.policy
  policies.showModal();policies.scrollTop=0
 }
 for(const dialog of [guide,policies])dialog.addEventListener('click',e=>{
  if(e.target!==dialog)return
  const r=dialog.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
 })
 addEventListener('popstate',e=>{
  for(const d of document.querySelectorAll('dialog[open]'))d.close()
  change(e.state?.atlas!=='map'&&!location.hash)
 })
 addEventListener('hashchange',()=>{if(location.hash){mark('map');change(false)}})
 let resume=false
 try{resume=performance.getEntriesByType('navigation')[0]?.type==='reload'&&sessionStorage.getItem('atlasSurface')==='map'}catch{}
 const deep=location.hash.length>1||new URLSearchParams(location.search).get('view')==='map'
 if((deep||resume)&&history.state?.atlas!=='map'){
  const original=location.href,base=new URL(original)
  base.hash='';base.searchParams.delete('view')
  mark('home',false,base.href);mark('map',true,original)
 }else if(!history.state?.atlas)mark('home')
 s.lite17=!!api.pack?.lite||new URLSearchParams(location.search).has('lite')
 change(!(deep||resume||history.state?.atlas==='map'))
 const splash=$('splash13')
 let timer,tick,seen=false,seconds=10
 try{
  const settings=JSON.parse(localStorage.getItem('atlas.welcome17')||'{}')
  if([0,3,5,10,15,20].includes(settings.seconds))seconds=settings.seconds
  splash.dataset.skin=settings.skin||'lagoon'
 }catch{}
 splash.style.setProperty('--wait17',seconds+'s')
 try{seen=sessionStorage.getItem('intro17')==='seen'}catch{}
 const finish=()=>{
  clearTimeout(timer);clearInterval(tick);splash.hidden=true;home.inert=false
  try{sessionStorage.setItem('intro17','seen')}catch{}
 }
 if(deep||resume||seen||!seconds)finish()
 else{
  home.inert=true
  const start=performance.now()
  const draw=()=>{$('wait16').textContent='Opening campus in '+Math.max(1,seconds-Math.floor((performance.now()-start)/1000))+' s'}
  draw();tick=setInterval(draw,250);timer=setTimeout(finish,seconds*1000)
  $('skipWelcome').onclick=finish
  $('skipWelcome').focus({preventScroll:true})
 }
}
