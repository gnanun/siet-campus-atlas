// Google Identity Services sends ID tokens, never passwords, to the same-origin endpoint.
import {createRemoteJWKSet,jwtVerify} from 'jose'
const googleKeys=createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs'))
export async function verifyCollegeToken(token,client,nonce,keys=googleKeys){
 if(!client||!nonce||typeof token!=='string'||token.length>12000)throw Error('Not configured')
 const {payload:p}=await jwtVerify(token,keys,{
   algorithms:['RS256'],audience:client,issuer:['https://accounts.google.com','accounts.google.com'],
   requiredClaims:['exp','iat','sub','email','nonce'],maxTokenAge:'10 minutes'
 })
 if(!p.sub||p.nonce!==nonce||p.email_verified!==true||typeof p.email!=='string'||(p.azp&&p.azp!==client))throw Error('Unverified identity')
 return {subject:p.sub,email:p.email.toLowerCase()}
}
