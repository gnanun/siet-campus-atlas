export function toolbar(api,open){
 const $=id=>document.getElementById(id)
 const {s}=api
 const more=$('others'),menu=$('otherMenu'),directory=$('directory'),find=$('findPlace')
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
 return ()=>pop()
}
