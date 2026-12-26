import {clearLine,dist,snap,edges,available,length} from './route.mjs'

// GPS starts on the vehicle network. A manual building origin is a preview only.
// Do not treat a shared road as evidence that a driver has started walking.
export function parkingTracker(){
 let closeAt=-Infinity,previous=null
 function reset(){closeAt=-Infinity;previous=null}
 function observe(data,leg,p,accuracy,speed,time){
  if(!leg?.walk.length||accuracy>25){reset();return 'drive'}
  const end=leg.drive.at(-1),gap=dist(p,end)
  if(gap<6&&accuracy<=8&&clearLine(p,end,data))return 'walk'
  if(gap<=Math.min(24,accuracy+12)&&clearLine(p,end,data))closeAt=time
  const walk=snap(p,edges([leg.walk])),drive=snap(p,edges([leg.drive]))
  const onFoot=walk.point&&walk.d<=Math.min(12,accuracy+4)&&clearLine(p,walk.point,data)
  if(!onFoot||drive.d<=Math.max(10,accuracy)||drive.d-walk.d<7||speed>3.5){
   previous=null;return 'drive'
  }
  const nearLot=time-closeAt<=120000
  const progress=length(leg.walk.slice(0,leg.walk.indexOf(walk.e[0])+1))+dist(walk.e[0],walk.point)
  const advancing=previous&&time>previous.time&&time-previous.time<45000&&progress-previous.progress>=3
  if(!previous||time-previous.time>=45000||progress<previous.progress-3)previous={progress,time}
  if(advancing&&(nearLot||(Number.isFinite(speed)&&speed>=0&&speed<=2.5)))return 'walk'
  return 'confirm'
 }
 return {reset,observe}
}
export function canStartHere(data,p,accuracy,mode,strict){
 const hit=snap(p,available(data,mode,strict))
 return !!hit.point&&accuracy<=25&&hit.d<=Math.min(18,Math.max(9,accuracy+4))&&clearLine(p,hit.point,data)
}
