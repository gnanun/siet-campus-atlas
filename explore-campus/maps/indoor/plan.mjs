// Shared by the editor and the publishing service.
export const kinds=['Door','Room','Corridor','Entrance','Stairs','Lift']
export function check(p){
 if(!p||!Array.isArray(p.nodes)||!Array.isArray(p.links)||p.nodes.length>500||p.links.length>2000||p.nodes.some(n=>!n||!kinds.includes(n.kind)||typeof n.label!=='string'||!n.label.trim()||n.label.length>80||!Number.isInteger(n.floor)||n.floor< -5||n.floor>60||![n.x,n.y].every(v=>Number.isFinite(v)&&v>=0&&v<=1)))throw Error('Invalid plan')
 if(p.furniture17&&(!Array.isArray(p.furniture17)||p.furniture17.length>500||p.furniture17.some(n=>!n||!Number.isInteger(n.floor)||!['Bed','Table','Chair','Desk','Shelf'].includes(n.kind)||![n.x,n.y].every(v=>Number.isFinite(v)&&v>=0&&v<=1))))throw Error('Invalid furniture')
 if(p.walls&&(!Array.isArray(p.walls)||p.walls.length>2000||p.walls.some(w=>![w.a,w.b].every(pt=>pt&&Number.isFinite(pt.x)&&Number.isFinite(pt.y)))))throw Error('Invalid walls')
 if(p.guides&&(typeof p.guides!=='object'||Object.values(p.guides).some(g=>!g||!Object.values(g).every(Number.isFinite))))throw Error('Invalid calibration')
 if(p.zones&&(!Array.isArray(p.zones)||p.zones.some(z=>!Array.isArray(z.pts)||z.pts.length<3||z.pts.some(p=>![p.x,p.y].every(Number.isFinite)))))throw Error('Invalid polygon')
 if(p.annotations&&!Array.isArray(p.annotations))throw Error('Invalid annotations')
 for(let edge of p.links){
 if(!Array.isArray(edge)||edge.length!==2||edge.some(i=>!Number.isInteger(i)||!p.nodes[i])||edge[0]===edge[1])throw Error('Invalid connection')
 let [a,b]=edge.map(i=>p.nodes[i])
 if(a.floor!==b.floor&&(a.kind!==b.kind||!['Stairs','Lift'].includes(a.kind)))throw Error('Connect levels using paired stairs or paired lifts.')
 }
 return p
 }
