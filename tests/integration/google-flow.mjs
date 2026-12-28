// Isolated HTTP contract test. Google keys are replaced inside a disposable test process only.
import {generateKeyPairSync,sign,randomUUID} from 'node:crypto'
import {execFileSync,spawn} from 'node:child_process'
import {mkdtempSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
const {publicKey,privateKey}=generateKeyPairSync('rsa',{modulusLength:2048})
let STORE=mkdtempSync(tmpdir()+'/siet-oidc-')
let env={...process.env,STORE,GOOGLE_CLIENT_ID:'qa.invalid',PORT:'18767',NEW_PASSWORD:randomUUID(),SECURE:'0'}
const address='http://127.0.0.1:18767/api/'
let key={...publicKey.export({format:'jwk'}),kid:'local',alg:'RS256',use:'sig'}
let stub=STORE+'/provider.mjs'
writeFileSync(stub,`globalThis.fetch=async url=>{
 if(String(url)!=='https://www.googleapis.com/oauth2/v3/certs') throw Error('Unexpected host')
 return Response.json({keys:[${JSON.stringify(key)}]})
}`)
execFileSync('node',['backend/server.mjs','user','student@example.org','student'],{env})
execFileSync('node',['backend/server.mjs','link-google','student@example.org','qa-user'],{env})
let proc=spawn('node',['--import',pathToFileURL(stub).href,'backend/server.mjs'],{env})
const encode=x=>Buffer.from(JSON.stringify(x)).toString('base64url')
let cookie=''
async function post(path,body,code){
 let res=await fetch(address+path,{method:'POST',headers:{cookie,'content-type':'application/json'},body:JSON.stringify(body)})
 assert.equal(res.status,code,path)
 cookie=res.headers.get('set-cookie')?.split(';')[0]||cookie
 return res.json()
}
try{
 await new Promise((resolve,reject)=>{proc.stdout.once('data',resolve);proc.once('exit',reject)})
 for(let sub of ['unlinked','qa-user']){
 let {client,nonce}=await post('google/start',{},200)
 let now=Math.floor(Date.now()/1000)
 let msg=encode({alg:'RS256',kid:'local'})+'.'+encode({sub,iss:'https://accounts.google.com',aud:client,nonce,email:'student@example.org',email_verified:true,exp:now+120,iat:now})
 let body={credential:msg+'.'+sign('RSA-SHA256',Buffer.from(msg),privateKey).toString('base64url')}
 let result=await post('google/login',body,sub==='qa-user'?200:403)
 if(sub==='qa-user')assert.equal(result,'student')
 await post('google/login',body,401)
 await post('dashboard',{},403)
 }
 console.log('PASS isolated Google login API with local provider keys, linked college role, unlinked refusal, one-use challenge and admin separation')
}finally{proc.kill();await new Promise(resolve=>{proc.once('close',resolve)});rmSync(STORE,{recursive:true})}
