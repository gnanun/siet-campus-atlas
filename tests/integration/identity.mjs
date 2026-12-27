import assert from 'node:assert/strict'
import {generateKeyPairSync,sign} from 'node:crypto'
import {verifyCollegeToken} from '../../backend/generated/google.mjs'
const {privateKey,publicKey}=generateKeyPairSync('rsa',{modulusLength:2048})
const now=Math.floor(Date.now()/1000)
const encode=x=>Buffer.from(JSON.stringify(x)).toString('base64url')
function issue(extra={}){
 let msg=encode({alg:'RS256'})+'.'+encode({iss:'https://accounts.google.com',aud:'test-client',nonce:'once',sub:'111',email:'Test@example.org',email_verified:true,exp:now+300,iat:now,...extra})
 return msg+'.'+sign('RSA-SHA256',Buffer.from(msg),privateKey).toString('base64url')
}
const verify=t=>verifyCollegeToken(t,'test-client','once',publicKey)
assert.deepEqual(await verify(issue()),{subject:'111',email:'test@example.org'})
for(let bad of [{aud:'other'},{iss:'other'},{exp:now-1},{nonce:'older'},{email_verified:false},{azp:'other'}])await assert.rejects(verify(issue(bad)))
console.log('PASS local signed ID token and 6 negative claim tests (no Google account used)')
