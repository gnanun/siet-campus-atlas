export const campusGroups=[
 ['Engineering','SIET, Polytechnic & MBA',[8,7,9],'M2 9l10-6 10 6-10 6z M6 12v5q6 5 12 0v-5 M22 9v7'],
 ['Medical','Medical College',[21],'M5 3v6a5 5 0 0 0 10 0V3M3 3h4m6 0h4m-7 11v2a5 5 0 0 0 10 0v-3m0 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4'],
 ['Hospital','Hospital & research centre',[3],'M5 21V4h14v17M2 21h20M12 7v6m-3-3h6M10 21v-4h4v4'],
 ['Allied Health Sciences','AHS',[15],'M10 3h4m-4 0v7l-6 9q-1 2 2 2h12q3 0 2-2l-6-9V3M7 15h10'],
 ['Nursing','Nursing College',[13],'M12 21L3 12C-2 4 7 1 12 7c5-6 14-3 9 5z M4 12h5l2-3 2 6 2-3h5'],
 ['Industrial Training','ITI',[14],'M2 21V10l6 4v-4l6 4V3h5l2 18zM6 18h1m4 0h1m4 0h1'],
 ['Hostels & dining','Residences, mess & canteen',[10,12,20,23,11,17,5],'M3 20V5m0 13h18v-5a3 3 0 0 0-3-3h-7v8m10 0v2M6 13h2V9H6z'],
 ['Staff quarters','North, West & Staff Quarters',[18,19,22],'M2 11l10-8 10 8M5 9v12h14V9M10 21v-7h4v7'],
 ['Sports & outdoors','Grounds, park & landmarks',[2,6,16,31,27,35,1],'M12 3l-7 9h3l-5 6h18l-5-6h3zM12 18v4'],
 ['Gates & parking','Campus access',[32,33,4],'M3 21V5l18-2v18M3 9h18M8 21v-6h8v6']
]
export function portal({api,open}){
 const {s,map,photoURL}=api
 const $=id=>document.getElementById(id)
 const home=$('campusHome'),more=$('others'),menu=$('otherMenu'),directory=$('directory'),find=$('findPlace')
 $('heroPhoto').src=photoURL(14)
 $('schools').innerHTML=campusGroups.map(([title,hint,,path],i)=>
  '<article class="school" data-school="'+i+'" aria-disabled="true"><i><svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" aria-hidden="true"><path d="'+path+'"/></svg></i><div><b>'+title+'</b><small>'+hint+'</small></div><span class="soon">Coming soon</span></article>'
 ).join('')
 function pop(which){
  for(const [control,panel] of [[more,menu],[find,directory]]){
   panel.hidden=panel!==which
   control.setAttribute('aria-expanded',String(!panel.hidden))
  }
  if(which===directory){api.refreshPlaces();$('query').focus()}
 }
 s.browse=()=>pop(directory)
 s.dismiss=()=>pop()
 more.onclick=()=>pop(menu.hidden?menu:null)
 find.onclick=()=>pop(directory.hidden?directory:null)
 $('dismissPlaces').onclick=()=>{pop();find.focus()}
 menu.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b)return
  pop()
  if(b.dataset.open)open(b.dataset.open)
  if(!document.querySelector('dialog[open]'))more.focus({preventScroll:true})
 })
 document.addEventListener('pointerdown',e=>{
  if(!e.target.closest('#directory,#otherMenu,#findPlace,#others'))pop()
 })
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&(!menu.hidden||!directory.hidden)){
   const target=menu.hidden?find:more
   pop();target.focus()
  }
 })
 const toggle=$('sheetToggle')
 toggle.onclick=()=>api.expandTrip($('tripContent').hidden)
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
