import {spawn,execFileSync} from 'node:child_process'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {randomUUID} from 'node:crypto'
import assert from 'node:assert/strict'
let env={...process.env,STORE:mkdtempSync(tmpdir()+'/siet-'),PORT:18766,GOOGLE_CLIENT_ID:'',NEW_PASSWORD:randomUUID()}
execFileSync('node',['backend/server.mjs','setup'],{env})
execFileSync('node',['backend/server.mjs','user','student1','student'],{env})
let server=spawn('node',['backend/server.mjs'],{env}),cookie='',n=0
try{
 await new Promise((ok,fail)=>{server.stdout.once('data',ok);server.once('exit',fail)})
 let base='http://127.0.0.1:18766'
 async function check(path,status=200,body){
 let r=await fetch(base+path,body?{method:'POST',headers:{cookie,'content-type':'application/json'},body:JSON.stringify(body)}:{})
 assert.equal(r.status,status,path+' '+r.status);n++
 if(r.headers.has('set-cookie'))cookie=r.headers.get('set-cookie').split(';')[0]
 return r.headers.get('content-type').includes('json')?r.json():r.text()
 }
 for(let path of ['/','/admin.html','/scene.js','/walk.mjs','/strings.mjs','/guidance.mjs','/survey.mjs','/app.mjs','/route.mjs','/map.mjs','/sw.js','/style.css','/app.webmanifest','/192.png','/512.png',...Array.from({length:25},(_,i)=>'/photos/-'+String(i+1).padStart(2,0)+'.jpg').filter(x=>!/-11|-24/.test(x))])await check(path)
 assert.equal((await check('/api/google/start',200,{})).enabled,false);await check('/api/google/login',401,{credential:'invalid'})
 await check('/admin.mjs');await check('/schema.sql',404);await check('/server.mjs',404);await check('/api/dashboard',403,{})
 await check('/api/login',401,{login:'admin',password:'wrong'})
 await check('/api/login',200,{login:'student1',password:env.NEW_PASSWORD})
 await check('/api/save',403,{})
 await check('/api/report',201,{text:'test',id:8});await check('/api/count',200,{id:8})
 await check('/api/login',200,{login:'admin',password:env.NEW_PASSWORD})
 let {data,rev,reports,counts}=await check('/api/dashboard',200,{})
 assert.equal(reports[0].message,'test');assert.equal(counts[0].total,1)
 await check('/api/resolve',200,{id:1})
 await check('/api/save',400,{rev,data:{}})
 let wrong=structuredClone(data)
 wrong.places[8].gates[0].path=[[534,263],[534,330],[534,300]]
 await check('/api/save',400,{rev,data:wrong})
 data.places[8].description='checked'
 await check('/api/save',200,{rev,data})
 assert.equal((await check('/api/data')).places[8].description,'checked')
 await check('/api/save',409,{rev,data})
 await check('/api/logout',200,{});await check('/api/dashboard',403,{})
 console.log('PASS',n,'HTTP responses including assets, authentication, roles, reporting, revisions, logout')
}finally{server.kill();await new Promise(ok=>{server.once('close',ok)});rmSync(env.STORE,{recursive:true})}
