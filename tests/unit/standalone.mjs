import {readFileSync} from 'node:fs'
import {Script} from 'node:vm'
import assert from 'node:assert/strict'
let html=readFileSync(process.argv[2],'utf8')
assert.equal(html.match(/<html /g).length,1)
assert.equal(html.match(/<\/html>/g).length,1)
assert(html.trimEnd().endsWith('</body>\n</html>'))
assert(!/<script (src|type)=|<link rel="(manifest|stylesheet)"/.test(html))
let code=html.split('<script>')[1].split('</script>')[0]
new Script(code)
assert(code.includes('watchPosition')&&code.includes('"report"')&&code.includes('saveReport'))
assert.equal((code.match(/data:image\/webp;base64/g)||[]).length,23)
console.log('PASS standalone document, bundled code, 23 photos, GPS and report handler')
