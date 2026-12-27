export function components(plan){
 const adj=plan.nodes.map(()=>[])
 for(const [a,b] of plan.links){adj[a].push(b);adj[b].push(a)}
 const groups=[],seen=new Set()
 adj.forEach((_,i)=>{
  if(seen.has(i))return
  const q=[i];seen.add(i)
  for(const k of q)for(const j of adj[k])if(!seen.has(j)){q.push(j);seen.add(j)}
  groups.push(q)
 })
 return groups
}

// Orthographic projection. The schematic has no surveyed scale.
export function levelView(canvas,plan,current,path,reduced,t){
 const levels=[...new Set(plan.nodes.map(n=>n.floor))].sort((a,b)=>a-b)
 let yaw=-.42,pitch=.64,spread=1,anchor
 const ctx=canvas.getContext('2d')
 function paint(){
  const c=Math.cos(yaw),s=Math.sin(yaw),count=levels.length
  const scale=Math.min(.79,390/(Math.sin(pitch)*790+(count-1)*140*spread))
  const project=(x,y,f)=>{
   const z=(levels.indexOf(f)-(count-1)/2)*140*spread
   return [400+scale*(x*c-y*s),230+scale*((x*s+y*c)*Math.sin(pitch)-z*Math.cos(pitch))]
  }
  const xy=n=>project((n.x-.5)*800,(n.y-.5)*460,n.floor)
  const line=(a,b,color,w)=>{ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke()}
  ctx.clearRect(0,0,800,460)
  ctx.font='600 16px system-ui'
  if(!count){ctx.fillStyle='white';ctx.fillText(t('Add points to view floors'),245,230);return}
  for(const f of levels){
   const corners=[[-400,-230],[400,-230],[400,230],[-400,230]].map(pt=>project(...pt,f))
   ctx.beginPath();corners.forEach(p=>ctx.lineTo(...p));ctx.closePath()
   ctx.fillStyle=f===current?'#237c868c':'#234e7380';ctx.fill()
   ctx.strokeStyle=f===current?'#65efcf':'#719cbe';ctx.lineWidth=1.8;ctx.stroke()
   ctx.fillStyle='#fff';ctx.fillText('L'+f,...corners[3])
   for(const [i,j] of plan.links){
    const a=plan.nodes[i],b=plan.nodes[j]
    if(Math.max(a.floor,b.floor)!==f)continue
    const route=path.includes(i)&&path.includes(j)&&Math.abs(path.indexOf(i)-path.indexOf(j))===1
    line(xy(a),xy(b),route?'#63ffbe':a.floor===b.floor?'#99b9e4':'#fbd291',route?6:3)
   }
   plan.nodes.forEach((n,i)=>{
    if(n.floor!==f)return
    const [x,y]=xy(n)
    ctx.fillStyle=path.includes(i)?'#77ffd4':n.kind==='Room'?'#fac579':'#93d2ff'
    ctx.fillRect(x-5,y-9,10,10)
    if(current===f||path.includes(i)){ctx.fillStyle='white';ctx.fillText(n.label,x+7,y-7,106)}
   })
  }
 }
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);anchor=[e.clientX,e.clientY,yaw,pitch]}
 canvas.onpointermove=e=>{if(anchor){yaw=anchor[2]+(e.clientX-anchor[0])*.01;pitch=Math.min(1.35,Math.max(.16,anchor[3]+(e.clientY-anchor[1])*.01));paint()}}
 canvas.onpointerup=canvas.onpointercancel=()=>anchor=null
 paint()
 return value=>{spread=value;paint()}
}
