import {existsSync,copyFileSync,readdirSync,renameSync,unlinkSync} from 'node:fs'
import {DatabaseSync} from 'node:sqlite'
import {randomBytes} from 'node:crypto'
import {check as checkPlan} from '../explore-campus/maps/indoor/plan.mjs'
const id=()=>randomBytes(24).toString('hex')
export function recover(dir,day){
 if(!/^\d{4}-\d\d-\d\d$/.test(day))throw Error('Specify backup date YYYY-MM-DD')
 const src=dir+'/snapshot-'+day+'.db',dst=dir+'/atlas.db'
 const check=new DatabaseSync(src,{readOnly:true})
 if(check.prepare('pragma integrity_check').get().integrity_check!=='ok'||!check.prepare('select id from revisions limit 1').get())throw Error('Invalid backup')
 check.close()
 if(['-wal','-journal','-shm'].some(k=>existsSync(dst+k)))throw Error('Stop server and close database first')
 copyFileSync(src,dst+'.restore')
 if(existsSync(dst))copyFileSync(dst,dir+'/pre-restore-'+Date.now()+'.db')
 renameSync(dst+'.restore',dst)
}
export function operations(db,sql,dir,latest,atomic){
 db.exec(`CREATE TABLE IF NOT EXISTS board(id INTEGER PRIMARY KEY,kind TEXT,place INTEGER,body TEXT,whenAt TEXT,state TEXT,created TEXT DEFAULT CURRENT_TIMESTAMP);
 CREATE TABLE IF NOT EXISTS tasks(report INTEGER PRIMARY KEY,owner TEXT,state TEXT,tracking TEXT UNIQUE);
 CREATE TABLE IF NOT EXISTS floors(place INTEGER PRIMARY KEY,body TEXT,stamp TEXT);`)
 function backup(){
  const dest=dir+'/snapshot-'+new Date().toISOString().slice(0,10)+'.db'
  if(existsSync(dest))return
  db.prepare('VACUUM INTO ?').run(dest+'.'+process.pid+'.tmp')
  renameSync(dest+'.'+process.pid+'.tmp',dest)
  for(let f of readdirSync(dir).filter(f=>/^snapshot-\d{4}-\d\d-\d\d.db$/.test(f)).sort().slice(0,-7))unlinkSync(dir+'/'+f)
 }
 function daily(){try{backup()}catch(err){console.error('Snapshot failed',err.message)}}
 daily();setInterval(daily,3600000).unref()
 const shares=new Map()
 setInterval(()=>{for(let [k,v] of shares)if(Date.now()>v.until)shares.delete(k)},15000).unref()
 const campuses=JSON.parse(process.env.CAMPUS_DIRECTORY||'[]').filter(p=>typeof p.name==='string'&&/^https:\/\//.test(p.url))
 const publicBoard=()=>sql("SELECT * FROM board WHERE state='Published' ORDER BY id DESC LIMIT 150")
 return function(path,b,user,send){
 const role=user?.until>Date.now()?user.role:'',admin=role==='admin',staff=admin||['security','staff','coordinator'].includes(role),editor=admin||['hod','principal','coordinator'].includes(role)
 const ok=x=>{send(200,x);return true},err=(code,msg)=>{send(code,msg);return true},deny=()=>err(403,'Insufficient permissions')
 const place=()=>JSON.parse(latest().body).places.find(p=>p.id===b.place&&!p.restricted&&!['boundary','road'].includes(p.kind))
 switch(path){
 case '/api/news':return ok({board:publicBoard(),campuses,rev:latest().id,site:process.env.CAMPUS_NAME||'SIET'})
 case '/api/version':return ok(latest().id)
 case '/api/board':{
  let found=['Lost','Found'].includes(b.kind)
  if(!found&&(!editor||!['Event','Notice','Announcement'].includes(b.kind)))return deny()
  if(!place()||typeof b.body!=='string'||!b.body.trim()||b.body.length>500||b.kind==='Event'&&!Number.isFinite(Date.parse(b.whenAt)))return err(400,'Check place, message and event date')
  const r=sql('INSERT INTO board(kind,place,body,whenAt,state) VALUES(?,?,?,?,?) RETURNING id,state',b.kind,b.place,b.body.trim(),b.kind==='Event'?new Date(b.whenAt).toISOString():'',editor?'Published':'Pending')
  return ok(r[0])
 }
 case '/api/manage':
  if(!staff&&!editor)return deny()
  return ok({editor,staff,board:editor?sql('select * from board order by id desc limit 500'):[],jobs:staff?sql("select r.*, t.owner,t.state from reports r left join tasks t on r.id=t.report order by r.id desc"):[],backups:admin?readdirSync(dir).filter(x=>x.startsWith('snapshot-')&&x.endsWith('.db')):[]})
 case '/api/moderate':
  if(!editor)return deny()
  if(!['Published','Archived'].includes(b.state))return err(400,'Invalid action')
  sql('update board set state=? where id=?',b.state,b.id);return ok(true)
 case '/api/job':
  if(!staff)return deny()
  if(!sql('select id from reports where id=?',b.id).length||!['Open','In progress','Resolved'].includes(b.state)||typeof b.owner!=='string'||b.owner.length>80)return err(400,'Check work order')
  atomic(()=>{
   sql('insert into tasks(report,owner,state) values(?,?,?) on conflict(report) do update set owner=excluded.owner,state=excluded.state',b.id,b.owner,b.state)
   sql('update reports set resolved=? where id=?',Number(b.state==='Resolved'),b.id)
  })
  return ok(true)
 case '/api/receipt':return ok(sql("select r.id,case when r.resolved then 'Resolved' else t.state end as state from tasks t join reports r on r.id=t.report where tracking=?",b.tracking)[0]||null)
 case '/api/floor':
  return ok(sql('SELECT * from floors where place=?',b.place)[0]||null)
 case '/api/publish-floor':{
  if(!admin)return deny()
  if(place()?.kind!=='building'||typeof b.body!=='string'||b.body.length>80000)return err(400,'Invalid plan')
  try{checkPlan(JSON.parse(b.body))}catch{return err(400,'Invalid plan')}
  if((sql('select stamp from floors where place=?',b.place)[0]?.stamp||'')!==b.stamp)return err(409,'Updated elsewhere. Reload the plan.')
  const stamp=id();sql('insert or replace into floors values(?,?,?)',b.place,b.body,stamp);return ok(stamp)
 }
 case '/api/beacon':{
  let t=Date.now(),v=shares.get(b.code)
  if(b.action==='read')return ok(v&&v.until>t?{point:v.point,at:v.at,until:v.until}:null)
  if(b.action==='start'){
   if(shares.size>500)return err(429,'Try again later')
   const code=id(),secret=id(),until=t+900000
   shares.set(code,{secret,until});return ok({code,secret,until})
  }
  if(!v||v.until<=t||v.secret!==b.secret)return deny()
  if(b.action==='stop')return ok(shares.delete(b.code))
  if(!Array.isArray(b.point)||b.point.length!==2||!b.point.every(Number.isFinite)||b.point[0]<0||b.point[0]>900||b.point[1]<0||b.point[1]>600)return err(400,'Invalid point')
  v.point=b.point;v.at=t;return ok(true)
 }
 default:return false
 }
 }
}
