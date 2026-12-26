// Standalone local viewer. No package install or network connection required.
const html = require('node:fs').readFileSync(require('node:path').join(__dirname,'index.html'))
const host='127.0.0.1', port=8765, url='http://127.0.0.1:8765/'
require('node:http').createServer((req,res)=>{
 if(req.method!=='GET'||![host+':'+port,'localhost:'+port].includes(req.headers.host)||!['/','/index.html'].includes(req.url.split('?')[0])){
  res.writeHead(404);res.end();return
 }
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Permissions-Policy':'geolocation=(self)','X-Frame-Options':'DENY'})
 res.end(html)
}).listen(port,host,()=>{
 console.log('Open',url,'in Chrome on this device. Stop with Ctrl+C.')
 if(process.platform==='win32')require('node:child_process').spawn('explorer.exe',[url])
})
