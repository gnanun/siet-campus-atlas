// Distance is always calculated over the permitted network, never across buildings.
export function closeNames(list,input){
 const clean=x=>String(x||'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]/gu,'')
 const q=clean(input)
 if(q.length<3||q.length>65)return []
 function cost(label){
  const b=clean(label)
  if(Math.abs(q.length-b.length)>2)return 99
  let prior,prev=Array.from({length:b.length+1},(_,i)=>i)
  for(let i=1;i<=q.length;i++){
   const row=[i]
   for(let j=1;j<=b.length;j++){
    row[j]=Math.min(row[j-1]+1,prev[j]+1,prev[j-1]+Number(q[i-1]!==b[j-1]))
    if(i>1&&j>1&&q[i-1]===b[j-2]&&q[i-2]===b[j-1])row[j]=Math.min(row[j],prior[j-2]+1)
   }
   prior=prev;prev=row
  }
  return prev.at(-1)
 }
 return list.filter(p=>!p.restricted&&!['road','boundary'].includes(p.kind)).map(p=>[p,Math.min(...[p.name,p.kn,p.hindi,...String(p.alias||'').split(/[,;|]/)].map(cost))]).filter(([,n])=>n<=(q.length>=7?2:1)).sort((a,b)=>a[1]-b[1]).map(([p])=>p)
}
export function routeCommand(text,find){
 const str=text.trim().replace(/[?.!]+$/,'').replace(/^(?:(?:please|show|me|navigate|directions?|route|walk|take|go|drive|from|the|get)\s+)+/i,'')
 const m=str.match(/^(.+?)\s+(?:to|→|से)\s+(.+)$/i)||str.match(/^(.+?)\s+ಇಂದ\s+(.+?)(?:\s+ಗೆ)?$/)
 if(!m)return null
 const a=find(m[1]),b=find(m[2].replace(/^the\s+/i,'').replace(/\s+तक$/,''))
 return a&&b&&a.id!==b.id?[a,b]:null
}
// Held–Karp with a fixed origin and an open end. Retain duplicate stops.
export function orderStops(ids,cost){
 const n=ids.length
 if(n>12)throw Error('Up to 12 stops')
 if(n<2)return ids.slice()
 const size=1<<n, dp=Array.from({length:size},()=>Array(n).fill(Infinity))
 const parent=Array.from({length:size},()=>Array(n).fill(-1))
 for(let i=0;i<n;i++)dp[1<<i][i]=cost[0][i+1]
 for(let mask=1;mask<size;mask++)for(let i=0;i<n;i++)if(Number.isFinite(dp[mask][i])){
  for(let j=0;j<n;j++)if(!(mask&(1<<j))){
   const next=mask|(1<<j),d=dp[mask][i]+cost[i+1][j+1]
   if(d<dp[next][j]){dp[next][j]=d;parent[next][j]=i}
  }
 }
 const best=Math.min(...dp.at(-1))
 if(!Number.isFinite(best))throw Error('No connected route')
 const result=[]
 for(let mask=size-1,i=dp[mask].indexOf(best);i>=0;){
  result.unshift(ids[i]);const prev=parent[mask][i];mask^=1<<i;i=prev
 }
 return result
}
export function localStamp(d){
 const z=n=>String(n).padStart(2,'0')
 return d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate())+'T'+z(d.getHours())+':'+z(d.getMinutes())
}
export function nextEntry(x,now=new Date()){
 let d=new Date(x.date)
 if(x.repeat&&d<now){
  d=new Date(now);d.setHours(+x.time.slice(0,2),+x.time.slice(3,5),0,0)
  d.setDate(d.getDate()+(x.day-d.getDay()+7)%7)
  if(d<now)d.setDate(d.getDate()+7)
 }
 return d
}
export function clashes(schedule){
 const bad=new Set(),end=(d,x)=>+d+(x.duration||60)*60000
 schedule.forEach((x,i)=>schedule.slice(0,i).forEach((y,j)=>{
  let t=new Date(Math.max(+new Date(x.date),+new Date(y.date))-86400000)
  let a=nextEntry(x,t),b=nextEntry(y,t)
  if(+a<end(b,y)&&+b<end(a,x)){bad.add(i);bad.add(j)}
 }))
 return bad
}
export function calendarText(schedule,at){
 const safe=v=>String(v).replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/[;,]/g,'\\$&')
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//SIET//Campus Atlas//EN']
 for(const [i,x] of schedule.entries()){
  const when=x.date.slice(0,16).replace(/[-:]/g,'')+'00'
  lines.push('BEGIN:VEVENT','UID:'+when+'-'+x.place+'-'+i+'@siet-atlas','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z','DTSTART:'+when,'DURATION:PT'+(x.duration||60)+'M','SUMMARY:'+safe(x.title),'LOCATION:'+safe(at(x.place).name),'X-SIET-KIND:'+x.type,...(x.repeat?['RRULE:FREQ=WEEKLY']:[]),'END:VEVENT')
 }
 return [...lines,'END:VCALENDAR',''].join('\r\n')
}
export function readCalendar(text,places){
 const events=[],parts=text.replace(/\r?\n[ \t]/g,'').split(/BEGIN:VEVENT\r?\n/i).slice(1)
 if(parts.length>500)throw Error('Too many events')
 for(const block of parts){
  const fields={}
  for(const line of block.split(/END:VEVENT/i)[0].split(/\r?\n/)){
   const m=line.match(/^([A-Z-]+)(?:;([^:]*))?:(.*)$/i)
   if(m)fields[m[1].toUpperCase()]={v:m[3].replace(/\\([\\,;n])/g,(_,c)=>c==='n'?' ':c),params:m[2]}
  }
  const val=k=>fields[k]?.v||''
  const time=k=>{
   const s=val(k).match(/^(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)(?:\d\d)?(Z?)$/)
   if(!s)return NaN
   const zone=fields[k].params?.match(/TZID=([^;]+)/)?.[1]
   if(zone&&zone!=='Asia/Kolkata'&&zone!==Intl.DateTimeFormat().resolvedOptions().timeZone)return NaN
   return new Date(s[1]+'-'+s[2]+'-'+s[3]+'T'+s[4]+':'+s[5]+(s[6]||(zone==='Asia/Kolkata'?'+05:30':'')))
  }
  const d=time('DTSTART'),title=val('SUMMARY').trim().slice(0,120)
  const place=places.find(p=>[p.name,p.kn,p.hindi].some(v=>v&&v.toLowerCase()===val('LOCATION').trim().toLowerCase()))
  if(!place||!isFinite(+d)||!title||val('RRULE')&&!/^FREQ=WEEKLY(;INTERVAL=1)?$/i.test(val('RRULE')))continue
  const date=localStamp(d),type=['Class','Exam','Event'].includes(val('X-SIET-KIND'))?val('X-SIET-KIND'):'Event'
  const dur=val('DURATION').match(/^PT(?:(\d+)H)?(?:(\d+)M)?$/)
  const duration=Math.max(1,Math.min(1440,Math.round((time('DTEND')-d)/60000)||(+dur?.[1]||0)*60+(+dur?.[2]||0)||60))
  events.push({date,title,day:d.getDay(),time:date.slice(11),type,place:place.id,repeat:!!val('RRULE'),duration})
 }
 return {events,skipped:parts.length-events.length}
}
