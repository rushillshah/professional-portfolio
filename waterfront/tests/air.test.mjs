import test from 'node:test'
import assert from 'node:assert/strict'
import { mumbaiMedian, usFineParticles } from '../air.js'

const time=Date.parse('2026-12-25T18:00:00Z')
function row(station,pm,aqi=190){
  return {station,city:'Mumbai',state:'Maharashtra',updated:'2026-12-25 23:00',
    aqi,pollutants:{'PM2.5':{avg:pm}}}
}

test('Daily US scores use the PM2.5 breakpoints and stop at the open-ended Indian band',()=>{
  // Indian 15, 50, 100 and 400 correspond to 9, 30, 60 and 250 µg/m³.
  for(const [index,expected] of [[0,0],[15,50],[50,90],[100,154],[128,160],[400,350]]){
    assert.equal(usFineParticles(index),expected)
  }
  for(const value of [null,undefined,NaN,3.5,-1,401,500])assert.equal(usFineParticles(value),null)
  for(let n=1;n<=400;n++)assert.ok(usFineParticles(n)>=usFineParticles(n-1))
})

test('Matched stations compare particles independently of the overall AQI',()=>{
  const result=mumbaiMedian([row('a',90),row('b',128),row('c',149),row('d',null),
    row('b',128),{...row('old',50),updated:'2026-12-25 22:00'},{...row('other',84),city:'Pune'}],time)
  assert.equal(result.value,190)
  assert.equal(result.count,4)
  assert.deepEqual(result.pm,{indian:128,american:160,indiaLabel:'Moderate',usLabel:'Unhealthy',count:3})
})

test('Missing and severe measurements cannot silently bias the comparison down',()=>{
  assert.equal(mumbaiMedian([row('a',104),row('b',120),row('c',null)],time).pm,null)
  assert.equal(mumbaiMedian([row('a',104),row('b',120),row('c',420,420)],time).pm.indian,120)
  assert.equal(mumbaiMedian([row('a',104),row('b',120),row('c',420,420),row('d',430,430)],time).pm,null)
  assert.throws(()=>mumbaiMedian([row('a',88),row('b',89),row('c',90)],time+5*3600000))
})
