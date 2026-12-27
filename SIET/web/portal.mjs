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
export function portal(ctx){
 const {api,open,at,btn,actions}=ctx,{s,state,name,esc,places,map,photoURL}=api
 const $=id=>document.getElementById(id)
 const icon=path=>'<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" aria-hidden="true"><path d="'+path+'"/></svg>'
 const home=$('campusHome'),grid=$('schools'),input=$('homeSearch'),hero=$('heroPhoto')
 hero.src=photoURL(14)
 const aside=$('campusPanel'),collapse=$('panelToggle')
 function layout(){
  if(state().view3)api.twin()?.resize()
  map.draw()
 }
 function sidebar(show){
  document.body.classList.toggle('folded',!show);aside.hidden=!show
  collapse.setAttribute('aria-expanded',String(show))
  collapse.setAttribute('aria-label',show?'Close sidebar':'Open sidebar');layout()
 }
 collapse.onclick=()=>sidebar(aside.hidden)
 s.reveal=()=>{if(!home.hidden)change(false);else if(aside.hidden)sidebar(true)}
 const mapItems=[...document.querySelectorAll('body > header,body > aside,body > footer,body > nav,#plan,#viewport')]
 function change(visible){
  home.hidden=!visible
  document.body.classList.toggle('atHome',visible)
  for(const e of mapItems)e.inert=visible
  if(!visible){sidebar(true);collapse.focus({preventScroll:true})}
  else{home.scrollTop=0;home.focus({preventScroll:true})}
  try{sessionStorage.setItem('atlasSurface',visible?'home':'map')}catch{}
 }
 function show(){
  input.value='';cards();change(true)
 }
 function cards(){
  $('groupDetail').hidden=true;grid.hidden=false
  const q=input.value.trim().toLowerCase()
  grid.innerHTML=campusGroups.map(([title,hint,ids,path],i)=>{
   const values=ids.map(at).filter(Boolean)
   if(!values.length||![title,hint,...values.flatMap(p=>[p.name,p.alias,p.hindi,p.kn])].join(' ').toLowerCase().includes(q))return ''
   return '<button class="school" data-school="'+i+'"><i>'+icon(path)+'</i><span><b>'+title+'</b><small>'+hint+'</small></span><em>↗</em></button>'
  }).join('')||'<p>No directory matches. Try a college, hostel or gate.</p>'
 }
 function detail(i){
  const [label,,ids]=campusGroups[i],box=$('groupDetail')
  box.hidden=false;grid.hidden=true
  box.innerHTML='<button id="allGroups">← All groups</button><h2>'+label+'</h2>'+ids.map(at).filter(Boolean).map(p=>
   '<article><b>'+esc(name(p))+'</b><div><button data-locate="'+p.id+'">Directions ↗</button>'+(p.kind==='building'?'<button data-levels="'+p.id+'">Floor studio</button>':'')+'</div></article>').join('')+
   '<p>Directions lead to estimated outdoor approaches. Floor studio opens your saved diagram or an empty workspace.</p>'
  $('allGroups').onclick=()=>{input.value='';cards()}
  box.scrollIntoView({block:'nearest'})
 }
 home.onclick=e=>{
  const b=e.target.closest('button')
  if(!b)return
  const d=b.dataset
  if(d.school!=null)detail(+d.school)
  if(d.locate){change(false);api.choose(at(d.locate))}
  if(d.levels)ctx.floors(at(d.levels))
  if(d.page)open(d.page)
 }
 input.oninput=cards
 $('homeButton').onclick=show
 $('exploreCampus').onclick=()=>change(false)
 $('homeTools').onclick=()=>open()
 $('homeMap').onclick=()=>change(false)

 addEventListener('hashchange',()=>{if(location.hash)change(false)})
 let resume=false
 try{resume=performance.getEntriesByType('navigation')[0]?.type==='reload'&&sessionStorage.getItem('atlasSurface')==='map'}catch{}
 const deep=location.hash.length>1||new URLSearchParams(location.search).get('view')==='map'
 if(resume||deep)change(false);else show()
 const finish=()=>{$('splash13').hidden=true}
 if(deep||resume)finish();else setTimeout(finish,s.reduced?150:950)
 return {change,show}
}
