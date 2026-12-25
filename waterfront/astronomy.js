import { Body, Equator, Horizon, MoonPhase, Observer, Rotation_EQJ_HOR } from 'astronomy-engine'

export const mumbai = new Observer(19.04,72.82,0)
const rad = Math.PI / 180

function position(body,date) {
  const {ra,dec,dist} = Equator(body,date,mumbai,true,true)
  const {azimuth,altitude} = Horizon(date,mumbai,ra,dec)
  return {azimuth:azimuth*rad, altitude:altitude*rad, dist}
}

export function moonAt(date) {
  const sun = position(Body.Sun,date)
  const moon = position(Body.Moon,date)
  const delta = sun.azimuth-moon.azimuth
  const {sin,cos,hypot,atan2} = Math
  // Project the Sun onto the Moon's local sky plane, with SVG y pointing down.
  const right = cos(sun.altitude)*sin(delta)
  const down = sin(moon.altitude)*cos(sun.altitude)*cos(delta)-cos(moon.altitude)*sin(sun.altitude)
  const along = sin(moon.altitude)*sin(sun.altitude)+cos(moon.altitude)*cos(sun.altitude)*cos(delta)
  const towardObserver = moon.dist/sun.dist-along
  const fraction = (1+towardObserver/hypot(right,down,towardObserver))/2
  // Use phase angle for the four short phase windows, not the rounded display percentage.
  const phase = MoonPhase(date)
  const waxing = phase<180
  const percent = Math.round(1000*fraction)/10
  const name = Math.min(phase,360-phase)<2 ? 'New moon' : Math.abs(phase-180)<2 ? 'Full moon'
    : Math.abs(phase-90)<2 ? 'First quarter' : Math.abs(phase-270)<2 ? 'Last quarter'
    : (waxing?'Waxing':'Waning')+(fraction<.5?' crescent':' gibbous')
  return {fraction, waxing, percent, name, altitude:moon.altitude, rotation:atan2(down,right)/rad}
}

export function litDisc(fraction) {
  const r=40,phase=2*fraction-1
  // Near quarter, bow the shadow a little more so the curve reads on small screens.
  // Move both tips along the rim and solve for the ellipse that preserves the lit area.
  const x=r*.11*Math.tanh(phase/.048)*Math.exp(-phase*phase/.09)*(1-phase*phase)
  const y=Math.sqrt(r*r-x*x)
  const segment=r*r*Math.acos(x/r)-x*y
  const width=2*(fraction*Math.PI*r*r-segment)/(Math.PI*y)
  const tip=x+' '+(-y)
  const boundary=Math.abs(width)<.0001?'L'+tip:'A'+Math.abs(width)+' '+y+' 0 0 '+(width>0?1:0)+' '+tip
  return 'M'+tip+' A40 40 0 '+(x<0?1:0)+' 1 '+x+' '+y+' '+boundary+'Z'
}

// J2000 equatorial unit vectors, sorted by apparent visual magnitude.
export function starVectors(rows) {
  return rows.map(([ra,dec,mag,type])=>{
    const c=Math.cos(dec*rad)
    return {x:c*Math.cos(ra*rad),y:c*Math.sin(ra*rad),z:Math.sin(dec*rad),mag,type}
  })
}

export function westernSky(date,stars) {
  const r=Rotation_EQJ_HOR(date,mumbai).rot
  const visible=[]
  for(const star of stars){
    const {x,y,z}=star
    const west=x*r[0][1]+y*r[1][1]+z*r[2][1]
    const up=x*r[0][2]+y*r[1][2]+z*r[2][2]
    if(west<=0 || up<=0)continue
    const north=x*r[0][0]+y*r[1][0]+z*r[2][0]
    // A wide panorama, centred on west. Keep points away from the zenith seam.
    const cx=50+100*Math.atan2(north,west)/Math.PI
    const cy=100-Math.asin(Math.min(up,1))*200/Math.PI
    visible.push({cx,cy,star})
  }
  return visible
}
