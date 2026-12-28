"""Bounded HTTPS replay for site-dist only. Requires Python 3.12, aiohttp and openssl.
Run from the repository root with python tests/performance/burst.py.
Never sends requests to the public website. One TLS connection per simulated visitor.
"""
import asyncio, gzip, hashlib, json, math, ssl, subprocess
from collections import Counter
from multiprocessing import Process, Pipe
from pathlib import Path
from tempfile import TemporaryDirectory
from aiohttp import web, ClientSession, ClientTimeout

HOST='127.0.0.1'
ROOT='/siet-campus-atlas/'
COLD=['','offline.js','192.png','512.png','app.webmanifest']
WARM=['','offline.js']

def payloads():
    result={}
    for name in COLD:
        raw=Path('site-dist',name or 'index.html').read_bytes()
        result[name]=raw if name.endswith('.png') else gzip.compress(raw,6,mtime=0)
    return result

def serve(channel,cert,key):
    files=payloads()
    async def deliver(request):
        name=request.match_info['asset']
        if name not in files:
            raise web.HTTPNotFound()
        headers={} if name.endswith('.png') else {'Content-Encoding':'gzip'}
        return web.Response(body=files[name],headers=headers)
    async def run():
        context=ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
        context.load_cert_chain(cert,key)
        app=web.Application()
        app.router.add_get(ROOT+'{asset:.*}',deliver)
        runner=web.AppRunner(app,access_log=None)
        await runner.setup()
        await web.TCPSite(runner,HOST,0,ssl_context=context,backlog=4096).start()
        channel.send(runner.addresses[0][1])
        await asyncio.Event().wait()
    asyncio.run(run())

async def burst(port,tls,paths,n):
    loop=asyncio.get_running_loop()
    base=f'https://{HOST}:{port}'+ROOT
    hashes={k:hashlib.sha256(v).digest() for k,v in payloads().items()}
    gate=asyncio.Event()
    active=peak=0
    async def visit():
        nonlocal active,peak
        await gate.wait()
        active+=1
        peak=max(peak,active)
        front=None
        count=0
        try:
            async with ClientSession(auto_decompress=False,timeout=ClientTimeout(total=90)) as client:
                for name in paths:
                    async with client.get(base+name,ssl=tls,allow_redirects=False) as r:
                        if r.status!=200:
                            raise ValueError(str(r.status))
                        check=hashlib.sha256()
                        async for block in r.content.iter_chunked(65536):
                            check.update(block)
                        if check.digest()!=hashes[name]:
                            raise ValueError('Body mismatch')
                        count+=1
                        if not name:
                            front=loop.time()-start
            return front,loop.time()-start,count,''
        except Exception as error:
            return front,loop.time()-start,count,type(error).__name__+str(error)[:80]
        finally:
            active-=1
    tasks=[asyncio.create_task(visit()) for i in range(n)]
    await asyncio.sleep(0)
    start=loop.time()
    gate.set()
    rows=await asyncio.gather(*tasks)
    errors=Counter(row[3] for row in rows if row[3])
    def percentile(index,fraction):
        times=sorted(row[index] for row in rows if row[index] is not None)
        return round(times[math.ceil(fraction*len(times))-1]*1000) if times else None
    result=dict(mode='first' if paths==COLD else 'reload',users=n,peak=peak,
                requests=sum(row[2] for row in rows),errors=dict(errors),
                html95=percentile(0,.95),p50=percentile(1,.5),p95=percentile(1,.95),
                p99=percentile(1,.99),max=percentile(1,1))
    result['pass']=not errors and peak==n and result['html95']<=2000 and result['p95']<=5000
    print(json.dumps(result),flush=True)
    if errors or peak!=n:
        raise RuntimeError('Check the generator and server logs')
    await asyncio.sleep(1)

async def test(port,cert):
    tls=ssl.create_default_context(cafile=cert)
    print('Staged HTML',hashlib.sha256(Path('site-dist/index.html').read_bytes()).hexdigest(),flush=True)
    print('Response bytes', {name:len(data) for name,data in payloads().items()},flush=True)
    for paths in [COLD,WARM]:
        for n in [200,500,1000,2000]:
            await burst(port,tls,paths,n)

if __name__=='__main__':
    with TemporaryDirectory() as tmp:
        cert,key=Path(tmp)/'cert.pem',Path(tmp)/'key.pem'
        subprocess.run(['openssl','req','-x509','-newkey','rsa:2048','-nodes','-subj','/CN=localhost',
                        '-addext','subjectAltName=IP:'+HOST,'-days','1','-keyout',key,'-out',cert],
                       check=True,stderr=subprocess.DEVNULL)
        receiver,sender=Pipe(duplex=False)
        process=Process(target=serve,args=(sender,cert,key),daemon=True)
        process.start()
        try:
            if not receiver.poll(15):
                raise RuntimeError('Local test server did not start')
            asyncio.run(test(receiver.recv(),cert))
        finally:
            process.terminate()
            process.join()
