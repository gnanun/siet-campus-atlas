import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'

const origin='https://campus.test'
for(const file of ['offline.js','sw.js']){
 const events={}, navigator={onLine:true}
 let online=true, storage='blocked', calls=0
 const caches={async open(){
  if(storage==='blocked')throw Error('Storage blocked')
  return {async match(){
   if(storage==='unreadable')throw Error('Read denied')
   return new Response('saved')
  }, async put(){throw Error('Quota full')}}
 }}
 runInNewContext(readFileSync('frontend/pwa/'+file,'utf8'),{
  URL, Response, location:{origin},navigator,caches,
  self:{registration:{scope:origin+'/'},addEventListener:(type,fn)=>events[type]=fn},
  async fetch(){calls++;if(!online)throw Error('Offline');return new Response('live')}
 })
 function load(method='GET',path='/?lite=1'){
  let result
  events.fetch({request:{method,url:origin+path,mode:'navigate'},respondWith:p=>result=p})
  return result
 }
 for(storage of ['blocked','unreadable','full']){
  const before=calls
  assert.equal(await (await load()).text(),'live')
  assert.equal(calls-before,1)
 }
 navigator.onLine=online=false
 assert.equal(await (await load()).text(),'saved')
 assert.equal(load('POST'),undefined)
 assert.equal(load('GET','/api/beacon'),undefined)
 console.log('PASS',file,'storage denied, failed read, full quota, offline navigation and exclusions')
}
