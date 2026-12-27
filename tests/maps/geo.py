"""Independent OGR audit in local metres. No live survey assumptions."""
from osgeo import ogr
import csv,json,math,sys,xml.etree.ElementTree as ET
sys.path.insert(0,'explore-campus/maps/outdoor/sources')
from approaches import foot
d=json.load(open('explore-campus/maps/outdoor/campus.json'))
source=json.load(open('explore-campus/maps/outdoor/sources/base.json'))
marks=ET.parse('explore-campus/maps/outdoor/sources/source.kml').findall('.//{*}Placemark')
assert len(source)==len(marks)==55
def gps(pt):return round(13.378-pt[1]/110635,8),round(77.092+pt[0]/108320,8)
def shape(t,c):return ogr.CreateGeometryFromJson(json.dumps(dict(type=t,coordinates=c)))
def polygon(q):return shape('Polygon',[q+q[:1]])
def ln(q):return shape('LineString',q)
def point(q):return shape('Point',q)
def validate(g):
 assert boundary.Contains(g),g.ExportToWkt()
 for p,obj in zip(places,polys):
  if p['kind'] not in ['boundary','gate','road']:assert not obj.Intersects(g),(p['name'],g.ExportToWkt())
for m,x in zip(marks,source):
 vertices=[list(map(float,q.split(',')[:2])) for q in m.findtext('.//{*}coordinates').split()]
 if vertices[0]==vertices[-1]:vertices.pop()
 assert len(vertices)==len(x['pts'])
 for (lon,lat),v in zip(vertices,x['pts']):
  assert math.dist([(lon-77.092)*108320,(13.378-lat)*110635],v)<.0072
print('PASS 54 polygon rings and 1 line, all input vertices within 7.2 mm of KML after local rounding')
places=d['places']
polys=[polygon(x['pts']) for x in places]
assert all(p.IsValid() for p in polys)
boundary=polys[0]
for i,item in enumerate(places):
 if item['kind']!='building':continue
 assert boundary.Contains(polys[i]),i
 assert item['height']==12.8 and item['floors']==4
 for j in range(i):
  if places[j]['kind']=='building':assert polys[i].Intersection(polys[j]).Area()<.001
print('PASS building shells inside campus, four model levels, zero footprint overlap')
segments=[(a,b) for l in d['lines'] for a,b in zip(l,l[1:])]
for e in segments:validate(ln(e))
paths=[];coords=set()
for i,item in enumerate(places):
 for g in item.get('gates',[]):
  path=g['path'];tip=path[-1]
  assert min(math.dist(foot(path[0],a,b),path[0]) for a,b in segments)<.001
  validate(ln(path))
  gap=polys[i].Distance(point(tip))
  assert gap<.5,(item['name'],gap)
  coords.add(tuple(tip))
  paths.append([i,item['name'],g['label'],*gps(tip),round(gap,3),g['status'],g['source']])
assert len(paths)==len(coords)==30
print('PASS',len(segments),'road and path segments and',len(paths),'approaches inside perimeter and clear of buildings, fields, parking, park and fountain')
def write(name,cols,rows):
 with open('docs/'+name+'.csv','w',newline='',encoding='utf-8-sig') as f:
  w=csv.writer(f);w.writerow(cols);w.writerows(rows)
write('approaches',['App ID','Destination','Access','Latitude','Longitude','Edge offset m','Status','Basis'],paths)
cuts=[]
for o in d['openings']:
 if o['official']:
  ref=polygon(source[o['sourceId']]['pts'])
  assert ref.Contains(point(o['arch']))
  assert ref.Centroid().Distance(point(o['arch']))<.001
 for v in [o['left'],o['right'],o['center']]:assert boundary.Boundary().Distance(point(v))<1e-7
 assert min(math.dist(o['point'],b) for _,b in segments)<.001
 cuts.append([o['name'],*gps(o.get('arch',o['center'])),*gps(o['center']),o.get('sourceId',o['road']),o['width'],'KML polygon centre' if o['official'] else 'Inferred road extension'])
assert abs(boundary.Boundary().Length()-sum(o['width'] for o in d['openings'])-sum(math.dist(a,b) for a,b in d['walls']))<.001
write('openings',['Name','Reference latitude','Reference longitude','Wall latitude','Wall longitude','KML index','Model opening width m','Basis'],cuts)
write('network',['Edge','Start latitude','Start longitude','End latitude','End longitude','Length m','Estimated modes','Extends beyond mapped road polygons'],[[i,*gps(a),*gps(b),round(math.dist(a,b),2),' '.join(d['modes'][str(i)]),i in d['gaps']] for i,(a,b) in enumerate(segments)])
print('PASS named arch positions at KML centroids, two linked openings, intact remainder of the perimeter')

# Verify the exported full-width road polygons, accounting for inner rings.
road=shape('MultiPolygon',[[r+r[:1] for r in rings] for rings in d['surfaces']['road']])
assert road.IsValid() and road.GetGeometryCount()==1
clearances=[]
for p,g in zip(places,polys):
 if p['kind']!='building':continue
 gap=g.Distance(road)
 assert gap>=3.10,(p['name'],gap)
 if p['id'] in (17,18,19):assert source[p['sourceId']]['pts']==p['pts']
 clearances.append([p['id'],p['name'],round(gap,3)])
for i,(a,b) in enumerate(segments):
 if i not in d['walkways']:assert ln([a,b]).Difference(road).Length()<.002,('drive off surface',i)
write('clearances',['App ID','Building','Shortest model distance to asphalt (m)'],clearances)
print('PASS full road polygon vs',len(clearances),'building footprints and all vehicle segments')
