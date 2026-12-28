import json,math
from copy import deepcopy
from approaches import foot,install
raw=json.load(open('explore-campus/maps/outdoor/sources/base.json'))
assert len(raw)==55 and raw[33]['name']=='engg entrance' and raw[45]['name']=='iti'
def record(i,app):
 q=deepcopy(raw[i]);q.update(id=app,sourceId=i);return q
# Preserve stable IDs in links, analytics and issue reports despite changed KML order.
p=[record(i,k) for k,i in enumerate([*range(14),45,*range(14,31)])]
names="Campus|Durgamba Temple|Hockey Ground|Hospital|Parking|Canteen|Basketball Court|Polytechnic|Engineering|MBA|OBH|Boys Mess|NBH|Nursing|ITI|AHS|Football Ground|Mess|Quarters North|Quarters West|ABC|Medical College|Quarters East Block|Girls Hostel|West Road|South Road|Park Road|Park|North East Road|North Road|Link Road|Field".split('|')
kn="ಆವರಣ|ದುರ್ಗಾಂಬ ದೇವಸ್ಥಾನ|ಹಾಕಿ ಮೈದಾನ|ಆಸ್ಪತ್ರೆ|ಪಾರ್ಕಿಂಗ್|ಕ್ಯಾಂಟೀನ್|ಬಾಸ್ಕೆಟ್‌ಬಾಲ್|ಪಾಲಿಟೆಕ್ನಿಕ್|ಇಂಜಿನಿಯರಿಂಗ್|ಎಂಬಿಎ|ಒಬಿಎಚ್|ಬಾಲಕರ ಊಟದ ಮನೆ|ಎನ್‌ಬಿಎಚ್|ನರ್ಸಿಂಗ್|ಐಟಿಐ|ಎಎಚ್‌ಎಸ್|ಫುಟ್ಬಾಲ್ ಮೈದಾನ|ಊಟದ ಮನೆ|ವಸತಿ ಉತ್ತರ|ವಸತಿ ಪಶ್ಚಿಮ|ಎಬಿಸಿ|ವೈದ್ಯಕೀಯ ಕಾಲೇಜು|ವಸತಿ ಪೂರ್ವ|ಬಾಲಕಿಯರ ವಸತಿ|ಪಶ್ಚಿಮ ರಸ್ತೆ|ದಕ್ಷಿಣ ರಸ್ತೆ|ಉದ್ಯಾನ ರಸ್ತೆ|ಉದ್ಯಾನ|ಈಶಾನ್ಯ ರಸ್ತೆ|ಉತ್ತರ ರಸ್ತೆ|ಸಂಪರ್ಕ ರಸ್ತೆ|ಮೈದಾನ".split('|')
for a in p:
 i=a['id']
 a.update(alias=a['name']+' '+{8:'engg SIET engineering college Shridevi institute of engineering and technology',10:'boys hostel old',12:'boys hostel new',3:'SIMSRH medical hospital',5:'food cafeteria',4:'vehicle car bike',6:'basket ball',27:'garden',9:'management',31:'sports ground'}.get(i,''),name=names[i],kn=kn[i],kind='boundary' if not i else 'sports' if i in (2,6,16,31) else 'park' if i==27 else 'parking' if i==4 else 'road' if i>=24 else 'building',photos={3:[13,16,17,23],8:[1,2,4,10,25],21:[14,21]}.get(i,[]),description='',floors=None)
p[20].update(name='Medical Girls Hostel',kn='ವೈದ್ಯಕೀಯ ಬಾಲಕಿಯರ ವಸತಿ',alias='medical girls hostel ladies womens hostel')
p[22].update(name='Staff Quarters',kn='ಸಿಬ್ಬಂದಿ ವಸತಿ',alias='staff quarters residential')
p[8]['description']='KML fountain approach and shared Engineering–Polytechnic entrance.'
lines=[
 [[69,166],[344,175],[362,168.4],[383,165],[405,169.03],[422,160.45],[439,156],[456,154],[469,153],[486,142],[578,119],[584,126],[591,139],[605,136.6],[625,133.78],[702,110]],
 [[439,156],[441,163],[455,264],[456,270]],
 [[396,279],[456,270],[467,269],[598,257],[630,246],[748,207]],
 [[591,139],[602,157],[621.8,204],[628,227],[630,246]],
 [[591,139],[588,150],[587,185],[590,204],[593,210],[598,213],[608,214],[620,214],[628,227]],
 [[460,269.64],[460,347],[478,346],[549.8,338.7],[600,337.5],[657,330]],
 [[592,257.55],[594,282],[597,307],[600,337.5]],
 [[478,346],[476,400],[473,452]],
 [[490,141],[493,128],[506,117],[549,79],[567,121.52]],
 [[107,167.18],[106.3,241],[103,242]],
 [[550,341.57],[551,375],[552.6,391]],
 [[630,246],[635,264],[637,269],[633,271],[639.7,300],[642,302]],
 [[519,264],[520,278],[527,284],[528.4,291],[526,296],[523,298],[517,297]],
]
# Tie side streets to the exact centerline. Preserve the access LineString separately.
for idx,chain,edge in [(5,2,1),(6,2,2),(8,0,9),(9,0,0),(10,5,3),(12,2,2)]:
 lines[idx][0]=foot(lines[idx][0],*lines[chain][edge:edge+2])
lines[8][-1]=foot(lines[8][-1],*lines[0][9:11])
from osgeo import ogr
def polygon(q):
 return ogr.CreateGeometryFromJson(json.dumps(dict(type='Polygon',coordinates=[q+q[:1]])))
def ring(poly):
 assert poly.IsValid() and poly.GetGeometryName()=='POLYGON'
 return json.loads(poly.ExportToJson())['coordinates'][0][:-1]
# Retain Engineering at the two tiny overlaps, trim adjacent wings.
for i in [7,9]:
 p[i]['pts']=ring(polygon(p[i]['pts']).Difference(polygon(p[8]['pts'])))
p[11]['pts']=ring(polygon(p[11]['pts']).Difference(polygon(p[14]['pts'])))
# Eliminate a narrow return and keep the hostel and Nursing inside the wall.
wall=p[0]['pts']
wall[9:11]=[[428.19,415.54]]

wall[12:14]=[[555.86,393.1],[670.53,378.5]]
assert polygon(wall).IsValid()
for i,alias in {1:'temple durga durgamba',2:'hockey stadium',3:'SIMSRH OPD research centre',4:'car park bike stand cycle',5:'cafe canteen restaurant',7:'diploma',8:'be btech siet engg engineering block',10:'old boys hostel',11:'dining hall',12:'new boys hostel',13:'nursing college',14:'industrial training institute',15:'allied health sciences',16:'soccer',21:'SIMS MBBS Shridevi medical college',23:'ladies womens hostel',27:'garden',31:'playground'}.items():p[i]['alias']+=' '+alias
for place in p:
 if place['kind']=='building':place.update(floors=4,height=12.8)
 for g in place.get('gates',[]):g['modes']=['walk','chair']

# Use projected points on the actual boundary, define the gap and network endpoint together.
openings=[]
def cut(i,f,width,label,kn,road,link,official=False):
 a,b=wall[i],wall[(i+1)%len(wall)]
 n=math.dist(a,b)
 def pos(t):return [x+(y-x)*t for x,y in zip(a,b)]
 lo,hi=f-width/2/n,f+width/2/n
 assert 0<lo<hi<1
 c=pos(f)
 # last metre from the inside of the kerb to the arch
 approach=link[-1]
 v=[(x-y)/math.dist(c,approach) for x,y in zip(c,approach)]
 stop=[x-0.65*y for x,y in zip(c,v)]
 lines.append(link+[stop])
 openings.append(dict(edge=i,lo=lo,hi=hi,left=pos(lo),right=pos(hi),center=c,point=stop,official=official,name=label,kn=kn,road=road,width=width,estimated=True))
 if official:
  src=33+len(openings)-1
  g=polygon(raw[src]['pts']).Centroid()
  x,y=g.GetX(),g.GetY()
  lines[-1].insert(-1,[x,y])
  openings[-1].update(arch=[x,y],sourceId=src)
  stop=[x,y]
  p.append(dict(id=len(p),kind='gate',name=label,kn=kn,pts=raw[src]['pts'],sourceId=src,point=stop,alias=('engineering engg siet main gate' if road==25 else 'medical hospital sims gate'),photos=[7,8] if road==25 else [7,23],description='',opening=len(openings)-1,confidence='moderate'))
def fraction(i,v):
 a,b=wall[i],wall[(i+1)%len(wall)]
 return math.dist(a,foot(v,a,b))/math.dist(a,b)
for i,label,lang,road,origin in [(33,'Engineering Entrance','ಇಂಜಿನಿಯರಿಂಗ್ ಪ್ರವೇಶದ್ವಾರ',25,[748,207]),(34,'Medical Entrance','ವೈದ್ಯಕೀಯ ಪ್ರವೇಶದ್ವಾರ',28,[702,110])]:
 g=polygon(raw[i]['pts']).Centroid()
 cut(17,fraction(17,[g.GetX(),g.GetY()]),13,label,lang,road,[origin],True)
cut(6,fraction(6,[103,243]),6.7,'Girls Hostel Road','ಬಾಲಕಿಯರ ವಸತಿ ರಸ್ತೆ',41,[[103,242]])
cut(10,fraction(10,[473,454]),9,'Hostel Road','ವಸತಿ ರಸ್ತೆ',32,[[473,452]])
cut(14,fraction(14,[658,330]),8,'Rear Engineering Road','ಇಂಜಿನಿಯರಿಂಗ್ ಹಿಂಬದಿ ರಸ್ತೆ',31,[[657,330]])
for i,label,lang,kind in [(40,'Unidentified buildings','ಗುರುತಿಸದ ಕಟ್ಟಡಗಳು','building'),(53,'Fountain','ಕಾರಂಜಿ','fountain')]:
 q=record(i,len(p));q.update(name=label,kn=lang,kind=kind,alias='water fountain garden' if i==53 else '',photos=[],description='',restricted=i==40)
 if i==40:q.update(floors=4,height=12.8)
 p.append(q)
install(p,raw)
p[4]['gates'][0].update(kind='drive',modes=['walk','chair','cycle','car','bike'])
# Keep the three road termini as internal origins, with continuous walls.
roadStarts=[{k:o[k] for k in ('name','kn','point','center','edge','road')} for o in openings[2:]]
openings=openings[:2]
walls=[]
for i,a in enumerate(wall):
 b=wall[(i+1)%len(wall)]
 for o in sorted([o for o in openings if o['edge']==i],key=lambda o:o['lo']):
  walls.append([a,o['left']]);a=o['right']
 walls.append([a,b])
modes={};walkways=[];gaps=[];segment=0
roads=ogr.Geometry(ogr.wkbMultiPolygon)
for q in p:
 if q['kind']=='road':roads.AddGeometry(polygon(q['pts']))
for src in [31,32,39,41,52]:roads.AddGeometry(polygon(raw[src]['pts']))
roads=roads.UnionCascaded()
for j,line in enumerate(lines):
 for a,b in zip(line,line[1:]):
  g=ogr.CreateGeometryFromJson(json.dumps(dict(type='LineString',coordinates=[a,b])))
  if g.Difference(roads).Length()>.001:gaps.append(segment)
  if j in (4,10,12) or j==11 and a==[637,269] or j==11 and a[1]>=271:walkways.append(segment)
  modes[segment]=['walk','chair']+([] if segment in walkways else ['bike','car','cycle'])
  segment+=1
# Clip the union of mapped rights-of-way to the compound and to fixed obstacles.
# The final LineString traces the edges of a forecourt. Use it for paving only.
def line(path):
 return ogr.CreateGeometryFromJson(json.dumps(dict(type='LineString',coordinates=path)))
def pieces(g):
 if g.IsEmpty():return []
 if g.GetGeometryName()=='POLYGON':
  if g.Area()<0.05:return []
  return [[[[round(x,4),round(y,4)] for x,y in r[:-1]] for r in json.loads(g.ExportToJson())['coordinates']]]
 return [r for child in g for r in pieces(child)]
# Road corridors follow the same graph used to compute journeys.
# KML road outlines cross buildings and grass. They remain survey evidence,
# never extra asphalt. Separate the parking spur and footpaths at source.
drives=ogr.Geometry(ogr.wkbMultiPolygon)
walk=polygon(raw[36]['pts'])
for i,path in enumerate(lines):
 if i in (4,10,12):walk=walk.Union(line(path).Buffer(1.04,4))
 else:
  radius={0:3.15,1:3.2,2:4.15,3:3.15,5:3.05,6:3.05,8:2.9,9:2.8,11:2.7,13:4.15,14:3.25}.get(i,3.1)
  if i==0:
   drives.AddGeometry(line(path[:6]).Buffer(2.8,8))
   drives.AddGeometry(line(path[5:]).Buffer(radius,8))
  else:drives.AddGeometry(line(path if i!=11 else path[:3]).Buffer(radius,8))
  if i==11:walk=walk.Union(line(path[2:]).Buffer(1.06,4))
paved=drives.UnionCascaded()
for idx in [35,37,38,42,43,44,46,47,48,49,50,51,52]:
 walk=walk.Union(polygon(raw[idx]['pts']))
for place in p:
 for g in place.get('gates',[]):
  path=g['path']
  joint=min((foot(path[0],a,b) for l in lines for a,b in zip(l,l[1:])),key=lambda x:math.dist(x,path[0]))
  g['path'][0]=joint
  if g['kind']=='drive':paved=paved.Union(line(path).Buffer(2,4))
  else:walk=walk.Union(line(path).Buffer(.96,4))
allowed=polygon(wall)
for q in p:
 if q['kind'] not in ('gate','boundary','road'):allowed=allowed.Difference(polygon(q['pts']))
paved=paved.Intersection(allowed)
for q in p:
 if q['kind']=='building':
  paved=paved.Difference(polygon(q['pts']).Buffer(3.12,12))

# Parallel footways at the three frontages. Keep the lawns between kerb and path.
for i in [17,18,19]:
 a,b=p[i]['pts'][1:3] if i==17 else p[i]['pts'][2:4]
 length=math.dist(a,b)
 dx,dz=[(v-u)/length for u,v in zip(a,b)]
 def front(t):return [a[0]+dx*t-dz*2.13,a[1]+dz*t+dx*2.13]
 walk=walk.Union(line([front(1.4),front(length-1.4)]).Buffer(.82,6))
walk=walk.Intersection(allowed).Difference(paved)
surfaces=dict(road=pieces(paved),paths=pieces(walk))

appearance=json.load(open('explore-campus/maps/outdoor/sources/appearance.json'))
for item in p:
 if str(item['id']) in appearance:item['appearance']=appearance[str(item['id'])]
json.dump(dict(version=9,roadStarts=roadStarts,surfaces=surfaces,source='Digital Twin (2).kml',places=p,lines=lines,gaps=gaps,closed=[],vehicleEstimated=True,modes=modes,walkways=walkways,walls=walls,openings=openings),open('explore-campus/maps/outdoor/campus.json','w'),ensure_ascii=False,indent=1)
