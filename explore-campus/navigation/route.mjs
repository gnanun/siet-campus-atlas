export const perimeterOf=d=>d.places.find(p=>p.kind==='boundary').pts
export const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
export const gps=([x,y])=>[13.378-y/110635,77.092+x/108320]
export const local=(lat,lon)=>[(lon-77.092)*108320,(13.378-lat)*110635]
export function inside([x,y],pts){
 let c=false
 pts.forEach(([a,b],i)=>{let [u,v]=pts[(i+1)%pts.length];if((b>y)!=(v>y)&&x<(u-a)*(y-b)/(v-b)+a)c=!c})
 return c
}
export const center=p=>p.pts.reduce(([x,y],[a,b])=>[x+a/p.pts.length,y+b/p.pts.length],[0,0])
// Compare the actual display names in all languages before partial or descriptive matches.
const norm=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]/gu,'')
export function search(list,q){
 const query=norm(q)
 if(q.trim()&&!query)return []
 const tokens=q.trim().split(/\s+/).map(norm).filter(Boolean)
 const words=tokens.length>1&&tokens.every(w=>/^[a-z]$/.test(w))?[query]:tokens
 const matches=[]
 for(const p of list){
  if(p.restricted||['road','boundary'].includes(p.kind))continue
  const names=[p.name,p.kn,p.hindi].map(norm).filter(Boolean)
  const exact=names.includes(query)
  const fields=[...names,p.alias,p.id===8?'central library ಗ್ರಂಥಾಲಯ पुस्तकालय':'',p.kind,p.description,...(p.gates||[]).map(g=>g.label)].map(norm)
  if(!exact&&!words.every(w=>fields.some(f=>f.includes(w))))continue
  matches.push({p,rank:exact?0:names.some(n=>n.startsWith(query))?1:2})
 }
 // A short exact course code such as MBA must not also match the middle of Durgamba.
 const code=/^[a-z]{2,3}$/.test(query)&&matches.some(m=>m.rank===0)
 return matches.filter(m=>!code||m.rank===0).sort((a,b)=>a.rank-b.rank||a.p.name.localeCompare(b.p.name)).map(m=>m.p)
}
export function project(p,a,b){
 const t=Math.min(1,Math.max(0,((p[0]-a[0])*(b[0]-a[0])+(p[1]-a[1])*(b[1]-a[1]))/(dist(a,b)**2||1)))
 return a.map((v,i)=>v+t*(b[i]-v))
}
export const edges=lines=>lines.flatMap(l=>l.slice(1).map((b,i)=>[l[i],b]))
export function snap(p,segments){
 let best={d:Infinity}
 for(let e of segments){
 let point=project(p,...e),d=dist(point,p)
 if(d<best.d)best={point,d,e}
 }
 return best
}
export function approach(place,segments){
 if(place.kind==="gate")return {point:place.point,d:0}
 if(Array.isArray(place))return snap(place,segments)
 if(place.gates?.length){
 let gate=place.gates[place.gateIndex||0]
 return {point:gate.path.at(-1),gate,d:0}
 }
 let hits=place.pts.map(x=>snap(x,segments))
 for(let [a,b] of segments){
 for(let [u,v] of edges([[...place.pts,place.pts[0]]])){
 for(let point of [a,b])hits.push({point,e:[a,b],d:dist(point,project(point,u,v))})
 }}
 return hits.sort((a,b)=>a.d-b.d||dist(a.point,center(place))-dist(b.point,center(place)))[0]
}
export function length(path){return edges([path]).reduce((n,e)=>n+dist(...e),0)}
const key=p=>p.map(x=>Math.round(x*1e5)).join(':')
function allowed(g,m,strict){
 return !g.closed&&g.modes.includes(m)&&(!strict||g.status==='surveyed'&&validSurvey(g))&&!(g.kind==='stairs'&&m!=='walk')
}
export function available(d,mode='walk',strict=false){
 const {base,links}=accessNetwork(d)
 const permitted=base.filter((e,i)=>!d.closed.includes(i)&&(!strict||!d.gaps.includes(i))&&(d.modes[i]||['walk']).includes(mode))
 return permitted.concat(edges(links.filter(l=>allowed(l.gate,mode,strict)).map(l=>l.path)))
}
const cross=([a,b],[x,y])=>a*y-b*x
const minus=(a,b)=>a.map((v,i)=>v-b[i])
export function intersection([a,b],[c,d]){
 let u=minus(b,a),v=minus(d,c),w=minus(c,a),det=cross(u,v)
 if(Math.abs(det)<1e-9)return
 let t=cross(w,v)/det,s=cross(w,u)/det
 if(t>=0&&s>=0&&t<=1&&s<=1)return a.map((x,i)=>x+t*u[i])
}
export function clearLine(a,b,data){
 if(!inside(a,perimeterOf(data))||!inside(b,perimeterOf(data)))return false
 if(data.walls?.some(e=>intersection([a,b],e)))return false
 return !data.places.some(q=>['building','fountain'].includes(q.kind)&&(inside(a,q.pts)||inside(b,q.pts)||edges([[...q.pts,q.pts[0]]]).some(e=>intersection([a,b],e))))
}
export function routes(data,from,to,strict=false,mode='walk',weight=dist){
 const all=available(data,mode,strict)
 const a=approach(from,all),b=approach(to,all),empty={a,b,paths:[]}
 if(from.restricted||to.restricted)return empty
 if([a,b].some(s=>!s.point||s.d>20||s.gate&&!allowed(s.gate,mode,strict)))return empty
 if([from,to].some((p,i)=>Array.isArray(p)&&!clearLine(p,[a,b][i].point,data)))return empty
 if(strict&&[from,to].some(p=>p.kind==='gate'))return empty
 let graph=new Map(),points=new Map()
 function link(x,y){
 let k=key(x);points.set(k,x)
 if(!graph.has(k))graph.set(k,new Set())
 if(k!==key(y))graph.get(k).add(key(y))
 }
 // Node intersections, T connections, overlapping shared paths and GPS start points.
 let cuts=all.map(e=>[...e])
 for(let i=0;i<all.length;i++){
  let [u,v]=all[i]
  for(let s of [a,b])if(dist(s.point,project(s.point,u,v))<.00001)cuts[i].push(s.point)
  for(let j=i+1;j<all.length;j++){
   let [x,y]=all[j]
   if([0,1].some(k=>Math.max(u[k],v[k])+.00001<Math.min(x[k],y[k])||Math.max(x[k],y[k])+.00001<Math.min(u[k],v[k])))continue
   let h=intersection(all[i],all[j])
   if(h){cuts[i].push(h);cuts[j].push(h)}
   for(let q of [u,v])if(dist(q,project(q,x,y))<.00001)cuts[j].push(q)
   for(let q of [x,y])if(dist(q,project(q,u,v))<.00001)cuts[i].push(q)
  }
  cuts[i].sort((x,y)=>dist(x,u)-dist(y,u))
  for(let [x,y] of edges([cuts[i]])){link(x,y);link(y,x)}
 }
 let start=key(a.point),end=key(b.point)
 if(!graph.has(start)||!graph.has(end))return empty
 points.set(start,a.point);points.set(end,b.point)
 function solve(block){
 let cost=new Map([[start,0]]),prev=new Map(),todo=new Set([start])
 while(todo.size){
 let k,low=Infinity
 for(let v of todo){let w=cost.get(v);if(w<low){low=w;k=v}}
 if(k===end){
 let path=[]
 while(k){path.unshift(points.get(k));k=prev.get(k)}
 return path
 }
 todo.delete(k)
 for(let j of graph.get(k)){
 if(block?.includes(k)&&block.includes(j))continue
 let c=low+weight(points.get(j),points.get(k))
 if(c<(cost.get(j)??Infinity)){cost.set(j,c);prev.set(j,k);todo.add(j)}
 }
 }
 }
 let main=solve(),alt=main&&edges([main]).map(e=>solve(e.map(key))).filter(Boolean).sort((a,b)=>length(a)-length(b))[0]
 return {a,b,paths:[main,alt].filter(Boolean)}
}
export function turns(path){
 let out=[],n=0
 for(let i=1;i<path.length-1;i++){
 let [a,b,c]=path.slice(i-1,i+2);n+=dist(a,b)
 let angle=Math.atan2(c[1]-b[1],c[0]-b[0])-Math.atan2(b[1]-a[1],b[0]-a[0])
 angle=Math.atan2(Math.sin(angle),Math.cos(angle))
 if(Math.abs(angle)>.52)out.push([n,angle>0?'Right':'Left'])
 }
 return [...out,[length(path),'Road stop']]
}

// Connect measured approaches to the interior of a road edge without changing its ID.
export function accessNetwork(data){
 let base=edges(data.lines),links=[]
 for(let p of data.places)for(let gate of p.gates||[]){
 let joint=snap(gate.path[0],base)
 let path=[joint.point,...gate.path.slice(1)]
 links.push({p,gate,joint,path})
 }
 return {base,links,all:[...base,...edges(links.map(l=>l.path))]}
}
export function validSurvey(g){
 if(typeof g.surveyor!=='string'||!g.surveyor.trim()||g.surveyor.length>100||!/^\d{4}-\d{2}-\d{2}$/.test(g.surveyDate))return false
 const date=new Date(g.surveyDate+'T00:00:00Z')
 return Number.isFinite(+date)&&date.toISOString().slice(0,10)===g.surveyDate&&g.surveyDate<=new Date(Date.now()+19800000).toISOString().slice(0,10)
}
export function checkGates(data){
 if(data.places.filter(p=>p.kind==='boundary').length!==1)throw Error('Exactly one boundary is required')
 let {links}=accessNetwork(data)
 if(links.length>150)throw Error('Too many entrances')
 for(let {p,gate:g,joint,path} of links){
 if(!['building','park','sports','parking','fountain'].includes(p.kind)||!g.label?.trim()||!g.source?.trim()||!['estimated','surveyed'].includes(g.status)||!['walkway','ramp','stairs','drive'].includes(g.kind))throw Error('Enter a name, evidence and access type')
 if(g.status==='surveyed'&&!validSurvey(g))throw Error('Enter a surveyor and a valid on-site survey date')
 if(!g.modes.length||!g.modes.every(m=>['walk','chair','bike','car','cycle'].includes(m))||g.kind==='stairs'&&g.modes.some(m=>m!=='walk')||g.kind!=='drive'&&g.modes.some(m=>['car','bike','cycle'].includes(m)))throw Error('Incompatible modes')
 if(path.length<2||path.length>100||joint.d>4||!g.path.every(v=>v.length===2&&v.every(Number.isFinite)))throw Error('Begin on a mapped road and use at least two valid points')
 if(snap(path.at(-1),edges([[...p.pts,p.pts[0]]])).d>3)throw Error('End within 3 m of the destination perimeter')
 for(let [a,b] of edges([path])){
 let n=Math.ceil(dist(a,b)*5)
 if(!clearLine(a,b,data)&&dist(b,path.at(-1))>.001)throw Error('Obstructed link')
 if(!n||n>4000)throw Error('Remove duplicate or distant points')
 for(let i=0;i<=n;i++){
 let v=a.map((x,k)=>x+(b[k]-x)*i/n)
 if(!inside(v,perimeterOf(data))||data.places.some(q=>['building','fountain'].includes(q.kind)&&inside(v,q.pts)&&!(q===p&&dist(v,path.at(-1))<.05)))throw Error('Path leaves the campus or crosses a building')
 }}
 }
 return true
}

// Vehicles use only designated links. Trips include the approach to a pickup
// junction and a final walk from Parking. GPS driving starts on the drive network.
export function journey(data,from,to,strict=false,mode='walk',parked=false){
 if(!['car','bike','cycle'].includes(mode)||parked)return routes(data,from,to,strict,parked?'walk':mode)
 const {base,links}=accessNetwork(data),parking=data.places.find(p=>p.kind==='parking'&&p.gates?.some(g=>g.kind==='drive'&&allowed(g,mode,strict)))
 const a=approach(from,base),b=approach(to,base),empty={a,b,paths:[]}
 if(from.restricted||to.restricted)return empty
 if((!parking&&to.kind!=='gate')||strict&&data.vehicleEstimated||a.gate&&!allowed(a.gate,'walk',strict))return empty
 const lot={...parking,gateIndex:parking?.gates.findIndex(g=>g.kind==='drive'&&allowed(g,mode,strict))}
 if((lot.id!=null&&from.id===lot.id)||(from.id!=null&&from.id===to.id))return routes(data,from,to,strict,'walk')
 let pickup=links.find(l=>l.gate===a.gate),start=pickup?.joint.point||from
 if(pickup){
  let roads=available(data,mode,strict),joint=snap(start,roads)
  if(joint.d>.1){
   // Reach a driveable junction along the pedestrian graph, without jumping to it.
   let permitted=new Set(roads.flat().map(key)),choices=base.flat().filter(pt=>permitted.has(key(pt))).sort((x,y)=>dist(x,start)-dist(y,start))
   let candidates=[...new Map(choices.map(q=>[key(q),q])).values()].slice(0,6).map(q=>routes(data,from,q,strict,'walk').paths[0]).filter(Boolean)
   let closest=candidates.sort((x,y)=>length(x)-length(y))[0]
   if(!closest)return empty
   start=closest.at(-1)
  }
 }
 let first=pickup?routes(data,from,start,strict,'walk').paths[0]:[]
 if(!first)return empty
 let direct=to.kind==='gate'||(lot.id!=null&&to.id===lot.id)
 let drive=routes(data,start,direct?to:lot,strict,mode)
 if(!drive.paths.length)return empty
 let last=direct?[[]]:routes(data,lot,to,strict,'walk').paths
 let legs=drive.paths.flatMap(d=>last.map(w=>({first,drive:d,walk:w,parking:lot,path:[...first.slice(0,-1),...d,...w.slice(1)]})))
 legs.sort((a,b)=>length(a.path)-length(b.path))
 legs=legs.slice(0,2)
 return {a:pickup?a:drive.a,b,legs,paths:legs.map(l=>l.path)}
}
// Exterior exploration is limited to a short apron normal to a designated cut.
export function apron(o){
 return o.center.map((v,i)=>v+(i===0?o.left[1]-o.right[1]:o.right[0]-o.left[0])*12/o.width)
}
export function canWalk(a,b,d){
 if(d.walls.some(e=>intersection([a,b],e))||snap(b,d.walls).d<.48)return false
 if(d.openings.some(o=>o.official&&[o.left,o.right].some(v=>dist(v.map((x,i)=>x+o.arch[i]-o.center[i]),b)<1.95)))return false
 if(!inside(b,perimeterOf(d))&&!d.openings.some(o=>dist(b,project(b,o.center,apron(o)))<2.8))return false
 return !d.places.some(p=>['building','fountain'].includes(p.kind)&&(inside(b,p.pts)||snap(b,edges([[...p.pts,p.pts[0]]])).d<.86))
}
