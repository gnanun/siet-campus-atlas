"""Integration tests against disposable databases. Never use the operator's STORE."""
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.error import HTTPError
from urllib.request import Request,urlopen
import os,subprocess,json,secrets,sqlite3
with TemporaryDirectory() as t:
 env=dict(os.environ,STORE=t,PORT='18995',NEW_PASSWORD=secrets.token_hex(18),CAMPUS_DIRECTORY='[{"name":"Test campus","url":"https://example.invalid/"}]')
 def node(*args):subprocess.run(['node','backend/server.mjs',*args],env=env,check=True)
 node('setup');node('user','staff','staff');node('user','student','student')
 proc=subprocess.Popen(['node','backend/server.mjs'],env=env,stdout=subprocess.PIPE)
 base='http://127.0.0.1:18995/api/'
 try:
  assert b'listening' in proc.stdout.readline()
  def call(path,data={},cookie='',status=200):
   try:r=urlopen(Request(base+path,json.dumps(data).encode(),headers={'Content-Type':'application/json','Cookie':cookie}))
   except HTTPError as e:r=e
   assert r.status==status,(path,r.status,r.read()[:120])
   if path=='login':return r.headers['set-cookie'].split(';')[0]
   return json.load(r)
  admin,staff,student=[call('login',dict(login=n,password=env['NEW_PASSWORD'])) for n in ('admin','staff','student')]
  call('manage',{},student,403);call('dashboard',{},staff,403)
  assert len(call('news')['campuses'])==1
  b=dict(kind='Lost',body='Test item',place=8)
  q=call('board',b);assert q['state']=='Pending' and not call('news')['board']
  call('moderate',dict(id=q['id'],state='Published'),admin);assert call('news')['board'][0]['body']==b['body']
  call('moderate',dict(id=q['id'],state='Archived'),admin);assert not call('news')['board']
  for k in ['Event','Announcement','Notice']:
   b.update(kind=k,whenAt='2027-01-01T10:00:00Z')
   call('board',b,student,403);call('board',b,admin)
  print('PASS role checks, campus directory, moderation, events, notices and announcements')
  r=call('report',dict(id=3,text='Test repair'),status=201)
  for stage in ['Open','In progress','Resolved']:
   call('job',dict(id=r['id'],owner='Facilities',state=stage),staff)
   assert call('receipt',r)['state']==stage
  assert call('manage',{},staff)['jobs'][0]['resolved']==1
  print('PASS maintenance assignment, receipt and resolution')
  q=call('beacon',{'action':'start'})
  call('beacon',dict(q,action='push',point=[500,90],secret='wrong'),status=403)
  call('beacon',dict(q,action='push',point=[500,90]))
  read=dict(code=q['code'],action='read')
  result=call('beacon',read);assert 'secret' not in result and result['point']==[500,90]
  call('beacon',dict(q,action='stop'));assert call('beacon',read)==None
  print('PASS simulated live-share start, protected update, read and revoke')
  plan=dict(place=8,body='{"nodes":[],"links":[]}',stamp='')
  call('publish-floor',plan,student,403)
  for bad in ['{','null','{"nodes":[]}', '{"nodes":[null],"links":[]}', '{"nodes":[],"links":[[0,1]]}']:
   call('publish-floor',dict(plan,body=bad),admin,400)
  assert call('floor',plan)==None
  stamp=call('publish-floor',plan,admin);assert stamp==call('floor',plan)['stamp']
  call('publish-floor',plan,admin,409)
  call('publish-floor',dict(plan,body='{',stamp=stamp),admin,400)
  assert call('floor',plan)['stamp']==stamp
  print('PASS invalid floor plans rejected without replacing existing revision')
  d=call('dashboard',{},admin);data=d['data'];data['closed'].append(0);data['reasons']={'0':'repairs'}
  call('save',dict(rev=d['rev'],data=data),admin)
  assert call('version')>d['rev'] and 0 in json.load(urlopen(base+'data'))['closed']
  print('PASS floor draft permissions, revision conflict, closure and version feed')
 finally:proc.terminate();proc.wait()
 file=next(Path(t).glob('snapshot-*.db'))
 node('restore',file.name[9:-3])
 with sqlite3.connect(t+'/atlas.db') as con:
  assert con.execute('pragma integrity_check').fetchone()[0]=='ok'
  assert con.execute('select count(*) from board').fetchone()[0]==0
 assert list(Path(t).glob('pre-restore-*.db'))
 print('PASS daily snapshot, database recovery and pre-restore safety copy')
