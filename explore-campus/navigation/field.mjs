import {dist,turns,gps,clearLine,length} from './route.mjs'
import {along} from '../maps/outdoor/walk.mjs'

export function vaultPrefix(){
 try{const id=localStorage.getItem('atlas.active');return /^\d{13}$/.test(id)?'atlas.'+id+'.':''}catch{return ''}
}

export function routeFactors(path,leg,mode,pace=78){
 const metres=length(path),drive=leg?length(leg.drive):0,walk=metres-drive
 const count=turns(path).length-1
 const minutes=walk/(mode==='chair'?60:pace)+drive/(mode==='cycle'?150:210)
 return {metres,walk,minutes,count,effort:walk>500||count>=9?'High':walk>250||count>=5?'Moderate':'Low',kcalKg:(walk/1000)*.6+(mode==='cycle'?drive/1000*.3:0)}
}
export function routeGPX(path){
 return '<?xml version="1.0" encoding="UTF-8"?><gpx version="1.1" creator="SIET Atlas" xmlns="http://www.topografix.com/GPX/1/1"><trk><name>SIET estimated route</name><trkseg>'+path.map(p=>{
  const [lat,lon]=gps(p)
  return '<trkpt lat="'+lat.toFixed(7)+'" lon="'+lon.toFixed(7)+'"/>'
 }).join('')+'</trkseg></trk></gpx>'
}

// Image PDF keeps local script glyphs even when the reader lacks the font.
export function diagramPDF(canvas,title,subtitle,download){
 const page=document.createElement('canvas')
 page.width=1600;page.height=1120
 const c=page.getContext('2d')
 c.fillStyle='#0c2031';c.fillRect(0,0,1600,1120)
 c.fillStyle='#71e7c1';c.font='bold 26px sans-serif';c.fillText('SIET    /    CAMPUS ATLAS    •    V12',60,58)
 c.fillStyle='white';c.font='bold 44px sans-serif';c.fillText(title,60,125,1480)
 const scale=Math.min(1480/canvas.width,790/canvas.height)
 c.drawImage(canvas,(1600-canvas.width*scale)/2,155,canvas.width*scale,canvas.height*scale)
 c.font='30px sans-serif';c.fillText(subtitle,60,1010,1480)
 c.font='23px sans-serif';c.fillStyle='#ffd28a';c.fillText('Planning aid only. Estimated and unsurveyed. Check access and signage on site.',60,1070)
 const img=atob(page.toDataURL('image/jpeg',.94).split(',')[1])
 let pdf='%PDF-1.4\n',offset=[0]
 function object(body){offset.push(pdf.length);pdf+=(offset.length-1)+' 0 obj\n'+body+'\nendobj\n'}
 object('<< /Type /Catalog /Pages 2 0 R >>')
 object('<< /Type /Pages /Kids [3 0 R] /Count 1 >>')
 object('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 800 560] /Resources << /XObject << /Map 4 0 R >> >> /Contents 5 0 R >>')
 object('<< /Type /XObject /Subtype /Image /Width 1600 /Height 1120 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+img.length+' >>\nstream\n'+img+'\nendstream')
 const cmd='q 800 0 0 560 0 0 cm /Map Do Q\n'
 object('<< /Length '+cmd.length+' >>\nstream\n'+cmd+'endstream')
 const pos=pdf.length
 pdf+='xref\n0 6\n0000000000 65535 f \n'+offset.slice(1).map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+pos+'\n%%EOF'
 download('SIET-map.pdf',Uint8Array.from(pdf,x=>x.charCodeAt(0)),'application/pdf')
}

export function fieldGuide(s,data){
 let last,prior,reverse=0,stationary=0,lastTurn,trail=[],lastSpeed=0
 const state={motion:'Waiting',warning:'',trail,heading:null}
 function reset(){
  last=prior=lastTurn=null;reverse=stationary=lastSpeed=0
  Object.assign(state,{prediction:null,heading:null,warning:'',motion:'Waiting'})
 }
 function observe(p,time,accuracy,active){
  state.warning='';state.prediction=null
  if(s.v12?.trail) {trail.push({p,time,accuracy});if(trail.length>1200)trail.shift()}
  const dt=last?(time-last.time)/1000:0
  if(dt<=0||dt>20||accuracy>25){reset();if(accuracy<=25)last={p,time};else state.motion='Weak signal';return}
  const gap=dist(p,last.p),speed=gap/dt
  if(speed>25||gap>3&&!clearLine(last.p,p,data)){
   state.warning='Possible GPS drift';state.motion='Uncertain';state.heading=null;lastSpeed=0;last={p,time};return
  }
  if(gap<Math.max(1.2,accuracy*.3)&&dt<4)return
  if(speed<.48){stationary+=dt;lastSpeed=0;if(stationary>=4)state.motion='Stationary'}
  else{
   const angle=Math.atan2(p[0]-last.p[0],last.p[1]-p[1])
   if(active&&prior!=null&&Math.cos(angle-prior)<-.83&&gap>4)state.warning='U-turn detected'
   prior=angle;state.heading=angle*180/Math.PI;lastSpeed=speed;stationary=0
   state.motion=speed>3.2?'Vehicle likely':'Walking likely'
  }
  last={p,time}
 }
 function advance(done,prev,path,off){
  if(off&&lastTurn!=null&&Math.abs(prev-lastTurn)<18)state.warning='Possible missed turn'
  if(off)return
  if(done<prev-3)reverse++;else if(done>prev+1)reverse=0
  if(reverse>=2)state.warning='Wrong direction? Check the route'
  lastTurn=turns(path).slice(0,-1).find(([m])=>m>done)?.[0]
 }
 function predict(now){
  const age=last?(now-last.time)/1000:0
  state.prediction=null
  if(!s.v12?.predict||age<2||age>8||!lastSpeed||state.heading==null||!s.loc||s.paused)return
  const a=state.heading*Math.PI/180,m=Math.min(12,lastSpeed*age)
  const point=[last.p[0]+m*Math.sin(a),last.p[1]-m*Math.cos(a)]
  if(clearLine(last.p,point,data))state.prediction=point
 }
 function draw(c,project,z){
  const o=s.v12||{}
  c.save()
  if(o.trail){
   let prev
   for(const {p,time,accuracy} of trail){
    const [x,y]=project(p)
    if(prev&&time-prev.time<12000){
     c.strokeStyle='#53ebcf';c.lineWidth=2;c.beginPath();c.moveTo(...project(prev.p));c.lineTo(x,y);c.stroke()
    }
    if(o.heat){c.fillStyle=accuracy<=8?'#00d5ff44':accuracy<25?'#ffd36455':'#ff5e7355';c.beginPath();c.arc(x,y,10,0,7);c.fill()}
    prev={p,time}
   }
  }
  if(state.prediction){
   const [x,y]=project(state.prediction)
   c.lineWidth=2;c.strokeStyle='white';c.fillStyle='#73389c';c.beginPath();c.arc(x,y,7,0,7);c.fill();c.stroke()
   c.font='bold 12px sans-serif';c.fillStyle='white';c.strokeStyle='black';c.strokeText('Estimate',x,y-14);c.fillText('Estimate',x,y-14)
  }
  const path=s.path
  if(path?.length>1&&o.arrows){
   const n=length(path),skip=z<1?100:50
   for(let m=skip;m<n-8;m+=skip){
    const pt=project(along(path,m)),b=project(along(path,m+3))
    c.save();c.translate(...pt);c.rotate(Math.atan2(b[1]-pt[1],b[0]-pt[0]))
    c.fillStyle='white';c.beginPath();c.moveTo(-6,-5);c.lineTo(6,0);c.lineTo(-6,5);c.lineTo(-3,0);c.fill();c.restore()
    c.font='bold 11px sans-serif';c.fillStyle='#071923';c.fillRect(pt[0]-19,pt[1]+9,38,14)
    c.textAlign='center';c.fillStyle='white';c.fillText(m+' m',pt[0],pt[1]+20)
   }
   if(!s.reduced&&!s.eco){c.beginPath();c.arc(...project(along(path,(performance.now()/55)%Math.max(1,n))),5,0,7);c.fillStyle='#ffe680';c.fill();c.strokeStyle='#173244';c.stroke()}
  }
  c.restore()
 }
 return {reset,observe,advance,predict,state,draw}
}
