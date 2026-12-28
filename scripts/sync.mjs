// The repository entry point and portable download stay byte-identical. Pages derives its light shell from this same build.
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {readFileSync, readdirSync, writeFileSync, mkdtempSync, rmSync, existsSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'

process.chdir(fileURLToPath(new URL('../', import.meta.url)))
const check = process.argv.includes('--check')
const {version,archive}=JSON.parse(readFileSync('config/release.json','utf8'))
assert(Number.isInteger(version)&&version===1,'Keep public release V1 until indoor maps are ready')
const named=join(archive,'SIET-V'+version+'.html')
execFileSync(process.execPath,['scripts/compile.mjs',...(check?['--check']:[])],{stdio:'inherit'})
for (const name of readdirSync(archive)) {
  const n = name.match(/^SIET-V(\d+)\.html$/)?.[1]
  assert(!n || Number(n) <= Number(version), 'Refusing to overwrite an earlier version')
}
const outputs = ['index.html', named]
const run = (...args) => execFileSync(process.execPath, args, {stdio:'inherit'})
const tmp = mkdtempSync(join(tmpdir(), 'siet-build-'))
function sync(path, bytes) {
  if (existsSync(path) && readFileSync(path).equals(bytes)) return
  if (check) throw new Error('Missing or stale output: ' + path)
  writeFileSync(path, bytes)
  console.log('Updated', path)
}
try {
  const file = join(tmp, 'standalone.html')
  run('scripts/standalone.mjs', file)
  run('tests/unit/standalone.mjs', file)
  const bytes = readFileSync(file)
  assert(bytes.includes('<title>SIET') && bytes.includes('Campus Atlas V' + version))
  for (const path of outputs) sync(path, bytes)

  // A GitHub source ZIP has no Git metadata. Reuse its exact manifest
  // so local dependencies, credentials and data never enter a rebuilt archive.
  const tracked = existsSync('.git')
    ? execFileSync('git', ['ls-files', '-z'], {encoding:'utf8'}).split('\0').filter(Boolean)
    : readFileSync('SHA256SUMS.txt','utf8').trimEnd().split(/\r?\n/).map(line=>{
        const path=/^[a-f0-9]{64}[ ]{2}(.+)$/.exec(line)?.[1]
        assert(path && !/[:\\]/.test(path) && path.split('/').every(part=>part && part!=='.' && part!=='..'), 'Invalid archive manifest path')
        return path
      })
  const paths = new Set([...tracked, ...outputs])
  paths.delete('SHA256SUMS.txt')
  const sums = [...paths].sort().map(path => {
    assert(!/[\r\n\\]/.test(path), 'Unsupported checksum path')
    return createHash('sha256').update(readFileSync(path)).digest('hex') + '  ' + path + '\n'
  }).join('')
  sync('SHA256SUMS.txt', Buffer.from(sums))
  console.log('Verified', named, 'and index.html against source and checked', paths.size, 'files')
  if (process.env.GITHUB_OUTPUT) {
    const {appendFileSync} = await import('node:fs')
    appendFileSync(process.env.GITHUB_OUTPUT, 'page=' + named + '\n')
  }
} finally {
  rmSync(tmp, {recursive:true, force:true})
}
