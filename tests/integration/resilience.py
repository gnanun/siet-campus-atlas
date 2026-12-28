"""Bounded, loopback-only load and interruption tests with a disposable store."""
from concurrent.futures import ThreadPoolExecutor
from contextlib import contextmanager
from http.client import HTTPConnection
from pathlib import Path
from tempfile import TemporaryDirectory
from time import perf_counter
import json, math, os, secrets, sqlite3, subprocess

@contextmanager
def server(env):
    proc = subprocess.Popen(['node','backend/server.mjs'], env=env, stdout=subprocess.PIPE)
    try:
        assert b'listening' in proc.stdout.readline()
        yield
    finally:
        proc.terminate()
        proc.wait(timeout=10)

def request(name, data=None, cookie='', statuses=(200,)):
    client = HTTPConnection('127.0.0.1', 18986, timeout=15)
    try:
        method = 'GET' if data is None else 'POST'
        headers = {'Content-Type':'application/json', 'Cookie':cookie}
        start = perf_counter()
        client.request(method, '/api/'+name, None if data is None else json.dumps(data), headers)
        response = client.getresponse()
        raw = response.read()
        elapsed = (perf_counter()-start)*1000
        assert response.status in statuses, (name,response.status)
        return response.status, json.loads(raw), response.getheader('Set-Cookie','').split(';')[0], elapsed
    finally:
        client.close()

def load(i):
    if i%5==0:
        result = request('report',{'id':8,'text':'QA '+str(i)},statuses=(201,))
        assert result[1]['tracking']
    else:
        result = request('data')
        assert len(result[1]['openings'])==2 and result[1]['_rev']==1
    return result

def check_faults(db, cookie, item):
    failures = []
    for action, table, operation, body in [
        ('report','tasks','INSERT',{'id':8,'text':'Simulated interruption'}),
        ('job','reports','UPDATE',dict(id=item,owner='QA',state='In progress')),
        ('resolve','reports','UPDATE',dict(id=item))
    ]:
        # Stop the second write, while leaving the server and all reads available.
        db.execute("CREATE TRIGGER interrupt BEFORE "+operation+" ON "+table+
                   " BEGIN SELECT RAISE(ABORT,'test interruption'); END")
        try:
            request(action, body, cookie, (503,))
        finally:
            db.execute('DROP TRIGGER interrupt')
        count = db.execute('SELECT count(*) FROM reports').fetchone()[0]
        row = db.execute('SELECT state, owner, resolved FROM tasks JOIN reports ON report=id WHERE id=?',(item,)).fetchone()
        if count!=24 or row!=('Open','',0):
            failures.append((action,count,row))
            # Reset this disposable fixture so each failure is diagnosed independently.
            db.execute("DELETE FROM reports WHERE message='Simulated interruption'")
            db.execute("UPDATE tasks SET state='Open',owner='' WHERE report=?",(item,))
    assert not failures, failures
    print('PASS simulated interruptions rolled back report, assignment and resolution')

with TemporaryDirectory() as tmp:
    env = dict(os.environ, HOST='127.0.0.1', PORT='18986', STORE=tmp, NEW_PASSWORD=secrets.token_hex(20),
               GOOGLE_CLIENT_ID='', SECURE='0')
    subprocess.run(['node','backend/server.mjs','setup'],env=env,check=True)
    with server(env):
        _,_,cookie,_=request('login',{'login':'admin','password':env['NEW_PASSWORD']})
        with ThreadPoolExecutor(max_workers=12) as pool:
            start=perf_counter()
            results=list(pool.map(load,range(120)))
            seconds=perf_counter()-start
            times=sorted(x[3] for x in results)
            receipts=[x[1] for x in results if x[0]==201]
            assert len(set(r['id'] for r in receipts))==len(set(r['tracking'] for r in receipts))==24
            print('PASS 96 map reads and 24 unique reports, 12 workers, %.2f s, %.1f requests/s, p50 %.1f ms, p95 %.1f ms, max %.1f ms' %
                  (seconds,120/seconds,times[59],times[math.ceil(.95*len(times))-1],times[-1]))
            current=request('data')[1]
            current.pop('_rev')
            def publish(i):
                return request('save',{'rev':1,'data':current},cookie,(200,409))[0]
            assert sorted(pool.map(publish,range(8)))==[200]+[409]*7
            assert request('data')[1]['_rev']==2
            print('PASS eight competing map revisions produced one commit and seven conflicts')
        db=sqlite3.connect(Path(tmp)/'atlas.db',isolation_level=None)
        try:
            check_faults(db,cookie,receipts[0]['id'])
        finally:
            db.close()
        request('resolve',{'id':receipts[0]['id']},cookie)
    with server(env):
        assert request('data')[1]['_rev']==2
        for i,r in enumerate(receipts):
            record=request('receipt',{'tracking':r['tracking']})[1]
            assert record['id']==r['id'] and record['state']==('Open' if i else 'Resolved')
        print('PASS persisted the map revision and all 24 receipt states across restart')
