import {campusGroups} from '../../institutions/catalog.mjs'
import {toolbar} from '../../explore-campus/components/toolbar.mjs'
export {campusGroups}

export function portal({api,open}){
 const {s,map,photoURL}=api
 const $=id=>document.getElementById(id)
 const home=$('campusHome')
 $('heroPhoto').src=photoURL(14)
 $('schools').innerHTML=campusGroups.map(([title,hint,,path],i)=>
  '<article class="school" data-school="'+i+'" aria-disabled="true"><i><svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" aria-hidden="true"><path d="'+path+'"/></svg></i><div><b>'+title+'</b><small>'+hint+'</small></div><span class="soon">Coming soon</span></article>'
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
   $('routeBar').focus({preventScroll:true})
   api.twin()?.resize();map.draw()
  }
  try{sessionStorage.setItem('atlasSurface',visible?'home':'map')}catch{}
 }
 s.reveal=()=>{pop();if(!home.hidden)change(false)}
 $('homeButton').onclick=()=>change(true)
 $('exploreCampus').onclick=()=>change(false)
 addEventListener('hashchange',()=>{if(location.hash)change(false)})
 let resume=false
 try{resume=performance.getEntriesByType('navigation')[0]?.type==='reload'&&sessionStorage.getItem('atlasSurface')==='map'}catch{}
 const deep=location.hash.length>1||new URLSearchParams(location.search).get('view')==='map'
 change(!(deep||resume))
 const finish=()=>{$('splash13').hidden=true}
 if(deep||resume)finish();else setTimeout(finish,s.reduced?150:950)
}
