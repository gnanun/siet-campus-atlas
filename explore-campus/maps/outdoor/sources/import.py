import xml.etree.ElementTree as E,json
places=[]
for i,p in enumerate(E.parse('explore-campus/maps/outdoor/sources/source.kml').findall('.//{*}Placemark')):
 a=[list(map(float,t.split(',')[:2])) for t in p.findtext('.//{*}coordinates').split()]
 if a[0]==a[-1]:a.pop()
 pts=[[round((x-77.092)*108320,2),round((13.378-y)*110635,2)] for x,y in a]
 print(i,*(tuple(map(round,k)) for k in pts))
 places.append(dict(id=i,name=p.findtext('{*}name') or '',geometry='LineString' if p.find('./{*}LineString') is not None else 'Polygon',pts=pts))
json.dump(places,open('explore-campus/maps/outdoor/sources/base.json','w'))
