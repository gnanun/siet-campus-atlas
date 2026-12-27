// The desktop deck uses the full map width. Narrow screens switch one group at a time.
export function manualDeck(main,t,access){
 const get=q=>main.querySelector(q)
 const make=(tag,cls,text)=>{
  const node=document.createElement(tag)
  node.className=cls
  if(text)node.textContent=text
  return node
 }
 const tabs=make('div','deckTabs')
 const put=(card,...nodes)=>{for(const n of nodes)if(n)card.append(n)}
 const deck=make('div','previewDeck')
 const summary=get('.routeSummary'),tracking=get('.tracking')
 const meta=make('section','placeCard')
 const options=make('section','choiceCard')
 const turn=make('section','turnCard')
 const actions=make('section','actionCard')
 const details=get('details:not(#issue)'),issue=get('#issue')
 const select=get('#gate')?.parentElement
 const gallery=get('.gallery')
 const routes=[...main.querySelectorAll('[data-path]')]
 const controls=get('.journeyControls')
 const steps=get('#steps')
 const warn=get('.warn')
 const facts=make('div','placeFacts')
 for(const n of [...main.childNodes]){
  if([summary,tracking,steps,details,issue,select,controls,gallery,...routes].includes(n)||n.id==='use'||n.id==='morePlace')continue
  facts.append(n)
 }
 const sub=summary.querySelector('small')
 if(sub){
  const parts=sub.textContent.split(' · ')
  if(parts.length>2){
   facts.prepend(make('p','',parts.slice(2).join(' · ')))
   sub.textContent=parts.slice(0,2).join(' · ')
  }
 }
 if(warn){
  const note=make('small','estimateNote'+(access?' important':''),access||t('Estimated approach')+' · '+t('Confirm access on site'))
  meta.append(note)
 }
 meta.prepend(summary)
 if(tracking)meta.append(tracking)
 put(options,select,...routes)
 const key=controls.querySelector('small')
 if(key)options.append(key)
 if(routes.length>1)routes[1].title=key?.textContent||''
 put(turn,steps)
 put(actions,...[...controls.children],get('#use'),get('#morePlace'),details,issue)
 details.querySelector('summary').after(facts)
 if(gallery.childElementCount)details.append(gallery)
 for(const item of [details,issue]){
  item.addEventListener('toggle',()=>{
   if(item.open){
    for(const other of [details,issue])if(other!==item)other.open=false
    item.scrollTop=0
   }
  })
  item.onkeydown=e=>{if(e.key==='Escape'){item.open=false;item.querySelector('summary').focus()}}
 }
 deck.append(meta,options,turn,actions)
 const sections=[['route','Route'],['choices','Options'],['turns','Turns'],['actions','Actions']]
 const show=k=>{
  deck.dataset.section=k
  for(const button of tabs.children)button.setAttribute('aria-pressed',String(button.dataset.section===k))
 }
 for(const [k,label] of sections){
  const b=make('button','',t(label))
  b.dataset.section=k;b.onclick=()=>show(k)
  if(k==='turns'&&!steps||k==='choices'&&!options.childElementCount)b.hidden=true
  tabs.append(b)
 }
 show('route')
 main.replaceChildren(tabs,deck)
}

export function turnPages(host,items,t){
 const group=document.createElement('div')
 group.className='turnPages'
 const bar=document.createElement('div')
 const title=document.createElement('span')
 title.textContent=t('Upcoming turns')
 bar.append(title)
 const body=document.createElement('ol')
 let start=0
 function page(at){
  start=at
  body.start=at+1
  body.innerHTML=items.slice(at,at+3).map(line=>'<li>'+line+'</li>').join('')
  back.disabled=!at;next.disabled=at+3>=items.length
  count.textContent=(1+Math.floor(at/3))+' / '+Math.ceil(items.length/3)
 }
 const control=(step,label,icon)=>{
  const b=document.createElement('button')
  b.setAttribute('aria-label',t(label));b.textContent=icon
  b.onclick=()=>page(start+step)
  return b
 }
 const count=document.createElement('small')
 const back=control(-3,'Previous turns','‹'),next=control(3,'Next turns','›')
 if(items.length>3)bar.append(back,count,next)
 group.append(bar,body);host.append(group);page(0)
}
