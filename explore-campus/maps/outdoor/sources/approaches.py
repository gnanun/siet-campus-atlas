"""Campus door-to-facility associations. Keys are stable application IDs.
Source IDs are zero-based KML placemark positions, never application IDs."""
from math import dist
def foot(v,a,b):
 d=[y-x for x,y in zip(a,b)]
 t=min(1,max(0,sum((x-y)*z for x,y,z in zip(v,a,d))/(sum(z*z for z in d) or 1)))
 return [x+t*z for x,z in zip(a,d)]
def near(v,pts):return min((foot(v,a,b) for a,b in zip(pts,pts[1:]+pts[:1])),key=lambda t:dist(v,t))
def install(p,raw):
 def add(i,label,path,target,src=None,photos=None):
  # Stop just outside the surface, along the last inbound segment.
  edge=near(target,p[i]['pts']);a=path[-1];n=dist(a,edge)
  tip=[x+(y-x)*min(.23/n,.35) for x,y in zip(edge,a)]
  evidence=('KML feature '+str(src)+' · '+(raw[src]['name'] or 'unnamed')+'. Approach axis and doorway inferred from polygon and frontage.' if src else 'Estimated from the closest unobstructed frontage and nearby roads.')
  g=dict(label=label,status='estimated',source=evidence,sourceId=src,kind='walkway',modes=['walk','chair'],path=path+[tip])
  p[i].setdefault('gates',[]).append(g)
  p[i]['confidence']='moderate' if src else 'low'
  if photos:p[i]['photos']=photos
 add(1,'South frontage',[[609,135]],[609,129.6])
 add(2,'South touchline',[[687,228]],[687,214.1])
 add(3,'East portico',[[589,194]],[584,194],48)
 add(4,'North parking access',[[637,269]],[638,271.2],54)
 add(5,'West frontage',[[642,302]],[644,307],54)
 add(6,'North sideline',[[612,254]],[612,263.2])
 add(7,'East side',[[596,304]],[582,304],38,[6])
 add(7,'Shared entrance',[[549,262],[552,284]],[555,297],37)
 add(8,'Fountain lobby',[[519,264],[520,278],[515.3,286],[514.9,292.4],[517,297]],[520.4,301],36)
 add(8,'Shared entrance',[[549,262],[552,284]],[553,299],37)
 add(9,'North frontage',[[484,268]],[484,294],35,[6])
 add(10,'North courtyard',[[519,343]],[519,349],46,[18])
 add(11,'West frontage',[[476,400]],[489,400],50)
 add(12,'West courtyard',[[475,423]],[486,423],51,[6,18])
 add(13,'North frontage',[[610,334]],[610,347],47)
 add(14,'East side',[[552,391]],[550,391],52)
 add(15,'East side',[[450,239]],[421,244],49)
 add(16,'North sideline',[[395,163]],[395,174])
 add(17,'Southeast frontage',[[478,147]],[475,140.7])
 add(18,'Southeast frontage',[[502,120]],[498,109.9])
 add(19,'Southeast frontage',[[437,157]],[432,147.7])
 add(20,'North end',[[361,169]],[361,177.1])
 for src,label in [(42,'Central door'),(44,'West door'),(43,'East door')]:
  x=sum(v[0] for v in raw[src]['pts'])/4
  add(21,label,[[x,172]],[x,190],src)
 add(22,'North frontage',[[145,168]],[145,189.5])
 add(23,'North frontage',[[78,166]],[78,186.2])
 add(27,'West path',[[587,183]],[591.3,183])
 add(31,'North touchline',[[422,275]],[422,285.6])
 add(35,'Fountain court',[[519,264],[520,278],[515.3,286],[514.9,292.4]],[519,292],36,[1,2])
