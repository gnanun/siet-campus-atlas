"""Test one legacy revision and a second upgrade using a disposable store."""
import json,sqlite3,tempfile,os,subprocess,sys
from pathlib import Path
with tempfile.TemporaryDirectory() as t:
 old=Path(sys.argv[1]).read_text() if len(sys.argv)>1 else json.dumps({'version':8})
 assert json.loads(old)['version']==8
 db=sqlite3.connect(t+'/atlas.db')
 db.executescript(Path('database/schema.sql').read_text())
 db.execute('INSERT INTO revisions(body) VALUES (?)',(old,))
 db.execute("INSERT INTO reports(place,message) VALUES (8,'Review entrance')")
 db.execute("INSERT INTO counts VALUES (8,17)")
 db.commit()
 env=dict(os.environ,STORE=t)
 for _ in range(2):subprocess.run(['node','backend/server.mjs','upgrade'],env=env,check=True)
 rows=[r[0] for r in db.execute('SELECT body FROM revisions ORDER BY id')]
 assert len(rows)==2 and rows[0]==old and json.loads(rows[1])==json.loads(Path('explore-campus/maps/outdoor/campus.json').read_text())
 assert db.execute('SELECT total FROM counts').fetchone()[0]==17
 assert db.execute('SELECT message FROM reports').fetchone()[0]=='Review entrance'
 print('PASS V8 upgrade, prior revision retained, counts and reports retained, repeat adds nothing')
 db.close()

# Recreate both directory layouts without touching any operator database.
import shutil
with tempfile.TemporaryDirectory() as t:
 root=Path(t)
 for name in ['backend','database','explore-campus']:
  shutil.copytree(name,root/name)
 legacy=root/'SIET/store'
 current=root/'store'
 explicit=root/'separate'
 env=dict(os.environ)
 env.pop('STORE',None)
 def upgrade(**settings):
  subprocess.run(['node','backend/server.mjs','upgrade'],cwd=root,env={**env,**settings},check=True)
 upgrade(STORE=str(legacy))
 with sqlite3.connect(legacy/'atlas.db') as db:
  db.execute("INSERT INTO counts VALUES (8,33)")
 db.close()
 upgrade()
 assert not current.exists()
 with sqlite3.connect(legacy/'atlas.db') as db:
  assert db.execute('SELECT total FROM counts WHERE total=33').fetchone()==(33,)
 db.close()
 upgrade(STORE=str(explicit))
 assert (explicit/'atlas.db').exists()
 legacy.rename(root/'old')
 upgrade()
 assert (current/'atlas.db').exists()
 print('PASS V13 default store discovery, explicit path override and clean V14 setup')
