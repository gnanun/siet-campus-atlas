// The gallery stays photo-only. The home reel also includes a silent model flyover.
export function campusReel({hero,home,pool,pic,label,actions,api,$}){
 const frame=hero.parentElement,video=$('fly17'),motion=matchMedia('(prefers-reduced-motion: reduce)')
 const slides=pool.map((_,i)=>i)
 const icon=path=>'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" aria-hidden="true">'+path+'</svg>'
 const photoIcon=icon('<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.5"/><path d="m4 18 5-5 3 3 4-5 5 6"/>')
 const play=icon('<path fill="currentColor" d="m7 4 12 8-12 8Z"/>'),pause=icon('<path stroke-width="4" d="M8 6v12M16 6v12"/>')
 if(pool.length===1)return {photo:()=>0,stepPhoto(){}}
 if(video.dataset.clip&&video.canPlayType('video/webm; codecs="vp9"'))slides.splice(2,0,-1)
 frame.insertAdjacentHTML('beforeend','<span id="clipTag" hidden>3D campus flyover</span><section class="slide16">'+
  '<button data-a16="gallery" id="slideNum" aria-label="Photo gallery">'+photoIcon+'</button>'+
  '<button data-a16="prev" aria-label="Previous photo">'+icon('<path d="m15 6-6 6 6 6"/>')+'</button>'+
  '<button id="autoSlide"></button>'+
  '<button data-a16="next" aria-label="Next photo">'+icon('<path d="m9 6 6 6-6 6"/>')+'</button></section>')
 const toggle=$('autoSlide')
 let slide=0,photo=0,paused=motion.matches||api.s.reduced,visible=false,timer,zoom,drag
 const active=()=>visible&&!home.hidden&&!home.inert&&!document.hidden&&!document.querySelector('dialog[open]')&&$('splash13').hidden
 function controls(){
  const key=paused?'Play slideshow':'Pause slideshow'
  toggle.dataset.uiLabel=key
  toggle.title=api.t(key)
  toggle.setAttribute('aria-label',toggle.title)
  toggle.innerHTML=paused?play:pause
 }
 function sync(){
  clearTimeout(timer)
  if(paused||!active()){zoom?.pause();video.pause();return}
  if(slides[slide]===-1){
   video.muted=true
   video.play().catch(e=>{if(e.name!=='AbortError'&&!paused&&active()&&slides[slide]===-1)skipClip()})
   timer=setTimeout(()=>show(slide+1),9500)
  }else{
   zoom?.play()
   timer=setTimeout(()=>show(slide+1),5500)
  }
 }
 function skipClip(){
  if(slides[slide]!==-1)return
  slides.splice(slide,1)
  show(slide)
 }
 function show(index){
  slide=(index+slides.length)%slides.length
  const clip=slides[slide]===-1
  zoom?.cancel();zoom=null
  video.pause()
  if(video.readyState)video.currentTime=0
  video.hidden=$('clipTag').hidden=!clip
  if(clip){
   if(!video.src){video.preload='auto';video.src=video.dataset.clip}
   video.poster=hero.src
  }else{
   photo=slides[slide]
   hero.src=pic(pool[photo]);hero.alt=label(pool[photo])
   if(!motion.matches&&!api.s.reduced){
    const dir=photo%2?1:-1
    zoom=hero.animate([{transform:'scale(1.035) translateX('+dir+'%)'},{transform:'scale(1.11) translateX('+(-dir)+'%)'}],{duration:6100,fill:'both',easing:'ease-in-out'})
    zoom.pause()
    if(!paused&&active())hero.animate([{opacity:.45},{opacity:1}],{duration:440})
   }
  }
  sync()
 }
 actions.prev=()=>show(slide-1)
 actions.next=()=>show(slide+1)
 toggle.onclick=()=>{paused=!paused;controls();sync()}
 video.onended=()=>{if(!paused&&active()&&!video.hidden)actions.next()}
 video.onerror=skipClip
 frame.addEventListener('pointerdown',e=>{drag=e.isPrimary&&!e.target.closest('button')?[e.clientX,e.clientY]:null})
 frame.addEventListener('pointerup',e=>{
  if(!drag)return
  const dx=e.clientX-drag[0],dy=e.clientY-drag[1]
  drag=null
  if(Math.abs(dx)>Math.max(40,Math.abs(dy)*1.5))show(slide+(dx<0?1:-1))
 })
 frame.onpointercancel=()=>{drag=null}
 motion.addEventListener?.('change',()=>{if(motion.matches){paused=true;controls();sync()}})
 document.addEventListener('visibilitychange',sync)
 const visibility=new MutationObserver(sync)
 for(const element of [home,$('splash13'),...document.querySelectorAll('dialog')]){
  visibility.observe(element,{attributes:true,attributeFilter:['hidden','inert','open']})
 }
 new IntersectionObserver(([entry])=>{visible=entry.intersectionRatio>=.25;sync()},{threshold:.25}).observe(frame)
 controls();show(0)
 return {photo:()=>photo,stepPhoto:dir=>show(slides.indexOf((photo+dir+pool.length)%pool.length))}
}
