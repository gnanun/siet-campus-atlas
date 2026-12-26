import {checkGates} from '../web/route.mjs'
import data from '../web/campus.json' with {type:'json'}
checkGates(data)
import {build} from 'esbuild'
await build({entryPoints:['src/campus.js'],bundle:true,minify:true,format:'iife',target:'es2020',outfile:'web/scene.js'})
await build({entryPoints:['src/google.js'],bundle:true,minify:true,format:'esm',platform:'node',outfile:'google.mjs'})
import {copyFileSync} from 'node:fs'
for(const suffix of ['js','css'])copyFileSync('src/node_modules/maplibre-gl/dist/maplibre-gl.'+suffix,'web/streets.'+suffix)
copyFileSync('src/node_modules/maplibre-gl/LICENSE.txt','licenses/MapLibre.txt')
