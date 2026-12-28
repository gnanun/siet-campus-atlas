// Reproduce an extracted GitHub source archive with installed dependencies, but no .git.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {cpSync, existsSync, mkdtempSync, readFileSync, rmSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'

const root=mkdtempSync(join(tmpdir(),'siet-archive-'))
try {
 const manifest=readFileSync('SHA256SUMS.txt','utf8')
 for(const line of manifest.trimEnd().split(/\r?\n/)){
  const file=line.slice(66)
  assert(!/[:\\]/.test(file)&&file.split('/').every(s=>s&&s!=='.'&&s!=='..'))
  cpSync(file,join(root,file))
 }
 cpSync('SHA256SUMS.txt',join(root,'SHA256SUMS.txt'))
 cpSync('node_modules',join(root,'node_modules'),{recursive:true})
 assert(!existsSync(join(root,'.git')))
 const sync=(...args)=>execFileSync(process.execPath,['scripts/sync.mjs',...args],{cwd:root,stdio:'inherit'})
 sync('--check')
 rmSync(join(root,'html/SIET-V1.html'))
 sync()
 assert.equal(readFileSync(join(root,'SHA256SUMS.txt'),'utf8'),manifest)
 assert(readFileSync(join(root,'html/SIET-V1.html')).equals(readFileSync('index.html')))
 console.log('PASS source ZIP without Git metadata verifies and regenerates identical V1 HTML')
} finally {
 rmSync(root,{recursive:true,force:true})
}
