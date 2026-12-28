// Public routes stay stable when source modules move. No filesystem fallback.
const files=new Map()
for(const name of ['index.html','style.css','scene.js','app.mjs','admin.mjs','streets.js','streets.css'])
 files.set('/'+name,'assets/generated/'+name)
for(const name of ['192.png','512.png'])files.set('/'+name,'assets/icons/'+name)
for(const name of ['emblem.png','shridevi.png'])files.set('/'+name,'assets/branding/'+name)
for(const name of ['sw.js','app.webmanifest'])files.set('/'+name,'frontend/pwa/'+name)
files.set('/admin.html','frontend/admin/admin.html')
// Explicit legacy entry points for earlier clients and their relative imports.
for(const path of [
 'explore-campus/maps/outdoor/walk.mjs','explore-campus/maps/outdoor/map.mjs',
 'explore-campus/navigation/route.mjs','explore-campus/navigation/guidance.mjs',
 'frontend/i18n/strings.mjs','frontend/admin/survey.mjs'
]){
 files.set('/'+path.split('/').pop(),path)
 files.set('/'+path,path)
}
files.set('/navigation/route.mjs','explore-campus/navigation/route.mjs')
export function staticFile(path){
 if(/^\/photos\/-\d\d\.jpg$/.test(path))return 'explore-campus/assets/images/'+path.slice(8)
 return files.get(path)
}
