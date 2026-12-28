import {staticFile} from './public.mjs'
import {operations,recover} from './ops.mjs'
import {verifyCollegeToken} from './generated/google.mjs'
import http from 'node:http'
import {readFileSync,existsSync,mkdirSync} from 'node:fs'
import {DatabaseSync} from 'node:sqlite'
import {randomBytes,scryptSync,timingSafeEqual} from 'node:crypto'
import {inside,edges,dist,checkGates,clearLine,snap} from '../explore-campus/navigation/route.mjs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
// Keep in-place upgrades on the existing database until explicitly moved.
const dir=process.env.STORE||(!existsSync('store/atlas.db')&&existsSync('SIET/store/atlas.db')?'SIET/store':'store')
mkdirSync(dir,{recursive:true})
if(process.argv[2]==='restore'){recover(dir,process.argv[3]);process.exit()}
const db=new DatabaseSync(dir+'/atlas.db')
db.exec(readFileSync('database/schema.sql','utf8'))
let sql=(q,...p)=>db.prepare(q).all(...p)
let latest=()=>sql('SELECT * FROM revisions ORDER BY id DESC LIMIT 1')[0]
if(!latest())sql('INSERT INTO revisions(body) VALUES (?)',readFileSync('explore-campus/maps/outdoor/campus.json','utf8'))
if(JSON.parse(latest().body).version!==9){
 if(process.argv[2]!=='upgrade')throw Error('Legacy database. Back up STORE, then run node backend/server.mjs upgrade to append the current layout and retain previous revisions.')
 sql('INSERT INTO revisions(body) VALUES (?)',readFileSync('explore-campus/maps/outdoor/campus.json','utf8'))
}
if(process.argv[2]==='upgrade')process.exit()
const token=()=>randomBytes(32).toString('hex'),sessions=new Map(),allowed=['student','faculty','staff','hod','principal','coordinator','security']
if(process.argv[2]==='setup'||process.argv[2]==='user'){
 let admin=process.argv[2]==='setup',login=admin?'admin':process.argv[3],role=admin?'admin':process.argv[4]
 if(!admin&&(!allowed.includes(role)||!login))throw Error('Use user LOGIN ROLE')
 let password=process.env.NEW_PASSWORD||token(),salt=token()
 if(password.length<14)throw Error('Use at least 14 characters')
 sql('INSERT INTO users VALUES(?,?,?,?)',login,role,salt,scryptSync(password,salt,64).toString('hex'))
 if(!process.env.NEW_PASSWORD)console.log('Store this generated password privately:',password)
 process.exit()
}
const point=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)
function validate(d){
 checkGates(d)
 const baseline=JSON.parse(readFileSync('explore-campus/maps/outdoor/campus.json')),perimeter=baseline.places[0].pts
 for(let k of ['walls','openings','roadStarts','version','walkways','source','surfaces'])if(JSON.stringify(d[k])!==JSON.stringify(baseline[k]))return false
 const gates=x=>x.places.filter(p=>p.kind==='gate')
 if(JSON.stringify(gates(d))!==JSON.stringify(gates(baseline)))return false
 if([...d.openings,...d.roadStarts].some(o=>snap(o.point,edges(d.lines)).d>.001))return false
 if(d.places.some(p=>p.kind==='building'&&(p.height!==12.8||p.floors!==4)))return false
 if(JSON.stringify(d.places[0].pts)!==JSON.stringify(perimeter)||d.places.length>300||d.places.length<2)return false
 if(new Set(d.places.map(p=>p.id)).size!==d.places.length)return false
 for(let p of d.places){
 if(!Number.isInteger(p.id)||p.id<0||!['boundary','road','sports','park','parking','building','gate','fountain'].includes(p.kind)||!['name','kn','alias','description'].every(k=>typeof p[k]==='string'&&p[k].length<=1000)||!p.name.trim()||!p.kn.trim()||p.pts.length<3||!p.pts.every(v=>point(v)&&dist(v,[410,250])<450)||!p.photos.every(n=>Number.isInteger(n)&&n>=1&&n<=25)||p.floors!=null&&(!Number.isInteger(p.floors)||p.floors<1||p.floors>60)||p.entrance&&(!point(p.entrance)||!inside(p.entrance,perimeter)))return false
 }
 if(!d.lines.length||!d.lines.every(l=>l.length>=2&&l.every(q=>point(q)&&inside(q,perimeter))))return false
 let seg=edges(d.lines),blocks=d.places.filter(p=>p.kind==='building')
 if(seg.length>500||![...d.gaps,...d.closed,...Object.keys(d.modes).map(Number)].every(i=>Number.isInteger(i)&&i>=0&&i<seg.length)||!Object.values(d.modes).every(v=>Array.isArray(v)&&v.every(x=>['walk','bike','chair','car','cycle'].includes(x))))return false
 for(let [a,b] of seg){
 let n=Math.ceil(dist(a,b)*2)
 if(!n||!clearLine(a,b,d))return false
 for(let i=0;i<=n;i++){
 let p=a.map((x,j)=>x+(b[j]-x)*i/n)
 if(!inside(p,perimeter)||blocks.some(q=>inside(p,q.pts)))return false
 }}
 return true
}
if(process.argv[2]==='link-google'){
 const [login,subject]=process.argv.slice(3),u=sql('SELECT role FROM users WHERE login=?',login)[0]
 if(!allowed.includes(u?.role)||!login.includes('@')||!subject||subject.length>255)throw Error('Use an existing non-admin email login and verified Google subject ID')
 sql('INSERT INTO google_accounts(subject,login) VALUES(?,?)',subject,login);process.exit()
}
const googleClient=process.env.GOOGLE_CLIENT_ID||'', challenges=new Map()
const cookieFlags='; HttpOnly; SameSite=Strict; Path=/'+(process.env.SECURE==='1'?'; Secure':'')
// The map is append-only. Reuse one serialized snapshot until a new revision exists.
const revision=db.prepare('SELECT id FROM revisions ORDER BY id DESC LIMIT 1')
let snapshot
function publicMap(){
 if(snapshot?.id!==revision.get().id){
  const {id,body}=latest()
  snapshot={id,bytes:Buffer.from(JSON.stringify({...JSON.parse(body),_rev:id}))}
 }
 return snapshot.bytes
}
// Run both sides of a report change synchronously on the same connection.
function atomic(write){
 db.exec('BEGIN IMMEDIATE')
 try{
  const result=write()
  db.exec('COMMIT')
  return result
 }catch(error){
  if(db.isTransaction)db.exec('ROLLBACK')
  throw error
 }
}
const ops=operations(db,sql,dir,latest,atomic)
let rates=new Map()
setInterval(()=>{rates.clear();for(let [k,v] of challenges)if(v.until<Date.now())challenges.delete(k);for(let [k,v] of sessions)if(v.until<Date.now())sessions.delete(k)},60000).unref()
http.createServer(async(req,res)=>{
 const url=req.url.split('?')[0],method=req.method
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; worker-src 'self' blob:; img-src 'self' data: blob: https://tile.openstreetmap.org https://server.arcgisonline.com; connect-src 'self' https://tile.openstreetmap.org https://api.open-meteo.com; frame-ancestors 'none'; base-uri 'none'")
 res.setHeader('Cache-Control','no-store')
 if(url==='/admin.html'&&googleClient)res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self' https://accounts.google.com/gsi/client; style-src 'self' 'unsafe-inline' https://accounts.google.com/gsi/style; frame-src https://accounts.google.com; connect-src 'self' https://accounts.google.com/gsi/; img-src 'self' data: https://*.googleusercontent.com; frame-ancestors 'none'; base-uri 'none'")
 function signIn(role){
 let sid=token()
 sessions.set(sid,{role,until:Date.now()+3600000})
 res.setHeader('Set-Cookie','sid='+sid+cookieFlags+'; Max-Age=3600')
 return send(200,role)
 }
 function send(code,x,type='application/json'){res.writeHead(code,{'Content-Type':type});res.end(type==='application/json'&&!Buffer.isBuffer(x)?JSON.stringify(x):x)}
 try{
 const fileReport=url==='/api/report'&&req.headers.origin==='null'&&process.env.FILE_REPORTS==='1'
 if(fileReport){
 res.setHeader('Access-Control-Allow-Origin','null')
 res.setHeader('Access-Control-Allow-Methods','POST')
 res.setHeader('Access-Control-Allow-Headers','Content-Type')
 if(method==='OPTIONS'){res.writeHead(204);return res.end()}
 }
 if(!url.startsWith('/api/')){
 let path=url==='/'?'/index.html':url
 const file=staticFile(path)
 if(!file||!existsSync(file))return send(404,'Missing')
 let type={html:'text/html; charset=utf-8',mjs:'text/javascript',js:'text/javascript',css:'text/css',jpg:'image/jpeg',png:'image/png',webmanifest:'application/manifest+json'}[path.split('.').pop()]
 if(!type)return send(404,'Missing')
 return send(200,readFileSync(file),type)
 }
 if(url==='/api/data'&&method==='GET')return send(200,publicMap())
 if(method!=='POST'||req.headers['content-type']!=='application/json'||!fileReport&&req.headers['sec-fetch-site']==='cross-site')return send(403,'Denied')
 let key=req.socket.remoteAddress+url
 rates.set(key,(rates.get(key)||0)+1)
 if(rates.get(key)>(url==='/api/login'?12:180))return send(429,'Retry later')
 let raw=''
 req.setEncoding('utf8')
 for await(let chunk of req){raw+=chunk;if(raw.length>250000)return send(413,'Too large')}
 let b=JSON.parse(raw)
 if(url==='/api/google/start'){
 if(!googleClient)return send(200,{enabled:false})
 const key=token(),nonce=token()
 challenges.set(key,{nonce,until:Date.now()+300000})
 res.setHeader('Set-Cookie','challenge='+key+cookieFlags+'; Max-Age=300')
 return send(200,{client:googleClient,nonce,enabled:true})
 }
 if(url==='/api/google/login'){
 const id=req.headers.cookie?.match(/(?:^|; )challenge=([a-f0-9]+)/)?.[1],entry=challenges.get(id)
 challenges.delete(id)
 if(!entry||entry.until<Date.now())return send(401,'Refresh and try again')
 try{
 const identity=await verifyCollegeToken(b.credential,googleClient,entry.nonce)
 const user=sql('SELECT u.role FROM google_accounts g JOIN users u ON u.login=g.login WHERE g.subject=? AND lower(u.login)=?',identity.subject,identity.email)[0]
 if(!user||!allowed.includes(user.role))return send(403,'No linked college account')
 return signIn(user.role)
 }catch{return send(401,'Google sign-in could not be verified')}
 }
 if(url==='/api/count'){
 let id=b.id??-1
 if(id===-1||JSON.parse(latest().body).places.some(p=>p.id===id))sql('INSERT INTO counts VALUES(?,1) ON CONFLICT(place) DO UPDATE SET total=total+1',id)
 return send(200,true)
 }
 if(url==='/api/report'&&typeof b.text==='string'&&b.text.trim()&&b.text.length<=800){
 if(b.id!=null&&!JSON.parse(latest().body).places.some(p=>p.id===b.id&&!['road','boundary'].includes(p.kind)))return send(400,'Invalid destination')
 const receipt=atomic(()=>{
  const [row]=sql('INSERT INTO reports(place,message) VALUES(?,?) RETURNING id',b.id??null,b.text.trim())
  row.tracking=token()
  sql("insert into tasks values(?,'','Open',?)",row.id,row.tracking)
  return row
 })
 return send(201,receipt)
 }
 if(url==='/api/login'){
 let u=sql('SELECT * FROM users WHERE login=?',b.login)[0]
 let digest=scryptSync(b.password,u?.salt||'unknown',64)
 if(!u||!timingSafeEqual(digest,Buffer.from(u.digest,'hex')))return send(401,'Invalid credentials')
 return signIn(u.role)
 }
 let sid=req.headers.cookie?.match(/(?:^|; )sid=([a-f0-9]+)/)?.[1],user=sessions.get(sid)
 if(ops(url,b,user,send))return
 if(url==='/api/logout'){sessions.delete(sid);return send(200,true)}
 if(!user||user.until<Date.now()||user.role!=='admin')return send(403,'Admin required')
 if(url==='/api/dashboard')return send(200,{rev:latest().id,data:JSON.parse(latest().body),reports:sql('SELECT * FROM reports ORDER BY id DESC'),counts:sql('SELECT * FROM counts ORDER BY total DESC'),audit:sql('SELECT id,created FROM revisions ORDER BY id DESC')})
 if(url==='/api/resolve'){
  atomic(()=>{
   sql("UPDATE tasks SET state='Resolved' WHERE report=?",b.id)
   sql('UPDATE reports SET resolved=1 WHERE id=?',b.id)
  })
  return send(200,true)
 }
 if(url==='/api/save'){
 let prev=latest()
 if(prev.id!==b.rev)return send(409,'Reload before editing')
 if(!validate(b.data)||JSON.parse(prev.body).places.some(p=>!b.data.places.some(x=>x.id===p.id)))return send(400,'Invalid geometry, fields or deletion')
 sql('INSERT INTO revisions(body) VALUES(?)',JSON.stringify(b.data));return send(200,true)
 }
 send(400,'Invalid request')
 }catch(error){
  if(error.code==='ERR_SQLITE_ERROR')return send(503,'Storage unavailable. Please retry.')
  send(400,'Invalid input')
 }
}).listen(Number(process.env.PORT||8080),process.env.HOST||'127.0.0.1',()=>console.log('SIET listening on port '+(process.env.PORT||8080)))
