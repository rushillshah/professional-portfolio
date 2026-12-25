import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { litDisc, moonAt, starVectors, westernSky } from '../astronomy.js'

// NASA JPL Horizons observer ephemerides, geodetic 72.82 E, 19.04 N, 0 km.
// Percent illuminated, airless elevation and limb direction from Sun/Moon azimuth and elevation.
// The last angle is clockwise from screen right, not the celestial north position angle.
const references=[
  ['2026-12-01T00:00Z',52.68335,72.285111,107.137,'Waning gibbous'],
  ['2026-12-09T01:00Z',.18064,-9.327225,-157.587,'New moon'],
  ['2026-12-12T14:00Z',10.46486,15.337710,69.989,'Waxing crescent'],
  ['2026-12-17T12:00Z',52.94233,64.848626,-22.689,'Waxing gibbous'],
  ['2026-12-24T02:00Z',99.90630,-2.918713,-13.561,'Full moon'],
  ['2026-12-25T18:00Z',95.41603,48.706266,86.351,'Waning gibbous'],
  ['2026-12-25T18:30Z',95.34534,55.436186,83.846,'Waning gibbous'],
  ['2026-12-31T01:00Z',47.33778,61.834815,152.065,'Waning crescent']
]
for(const [utc,lit,elevation,angle,name] of references){
  test('Mumbai Moon at '+utc,()=>{
    const moon=moonAt(new Date(utc))
    assert.equal(moon.name,name)
    assert.ok(Math.abs(moon.fraction*100-lit)<.01)
    assert.ok(Math.abs(moon.altitude*180/Math.PI-elevation)<.01)
    assert.ok(Math.abs(moon.rotation-angle)<.05)
  })
}
test('Only stars above the western horizon enter the scene',()=>{
  const stars=starVectors(JSON.parse(readFileSync(new URL('../stars.json',import.meta.url))))
  const evening=westernSky(new Date('2026-12-25T18:00Z'),stars)
  const morning=westernSky(new Date('2026-12-26T00:00Z'),stars)
  assert.ok(evening.length>100)
  assert.ok(evening.every(p=>p.cx>=0&&p.cx<=100&&p.cy>=0&&p.cy<=100))
  // Sirius rises in the east, then moves into the western half of Mumbai's sky.
  assert.equal(evening.some(p=>p.star===stars[0]),false)
  assert.equal(morning.some(p=>p.star===stars[0]),true)
})

test('The shadow near quarter bows inside the rim without changing the illuminated area',()=>{
  for(const fraction of [.01,.25,.473,.527,.75,.99]){
    const [start,rim,shadow]=litDisc(fraction).slice(1,-1).split('A')
    const [x,top]=start.trim().split(' ').map(Number)
    const [r,,,large,,bottomX,bottom]=rim.trim().split(' ').map(Number)
    const [rx,ry,,,sweep]=shadow.split(' ').map(Number)
    assert.ok(Math.abs(Math.hypot(x,top)-r)<1e-8)
    assert.equal(bottomX,x)
    assert.equal(bottom,-top)
    assert.equal(large,Number(x<0))
    assert.equal(ry,bottom)
    if(Math.abs(fraction-.5)<.03)assert.ok(rx>5)
    const segment=r*r*Math.acos(x/r)-x*bottom
    const area=segment+(sweep?1:-1)*Math.PI*rx*ry/2
    assert.ok(Math.abs(area/(Math.PI*r*r)-fraction)<1e-8)
  }
})
