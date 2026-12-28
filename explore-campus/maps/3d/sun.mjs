// Solar direction in local east, up and south axes. Angles are in radians.
export function sunVector(date,latitude=13.376,longitude=77.096){
 const rad=Math.PI/180,days=date.getTime()/86400000-10957.5
 const mean=(357.529+.98560028*days)*rad
 const lambda=(280.459+.98564736*days+1.915*Math.sin(mean)+.020*Math.sin(2*mean))*rad
 const tilt=(23.439-.00000036*days)*rad
 const ra=Math.atan2(Math.cos(tilt)*Math.sin(lambda),Math.cos(lambda))
 const dec=Math.asin(Math.sin(tilt)*Math.sin(lambda)),lat=latitude*rad
 const hour=(280.46061837+360.98564736629*days+longitude)*rad-ra
 return [-Math.cos(dec)*Math.sin(hour),Math.sin(lat)*Math.sin(dec)+Math.cos(lat)*Math.cos(dec)*Math.cos(hour),Math.sin(lat)*Math.cos(dec)*Math.cos(hour)-Math.cos(lat)*Math.sin(dec)]
}
