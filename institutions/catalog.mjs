import groups from './groups.json' with {type:'json'}
import b8 from './engineering/building.json' with {type:'json'}
import b7 from './polytechnic/building.json' with {type:'json'}
import b9 from './mba/building.json' with {type:'json'}
import b21 from './medical/building.json' with {type:'json'}
import b3 from './hospital/building.json' with {type:'json'}
import b15 from './ahs/building.json' with {type:'json'}
import b13 from './nursing/building.json' with {type:'json'}
import b14 from './iti/building.json' with {type:'json'}
import b10 from './hostels/obh/building.json' with {type:'json'}
import b12 from './hostels/nbh/building.json' with {type:'json'}
import b20 from './hostels/medical-girls/building.json' with {type:'json'}
import b23 from './hostels/girls/building.json' with {type:'json'}
import b11 from './dining/boys-mess/building.json' with {type:'json'}
import b17 from './dining/mess/building.json' with {type:'json'}
import b5 from './dining/canteen/building.json' with {type:'json'}
import b18 from './quarters/north/building.json' with {type:'json'}
import b19 from './quarters/west/building.json' with {type:'json'}
import b22 from './quarters/staff/building.json' with {type:'json'}
import b1 from './facilities/temple/building.json' with {type:'json'}
export const buildings=[b8, b7, b9, b21, b3, b15, b13, b14, b10, b12, b20, b23, b11, b17, b5, b18, b19, b22, b1]
export const campusGroups=groups.map(g=>[g.name,g.summary,g.places,g.icon])
